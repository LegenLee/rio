<script setup lang="ts" generic="T extends NavigationRailValue">
import {
  attachNavigationRail,
  createNavigationRail,
  navigationRailDefaults,
  type NavigationRailMessages,
  type NavigationRailProps,
  type NavigationRailValue,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/navigation-rail.css';
import { nextTick, onBeforeUpdate, provide, useTemplateRef, watch } from 'vue';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import { navigationRailKey } from './context';
import NavigationRailPanel from './NavigationRailPanel.vue';
import { type ModelModifiers, useValueModel } from '../model/model';
import { useShownWhileOpen } from '../overlay/shown';
import { useAttached } from '../attach/attach';

// `v-model` without an argument binds `modelValue`; core calls the same thing `active`.
export interface Props<T extends NavigationRailValue> extends Omit<
  NavigationRailProps,
  'active' | 'expanded'
> {
  /** The value of the active destination's item, with `v-model`. */
  modelValue?: T;
  /**
   * A language tag, for the menu button's name and badges' counts. Without it, the one provided, or
   * the page's.
   */
  locale?: string;
  /** Replaces the menu button's name, the modal's, and what a small badge says. */
  messages?: Partial<NavigationRailMessages>;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
}

// No defaults here: core fills them in.
const { modal, hideWhenCollapsed, align, menu, label, color, modelValue, locale, messages } =
  defineProps<Props<T>>();
/** Whether the rail is expanded, with `v-model:expanded`. */
const expanded = defineModel<boolean>('expanded', { default: navigationRailDefaults.expanded });
defineEmits<{ 'update:modelValue': [value: T] }>();
const model = useValueModel(() => modelValue);
const slots = defineSlots<{
  /** The destinations (`RioNavigationRailItem`) and sections (`RioNavigationRailSection`) */
  default?: () => unknown;
  /**
   * A FAB above the destinations: bind `expanded` to its `extended`, so it extends with the rail.
   */
  fab?: (props: { expanded: boolean }) => unknown;
  /**
   * The menu button's icon while the rail is collapsed, in place of the one the app registered
   * (`expand-rail`)
   */
  'expand-icon'?: () => unknown;
  /**
   * The menu button's icon while the rail is expanded, in place of the one the app registered
   * (`collapse-rail`)
   */
  'collapse-icon'?: () => unknown;
}>();

const resolvedLocale = useLocale(() => locale);
const text = useMessages('navigationRail', resolvedLocale, () => messages);

const rail = createNavigationRail({
  // `satisfies` fails the build if a prop added to NavigationRailProps is missing here.
  props: () =>
    ({
      active: model.value,
      expanded: expanded.value,
      modal,
      hideWhenCollapsed,
      align,
      menu,
      label,
      color,
    }) satisfies Record<keyof NavigationRailProps, unknown>,
  content: () => ({ fab: !!slots.fab }),
  modalShown: () => modalContent.shown(),
  messages: () => text.value,
  // Each destination's value is the app's, one of the type it binds.
  onChange: (value) => (model.value = value as T),
  onExpandedChange: (next) => (expanded.value = next),
});
// Whether the modal still shows: from expanding until its closing motion ends. From the start too,
// for a rail expanded as it mounts: else, collapsing it would take the modal's content away at
// once, before its closing motion.
const modalContent = useShownWhileOpen(rail.modalOpen);

provide(navigationRailKey, {
  isActive: rail.isActive,
  choose: rail.choose,
  locale: resolvedLocale,
  messages: text,
});

const root = useTemplateRef<HTMLElement>('root');
const handle = useAttached(
  root,
  (element) => {
    const dom = attachNavigationRail(element, {
      onExpandedChange: (next) => (expanded.value = next),
      onModalClosed: modalContent.closed,
    });
    // Once the content is in a modal that is open from the start
    void nextTick(() => handle()?.sync(rail.modalOpen()));
    return dom;
  },
  // The content in the rail's place moves to its new layout. The rail renders again whenever that
  // switches, as its root's attributes follow the props, and the panel's own render is done by
  // then, in the same flush: so `capture` and `update` stay here, around both.
  { afterRender: (dom) => dom.update() },
);
// After the render, so the content is in the modal when it opens.
watch(rail.modalOpen, (open) => handle()?.sync(open), { flush: 'post' });
// Where the content in the rail's place is before the render, so it can move to its new layout
onBeforeUpdate(() => handle()?.capture(rail.parts.panel()['data-expanded'] !== undefined));
</script>

<template>
  <div ref="root" v-bind="rail.parts.root()">
    <!-- A modal rail's modal renders the content again, laid out expanded, while it shows, before
         the rail's own, so an id the app gives in the content is the modal's then. -->
    <dialog v-if="rail.showsModal()" v-bind="rail.parts.modal()" v-on="keepPresses">
      <NavigationRailPanel v-if="rail.showsModalContent()" :rail in-modal>
        <slot />
        <template #fab="scope"><slot name="fab" v-bind="scope" /></template>
        <template #expand-icon><slot name="expand-icon" /></template>
        <template #collapse-icon><slot name="collapse-icon" /></template>
      </NavigationRailPanel>
    </dialog>
    <NavigationRailPanel :rail :in-modal="false">
      <slot />
      <template #fab="scope"><slot name="fab" v-bind="scope" /></template>
      <template #expand-icon><slot name="expand-icon" /></template>
      <template #collapse-icon><slot name="collapse-icon" /></template>
    </NavigationRailPanel>
  </div>
</template>
