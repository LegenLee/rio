// The toolbar's behavior in the DOM.
//
// - Every item stays in the tab order, as the app renders it: Tab goes through them all.
// - The arrow keys also move the focus between the items, wrapping around at the ends: left and
//   right in a horizontal toolbar, up and down in a vertical one. Home and End go to the first and
//   the last. Right to left, left and right go the other way.
// - The items are what Tab reaches inside, one radio button for a group, but not inside a menu,
//   dialog, or other overlay open within the toolbar.
// - A key an item uses itself is left to it: any key in a text field or a select, a radio button's
//   arrows, which move through its group, and a key the item already handled, as a chip set or a
//   slider does with its arrows.
// - With `hideOnScroll`, the toolbar goes off the window as the content scrolls down, and comes
//   back as it scrolls up (`primitives/scroll-follow`): a docked one down, through a negative
//   bottom margin, so a toolbar in the last row of a column gives its room to the content above, on
//   the fast spatial spring; a floating one all the way past the window's edge, down or, vertical,
//   toward the end, through a translation, on the default effects spring. `--rio-toolbar-offset`
//   carries it, written each frame on the style of what moves: the toolbar, or the group with a
//   FAB. A docked one sticky at the bottom of what scrolls moves through the bottom inset on its
//   style instead, as a navigation bar does (`primitives/bar-placement`). It comes back as the
//   content reaches its end, as a navigation bar does (`endsInPlace`).
// - A floating toolbar with a FAB (`group`) hides with it, as one. Collapsed into the FAB
//   (`collapsed`), its length along its row, or its column, goes to nothing from what it measured,
//   and comes back to what it measures, on the fast spatial transition (`toolbar.css`), while the
//   group keeps the length it had, so the FAB stays where it is: `onLengthsChange` reports the
//   two, and the parts render them. Turned the other way part way, it goes on from the length it
//   has. With `collapsesOnScroll`, the content scrolling down 40px collapses it, and scrolling back
//   up 40px expands it, wherever the scrolling stops in between; at the top of the content it is
//   expanded, and the keyboard's focus in the toolbar expands it, so its items stay within reach
//   (`primitives/scroll-follow`). Collapsing with the focus in the toolbar, it gives the focus to
//   the FAB.

import { createBottomBarHide } from '../primitives/bar-placement/bar-placement';
import { isRtl } from '../primitives/direction/direction';
import { attachScrollFollow } from '../primitives/scroll-follow/scroll-follow';
import { isRadio, tabbablesIn } from '../primitives/focus/focus';
import { moveFocus } from '../primitives/roving-focus/roving-focus';
import { zoomOf } from '../primitives/zoom/zoom';
import { ARROW_KEYS, TEXT_ENTRY_SELECTOR, hasModifier } from '../utils/keyboard';
import { TOOLBAR_CLASS, type ToolbarLengths } from './toolbar';

export interface ToolbarDomOptions {
  /** Where it goes as it hides on scroll (`createToolbar`'s `hidesToward`), or nowhere */
  hidesToward?: () => 'bottom' | 'end' | undefined;
  /**
   * The element whose scrolling hides it, or `undefined` for the document's: the window's, or the
   * body's where the body scrolls itself
   */
  target?: () => HTMLElement | undefined;
  /** A floating toolbar with a FAB: the group of the two (`createToolbar`'s `group` part) */
  group?: HTMLElement | null;
  /** Whether it collapses into its FAB on scroll (`createToolbar`'s `collapsesOnScroll`) */
  collapsesOnScroll?: () => boolean;
  /**
   * The content scrolled it into its FAB, or back out. The adapter keeps it for `createToolbar`'s
   * `collapsedByScroll`.
   */
  onCollapsedByScrollChange?: (collapsed: boolean) => void;
  /** Whether it is collapsed into its FAB now (`createToolbar`'s `collapsed`), read at `update` */
  collapsed?: () => boolean;
  /**
   * The lengths it holds as it collapses into its FAB or expands, or none once expanded. The
   * adapter keeps them for `createToolbar`'s `lengths`, and calls `update` after the render.
   */
  onLengthsChange?: (lengths: ToolbarLengths | undefined) => void;
}

export interface ToolbarDomHandle {
  /**
   * Follows the scroll target and `hidesToward` the options give now. Call it after each render.
   */
  update(): void;
  detach(): void;
}

