// The navigation rail's behavior in the DOM.
//
// - Every destination stays in the tab order, as the app renders it: Tab goes through the menu
//   button, the FAB, and the destinations. The up and down arrow keys also move the focus between
//   the destinations, wrapping around at the ends, and Home and End go to the first and the last.
//   Destinations a collapsed rail doesn't show are skipped.
// - Space follows a link destination, as Enter does, the way it presses a button one.
// - A modal rail's `<dialog>` is shown with `showModal()` while the rail is expanded (`sync`): it
//   sits in the top layer above a scrim, the rest of the page is inert and doesn't scroll, and Tab
//   goes round the rail's elements. Escape, or a click on the scrim, asks to collapse
//   (`onExpandedChange`). Built on `attachOverlay` (see "Overlays" in docs/conventions.md).
// - `onModalClosed` tells the adapter when the closing motion has ended, so it can move the content
//   back. The focus then goes back to the element in the content that had it, if the collapsed
//   rail shows it, and otherwise to the menu button.
// - As the rail expands or collapses, its content moves from the old layout to the new one
//   (`motion.ts`): `capture` reads where it is before the render, and `update` moves it after.

import { attachOverlay, type OverlayHandle } from '../primitives/overlay/overlay';
import { attachScrimClick, type ScrimClickHandle } from '../primitives/scrim/scrim';
import { lockScroll, unlockScroll } from '../primitives/scroll-lock/scroll-lock';
import { wrapTab } from '../primitives/tab-wrap/tab-wrap';
import { isVisible } from '../utils/focus';
import { hasModifier } from '../utils/keyboard';
import { captureRail, playRail, type RailSnapshot } from './motion';

export interface NavigationRailDomOptions {
  /** Escape or a click on the scrim asks to collapse a modal rail. The adapter sets `expanded`. */
  onExpandedChange: (expanded: boolean) => void;
  /**
   * The modal finished closing, its motion included, and hasn't opened again since. The adapter
   * keeps the content in the modal until then.
   */
  onModalClosed?: () => void;
}

export interface NavigationRailDomHandle {
  /**
   * Brings the modal in line with `modalOpen` (`createNavigationRail`'s): shown while an expanded
   * rail is modal. Call it once attached, and whenever it changes, after the render.
   */
  sync(modalOpen: boolean): void;
  /**
   * Reads where the content is, so it can move from there to its new layout. Call it before each
   * render, before the DOM changes, with whether the content will be laid out expanded then (the
   * `panel` part's `data-expanded`); it reads nothing unless that switches. In Vue, `onBeforeUpdate`;
   * in React, a class component's `getSnapshotBeforeUpdate`. A function component has no hook that
   * runs before the DOM changes, and reading the DOM while rendering isn't one: React may render
   * again, or throw a render away, before the DOM changes.
   */
  capture(expanded: boolean): void;
  /**
   * Call it after each render: the content moves to its new layout, if it has one, and may be back
   * in place, to take the focus it had. The motion starts in a microtask, once the adapter's work
   * after the render, as `sync`, is done in the same task: in React, call both from
   * `useLayoutEffect`, not `useEffect`, which may run after the page is painted.
   */
  update(): void;
  detach(): void;
}

const ACTION = '.rio-navigation-rail__action';
const MODAL = ':scope > .rio-navigation-rail__modal';
const MENU_BUTTON = '.rio-navigation-rail__menu button';
const PANEL = '.rio-navigation-rail__panel';

