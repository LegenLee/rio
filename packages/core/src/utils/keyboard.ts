/** The modifier keys a key event reports: a DOM one, or a framework's own */
export interface ModifierKeys {
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}

/** The modifier keys, by their fields on a key event. Shift isn't one of them. */
export const MODIFIER_KEYS = [
  'altKey',
  'ctrlKey',
  'metaKey',
] as const satisfies readonly (keyof ModifierKeys)[];

/**
 * Whether Alt, Ctrl, or Meta is held with the key, which makes it a shortcut that a component's
 * own keys leave to the browser, the system, or the app. Shift isn't one of them.
 */
export function hasModifier(event: ModifierKeys): boolean {
  return MODIFIER_KEYS.some((modifier) => event[modifier]);
}

/**
 * Fields whose own keys, arrows, Home, End, and typing included, move a caret or a value: a text
 * field, a select, a range, a date, and the like, but not a button, a checkbox, or a radio button.
 * A component's own keys leave them alone, and so does a swipe, as a press in one is the field's:
 * its drag selects text or sets a value.
 */
export const TEXT_ENTRY_SELECTOR =
  'textarea, select, [contenteditable]:not([contenteditable="false"]), input:not([type="button"], [type="checkbox"], [type="radio"], [type="reset"], [type="submit"], [type="image"], [type="color"], [type="file"])';

/**
 * Fields of every kind: `TEXT_ENTRY_SELECTOR`'s, and a checkbox, a radio button, and an input
 * that is a button too. Keys a component takes from what is inside it, as the tab panels' arrows,
 * which move between the panels, leave them all alone: a radio button's arrows check the next one.
 */
export const FIELD_SELECTOR =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/** The arrow keys, by their `key` */
export const ARROW_KEYS: readonly string[] = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
