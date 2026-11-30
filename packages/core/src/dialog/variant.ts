import type { DialogVariant } from './dialog';

/**
 * Whether a dialog of `variant` shows full-screen: always for `'full-screen'`, in a compact window
 * for `'adaptive'`, and never for `'basic'`. For every dialog with a variant, as the date range
 * picker.
 */
export function showsFullScreen(variant: DialogVariant, compact: boolean | undefined): boolean {
  return variant === 'full-screen' || (variant === 'adaptive' && !!compact);
}
