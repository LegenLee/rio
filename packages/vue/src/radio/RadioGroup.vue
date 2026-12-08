<script setup lang="ts" generic="T extends RadioValue">
import {
  attachRadioGroup,
  createRadioGroup,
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

export interface Props<T extends RadioValue> extends Omit<RadioGroupProps, 'selected'> {
  /** The selected radio button's value, with `v-model`. */
  modelValue?: T;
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
    ({
      label,
      color,
      density,
      disabled,
      selected: model.value,
      name,
    }) satisfies Record<keyof RadioGroupProps, unknown>,
  id: useId(),
  // Each radio button's value is the app's, one of the type it binds.
  onChange: (value) => (model.value = value as T),
});
provide(radioGroupKey, group);

const root = useTemplateRef<HTMLElement>('root');
let handle: RadioGroupDomHandle | undefined;
onMounted(
  () => (handle = attachRadioGroup(root.value!, { name: group.name, selected: group.selected })),
);
onBeforeUnmount(() => handle?.detach());
// A change unchecks one input and checks another, and the app may not follow, or the radio button
// may be blocked: once the change is handled, or the app changed the selection itself, every input
// shows the selection again.
const sync = () => void nextTick(() => handle?.sync());
watch(model, sync);
</script>

<template>
  <div ref="root" v-bind="group.parts.root()" @change="sync">
    <slot />
  </div>
</template>
