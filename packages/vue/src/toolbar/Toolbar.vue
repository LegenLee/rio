<script setup lang="ts">
import { attachToolbar, createToolbar, type ToolbarHandle, type ToolbarProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/toolbar.css';
import { onBeforeUnmount, onMounted, onUpdated, useTemplateRef } from 'vue';
import OverflowMenu from '../overflow/OverflowMenu.vue';
import { useOverflowHost } from '../overflow/overflow';

interface Props extends ToolbarProps {
  /** The element whose scrolling hides the toolbar, with `hideOnScroll`. Defaults to the window. */
  scrollTarget?: HTMLElement | null;
}

// No defaults here: core fills them in.
const { type, variant, orientation, flat, hideOnScroll, overflow, maxItems, scrollTarget } =
  defineProps<Props>();
defineSlots<{
  /**
   * The items: buttons, icon buttons, text fields, or anything else. With `overflow`, the buttons
   * that don't fit go into the menu, last first; `RioOverflowItem` takes content of the app's own.
   */
  default?: () => unknown;
  /** The "More options" button's icon, in place of the one the app registered (`more`) */
  'more-icon'?: () => unknown;
}>();

const toolbar = createToolbar({
  // `satisfies` fails the build if a prop added to ToolbarProps is missing here.
  props: () =>
    ({ type, variant, orientation, flat, hideOnScroll, overflow, maxItems }) satisfies Record<
      keyof ToolbarProps,
      unknown
    >,
});

const root = useTemplateRef<HTMLElement>('root');
const more = useOverflowHost({
  overflow: toolbar.overflow,
  container: root,
  axis: toolbar.orientation,
});
let handle: ToolbarHandle | undefined;
onMounted(() => {
  handle = attachToolbar(root.value!, {
    hidesToward: toolbar.hidesToward,
    target: () => scrollTarget ?? undefined,
  });
});
// `hideOnScroll`, the scroll target, or the type may have changed.
onUpdated(() => handle?.update());
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <div ref="root" v-bind="toolbar.parts.root()">
    <slot />
    <OverflowMenu v-if="more.enabled()" :host="more">
      <template v-if="$slots['more-icon']" #icon><slot name="more-icon" /></template>
    </OverflowMenu>
  </div>
</template>
