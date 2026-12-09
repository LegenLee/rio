/**
 * The elements that take the focus themselves, for a field to leave a press on one of them alone
 * rather than taking the focus from it.
 */
export const FOCUSABLE_SELECTOR =
  'a[href], button, input, select, textarea, [tabindex], [contenteditable]';

/**
 * The `tabindex` of an element in a group that is one stop in the tab order: the group's stop
 * (`'0'`), another of its elements (`'-1'`), or none, outside a group or before it has picked one.
 */
export const rovingTabindex = (stop: boolean | undefined) =>
  stop === undefined ? undefined : stop ? '0' : '-1';
