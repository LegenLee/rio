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
 * A component's own keys leave them alone.
 */
export const TEXT_ENTRY_SELECTOR =
  'textarea, select, [contenteditable]:not([contenteditable="false"]), input:not([type="button"], [type="checkbox"], [type="radio"], [type="reset"], [type="submit"], [type="image"], [type="color"], [type="file"])';

/** The arrow keys, by their `key` */
export const ARROW_KEYS: readonly string[] = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
