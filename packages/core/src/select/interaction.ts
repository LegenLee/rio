// The select's behavior in the DOM. The list is a popover in the top layer, placed below the
// field, as a menu is (see "Overlays" in CONVENTIONS.md).
//
// - A press anywhere on the field's container opens the list, and a press while it is open closes
//   it. A press on something inside that takes the focus itself, such as an icon button, is left
//   to it.
// - The list opens below the field, or above it without room there, at least as wide as the field
//   (`select.css`). The focus moves into it, to the selected option, or else the first; from a
//   press, with no focus ring, as on the field.
// - On the field: Down, Up, Enter, Space, and Alt+Down open the list. Home and End open it on the
//   first and the last option, and letters on the next option whose label starts with them.
// - In the list: Up and Down move between the options, stopping at the ends. Home and End go to
//   the ends, and Page Up and Page Down ten options at a time. Letters move as on the field. Enter
//   and Space choose the option; a space while letters are being typed is part of the search.
//   Disabled options take the focus too.
// - Escape and Alt+Up close the list without changing the selection. Tab closes it too, and the
//   focus moves on from the field. Closing with the focus in the list gives it back to the field,
//   also where the chosen option went with the choice.
// - The hidden native `<select>` holds the same selection. A change it makes on its own, as the
//   browser's autofill does, is reported. When the browser focuses it, as a failed `required`
//   check does, the focus goes on to the field. A form's reset puts it back in line with the
//   adapter's selection; resetting the selection is the app's.
// - The options' labels are read as they render and change, for the field to show an option
//   without a `label` of its own (`onLabelsChange`).
// - Disabled or soft-disabled (`blocked`) while open, the list closes. While blocked, the list
//   doesn't open: a press only focuses a soft-disabled field, and a change the native `<select>`
//   makes on its own is put back, unreported.

import {
  attachAnchoredPosition,
  type AnchoredPlacement,
} from '../primitives/anchored-position/anchored-position';
import { attachFocusWithin } from '../primitives/focus/focus';
import { attachFormReset } from '../primitives/form-reset/form-reset';
import { attachOverlay } from '../primitives/overlay/overlay';
import { MENU_CLASS } from '../menu/menu';
import { FOCUSABLE_SELECTOR } from '../utils/focus';
import { createTypeahead } from '../primitives/typeahead/typeahead';
import { clamp } from '../utils/number';

export interface SelectDomElements {
  /** The field's box, which a press opens the list from, and which the list is placed against */
  container: HTMLElement;
  /** The `combobox` */
  field: HTMLElement;
  /** The `listbox`, holding the options */
  listbox: HTMLElement;
  /** The hidden native `<select>` */
  native: HTMLSelectElement;
}

export interface SelectDomOptions {
  /** Whether the person can't use it now: disabled, or soft-disabled (`blocked` of the API) */
  blocked: () => boolean;
  /** The selected values, as the native `<select>` spells them (`nativeValue()`) */
  selected: () => readonly string[];
  /**
   * Asks for the list to open or close: a press, a key, or the list closing on its own (Escape, a
   * click outside, Tab, or another overlay opening). The adapter sets `open` to match.
   */
  onOpenChange: (open: boolean) => void;
  /** The native `<select>` changed on its own, as autofill changes it: the values it holds now */
  onNativeChange: (values: string[]) => void;
  /**
   * The options' labels as rendered, by the options' elements: once attached, and whenever they
   * change; none once detached. The adapter gives them as the `label` of the options without one of
   * their own.
   */
  onLabelsChange: (labels: ReadonlyMap<HTMLElement, string>) => void;
}

export interface SelectDomHandle {
  /** Brings the list in line with `open`. Call it once attached, and whenever `open` changes. */
  sync(open: boolean): void;
  /**
   * Puts the native `<select>` in line with the selection, and closes the list of a select that is
   * now disabled or soft-disabled. Call it after each render.
   */
  update(): void;
  detach(): void;
}

/** The list's place: below the field, or above it without room there */
const BELOW_OR_ABOVE: AnchoredPlacement = { side: 'bottom', align: 'start', fallbacks: ['top'] };