export function attachNavigationRail(
  root: HTMLElement,
  options: NavigationRailDomOptions,
): NavigationRailDomHandle {
  const document = root.ownerDocument;

  // The arrow keys and Space

  const onKeydown = (event: KeyboardEvent) => {
    const modal = root.querySelector<HTMLDialogElement>(MODAL);
    if (modal?.open && modal.contains(event.target as Node)) wrapTab(modal, event);
    if (event.defaultPrevented || hasModifier(event) || event.shiftKey) return;
    const target = event.target as HTMLElement;
    const action = target.closest<HTMLElement>(ACTION);
    if (!action) return;
    if (event.key === ' ' && action instanceof HTMLAnchorElement && action.hasAttribute('href')) {
      event.preventDefault();
      action.click();
      return;
    }
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    // The destinations of the content the focus is in, wherever it is
    const panel = action.closest('.rio-navigation-rail__panel');
    const list = [...(panel?.querySelectorAll<HTMLElement>(ACTION) ?? [])].filter(isVisible);
    const index = list.indexOf(action);
    if (index < 0) return;
    let next: number;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = list.length - 1;
    else next = (index + (event.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
    event.preventDefault();
    list[next]!.focus();
  };

  // The modal. It may come and go with the props, so it is looked up as it opens.

  let modal: HTMLDialogElement | null = null;
  let overlay: OverlayHandle | undefined;
  let scrim: ScrimClickHandle | undefined;
  const collapse = () => options.onExpandedChange(false);

  const release = () => {
    if (!modal) return;
    scrim?.detach();
    scrim = undefined;
    overlay?.detach();
    overlay = undefined;
    modal = null;
  };
  const take = (element: HTMLDialogElement) => {
    if (element === modal) return;
    release();
    modal = element;
    const opened = attachOverlay(element, { mode: 'modal', onClose: collapse });
    overlay = opened;
    // A click on the scrim asks to collapse.
    scrim = attachScrimClick(element, { covered: () => opened.covered(), onClick: collapse });
  };

  /** Whether this rail holds a lock on the page's scroll: from opening until it closes */
  let locked = false;
  /** Counts closings, so only the last one reports its end, and only if the modal stayed closed */
  let closings = 0;
  /** The element in the content that had the focus as the modal closed, to give it back */
  let returning: HTMLElement | null = null;

  const closed = () => {
    if (!locked) return;
    locked = false;
    unlockScroll(document);
    const closing = ++closings;
    const element = modal;
    const ended = (animations: Animation[]) =>
      Promise.all(animations.map((animation) => animation.finished.catch(() => undefined)));
    // The modal's own closing motion, then the content's, which starts once the render is through:
    // `update`, called by then, has set `started`, even when the modal itself doesn't move, as
    // under reduced motion.
    void ended(element?.getAnimations({ subtree: true }) ?? [])
      .then(() => started)
      .then(() => ended(motion))
      .then(() => {
        if (closing === closings && !element?.open) options.onModalClosed?.();
      });
  };

  // The content moved out of the modal and back, which loses the focus, unless it went elsewhere,
  // as back to the app's own button that expanded a rail that hides.
  const giveFocusBack = () => {
    const element = returning;
    if (!element || modal?.contains(element)) return;
    returning = null;
    const focused = document.activeElement;
    if (focused && focused !== document.body) return;
    if (element.isConnected && isVisible(element)) element.focus();
    else root.querySelector<HTMLElement>(MENU_BUTTON)?.focus();
  };

  // The motion between the layouts
  let snapshot: RailSnapshot | undefined;
  let motion: Animation[] = [];
  /** Settles once the motion of the last render has started, if it has any */
  let started: Promise<void> = Promise.resolve();
  let detached = false;

  root.addEventListener('keydown', onKeydown);

  return {
    sync(open) {
      const element = root.querySelector<HTMLDialogElement>(MODAL);
      if (!open) {
        if (!modal) return;
        const focused = document.activeElement;
        if (focused instanceof HTMLElement && modal.contains(focused)) returning = focused;
        // It may have closed on its own already.
        if (modal.open) overlay?.hide();
        closed();
        // The rail isn't modal anymore: its `<dialog>` is gone.
        if (!element) release();
        return;
      }
      if (!element) return;
      take(element);
      if (element.open) return;
      returning = null;
      overlay!.show();
      if (!locked) {
        locked = true;
        lockScroll(document);
      }
    },
    capture(expanded) {
      const panel = root.querySelector<HTMLElement>(PANEL);
      snapshot =
        panel && panel.hasAttribute('data-expanded') !== expanded ? captureRail(panel) : undefined;
    },
    update() {
      giveFocusBack();
      const before = snapshot;
      snapshot = undefined;
      if (!before) return;
      // Once the render is through, the modal's opening included, which the adapter may do after
      // this call
      started = new Promise((resolve) =>
        queueMicrotask(() => {
          // Settles whatever happens, so a closing modal still hands its content back.
          try {
            const panel = detached ? null : root.querySelector<HTMLElement>(PANEL);
            if (panel) motion = playRail(panel, before, motion);
          } finally {
            resolve();
          }
        }),
      );
    },
    detach() {
      detached = true;
      root.removeEventListener('keydown', onKeydown);
      for (const animation of motion) animation.cancel();
      motion = [];
      release();
      closings++;
      if (locked) {
        locked = false;
        unlockScroll(document);
      }
    },
  };
}
