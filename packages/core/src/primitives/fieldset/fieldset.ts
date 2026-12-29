// Tells whether a disabled `<fieldset>` disables a control, for the components whose control is a
// `<div>`, which the browser doesn't disable as it does a native one.
//
// - As the browser has it: any disabled `<fieldset>` around the element disables it, other than one
//   whose first `<legend>` holds it.
// - No event tells of it, so the `disabled` of each `<fieldset>` around the element is watched.
// - Nothing tells of the element moving to another place in the page either. What is around it is
//   read again as an event comes to it, before the component takes the event: a press, a click, as
//   from assistive technology without a press, a key, a wheel, and the focus. An adapter that knows
//   of a move tells of it (`update`).

export interface FieldsetHandle {
  /** The element may be in another place, as put back into the page: what is around it is read. */
  update(): void;
  detach(): void;
}

/** The events a control acts on, before which what is around it is read again */
const EVENTS = ['pointerdown', 'click', 'keydown', 'wheel', 'focusin'] as const;

/** The `<fieldset>`s around the element that can disable it, the nearest first */
const fieldsetsAround = (element: Element) => {
  const all: HTMLFieldSetElement[] = [];
  let next = element.parentElement?.closest('fieldset');
  while (next) {
    const legend = [...next.children].find((child) => child.localName === 'legend');
    if (!legend?.contains(element)) all.push(next);
    next = next.parentElement?.closest('fieldset');
  }
  return all;
};

/**
 * Reports whether a disabled `<fieldset>` around `element` disables it: once attached, if one does,
 * and whenever that changes. As it detaches, it reports that none does, if one did, and then
 * nothing more.
 */
export function attachFieldset(
  element: HTMLElement,
  onChange: (disabled: boolean) => void,
): FieldsetHandle {
  let fieldsets: HTMLFieldSetElement[] = [];
  let disabled = false;
  const report = (next: boolean) => {
    if (next === disabled) return;
    disabled = next;
    onChange(next);
  };
  const observer = new MutationObserver(() => read());
  const read = () => {
    const around = fieldsetsAround(element);
    if (
      around.length !== fieldsets.length ||
      around.some((fieldset, i) => fieldset !== fieldsets[i])
    ) {
      observer.disconnect();
      fieldsets = around;
      for (const fieldset of around) observer.observe(fieldset, { attributeFilter: ['disabled'] });
    }
    report(around.some((fieldset) => fieldset.disabled));
  };
  const listener = { capture: true, passive: true };
  for (const type of EVENTS) element.addEventListener(type, read, listener);
  read();
  return {
    update: read,
    detach() {
      observer.disconnect();
      for (const type of EVENTS) element.removeEventListener(type, read, listener);
      report(false);
    },
  };
}
