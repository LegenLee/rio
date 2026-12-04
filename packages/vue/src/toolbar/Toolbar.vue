<script setup lang="ts">
import {
  attachToolbar,
  createToolbar,
  mergePartAttrs,
  type ToolbarHandle,
  type ToolbarProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/toolbar.css';
import { mergeProps, onBeforeUnmount, onUpdated, provide, ref, useTemplateRef, watch } from 'vue';
import OverflowMenu from '../overflow/OverflowMenu.vue';
import { useOverflowHost } from '../overflow/overflow';
import { toolbarFabKey } from './context';

// `class` and `style` dress the outermost element: the toolbar, or with a FAB, the group of the
// two. Every other attribute, as `aria-label`, and every listener belong to the toolbar. Without a
// FAB, the toolbar is the root, and the app's attributes go on it as Vue's fallthrough would put
// them, the app's values winning; with one, the toolbar is inside the group, and they meet the
// toolbar's in `mergePartAttrs`.
defineOptions({ inheritAttrs: false });

interface Props extends ToolbarProps {
  /**
   * The element whose scrolling hides the toolbar, with `hideOnScroll`, or collapses it, with
   * `collapseOnScroll`. Defaults to the window.
   */
  scrollTarget?: HTMLElement | null;
}

// No defaults here: core fills them in. `expanded` stays undefined when absent, which means
// expanded, where Vue would make an absent boolean false.
const {
  type,
  variant,
  orientation,
  flat,
  hideOnScroll,
  overflow,
  maxItems,
  expanded = undefined,
  collapseOnScroll,
  scrollTarget,
} = defineProps<Props>();
const slots = defineSlots<{
  /**
   * The items: buttons, icon buttons, text fields, or anything else. With `overflow`, the buttons
   * that don't fit go into the menu, last first; `RioOverflowItem` takes content of the app's own.
   */
  default?: () => unknown;
  /** The "More options" button's icon, in place of the one the app registered (`more`) */
  'more-icon'?: () => unknown;
  /**
   * A `RioFab` beside a floating toolbar, at its end, or under a vertical one: it takes its size,
   * variant, and color from the toolbar unless it sets its own. A docked toolbar shows none.
   */
  fab?: () => unknown;
}>();

/** Whether the content has scrolled the toolbar into its FAB, as `attachToolbar` reports it */
const collapsedByScroll = ref(false);

const toolbar = createToolbar({
  // `satisfies` fails the build if a prop added to ToolbarProps is missing here.
  props: () =>
    ({
      type,
      variant,
      orientation,
      flat,
      hideOnScroll,
      overflow,
      maxItems,
      expanded,
      collapseOnScroll,
    }) satisfies Record<keyof ToolbarProps, unknown>,
  content: () => ({ fab: !!slots.fab }),
  collapsedByScroll: () => collapsedByScroll.value,
});
provide(toolbarFabKey, { fab: () => (toolbar.showsFab() ? toolbar.fab() : undefined) });

const root = useTemplateRef<HTMLElement>('root');
const more = useOverflowHost({
  overflow: toolbar.overflow,
  container: root,
  axis: toolbar.orientation,
});
const group = useTemplateRef<HTMLElement>('group');
let handle: ToolbarHandle | undefined;
// The toolbar is a new element as a FAB comes or goes.
watch(
  [root, group],
  ([element, around]) => {
    handle?.detach();
    handle = element
      ? attachToolbar(element, {
          hidesToward: toolbar.hidesToward,
          target: () => scrollTarget ?? undefined,
          group: around,
          collapsesOnScroll: toolbar.collapsesOnScroll,
          onCollapsedByScrollChange: (next) => (collapsedByScroll.value = next),
          collapsed: toolbar.collapsed,
        })
      : undefined;
  },
  { flush: 'post' },
);
// `hideOnScroll`, the scroll target, the type, or whether it is collapsed may have changed.
onUpdated(() => handle?.update());
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <div
    v-if="toolbar.showsFab()"
    ref="group"
    v-bind="toolbar.parts.group()"
    :class="$attrs.class"
    :style="$attrs.style"
  >
    <div
      ref="root"
      v-bind="
        mergePartAttrs({ ...$attrs, class: undefined, style: undefined }, toolbar.parts.root())
      "
    >
      <slot />
      <OverflowMenu v-if="more.enabled()" :host="more">
        <template v-if="$slots['more-icon']" #icon><slot name="more-icon" /></template>
      </OverflowMenu>
    </div>
    <div v-bind="toolbar.parts.fab()"><slot name="fab" /></div>
  </div>
  <div v-else ref="root" v-bind="mergeProps(toolbar.parts.root(), $attrs)">
    <slot />
    <OverflowMenu v-if="more.enabled()" :host="more">
      <template v-if="$slots['more-icon']" #icon><slot name="more-icon" /></template>
    </OverflowMenu>
  </div>
</template>
