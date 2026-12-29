import { attachFieldset } from '@rio-m3e/core';
import { onActivated, shallowRef, type Ref } from 'vue';
import { useAttached } from '../attach/attach';

/**
 * Whether a disabled `<fieldset>` around `element`, a component's root, disables the component, for
 * core's `fieldsetDisabled`. `focusable` is the element of it that takes the focus, unless native
 * controls take it, with its attributes as the template gives them: its `tabindex` changes at once,
 * not with the render that follows, so an app that enables the `<fieldset>` can focus it after
 * `nextTick()`, as a native control. `update()` reads what is around the element now, before the
 * change of a `<fieldset>` is told, as within the render that changes it.
 */
export function useFieldset(
  element: Readonly<Ref<HTMLElement | null>>,
  focusable?: {
    element: () => HTMLElement | null;
    attrs: () => Record<string, unknown>;
  },
): { disabled: () => boolean; update: () => void } {
  const disabled = shallowRef(false);
  const handle = useAttached(element, (root) =>
    attachFieldset(root, (next) => {
      disabled.value = next;
      const target = focusable?.element();
      if (!target) return;
      const { tabindex } = focusable!.attrs();
      if (tabindex === undefined || tabindex === null) target.removeAttribute('tabindex');
      else target.setAttribute('tabindex', String(tabindex));
    }),
  );
  // Out of the page, in a `<KeepAlive>`, it had no `<fieldset>` around it.
  const update = () => handle()?.update();
  onActivated(update);
  return { disabled: () => disabled.value, update };
}
