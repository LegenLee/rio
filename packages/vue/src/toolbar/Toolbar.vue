<script setup lang="ts">
import { attachToolbar, createToolbar, type ToolbarHandle, type ToolbarProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/toolbar.css';
import { onBeforeUnmount, onMounted, onUpdated, useTemplateRef } from 'vue';

interface Props extends ToolbarProps {
  /** The element whose scrolling hides the toolbar, with `hideOnScroll`. Defaults to the window. */
  scrollTarget?: HTMLElement | null;
}

// No defaults here: core fills them in.
const { type, variant, orientation, flat, hideOnScroll, scrollTarget } = defineProps<Props>();
defineSlots<{
  /** The items: buttons, icon buttons, text fields, or anything else. */
  default?: () => unknown;
}>();

const toolbar = createToolbar({
  // `satisfies` fails the build if a prop added to ToolbarProps is missing here.
  props: () =>
    ({ type, variant, orientation, flat, hideOnScroll }) satisfies Record<
      keyof ToolbarProps,
      unknown
    >,
});

const root = useTemplateRef<HTMLElement>('root');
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
  </div>
</template>
