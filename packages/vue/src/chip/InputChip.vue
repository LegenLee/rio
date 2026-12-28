<script setup lang="ts">
import { chipDefaults } from '@rio-m3e/core';
import { computed, useAttrs } from 'vue';
import type { ActionAttrs } from '../attrs/attrs';
import InputChipBase from './InputChipBase.vue';
import type { InputChipAppProps, InputChipEmits, InputChipSlots } from './props';

// An input chip in the expressive style. `class` and `style` dress the whole chip; every other
// attribute, such as `aria-describedby`, and every listener belongs to the chip's action, or to the
// chip on a `removeOnly` one.
defineOptions({ inheritAttrs: false });

const { removeOnly, toggle, value, color, density, disabled, softDisabled, locale, messages } =
  defineProps<InputChipAppProps & /* @vue-ignore */ ActionAttrs>();
/**
 * Whether a `toggle` chip is selected, with `v-model`. The chip keeps it when it isn't bound. In a
 * chip set that keeps a selection, the set decides it for a chip with a `value`.
 */
const selected = defineModel<boolean>({ default: chipDefaults.selected });
const emit = defineEmits<InputChipEmits>();
const slots = defineSlots<InputChipSlots>();

// Passed on from `useAttrs()`: given `$attrs` in the template, vue-tsc would type the base's own
// props, as `baseline`, as attributes an app may give this chip.
const attrs = useAttrs();
const passed = computed(
  () =>
    // `satisfies` fails the build if a prop added to InputChipAppProps isn't passed on.
    ({
      removeOnly,
      toggle,
      value,
      color,
      density,
      disabled,
      softDisabled,
      locale,
      messages,
    }) satisfies Record<keyof InputChipAppProps, unknown>,
);
</script>

<template>
  <InputChipBase
    v-bind="{ ...attrs, ...passed }"
    v-model="selected"
    :baseline="false"
    @click="emit('click', $event)"
    @remove="emit('remove')"
  >
    <!-- Only the slots the app gives, as the base shows an icon or an avatar where it has one -->
    <template v-for="(_, name) in slots" #[name]><slot :name /></template>
  </InputChipBase>
</template>