/** How far, in px, the content scrolls one way before a toolbar collapses into its FAB, or out */
const COLLAPSE_DISTANCE = 40;

/** Whether two elements are radio buttons of one group */
const sameGroup = (a: Element, b: Element) =>
  isRadio(a) && isRadio(b) && !!a.name && a.name === b.name && a.form === b.form;

/**
 * `root` is the toolbar's root, and `group`, with a FAB, the group of the two, as `createToolbar`
 * renders them; it reads the root's `aria-orientation` and `data-type`. Hiding on scroll writes
 * `--rio-toolbar-offset` on the style of what moves, or, docked and sticky, the root's bottom
 * inset, and collapsing into the FAB writes the length it moves from on the root's. Call
 * `update()` after each render.
 */
export function attachToolbar(
  root: HTMLElement,
  options: ToolbarDomOptions = {},
): ToolbarDomHandle {
  /** What Tab reaches, but not inside a menu, dialog, or other overlay open within the toolbar */
  const items = () =>
    tabbablesIn(root).filter((el) => {
      const overlay = el.closest('[popover], dialog');
      return !overlay || !root.contains(overlay) || overlay === root;
    });

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || hasModifier(event) || event.shiftKey) return;
    const target = event.target as HTMLElement;
    if (target.matches?.(TEXT_ENTRY_SELECTOR)) return;
    // A radio button's arrows move through its group, checking each.
    if (isRadio(target) && ARROW_KEYS.includes(event.key)) return;
    if (!ARROW_KEYS.includes(event.key) && event.key !== 'Home' && event.key !== 'End') return;
    const list = items();
    // A radio button stands for its group, whichever one has the focus.
    const index = list.findIndex(
      (el) => el === target || el.contains(target) || sameGroup(el, target),
    );
    if (index < 0) return;
    // The orientation core's root part writes
    const vertical = root.getAttribute('aria-orientation') === 'vertical';
    moveFocus(event, list, index, { axis: vertical ? 'vertical' : 'horizontal', rtl: isRtl(root) });
  };

  // Hiding. A floating toolbar goes all the way past the window's edge: as far as from where it
  // sits, its offset taken back, to that edge. With a FAB, the two go as one.
  const group = options.group ?? null;
  const moved = group ?? root;
  const floating = () => root.getAttribute('data-type') === 'floating';
  /** The offset applied now */
  let offset = 0;
  /** A docked one's way, a navigation bar's */
  const docked = createBottomBarHide(root, {
    target: () => options.target?.(),
    property: '--rio-toolbar-offset',
  });
  const range = () => {
    if (!floating()) return docked.range();
    const document = root.ownerDocument.documentElement;
    const box = moved.getBoundingClientRect();
    // The box and the window are in the page's px, and the offset in what moves' own.
    const zoom = zoomOf(moved);
    const past = (length: number) => length / zoom + offset;
    if (options.hidesToward?.() !== 'end') return past(document.clientHeight - box.top);
    return past(isRtl(root) ? box.right : document.clientWidth - box.left);
  };
  const follow = attachScrollFollow(moved, {
    target: () => options.target?.(),
    mode: () => (options.hidesToward?.() ? 'hide' : 'none'),
    range,
    apply(next) {
      offset = next;
      // A floating one's goes on what moves, and a docked one's way is put back.
      docked.apply(floating() ? 0 : next);
      if (!floating()) return;
      if (next) moved.style.setProperty('--rio-toolbar-offset', `${next}px`);
      else moved.style.removeProperty('--rio-toolbar-offset');
    },
    token: () => (floating() ? 'default-effects' : 'fast-spatial'),
    // In place at the end of the content too. A docked one in the page's flow gives its room to
    // the content; fixed, or in a fixed element of the app's, or floating, it moves over it, and
    // sticky, it keeps its room.
    endsInPlace: true,
    givesRoom: () => !floating() && docked.givesRoom(),
  });

  // Collapsing into the FAB as the content scrolls: past the distance one way it collapses, and
  // back the other way it expands; in between it stays as it was. The keyboard's focus in the
  // toolbar counts, not on the FAB beside it.
  let byScroll = false;
  const collapsing = group
    ? attachScrollFollow(root, {
        target: () => options.target?.(),
        mode: () => (options.collapsesOnScroll?.() ? 'hide' : 'none'),
        range: () => COLLAPSE_DISTANCE,
        // Only the ends count: a scroll that stops part way doesn't finish the distance.
        settles: false,
        apply(next) {
          const now = next >= COLLAPSE_DISTANCE - 0.5 ? true : next <= 0.5 ? false : byScroll;
          if (now === byScroll) return;
          byScroll = now;
          options.onCollapsedByScrollChange?.(now);
        },
      })
    : undefined;

  // The toolbar's length into the FAB and back. CSS can't move a length to or from `auto`, so it
  // goes between lengths it measures, which the parts render (`onLengthsChange`), and back to
  // `auto` once it has expanded. The toolbar is laid out horizontally whatever the page's writing
  // mode, so its length is its width, or a vertical one's height: physical, as browsers name the
  // transitions of logical lengths.
  const vertical = () => root.getAttribute('aria-orientation') === 'vertical';
  const along = () => (vertical() ? 'height' : 'width');
  /** An element's length, in its own px, as the lengths are written */
  const lengthOf = (element: Element) => {
    const box = element.getBoundingClientRect();
    return (vertical() ? box.height : box.width) / zoomOf(element);
  };
  /** Whether the toolbar is collapsed into its FAB, as it was last laid out */
  let shown: boolean | undefined;
  /** The lengths reported last */
  let held: ToolbarLengths | undefined;
  const hold = (next: ToolbarLengths | undefined) => {
    if (next?.toolbar === held?.toolbar && next?.group === held?.group) return;
    held = next;
    options.onLengthsChange?.(next);
  };
  /**
   * The property that holds the length the toolbar moves from, on its style until the render of the
   * lengths reported: CSS then moves it on from there.
   */
  let from: string | undefined;
  const release = () => {
    if (from) root.style.removeProperty(from);
    from = undefined;
  };
  /** Whether the toolbar's length is moving */
  const moving = () =>
    root
      .getAnimations()
      .some(
        (animation) =>
          animation instanceof CSSTransition && animation.transitionProperty === along(),
      );
  // Once the lengths are rendered, the toolbar moves on from where it was.
  const go = () => {
    if (!from || root.style.getPropertyValue('--rio-toolbar-length') !== `${held?.toolbar}px`) {
      return;
    }
    release();
    // Without a transition, as under reduced motion, there is no end to wait for.
    if (!shown && !moving()) hold(undefined);
  };
  const onTransitionEnd = (event: TransitionEvent) => {
    if (event.target === root && event.propertyName === along() && !shown) hold(undefined);
  };
  const resize = () => {
    if (!group) return;
    const now = !!options.collapsed?.();
    if (now === shown) return;
    const first = shown === undefined;
    shown = now;
    if (first && !now) return;
    // The group keeps its length, so the FAB stays where it is.
    const groupLength = held?.group ?? lengthOf(group);
    // Collapsed from the start, it has no motion: CSS doesn't move a length from `auto`.
    if (first) {
      hold({ toolbar: 0, group: groupLength });
      return;
    }
    // The focus in the toolbar as it collapses goes to the FAB, rather than out of the page.
    if (now && root.contains(root.ownerDocument.activeElement)) {
      const place = group.querySelector<HTMLElement>(`:scope > .${TOOLBAR_CLASS.fab}`);
      if (place) tabbablesIn(place)[0]?.focus();
    }
    // From the length it has, all of it or part way, to nothing or to the length it measures
    const length = lengthOf(root);
    release();
    let to = 0;
    if (!now) {
      root.style.setProperty(along(), 'auto');
      to = lengthOf(root);
    }
    from = along();
    root.style.setProperty(from, `${length}px`);
    void root.offsetWidth;
    hold({ toolbar: to, group: groupLength });
    // The same lengths as rendered already
    go();
  };
  root.addEventListener('transitionend', onTransitionEnd);
  resize();

  root.addEventListener('keydown', onKeydown);
  return {
    update() {
      follow.update();
      collapsing?.update();
      go();
      resize();
    },
    detach() {
      root.removeEventListener('keydown', onKeydown);
      root.removeEventListener('transitionend', onTransitionEnd);
      follow.detach();
      collapsing?.detach();
      release();
      hold(undefined);
    },
  };
}
