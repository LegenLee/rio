// The radio group's behavior in the DOM. The browser moves the arrow keys and the tab stop among
// radio buttons that share a name. Engines differ in two places, and the group makes them behave
// the same:
//
// - With none selected, Shift+Tab into the group lands on the first radio button in Chromium and
//   Firefox, and on the last in WebKit. The group moves the focus on to the last.
// - At either end, the arrow keys wrap around to the other end in Chromium, and stop in WebKit.
//   When the focus stays put, the group moves it to the other end and selects that radio button.
//
// The group's radio buttons are those under its `name`: a radio button of the app's under another
// name, inside one of them, is left alone.

import { isRtl } from '../primitives/direction/direction';
import type { RadioValue } from './radio';
import { hasModifier } from '../utils/keyboard';

export interface RadioGroupDomOptions {
  /** The `name` the group's radio buttons share, from `createRadioGroup` */
  name: () => string;
  /** The selected radio button's value, from `createRadioGroup` */
  selected: () => RadioValue | undefined;
}

export interface RadioGroupDomHandle {
  /**
   * Checks the selected radio button's input, and only it, of the group's. Call it after each
   * change the adapter has handled, followed or turned down, and after the app's own: a change
   * unchecks one input and checks another before the adapter knows.
   */
  sync(): void;
  detach(): void;
}

/**
 * `root` is the group's root, holding its radio buttons' inputs, which it finds by their `name`. It
 * sets their `checked` at each `sync()`, which goes after each change (see `sync`).
 */
export function attachRadioGroup(
  root: HTMLElement,
  options: RadioGroupDomOptions,
): RadioGroupDomHandle {
  /** The group's radio buttons' inputs, by its `name` */
  const inputs = () =>
    [...root.querySelectorAll<HTMLInputElement>('input[type="radio"]')].filter(
      (radio) => radio.name === options.name(),
    );
  /** Those the focus and the arrows reach, so not those in a disabled `<fieldset>` */
  const radios = () => inputs().filter((radio) => !radio.matches(':disabled'));

  const onFocusIn = (event: FocusEvent) => {
    const all = radios();
    const first = all[0];
    const last = all.at(-1);
    if (!first || !last || first === last || event.target !== first) return;
    if (all.some((radio) => radio.checked)) return;
    // From the keyboard, and from something after the group: Shift+Tab, not Tab or a click.
    const from = event.relatedTarget;
    if (!(from instanceof Node) || root.contains(from)) return;
    if (!(root.compareDocumentPosition(from) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
    if (!first.matches(':focus-visible')) return;
    last.focus();
  };

  let wrapTimer: ReturnType<typeof setTimeout> | undefined;
  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || hasModifier(event)) return;
    const from = event.target;
    if (!(from instanceof HTMLInputElement) || from.type !== 'radio') return;
    if (from.name !== options.name()) return;
    // In right-to-left layouts the next radio button is on the left.
    const rtl = isRtl(from);
    const forward = event.key === 'ArrowDown' || event.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
    const backward = event.key === 'ArrowUp' || event.key === (rtl ? 'ArrowRight' : 'ArrowLeft');
    if (!forward && !backward) return;
    const all = radios();
    if (all.length < 2 || from !== (forward ? all.at(-1) : all[0])) return;
    // The browser moves the focus as the key's default action, right after this event.
    clearTimeout(wrapTimer);
    wrapTimer = setTimeout(() => {
      if (root.ownerDocument.activeElement !== from) return;
      const to = forward ? all[0]! : all.at(-1)!;
      to.focus();
      to.click();
    });
  };

  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('keydown', onKeydown);
  return {
    sync() {
      const selected = options.selected();
      for (const radio of inputs()) {
        radio.checked = selected !== undefined && radio.value === String(selected);
      }
    },
    detach() {
      clearTimeout(wrapTimer);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('keydown', onKeydown);
    },
  };
}
