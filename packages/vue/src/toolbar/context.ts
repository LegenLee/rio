import type { ToolbarFab } from '@rio-m3e/core';
import type { InjectionKey } from 'vue';

/** What `RioToolbar` provides to a FAB beside it: its size, variant, and color, while it has one */
export interface ToolbarFabContext {
  fab: () => ToolbarFab | undefined;
}

export const toolbarFabKey: InjectionKey<ToolbarFabContext> = Symbol('RioToolbarFab');
