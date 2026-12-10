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
//   (`onExpandedChange`). Built on `attachModal` (`primitives/modal`).
// - `onModalClosed` tells the adapter when the closing motion has ended, so it can take the modal's
//   content away. Closing, the `<dialog>` gives the focus back to what opened it. Where it has
//   nothing to give it to, as when it opened with the focus nowhere, or the focus would stay in the
//   closing modal, as when what opened it has gone, the focus goes to the menu button in the rail's
//   place, if the rail shows it.
// - As a rail beside the content expands or collapses, its content moves from the old layout to
//   the new one (`motion.ts`): `capture` reads where it is before the render, and `update` moves it
//   after. The modal's content is laid out expanded from the start, and a modal rail's own stays
//   collapsed, so neither moves.

import { handleDestinationKeys } from '../primitives/destination-keys/destination-keys';
import { attachModal, type ModalHandle } from '../primitives/modal/modal';
import { focusIsNowhere } from '../primitives/focus/focus';
import { captureRail, playRail, type RailSnapshot } from './motion';
import { NAVIGATION_RAIL_CLASS } from './navigation-rail';

export interface NavigationRailDomOptions {
  /** Escape or a click on the scrim asks to collapse a modal rail. The adapter sets `expanded`. */
  onExpandedChange: (expanded: boolean) => void;
  /**
   * The modal finished closing, its motion included, and hasn't opened again since: the adapter
   * keeps the modal's content until then. Also as `sync(false)` finds no modal shown, as for a rail
   * collapsed before its modal showed.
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
   * Reads where the content in the rail's place is, so it can move from there to its new layout.
   * Call it before each render, before the DOM changes, with whether that content will be laid out
   * expanded then (the `panel` part's `data-expanded`); it reads nothing unless that switches. In
   * Vue, `onBeforeUpdate`; in React, a class component's `getSnapshotBeforeUpdate`. A function
   * component has no hook that runs before the DOM changes, and reading the DOM while rendering
   * isn't one: React may render again, or throw a render away, before the DOM changes.
   */
  capture(expanded: boolean): void;
  /**
   * Call it after each render: the content in the rail's place moves to its new layout, if it has
   * one. The motion starts in a microtask, once the adapter's work after the render, as `sync`, is
   * done in the same task: in React, call both from `useLayoutEffect`, not `useEffect`, which may
   * run after the page is painted.
   */
  update(): void;
  detach(): void;
}

const ACTION = `.${NAVIGATION_RAIL_CLASS.action}`;
const MODAL = `:scope > .${NAVIGATION_RAIL_CLASS.modal}`;
/** The content, in the rail's place or in the modal */
const PANEL = `.${NAVIGATION_RAIL_CLASS.panel}`;
/** The content in the rail's place, from the root: the modal's comes first in the document. */
const IN_PLACE_PANEL = `:scope > ${PANEL}`;
const MENU_BUTTON = `${IN_PLACE_PANEL} .${NAVIGATION_RAIL_CLASS.menu} button`;

/**
 * `root` is the rail's root, with its parts inside, as `createNavigationRail` renders them. It
 * finds the destinations, the modal's `<dialog>`, the menu button, and the content in the rail's
 * place by their classes, and moves that content with the Web Animations API. Call `capture()`
 * before each render and `update()` after it, and `sync()` as `modalOpen` changes.
 */
export function attachNavigationRail(
  root: HTMLElement,
  options: NavigationRailDomOptions,
): NavigationRailDomHandle {
  const document = root.ownerDocument;

  // The arrow keys and Space

  const onKeydown = (event: KeyboardEvent) => {
    handleDestinationKeys(event, {
      action: ACTION,
      // The destinations of the content the focus is in, wherever it is
      group: (action) => action.closest(PANEL),
      axis: 'vertical',
    });
  };

  // The modal. It may come and go with the props, so it is looked up as it opens.

  /** The `<dialog>` that shows now, or `null` once the rail isn't modal */
  let modal: HTMLDialogElement | null = null;
  /** The modal behavior of the last `<dialog>`, kept until another one comes, to report its end */
  let handle: ModalHandle | undefined;
  const take = (element: HTMLDialogElement) => {
    if (element === modal) return;
    handle?.detach();
    modal = element;
    handle = attachModal(element, {
      onClose: () => options.onExpandedChange(false),
      onClosed: () => options.onModalClosed?.(),
    });
  };

  // The `<dialog>` gave the focus back to what opened it as it closed, unless it had nothing to
  // give it to, or that has gone or hidden since: the focus is then nowhere, or still in the
  // closing modal, or in one taken out of the page.
  const focusLost = (closed: HTMLDialogElement) =>
    focusIsNowhere(document) || closed.contains(document.activeElement);
  // A rail that hides doesn't show it, so it doesn't take the focus.
  const focusMenuButton = () => root.querySelector<HTMLElement>(MENU_BUTTON)?.focus();

  // The motion between the layouts
  let snapshot: RailSnapshot | undefined;
  let motion: Animation[] = [];
  let detached = false;

  root.addEventListener('keydown', onKeydown);

  return {
    sync(open) {
      const element = root.querySelector<HTMLDialogElement>(MODAL);
      if (!open) {
        // No modal has shown, as for a rail collapsed before its modal could: nothing closes.
        if (!modal) {
          options.onModalClosed?.();
          return;
        }
        const closing = modal;
        handle?.hide();
        if (focusLost(closing)) focusMenuButton();
        // The rail isn't modal anymore: its `<dialog>` is gone, and its closing still reports.
        if (!element) modal = null;
        return;
      }
      if (!element) return;
      take(element);
      if (element.open) return;
      handle!.show();
    },
    capture(expanded) {
      const panel = root.querySelector<HTMLElement>(IN_PLACE_PANEL);
      snapshot =
        panel && panel.hasAttribute('data-expanded') !== expanded ? captureRail(panel) : undefined;
    },
    update() {
      const before = snapshot;
      snapshot = undefined;
      if (!before) return;
      // Once the render is through, the adapter's work after it included, which it may do after
      // this call
      queueMicrotask(() => {
        const panel = detached ? null : root.querySelector<HTMLElement>(IN_PLACE_PANEL);
        if (panel) motion = playRail(panel, before, motion);
      });
    },
    detach() {
      detached = true;
      root.removeEventListener('keydown', onKeydown);
      for (const animation of motion) animation.cancel();
      motion = [];
      handle?.detach();
      handle = undefined;
      modal = null;
    },
  };
}
