<script setup lang="ts">
import {
  attachToolbar,
  createToolbar,
  mergePartAttrs,
  type OverflowMessages,
  type ToolbarLengths,
  type ToolbarProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/toolbar.css';
import { mergeProps, ref, shallowRef, useTemplateRef } from 'vue';
import OverflowMenu from '../overflow/OverflowMenu.vue';
import { useOverflowHost } from '../overflow/overflow';
import type { ToolbarFabContext } from './context';
import FabPlace from './FabPlace.vue';
import { useRestAttrs, type ElementAttrs } from '../attrs/attrs';
import { useAttached } from '../attach/attach';

// `class` and `style` dress the outermost element: the toolbar, or with a FAB, the group of the
// two. Every other attribute, as `aria-label`, and every listener belong to the toolbar. Without a
// FAB, the toolbar is the root, and the app's attributes go on it as Vue's fallthrough would put
// them, the app's values winning; with one, the toolbar is inside the group, and they meet the
// toolbar's in `mergePartAttrs`.
defineOptions({ inheritAttrs: false });

interface Props extends ToolbarProps {
  /**
   * The element whose scrolling hides the toolbar, with `hideOnScroll`, or collapses it, with
   * `collapseOnScroll`. Defaults to the document's, in the window, or in the body where the body
   * scrolls itself.
   */
  scrollTarget?: HTMLElement | null;
  /**
   * A language tag, for the "More options" button's name. Without it, the one provided, or the
   * page's.
   */
  locale?: string;
  /** Replaces the "More options" button's name. */
  messages?: Partial<OverflowMessages>;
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
  locale,
  messages,
} = defineProps<Props & /* @vue-ignore */ ElementAttrs>();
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
/** The lengths it holds as it collapses into its FAB or expands, as `attachToolbar` reports them */
const lengths = shallowRef<ToolbarLengths>();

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
  overflowing: () => more.overflowing(),
  lengths: () => lengths.value,
});
/** What the FAB in the `fab` slot takes from the toolbar, which renders the slot only with a FAB */
const fabContext: ToolbarFabContext = { fab: toolbar.fab };

const root = useTemplateRef<HTMLElement>('root');
const more = useOverflowHost({
  overflow: toolbar.overflow,
  container: root,
  axis: toolbar.orientation,
});
const group = useTemplateRef<HTMLElement>('group');
// The toolbar is a new element as a FAB comes or goes, and the group around them with it.
useAttached(
  root,
  (element) =>
    attachToolbar(element, {
      hidesToward: toolbar.hidesToward,
      target: () => scrollTarget ?? undefined,
      group: group.value,
      collapsesOnScroll: toolbar.collapsesOnScroll,
      onCollapsedByScrollChange: (next) => (collapsedByScroll.value = next),
      collapsed: toolbar.collapsed,
      onLengthsChange: (next) => (lengths.value = next),
    }),
  // `hideOnScroll`, the scroll target, the type, whether it is collapsed, or the lengths it holds
  // may have changed.
  { afterRender: (dom) => dom.update() },
);
const rest = useRestAttrs();
</script>

<template>
  <div
    v-if="toolbar.showsFab()"
    ref="group"
    v-bind="toolbar.parts.group()"
    :class="$attrs.class"
    :style="$attrs.style"
  >
    <div ref="root" v-bind="mergePartAttrs(rest, toolbar.parts.root())">
      <slot />
      <OverflowMenu v-if="more.enabled()" :host="more" :locale="locale" :messages="messages">
        <template v-if="$slots['more-icon']" #icon><slot name="more-icon" /></template>
      </OverflowMenu>
    </div>
    <div v-bind="toolbar.parts.fab()">
      <FabPlace :context="fabContext"><slot name="fab" /></FabPlace>
    </div>
  </div>
  <div v-else ref="root" v-bind="mergeProps(toolbar.parts.root(), $attrs)">
    <slot />
    <OverflowMenu v-if="more.enabled()" :host="more" :locale="locale" :messages="messages">
      <template v-if="$slots['more-icon']" #icon><slot name="more-icon" /></template>
    </OverflowMenu>
  </div>
</template>
