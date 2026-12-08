<script setup lang="ts">
import {
  attachCheckable,
  createRadio,
  mergePartAttrs,
  type CheckableHandle,
  type RadioProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/ripple.css';
import '@rio-m3e/styles/radio.css';
import { inject, onBeforeUnmount, onMounted, onUpdated, useTemplateRef } from 'vue';
import { useRipple } from '../ripple/ripple';
import { radioGroupKey } from './context';
import type { ControlAttrs } from '../attrs/attrs';

// `class` and `style` dress the whole radio button; every other attribute, such as `id` or
// `aria-label`, and every listener belongs to the input.
defineOptions({ inheritAttrs: false });

// `selected` is for a radio button outside a group, which only shows it, as in a list item.
const { value, selected, color, density, disabled, softDisabled } = defineProps<
  RadioProps & /* @vue-ignore */ ControlAttrs
>();

const group = inject(radioGroupKey, undefined);
const radio = createRadio({
  // `satisfies` fails the build if a prop added to RadioProps is missing here.
  props: () =>
    ({ value, selected, color, density, disabled, softDisabled }) satisfies Record<
      keyof RadioProps,
      unknown
    >,
  group: () => group,
});

const input = useTemplateRef<HTMLInputElement>('input');
const state = useTemplateRef<HTMLSpanElement>('state');
useRipple(input, state);
let checkable: CheckableHandle | undefined;
onMounted(() => {
  checkable = attachCheckable(input.value!, {
    checked: radio.selected,
    blocked: radio.blocked,
    onChange(checked) {
      radio.handleChange(checked);
      // Outside a group nothing changes the state, so the input goes back to it.
      if (!group) checkable?.sync();
    },
  });
});
onUpdated(() => checkable?.sync());
onBeforeUnmount(() => checkable?.detach());
</script>

<template>
  <span v-bind="radio.parts.root()" :class="$attrs.class" :style="$attrs.style">
    <input
      ref="input"
      v-bind="
        mergePartAttrs({ ...$attrs, class: undefined, style: undefined }, radio.parts.input())
      "
    />
    <span ref="state" v-bind="radio.parts.state()" />
    <span v-bind="radio.parts.icon()" />
  </span>
</template>