/** How many options Page Up and Page Down move */
const PAGE = 10;

/** Which option takes the focus as the list opens */
type Target = 'selected' | 'first' | 'last' | number;

/**
 * `elements` are the select's own, as `createSelect` renders them, with the options in the list
 * (`role="option"`). It places the list with inline `left` and `top`, and keeps the native
 * `<select>`'s options selected as the select's are. Call `sync(open)` once attached and as `open`
 * changes, and `update()` after each render.
 */
export function attachSelect(
  elements: SelectDomElements,
  options: SelectDomOptions,
): SelectDomHandle {
  const { container, field, listbox, native } = elements;
  const document = field.ownerDocument;
  const overlay = attachOverlay(listbox, {
    mode: 'auto',
    onClose: () => options.onOpenChange(false),
  });
  // Stays attached while the list is closed, so a closing animation keeps its place.
  const anchored = attachAnchoredPosition(listbox, {
    anchor: () => container,
    placement: () => BELOW_OR_ABOVE,
  });

  const isOpen = () => listbox.matches(':popover-open');
  const items = () => [...listbox.querySelectorAll<HTMLElement>('[role="option"]')];
  const labels = (all: HTMLElement[]) =>
    all.map(
      (item) =>
        item.querySelector(`.${MENU_CLASS.itemLabel}`)?.textContent ?? item.textContent ?? '',
    );
  const selectedIndex = (all: HTMLElement[]) =>
    all.findIndex((item) => item.getAttribute('aria-selected') === 'true');
  const focusAt = (index: number) => {
    const all = items();
    all[clamp(index, 0, all.length - 1)]?.focus();
  };

  let target: Target = 'selected';
  /** Whether the list opens from a press, whose focus shows no ring */
  let pressed = false;
  const open = (at: Target = 'selected', press = false) => {
    target = at;
    pressed = press;
    options.onOpenChange(true);
  };
  const focusTarget = () => {
    const all = items();
    const selected = selectedIndex(all);
    const index =
      typeof target === 'number'
        ? target
        : target === 'first'
          ? 0
          : target === 'last'
            ? all.length - 1
            : Math.max(selected, 0);
    target = 'selected';
    // In Chromium, a focus from the script shows a ring unless the browser's own last focus came
    // from a pointer, with no key since. The press gave it none, as the field took the focus from
    // the script, so the option asks for none itself. A press the list didn't open for is over
    // once the focus has left the field.
    const quiet = pressed && document.activeElement === field;
    all[index]?.focus(quiet ? { focusVisible: false } : undefined);
  };

  const focus = attachFocusWithin(listbox);

  const search = createTypeahead();
  /** Letters move to the next match, from the focused option, or the selected one on the field */
  const typeahead = (key: string, from: number) => {
    const all = items();
    return search.find(key, labels(all), from);
  };

  // On the field, while the list is closed
  const onFieldKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || isOpen()) return;
    if (options.blocked()) return;
    const handled = () => event.preventDefault();
    if (event.altKey) {
      if (event.key === 'ArrowDown') {
        handled();
        open();
      }
      return;
    }
    if (search.takes(event.key)) {
      handled();
      const index = typeahead(event.key, selectedIndex(items()));
      if (index >= 0) open(index);
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
      case 'Enter':
      case ' ':
        handled();
        open();
        return;
      case 'Home':
        handled();
        open('first');
        return;
      case 'End':
        handled();
        open('last');
        return;
    }
  };

  // In the list
  const onListKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey) return;
    // Not prevented: the browser moves on from the field, which takes the focus first, even from
    // an adapter that closes the list only later.
    if (event.key === 'Tab') {
      options.onOpenChange(false);
      field.focus();
      return;
    }
    const handled = () => event.preventDefault();
    if (event.altKey) {
      if (event.key === 'ArrowUp') {
        handled();
        options.onOpenChange(false);
      }
      return;
    }
    const at = items().indexOf(document.activeElement as HTMLElement);
    switch (event.key) {
      case 'ArrowDown':
        handled();
        focusAt(at + 1);
        return;
      case 'ArrowUp':
        handled();
        focusAt(at < 0 ? 0 : at - 1);
        return;
      case 'Home':
        handled();
        focusAt(0);
        return;
      case 'End':
        handled();
        focusAt(Infinity);
        return;
      case 'PageDown':
        handled();
        focusAt(at + PAGE);
        return;
      case 'PageUp':
        handled();
        focusAt(at - PAGE);
        return;
    }
    // A space chooses the option, unless letters typed a moment ago are still adding up.
    if (search.takes(event.key)) {
      handled();
      items()[typeahead(event.key, at)]?.focus();
    }
  };

  /** A press on the container, outside anything in it that takes the focus itself */
  const ownPress = (event: Event) => {
    const other = (event.target as Element).closest(FOCUSABLE_SELECTOR);
    return !other || other === field || !container.contains(other);
  };
  // A soft-disabled field takes the focus too; a disabled one has none to take.
  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || !field.matches(FOCUSABLE_SELECTOR) || !ownPress(event)) return;
    // Keeps the focus from landing nowhere; the field takes it. Focus from the pointer shows no
    // focus ring, as a click on a native select doesn't.
    event.preventDefault();
    field.focus({ focusVisible: false });
  };
  // Where the browser ignores what the list was shown from, the press is a click outside, which
  // closes the list before the click. The request to open then finds `open` still set, and the
  // browser's word of the closing follows.
  const onClick = (event: MouseEvent) => {
    if (options.blocked() || !ownPress(event)) return;
    if (isOpen()) options.onOpenChange(false);
    // `detail` is 0 for a click with no pointer, as from assistive technology.
    else open('selected', event.detail !== 0);
  };

  // The options' labels, reported when an option or its text changes
  let reported: { items: HTMLElement[]; labels: string[] } = { items: [], labels: [] };
  const reportLabels = () => {
    const all = items();
    const next = labels(all).map((label) => label.trim());
    const same =
      all.length === reported.items.length &&
      all.every((item, i) => item === reported.items[i] && next[i] === reported.labels[i]);
    if (same) return;
    reported = { items: all, labels: next };
    options.onLabelsChange(new Map(all.map((item, i) => [item, next[i]!])));
  };
  const mutations = new MutationObserver(reportLabels);
  mutations.observe(listbox, { childList: true, subtree: true, characterData: true });

  // The hidden native `<select>`
  const update = () => {
    const values = options.selected();
    for (const option of native.options) option.selected = values.includes(option.value);
    if (options.blocked() && isOpen()) options.onOpenChange(false);
  };
  const onNativeChange = () => {
    if (options.blocked()) {
      update();
      return;
    }
    options.onNativeChange([...native.selectedOptions].map((option) => option.value));
  };
  const onNativeFocus = () => field.focus();
  field.addEventListener('keydown', onFieldKeydown);
  listbox.addEventListener('keydown', onListKeydown);
  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('click', onClick);
  native.addEventListener('change', onNativeChange);
  native.addEventListener('focus', onNativeFocus);
  const reset = attachFormReset([native], update);
  update();
  reportLabels();

  return {
    sync(next) {
      if (next && !isOpen()) {
        // What it opened from: a press on the container while it is open isn't a click outside.
        overlay.show(container);
        anchored.update();
        focusTarget();
      } else if (!next) {
        const hadFocus = focus.held();
        target = 'selected';
        pressed = false;
        overlay.hide();
        search.reset();
        if (hadFocus) field.focus();
      }
    },
    update,
    detach() {
      mutations.disconnect();
      if (reported.items.length) {
        reported = { items: [], labels: [] };
        options.onLabelsChange(new Map());
      }
      reset.detach();
      field.removeEventListener('keydown', onFieldKeydown);
      listbox.removeEventListener('keydown', onListKeydown);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('click', onClick);
      native.removeEventListener('change', onNativeChange);
      native.removeEventListener('focus', onNativeFocus);
      focus.detach();
      overlay.detach();
      anchored.detach();
    },
  };
}
