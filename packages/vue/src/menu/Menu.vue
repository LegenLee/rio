<script setup lang="ts" generic="T extends MenuSelected">
import {
  attachMenu,
  createMenu,
  menuDefaults,
  type MenuAnchorPoint,
  type MenuMessages,
  type MenuProps,
  type MenuSelected,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/anchored-position.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/menu.css';
import { provide, ref, useId, useTemplateRef, watch } from 'vue';
import { type ModelModifiers, useValueModel } from '../model/model';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import { menuKey, menuTextKey } from './context';
import { useAttached } from '../attach/attach';

// `v-model` without an argument binds `modelValue`; core calls the same thing `selected`.
export interface Props<T extends MenuSelected> extends Omit<MenuProps, 'selected' | 'open'> {
  /**
   * What the menu opens from: an element or a component, such as the button that opens it (its
   * template ref), or a point in viewport coordinates, for a context menu. Give the point the
   * `element` it is on, and the menu keeps to that spot on it as it scrolls.
   */
  anchor?: HTMLElement | { readonly $el: unknown } | MenuAnchorPoint | null;
  /** The selected value (`single`) or values (`multiple`), with `v-model`. */
  modelValue?: T;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
  /** A language tag, for its items' badges' counts. Without it, the one provided, or the page's. */
  locale?: string;
  /** Replaces what a small badge on its items says. */
  messages?: Partial<MenuMessages>;
}

// No defaults here: core fills them in.
const {
  variant,
  selection,
  label,
  side,
  align,
  offset,
  instant,
  layout,
  density,
  anchor,
  modelValue,
  locale,
  messages,
} = defineProps<Props<T>>();
defineEmits<{ 'update:modelValue': [selected: T] }>();
const model = useValueModel(() => modelValue);
/** Whether the menu is shown, with `v-model:open`. The menu keeps it when it isn't bound. */
const open = defineModel<boolean>('open', { default: menuDefaults.open });
defineSlots<{
  /**
   * `RioMenuItem`s, `RioMenuDivider`s, `RioMenuGroup`s, and `RioSubMenu`s; with
   * `layout="grouped"`, only `RioMenuGroup`s
   */
  default?: () => unknown;
}>();

/** The inactive shape, with another open menu of its tree active */
const inactive = ref(false);
const menu = createMenu({
  // `satisfies` fails the build if a prop added to MenuProps is missing here.
  props: () =>
    ({
      open: open.value,
      variant,
      selection,
      selected: model.value,
      label,
      side,
      align,
      offset,
      instant,
      layout,
      density,
    }) satisfies Record<keyof MenuProps, unknown>,
  // Made of the items' values, which are the app's: a value, or a list with a multiple selection.
  onChange: (selected) => (model.value = selected as T),
  onOpenChange: (next) => (open.value = next),
  inactive: () => inactive.value,
  // For the trigger's `aria-controls`. An `id` of the app's, given to the menu, takes its place.
  id: useId(),
});

provide(menuKey, menu);
const resolvedLocale = useLocale(() => locale);
provide(menuTextKey, {
  locale: resolvedLocale,
  messages: useMessages('menu', resolvedLocale, () => messages),
});

/** A component's root element, or the element or point itself */
const anchorTarget = () =>
  anchor && '$el' in anchor ? (anchor.$el as HTMLElement) : (anchor ?? undefined);

const root = useTemplateRef<HTMLElement>('root');
const handle = useAttached(
  root,
  (element) => {
    const dom = attachMenu(element, {
      anchor: anchorTarget,
      props: () => ({ side, align, offset }),
      onOpenChange: (next) => (open.value = next),
      onInactiveChange: (next) => (inactive.value = next),
    });
    dom.sync(open.value);
    return dom;
  },
  // The anchor may have changed, as a template ref filling in or a context menu's point moving,
  // and the menu's id with an `id` of the app's.
  { afterRender: (dom) => dom.update() },
);
// After the render, so items that came with the change can take the focus.
watch(open, (next) => handle()?.sync(next), { flush: 'post' });
</script>

<template>
  <div ref="root" v-bind="menu.parts.root()" v-on="keepPresses">
    <slot />
  </div>
</template>
