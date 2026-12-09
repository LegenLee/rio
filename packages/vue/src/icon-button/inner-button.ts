import type { IconButtonVariant, InnerButton } from '@rio-m3e/core';

/**
 * An icon button a component holds, as `core` gives it (`InnerButton`), as `RioIconButton`'s props:
 * its attributes, its label, its variant, and whether it can be used, where it says. Its icon goes
 * in the button's slot.
 */
export function innerButtonProps<V extends IconButtonVariant>(
  button: InnerButton<V> & { disabled?: boolean },
) {
  const { attrs, label, variant, disabled } = button;
  return { ...attrs, label, variant, disabled };
}
