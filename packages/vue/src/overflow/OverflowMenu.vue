<script setup lang="ts">
// The host's "More options" button and its menu, at the end of the row (`overflow.ts`): an icon
// button with a tooltip, in the variant the host's core gives, and a menu of the items that don't
// fit. An item chosen there clicks the button it stands for, hidden in the row, so the app's
// `@click`, a toggle's change, or a link all go as from the row. A toggle shows as selected, and
// stays in the open menu, as items of a menu that keeps a selection do.
import type { MenuValue } from '@rio-m3e/core';
import '@rio-m3e/styles/base/overflow.css';
import { computed, provide, ref, useTemplateRef, watchEffect } from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import RioIcon from '../icon/Icon.vue';
import { useLocale, useMessages } from '../locale/locale';
import Menu from '../menu/Menu.vue';
import MenuItem from '../menu/MenuItem.vue';
import Tooltip from '../tooltip/Tooltip.vue';
import { overflowKey, type OverflowHost, type OverflowRecord } from './overflow';

const { host } = defineProps<{ host: OverflowHost }>();
defineSlots<{
  /** The button's icon, in place of the one the app registered (`more`) */
  icon?: () => unknown;
}>();

// The button here is no item of the row.
provide(overflowKey, null);

const text = useMessages(
  'overflow',
  useLocale(() => undefined),
  () => undefined,
);
const open = ref(false);
/** What the button says of the menu it opens, which the icon button passes on to its element */
const opensMenu = computed(() => ({ 'aria-haspopup': 'menu', 'aria-expanded': open.value }));
// The host measures the button, and the menu opens from it.
const indicator = useTemplateRef<{ $el: HTMLElement }>('indicator');
watchEffect(() => (host.indicator.value = indicator.value?.$el ?? null));

/** Renders what an entry gives: text, or a slot of the button it stands for */
const Render = (props: { content: () => unknown }) => props.content() as never;

const toggles = computed(() =>
  host.overflowed.value.filter((each) => each.selected?.() !== undefined),
);
const selected = computed(() =>
  toggles.value.filter((each) => each.selected!()).map((each) => each.id),
);
const choose = (record: OverflowRecord) => record.element()?.click();
/** A toggle chosen in the menu: the one whose state the new selection turns */
const onSelect = (next: MenuValue | MenuValue[] | undefined) => {
  const values = new Set(Array.isArray(next) ? next : next === undefined ? [] : [next]);
  for (const each of toggles.value) {
    if (values.has(each.id) !== !!each.selected!()) choose(each);
  }
};
</script>

<template>
  <span class="rio-overflow">
    <Tooltip :text="text.more">
      <IconButton
        ref="indicator"
        :label="text.more"
        :variant="host.indicatorVariant()"
        v-bind="opensMenu"
        @click="open = !open"
      >
        <slot name="icon"><RioIcon alias="more" /></slot>
      </IconButton>
    </Tooltip>
    <Menu
      v-model:open="open"
      :anchor="host.indicator.value"
      :label="text.more"
      selection="multiple"
      :model-value="selected"
      @update:model-value="onSelect"
    >
      <template v-for="record in host.overflowed.value" :key="record.id">
        <Render v-if="record.menu" :content="record.menu" />
        <MenuItem
          v-else
          :value="record.selected?.() === undefined ? undefined : record.id"
          :disabled="record.disabled?.()"
          @click="record.selected?.() === undefined && choose(record)"
        >
          <template v-if="record.icon" #icon><Render :content="record.icon" /></template>
          <Render v-if="record.label" :content="record.label" />
        </MenuItem>
      </template>
    </Menu>
  </span>
</template>
