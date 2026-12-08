<script setup lang="ts">
import {
  attachCheckable,
  createCheckbox,
  mergePartAttrs,
  type CheckableHandle,
  type CheckboxProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/ripple.css';
import '@rio-m3e/styles/checkbox.css';
import { nextTick, onBeforeUnmount, onMounted, onUpdated, useTemplateRef } from 'vue';
import type { ControlAttrs } from '../attrs/attrs';
import { type ModelModifiers, useValueModel } from '../model/model';
import { useRipple } from '../ripple/ripple';

// `class` and `style` dress the whole checkbox; every other attribute, such as `id`, `name`,
// `value`, or `aria-label`, and every listener belongs to the input.
defineOptions({ inheritAttrs: false });

const { indeterminate, error, color, density, disabled, softDisabled, modelValue } = defineProps<
  Omit<CheckboxProps, 'selected'> & {
    /**
     * Whether the checkbox is checked, with `v-model`. The checkbox keeps it when it isn't bound.
     */
    modelValue?: boolean;
    /** The modifiers given to `v-model` */
    modelModifiers?: ModelModifiers;
  } & /* @vue-ignore */ ControlAttrs
>();
// Declared here, not with `defineModel`: a press on an indeterminate checkbox reports checked even
// when it was, which the model, reporting only changes, wouldn't.
const emit = defineEmits<{ 'update:modelValue': [selected: boolean] }>();
const model = useValueModel(() => modelValue);
const selected = () => !!model.value;

const checkbox = createCheckbox({
  // `satisfies` fails the build if a prop added to CheckboxProps is missing here.
  props: () =>
    ({
      selected: selected(),
      indeterminate,
      error,
      color,
      density,
      disabled,
      softDisabled,
    }) satisfies Record<keyof CheckboxProps, unknown>,
  onChange(next) {
    // Reported even when it is the value bound already, as checking an indeterminate one is
    if (next === selected()) emit('update:modelValue', next);
    else model.value = next;
    // The input shows the checkbox's state again: an app that binds it may not have followed.
    void nextTick(() => checkable?.sync());
  },
});

const input = useTemplateRef<HTMLInputElement>('input');
const state = useTemplateRef<HTMLSpanElement>('state');
useRipple(input, state);
let checkable: CheckableHandle | undefined;
onMounted(() => {
  checkable = attachCheckable(input.value!, {
    checked: selected,
    indeterminate: () => !!indeterminate,
    blocked: checkbox.blocked,
    onChange: checkbox.handleChange,
  });
});
onUpdated(() => checkable?.sync());
onBeforeUnmount(() => checkable?.detach());
</script>

<template>
  <span v-bind="checkbox.parts.root()" :class="$attrs.class" :style="$attrs.style">
    <input
      ref="input"
      v-bind="
        mergePartAttrs({ ...$attrs, class: undefined, style: undefined }, checkbox.parts.input())
      "
    />
    <span ref="state" v-bind="checkbox.parts.state()" />
    <span v-bind="checkbox.parts.container()">
      <span v-bind="checkbox.parts.icon()" />
    </span>
  </span>
</template>
