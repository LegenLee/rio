import type { SnackbarRequest, SnackbarResult } from '@rio-m3e/core';
import { inject, type InjectionKey } from 'vue';

/** Shows snackbars in the nearest `RioSnackbarHost` around the component. */
export interface SnackbarController {
  /**
   * Queues a snackbar: the host shows one at a time, in the order asked. The promise settles as it
   * ends: `'action'` when its action was pressed, `'dismissed'` otherwise.
   */
  show(request: SnackbarRequest): Promise<SnackbarResult>;
  /** Dismisses the snackbar on the screen, or the one about to show. */
  dismiss(): void;
}

/** What `RioSnackbarHost` provides to the components inside it */
export const snackbarKey: InjectionKey<SnackbarController> = Symbol('RioSnackbar');

/** The nearest `RioSnackbarHost`'s snackbars. Call it in `setup`, inside a host. */
export function useSnackbar(): SnackbarController {
  const controller = inject(snackbarKey, undefined);
  if (!controller) throw new Error('useSnackbar() needs a RioSnackbarHost around the component.');
  return controller;
}
