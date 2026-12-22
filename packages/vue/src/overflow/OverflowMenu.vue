<script setup lang="ts">
// The host's "More options" button and its menu, at the end of the row (`overflow.ts`), as core's
// overflow menu has them. An item chosen there clicks the button it stands for, hidden in the row.
import { createOverflowMenu, type OverflowMessages } from '@rio-m3e/core';
import '@rio-m3e/styles/base/overflow.css';
import { provide, ref, useTemplateRef, watch, watchEffect } from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import { innerButtonProps } from '../icon-button/inner-button';
import RioIcon from '../icon/Icon.vue';
import { useLocale, useMessages } from '../locale/locale';
import Menu from '../menu/Menu.vue';
import MenuItem from '../menu/MenuItem.vue';
import Tooltip from '../tooltip/Tooltip.vue';
import { overflowKey, type OverflowHost } from './overflow';

const { host, locale, messages } = defineProps<{
  host: OverflowHost;
  /** The host's `locale`, for the button's name, which is the menu's too */
  locale?: string;
  /** The host's `messages`, in place of that name */
  messages?: Partial<OverflowMessages>;
}>();
defineSlots<{
  /** The button's icon, in place of the one the app registered (`more`) */
  icon?: () => unknown;
}>();

// The button here is no item of the row.
provide(overflowKey, null);

const text = useMessages(
  'overflow',
  useLocale(() => locale),
  () => messages,
);
const open = ref(false);
const menu = createOverflowMenu({
  overflowed: () => host.overflowed.value,
  variant: host.indicatorVariant,
  open: () => open.value,
  messages: () => text.value,
  onOpenChange: (next) => (open.value = next),
  onChoose: (record) => record.element()?.click(),
});
watch(() => host.overflowed.value, menu.handleOverflowedChange);
// The host measures the button, and the menu opens from it.
const indicator = useTemplateRef<{ $el: HTMLElement }>('indicator');
watchEffect(() => (host.indicator.value = indicator.value?.$el ?? null));

/** Renders what an entry gives: text, or a slot of the button it stands for */
const Render = (props: { content: () => unknown }) => props.content() as never;
</script>

<template>
  <span v-bind="menu.parts.root()">
    <Tooltip :text="menu.moreButton().label">
      <IconButton
        ref="indicator"
        v-bind="innerButtonProps(menu.moreButton())"
        @click="menu.handleButtonClick"
      >
        <slot name="icon"><RioIcon :alias="menu.moreButton().icon" /></slot>
      </IconButton>
    </Tooltip>
    <!-- Without the host's `locale`: its items are the app's, in the language around the host, as in
      the row. -->
    <Menu
      v-model:open="open"
      :anchor="host.indicator.value"
      :label="menu.moreButton().label"
      selection="multiple"
      :model-value="menu.selected()"
      @update:model-value="menu.handleSelect"
    >
      <template v-for="record in host.overflowed.value" :key="record.id">
        <Render v-if="record.menu" :content="record.menu" />
        <MenuItem
          v-else
          :value="menu.valueOf(record)"
          :disabled="record.disabled?.()"
          @click="menu.choose(record)"
        >
          <template v-if="record.icon?.()" #icon><Render :content="record.icon" /></template>
          <Render v-if="record.label" :content="record.label" />
        </MenuItem>
      </template>
    </Menu>
  </span>
</template>
