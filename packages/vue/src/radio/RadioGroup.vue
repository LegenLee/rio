<script setup lang="ts" generic="T extends RadioValue">
import {
  attachRadioGroup,
  createRadioGroup,
  type CheckableHandle,
  type RadioGroupDomHandle,
  type RadioGroupProps,
  type RadioValue,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/radio.css';
import { nextTick, onBeforeUnmount, onMounted, provide, useId, useTemplateRef, watch } from 'vue';
import { radioGroupKey } from './context';
import { type ModelModifiers, useValueModel } from '../model/model';

export interface Props<T extends RadioValue> extends RadioGroupProps {
  /** The selected radio button's value, with `v-model`. */
  modelValue?: T;
  /** The `name` the radio buttons submit their value under. Defaults to a unique one. */
  name?: string;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
}

const { label, color, density, disabled, name, modelValue } = defineProps<Props<T>>();
defineEmits<{ 'update:modelValue': [value: T] }>();
const model = useValueModel(() => modelValue);
defineSlots<{
  /** `RioRadio`s, each in a `<label>` with its text */
  default?: () => unknown;
}>();

const group = createRadioGroup({
  // `satisfies` fails the build if a prop added to RadioGroupProps is missing here.
  props: () =>
    ({ label, color, density, disabled }) satisfies Record<keyof RadioGroupProps, unknown>,
});

const id = useId();
const inputs = new Set<CheckableHandle>();
// A change unchecks one input and checks another, and the app may not follow, or the radio button
// may be blocked: every input shows the selection again once the change has been handled.
const resync = () => void nextTick(() => inputs.forEach((input) => input.sync()));
// The app may change the selection itself.
watch(model, resync);

provide(radioGroupKey, {
  name: () => name ?? `${id}-radio`,
  disabled: group.disabled,
  isSelected: (value) => model.value === value,
  // Each radio button's value is the app's, one of the type it binds.
  select: (value) => (model.value = value as T),
  register(input) {
    inputs.add(input);
    return () => inputs.delete(input);
  },
});

const root = useTemplateRef<HTMLElement>('root');
let handle: RadioGroupDomHandle | undefined;
onMounted(() => (handle = attachRadioGroup(root.value!)));
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <div ref="root" v-bind="group.parts.root()" @change="resync">
    <slot />
  </div>
</template>
