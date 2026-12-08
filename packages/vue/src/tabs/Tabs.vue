<script setup lang="ts" generic="T extends TabValue">
import {
  attachTabs,
  createTabs,
  mergePartAttrs,
  type TabsDomHandle,
  type TabsMessages,
  type TabsProps,
  type TabValue,
  inDocumentOrder,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/tabs.css';
import {
  inject,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue';
import { useLocale, useMessages } from '../locale/locale';
import { type ModelModifiers, useValueModel } from '../model/model';
import { tabGroupKey, tabGroupSwipeKey, tabsKey, type TabsSwipeBetween } from './context';
import type { ElementAttrs } from '../attrs/attrs';

export interface Props<T extends TabValue> extends Omit<TabsProps, 'selected'> {
  /** The selected tab's value, with `v-model`, for a tab list outside a `RioTabGroup` */
  modelValue?: T;
  /** A language tag, for badges' counts. Without it, the one provided, or the page's. */
  locale?: string;
  /** Replaces what a small badge says. */
  messages?: Partial<TabsMessages>;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
}

// `class` and `style` dress the row; every other attribute, as `aria-labelledby`, and every
// listener belong to the tab list inside it.
defineOptions({ inheritAttrs: false });

// No defaults here: core fills them in.
const {
  variant,
  scrollable,
  align,
  iconOnly,
  // Absent, Vue would make it false; core's default is true.
  tooltips = undefined,
  label,
  color,
  density,
  locale,
  messages,
  modelValue,
} = defineProps<Props<T> & /* @vue-ignore */ ElementAttrs>();
defineEmits<{ 'update:modelValue': [value: T] }>();
const model = useValueModel(() => modelValue);
defineSlots<{
  /** The tabs (`RioTab`) */
  default?: () => unknown;
}>();

const group = inject(tabGroupKey, undefined);
interface Registered {
  value: () => TabValue;
  element: () => HTMLElement | null;
  disabled: () => boolean;
}
/** The tabs, as they register */
const registered = shallowRef<Registered[]>([]);
/** Every tab has registered, once the list has mounted: never on a server */
const mounted = shallowRef(false);
/**
 * The tabs' values, in the page's order, once each has its element; until then, as they
 * registered, as on a server
 */
const values = () =>
  inDocumentOrder(registered.value, (tab) => tab.element()).map((tab) => tab.value());
const tabs = createTabs({
  // `satisfies` fails the build if a prop added to TabsProps is missing here.
  props: () =>
    ({
      selected: model.value,
      variant,
      scrollable,
      align,
      iconOnly,
      tooltips,
      label,
      color,
      density,
    }) satisfies Record<keyof TabsProps, unknown>,
  // Each tab's value is the app's, one of the type it binds.
  onChange: (next) => (model.value = next as T),
  group: () => group,
  values,
  disabled: (value) => registered.value.some((tab) => tab.value() === value && tab.disabled()),
  registering: () => !mounted.value,
});

const resolvedLocale = useLocale(() => locale);
const text = useMessages('tabs', resolvedLocale, () => messages);
provide(tabsKey, {
  isSelected: tabs.isSelected,
  shows: tabs.shows,
  choose: tabs.choose,
  tabStop: tabs.tabStop,
  ids: tabs.ids,
  variant: tabs.variant,
  iconOnly: tabs.iconOnly,
  tooltips: tabs.tooltips,
  locale: resolvedLocale,
  messages: text,
  register(value, element, disabled) {
    const tab = { value, element, disabled };
    registered.value = [...registered.value, tab];
    return () => (registered.value = registered.value.filter((other) => other !== tab));
  },
});

const root = useTemplateRef<HTMLElement>('root');
const list = useTemplateRef<HTMLElement>('list');
let handle: TabsDomHandle | undefined;
// In a tab group, the indicator follows a swipe across the panels.
const swipe = inject(tabGroupSwipeKey, undefined);
const elementOf = (value: TabValue) =>
  registered.value.find((tab) => tab.value() === value)?.element() ?? undefined;
const follow = (between: TabsSwipeBetween | undefined) => {
  const from = between && elementOf(between.from);
  const to = between && elementOf(between.to);
  handle?.follow(from && to ? { from, to, fraction: between!.fraction } : undefined);
};
onMounted(() => {
  mounted.value = true;
  handle = attachTabs(root.value!, list.value!, { scrollable: tabs.scrollable });
  if (swipe) swipe.follow = follow;
});
// After the tabs have rendered the selection
watch(tabs.selected, () => handle?.sync(), { flush: 'post' });
onUpdated(() => handle?.sync());
onBeforeUnmount(() => {
  if (swipe?.follow === follow) swipe.follow = undefined;
  handle?.detach();
});
</script>

<template>
  <div ref="root" v-bind="tabs.parts.root()" :class="$attrs.class" :style="$attrs.style">
    <div
      ref="list"
      v-bind="mergePartAttrs({ ...$attrs, class: undefined, style: undefined }, tabs.parts.list())"
    >
      <slot />
    </div>
  </div>
</template>
