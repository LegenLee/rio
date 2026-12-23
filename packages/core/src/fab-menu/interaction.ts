// The FAB menu's behavior in the DOM: what closes it, where the focus goes, and the items' room.
//
// - Escape with the focus in the menu, a press outside it, and the focus moving to something
//   outside it ask the adapter to close it (`onOpenChange`): the menu has no scrim to close it
//   with.
// - The focus stays on the close button as the menu opens. As the menu closes with the focus on an
//   item, chosen or not, the focus goes back to the button, so it isn't lost with the item fading
//   out, or gone with the choice; a press outside or the focus leaving keeps it where it went.
// - The items have the room above the close button up to the window's top, and scroll in it when
//   they need more, as on a phone held sideways. They scroll behind the close button, so the
//   button stays in reach.

import { attachFocusWithin } from '../primitives/focus/focus';
import { zoomOf } from '../primitives/zoom/zoom';

export interface FabMenuDomParts {
  /** The menu's root, which holds the FAB and the list */
  root: HTMLElement;
  /** The FAB, and the close button it turns into */
  button: HTMLElement;
  /** Holds the items. */
  list: HTMLElement;
}

export interface FabMenuDomOptions {
  /** Asks to close the menu, with `false`: Escape, a press outside, or the focus leaving. */
  onOpenChange: (open: boolean) => void;
  /**
   * The items' room, in the menu's px: how far the close button's bottom is from the window's
   * top, as the menu opens and as the window changes size; none once detached. The adapter keeps
   * it for `createFabMenu`'s `room`.
   */
  onRoomChange?: (room: number | undefined) => void;
}

export interface FabMenuDomHandle {
  /** Follows `open` after each render. */
  sync(open: boolean): void;
  detach(): void;
}

/** The close button's length, which the list reaches down to */
const CLOSE_BUTTON_SIZE = 56;

/**
 * `parts` are the elements of the menu's `root`, `button`, and `list` parts. The close button sits
 * at the root's top, and the stylesheet reaches the list down to its bottom and keeps the last item
 * above it. Call `sync(open)` after each render.
 */
export function attachFabMenu(
  parts: FabMenuDomParts,
  options: FabMenuDomOptions,
): FabMenuDomHandle {
  const { root, button, list } = parts;
  const doc = root.ownerDocument;
  const win = doc.defaultView ?? window;
  /** Whether the menu is open, as last `sync`ed: the adapter's, which it only asks to change */
  let open = false;

  const focus = attachFocusWithin(list);
  const returnFocus = () => {
    if (focus.held()) button.focus();
  };

  /** How far the close button's bottom is from the window's top, in the menu's px: its room */
  let room: number | undefined;
  const report = (next: number | undefined) => {
    if (next === room) return;
    room = next;
    options.onRoomChange?.(next);
  };
  const measure = () => {
    // The box is in the page's px.
    const bottom = root.getBoundingClientRect().top / zoomOf(root) + CLOSE_BUTTON_SIZE;
    report(Math.max(0, Math.round(bottom)));
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (!open || event.key !== 'Escape' || event.defaultPrevented) return;
    // The menu's alone: a dialog around it stays open.
    event.preventDefault();
    returnFocus();
    options.onOpenChange(false);
  };
  // Capturing, so an overlay that keeps its presses to itself still counts as outside.
  const onPointerDown = (event: PointerEvent) => {
    if (open && !event.composedPath().includes(root)) options.onOpenChange(false);
  };
  const onFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget;
    // Without a next element, the window lost the focus, or a press outside took it.
    if (open && next instanceof Node && !root.contains(next)) options.onOpenChange(false);
  };
  // A chosen item closes the menu: the focus goes back to the button before it fades.
  const onListClick = () => returnFocus();

  root.addEventListener('keydown', onKeydown);
  root.addEventListener('focusout', onFocusOut);
  list.addEventListener('click', onListClick);
  doc.addEventListener('pointerdown', onPointerDown, true);

  return {
    sync(next) {
      if (next === open) return;
      open = next;
      if (open) {
        measure();
        win.addEventListener('resize', measure);
      } else {
        win.removeEventListener('resize', measure);
        // Closed by the app, with the focus still on an item
        returnFocus();
      }
    },
    detach() {
      root.removeEventListener('keydown', onKeydown);
      root.removeEventListener('focusout', onFocusOut);
      list.removeEventListener('click', onListClick);
      doc.removeEventListener('pointerdown', onPointerDown, true);
      win.removeEventListener('resize', measure);
      focus.detach();
      report(undefined);
    },
  };
}
