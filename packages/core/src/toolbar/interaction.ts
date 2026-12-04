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
//   the fast spatial spring, as Compose's bottom app bar settles; a floating one all the way past
//   the window's edge, down or, vertical, toward the end, through a translation, on the default
//   effects spring, as Compose's floating toolbar settles. `--rio-toolbar-offset` carries it,
//   written on the root's style each frame. It comes back as the content reaches its end, as a
//   navigation bar does (`endsInPlace`).

import { isRtl } from '../primitives/direction/direction';
import { attachScrollFollow } from '../primitives/scroll-follow/scroll-follow';
import { isRadio, tabbablesIn } from '../utils/focus';
import { hasModifier } from '../utils/keyboard';

export interface ToolbarDomOptions {
  /** Where it goes as it hides on scroll (`createToolbar`'s `hidesToward`), or nowhere */
  hidesToward?: () => 'bottom' | 'end' | undefined;
  /** The element whose scrolling hides it, or `undefined` for the window */
  target?: () => HTMLElement | undefined;
}

export interface ToolbarHandle {
  /**
   * Follows the scroll target and `hidesToward` the options give now. Call it after each render.
   */
  update(): void;
  detach(): void;
}

/** Fields whose own keys, arrows included, move a caret or a value */
const TEXT_ENTRY =
  'textarea, select, [contenteditable]:not([contenteditable="false"]), input:not([type="button"], [type="checkbox"], [type="radio"], [type="reset"], [type="submit"], [type="image"], [type="color"], [type="file"])';

const ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

/** Positions whose margin gives no room to the content around */
const OUT_OF_FLOW = new Set(['fixed', 'absolute']);

/** Whether two elements are radio buttons of one group */
const sameGroup = (a: Element, b: Element) =>
  isRadio(a) && isRadio(b) && !!a.name && a.name === b.name && a.form === b.form;

export function attachToolbar(root: HTMLElement, options: ToolbarDomOptions = {}): ToolbarHandle {
  /** What Tab reaches, but not inside a menu, dialog, or other overlay open within the toolbar */
  const items = () =>
    tabbablesIn(root).filter((el) => {
      const overlay = el.closest('[popover], dialog');
      return !overlay || !root.contains(overlay) || overlay === root;
    });

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || hasModifier(event) || event.shiftKey) return;
    const target = event.target as HTMLElement;
    if (target.matches?.(TEXT_ENTRY)) return;
    // A radio button's arrows move through its group, checking each.
    if (isRadio(target) && ARROWS.includes(event.key)) return;
    // The orientation core's root part writes
    const vertical = root.getAttribute('aria-orientation') === 'vertical';
    const back = vertical ? 'ArrowUp' : 'ArrowLeft';
    const forth = vertical ? 'ArrowDown' : 'ArrowRight';
    if (![back, forth, 'Home', 'End'].includes(event.key)) return;
    const list = items();
    // A radio button stands for its group, whichever one has the focus.
    const index = list.findIndex(
      (el) => el === target || el.contains(target) || sameGroup(el, target),
    );
    if (index < 0) return;
    let next: number;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = list.length - 1;
    else {
      // In right-to-left layouts the next item of a horizontal toolbar is on the left.
      const forward = (event.key === forth) !== (!vertical && isRtl(root));
      next = (index + (forward ? 1 : -1) + list.length) % list.length;
    }
    event.preventDefault();
    list[next]!.focus();
  };

  // Hiding. A floating toolbar goes all the way past the window's edge: as far as from where it
  // sits, its offset taken back, to that edge.
  const floating = () => root.getAttribute('data-type') === 'floating';
  /** The offset applied now */
  let offset = 0;
  const range = () => {
    if (!floating()) return root.offsetHeight;
    const document = root.ownerDocument.documentElement;
    const box = root.getBoundingClientRect();
    if (options.hidesToward?.() !== 'end') return document.clientHeight - (box.top - offset);
    return isRtl(root) ? box.right + offset : document.clientWidth - (box.left - offset);
  };
  const follow = attachScrollFollow(root, {
    target: () => options.target?.(),
    mode: () => (options.hidesToward?.() ? 'hide' : 'none'),
    range,
    apply(next) {
      offset = next;
      if (next) root.style.setProperty('--rio-toolbar-offset', `${next}px`);
      else root.style.removeProperty('--rio-toolbar-offset');
    },
    token: () => (floating() ? 'default-effects' : 'fast-spatial'),
    // In place at the end of the content too. A docked one in the page's flow gives its room to
    // the content; fixed, or floating, it moves over it.
    endsInPlace: true,
    givesRoom: () => !floating() && !OUT_OF_FLOW.has(getComputedStyle(root).position),
  });

  root.addEventListener('keydown', onKeydown);
  return {
    update: () => follow.update(),
    detach() {
      root.removeEventListener('keydown', onKeydown);
      follow.detach();
    },
  };
}
