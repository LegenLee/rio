<script setup lang="ts">
import { chipDefaults } from '@rio-m3e/core';
import { computed, useAttrs } from 'vue';
import type { ActionAttrs } from '../attrs/attrs';
import FilterChipBase from './FilterChipBase.vue';
import type { FilterChipAppProps, FilterChipEmits, FilterChipSlots } from './props';

// A filter chip in the expressive style. `class` and `style` dress the whole chip; every other
// attribute and listener belongs to the chip's toggle: the chip, or a `removable` chip's action.
defineOptions({ inheritAttrs: false });

const {
  elevated,
  value,
  menu,
  removable,
  color,
  density,
  disabled,
  softDisabled,
  locale,
  messages,
} = defineProps<FilterChipAppProps & /* @vue-ignore */ ActionAttrs>();
/**
 * Whether the filter is on, with `v-model`. The chip keeps it when it isn't bound. In a chip set
 * that keeps a selection, the set decides it for a chip with a `value`.
 */
const selected = defineModel<boolean>({ default: chipDefaults.selected });
/**
 * Whether a `menu` chip's menu is open, with `v-model:open`. The chip keeps it when it isn't bound.
 */
const open = defineModel<boolean>('open', { default: chipDefaults.open });
const emit = defineEmits<FilterChipEmits>();
const slots = defineSlots<FilterChipSlots>();

// Passed on from `useAttrs()`: given `$attrs` in the template, vue-tsc would type the base's own
// props, as `baseline`, as attributes an app may give this chip.
const attrs = useAttrs();
const passed = computed(
  () =>
    // `satisfies` fails the build if a prop added to FilterChipAppProps isn't passed on.
    ({
      elevated,
      value,
      menu,
      removable,
      color,
      density,
      disabled,
      softDisabled,
      locale,
      messages,
    }) satisfies Record<keyof FilterChipAppProps, unknown>,
);
</script>

<template>
  <FilterChipBase
    v-bind="{ ...attrs, ...passed }"
    v-model="selected"
    v-model:open="open"
    :baseline="false"
    @click="emit('click', $event)"
    @remove="emit('remove')"
  >
    <!-- Only the slots the app gives, as the base shows an icon where it has one -->
    <template v-for="(_, name) in slots" #[name]><slot :name /></template>
  </FilterChipBase>
</template>
