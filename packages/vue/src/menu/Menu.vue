<script setup lang="ts" generic="T extends MenuSelected">
import {
  attachMenu,
  createMenu,
  menuDefaults,
  type MenuAnchorPoint,
  type MenuDomHandle,
  type MenuProps,
  type MenuSelected,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/anchored-position.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/menu.css';
import {
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  ref,
  useId,
  useTemplateRef,
  watch,
} from 'vue';
import { type ModelModifiers, useValueModel } from '../model/model';
import { keepPresses } from '../overlay/presses';
import { menuContextOf, menuKey } from './context';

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
}

// No defaults here: core fills them in.
const { variant, selection, label, side, align, offset, instant, anchor, modelValue } =
  defineProps<Props<T>>();
defineEmits<{ 'update:modelValue': [selected: T] }>();
const model = useValueModel(() => modelValue);
/** Whether the menu is shown, with `v-model:open`. The menu keeps it when it isn't bound. */
const open = defineModel<boolean>('open', { default: menuDefaults.open });
defineSlots<{
  /** `RioMenuItem`s, `RioMenuDivider`s, and `RioMenuGroup`s */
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
    }) satisfies Record<keyof MenuProps, unknown>,
  // Made of the items' values, which are the app's: a value, or a list with a multiple selection.
  onChange: (selected) => (model.value = selected as T),
  onOpenChange: (next) => (open.value = next),
  inactive: () => inactive.value,
  // For the trigger's `aria-controls`. An `id` of the app's, given to the menu, takes its place.
  id: `${useId()}-menu`,
});

provide(menuKey, menuContextOf(menu));

/** A component's root element, or the element or point itself */
const anchorTarget = () =>
  anchor && '$el' in anchor ? (anchor.$el as HTMLElement) : (anchor ?? undefined);

const root = useTemplateRef<HTMLElement>('root');
let handle: MenuDomHandle | undefined;
onMounted(() => {
  handle = attachMenu(root.value!, {
    anchor: anchorTarget,
    props: () => ({ side, align, offset }),
    onClose: () => (open.value = false),
    onOpen: () => (open.value = true),
    onInactiveChange: (next) => (inactive.value = next),
  });
  handle.sync(open.value);
});
// After the render, so items that came with the change can take the focus.
watch(open, (next) => handle?.sync(next), { flush: 'post' });
// A template ref is still empty when the menu first renders, and a context menu's point moves. A
// point is compared by value: an inline `{ x, y }` is a new object on every render.
const pointOf = () => {
  const target = anchorTarget();
  return target && 'x' in target && 'y' in target && !('getBoundingClientRect' in target)
    ? target
    : undefined;
};
const anchorKey = () => {
  const point = pointOf();
  return point ? `${point.x},${point.y}` : anchorTarget();
};
watch([anchorKey, () => pointOf()?.element], () => handle?.update(), { flush: 'post' });
// An `id` of the app's may change, and the trigger's `aria-controls` with it.
let renderedId: string | undefined;
onUpdated(() => {
  const id = root.value?.id;
  if (id === renderedId) return;
  renderedId = id;
  handle?.update();
});
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <div ref="root" v-bind="menu.parts.root()" v-on="keepPresses">
    <slot />
  </div>
</template>
