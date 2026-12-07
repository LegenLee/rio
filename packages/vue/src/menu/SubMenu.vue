<script setup lang="ts" generic="T extends MenuSelected">
import {
  attachSubMenu,
  createSubMenu,
  mergePartAttrs,
  type MenuSelected,
  type SubMenuDomHandle,
  type SubMenuProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/anchored-position.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/menu.css';
import {
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  useId,
  useTemplateRef,
  watch,
} from 'vue';
import { type ModelModifiers, useValueModel } from '../model/model';
import { vRipple } from '../ripple/ripple';
import { menuContextOf, menuKey } from './context';
import RioIcon from '../icon/Icon.vue';
import { useIconOfAlias } from '../icon/icons';
import type { ElementAttrs } from '../attrs/attrs';

// `v-model` without an argument binds `modelValue`; core calls the same thing `selected`.
export interface Props<T extends MenuSelected> extends Omit<SubMenuProps, 'selected'> {
  /** The selected value (`single`) or values (`multiple`), with `v-model`. */
  modelValue?: T;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
}

// The item and the submenu render side by side, so attributes given to the component go to the
// item.
defineOptions({ inheritAttrs: false });

// No defaults here: core fills them in.
const { label, disabled, selection, modelValue } = defineProps<
  Props<T> & /* @vue-ignore */ ElementAttrs
>();
defineEmits<{ 'update:modelValue': [selected: T] }>();
const model = useValueModel(() => modelValue);
const slots = defineSlots<{
  /** The submenu's `RioMenuItem`s, `RioMenuDivider`s, `RioMenuGroup`s, and `RioSubMenu`s */
  default?: () => unknown;
  /** A leading icon on the item, hidden from assistive technology */
  icon?: () => unknown;
  /** Supporting text under the item's label */
  'supporting-text'?: () => unknown;
  /** Trailing text on the item */
  'trailing-text'?: () => unknown;
  /**
   * A trailing icon on the item, hidden from assistive technology, such as an arrow pointing to the
   * submenu. Without one, the `submenu` icon registered with `createRio`.
   */
  'trailing-icon'?: () => unknown;
}>();

const parent = inject(menuKey, undefined);
const open = ref(false);
const inactive = ref(false);
const id = useId();
// The app's registered arrow to the submenu, where its slot gives none
const submenuIcon = useIconOfAlias('submenu');
const sub = createSubMenu({
  // `satisfies` fails the build if a prop added to SubMenuProps is missing here.
  props: () =>
    ({ label, disabled, selection, selected: model.value }) satisfies Record<
      keyof SubMenuProps,
      unknown
    >,
  content: () => ({
    icon: !!slots.icon,
    supportingText: !!slots['supporting-text'],
    trailingText: !!slots['trailing-text'],
    trailingIcon: !!slots['trailing-icon'] || !!submenuIcon.value,
  }),
  menu: () => parent,
  open: () => open.value,
  // Made of the items' values, which are the app's: a value, or a list with a multiple selection.
  onChange: (selected) => (model.value = selected as T),
  onOpenChange: (next) => (open.value = next),
  ids: { menu: `${id}-menu` },
  inactive: () => inactive.value,
});
const { item } = sub;
provide(menuKey, menuContextOf(sub.menu));

const itemElement = useTemplateRef<HTMLElement>('itemElement');
const root = useTemplateRef<HTMLElement>('root');
let handle: SubMenuDomHandle | undefined;
onMounted(() => {
  handle = attachSubMenu(itemElement.value!, root.value!, {
    onOpenChange: (next) => (open.value = next),
    onInactiveChange: (next) => (inactive.value = next),
  });
  handle.sync(open.value);
});
// After the render, so items that came with the change can take the focus.
watch(open, (next) => handle?.sync(next), { flush: 'post' });
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <button
    ref="itemElement"
    v-ripple
    v-bind="mergePartAttrs({ ...$attrs, class: undefined, style: undefined }, item.parts.root())"
    :class="$attrs.class"
    :style="$attrs.style"
    @click="item.handleClick"
  >
    <span v-bind="item.parts.touch()" />
    <span v-if="item.showsIcon()" v-bind="item.parts.icon()">
      <slot name="icon" />
    </span>
    <span v-bind="item.parts.text()">
      <span v-bind="item.parts.label()">{{ label }}</span>
      <span v-if="item.showsSupportingText()" v-bind="item.parts.supportingText()">
        <slot name="supporting-text" />
      </span>
    </span>
    <span v-if="item.showsTrailingText()" v-bind="item.parts.trailingText()">
      <slot name="trailing-text" />
    </span>
    <span v-if="item.showsTrailingIcon()" v-bind="item.parts.trailingIcon()">
      <slot name="trailing-icon"><RioIcon alias="submenu" /></slot>
    </span>
  </button>
  <!-- Inside the menu's own element, which keeps clicks and presses in. -->
  <div ref="root" v-bind="sub.menu.parts.root()">
    <slot />
  </div>
</template>
