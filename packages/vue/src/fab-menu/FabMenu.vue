<script setup lang="ts">
import {
  attachFabMenu,
  createFabMenu,
  fabMenuDefaults,
  type FabMenuDomHandle,
  type FabMenuProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/fab-menu.css';
import { onBeforeUnmount, onMounted, provide, shallowRef, useId, useTemplateRef, watch } from 'vue';
import RioIcon from '../icon/Icon.vue';
import { vRipple } from '../ripple/ripple';
import { fabMenuKey } from './context';

type Props = Omit<FabMenuProps, 'open'>;

// No defaults here: core fills them in.
const { label, size, variant, color } = defineProps<Props>();
/** Whether the items show, with `v-model:open` */
const open = defineModel<boolean>('open', { default: fabMenuDefaults.open });
defineSlots<{
  /** `RioFabMenuItem`s, two to six */
  default?: () => unknown;
  /** The FAB's icon. Hidden from assistive technology; `label` names the menu. */
  icon?: () => unknown;
  /** The close button's icon, in place of the one the app registered (`close`) */
  'close-icon'?: () => unknown;
}>();

/** The items' room, as `attachFabMenu` reports it */
const room = shallowRef<number>();
const menu = createFabMenu({
  // `satisfies` fails the build if a prop added to FabMenuProps is missing here.
  props: () =>
    ({ label, open: open.value, size, variant, color }) satisfies Record<
      keyof FabMenuProps,
      unknown
    >,
  onOpenChange: (next) => (open.value = next),
  id: `${useId()}-items`,
  room: () => room.value,
});

provide(fabMenuKey, { close: menu.close });

const root = useTemplateRef<HTMLElement>('root');
const button = useTemplateRef<HTMLElement>('button');
const list = useTemplateRef<HTMLElement>('list');
let handle: FabMenuDomHandle | undefined;
onMounted(() => {
  handle = attachFabMenu(
    { root: root.value!, button: button.value!, list: list.value! },
    { onOpenChange: (next) => (open.value = next), onRoomChange: (next) => (room.value = next) },
  );
  handle.sync(open.value);
});
// After the render, so the items are out of reach before the focus leaves them.
watch(open, (next) => handle?.sync(next), { flush: 'post' });
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <div ref="root" v-bind="menu.parts.root()">
    <button ref="button" v-ripple v-bind="menu.parts.button()" @click="menu.handleButtonClick">
      <span v-bind="menu.parts.icon()"><slot name="icon" /></span>
      <span v-bind="menu.parts.closeIcon()">
        <slot name="close-icon"><RioIcon alias="close" /></slot>
      </span>
    </button>
    <div ref="list" v-bind="menu.parts.list()"><slot /></div>
  </div>
</template>
