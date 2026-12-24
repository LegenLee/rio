<script setup lang="ts" generic="T extends string | number">
import { computed, useAttrs } from 'vue';
import type { FieldAttrs } from '../attrs/attrs';
import { useValueModel } from '../model/model';
import TextFieldBase from './TextFieldBase.vue';
import type { TextFieldAppProps, TextFieldEmits, TextFieldSlots } from './props';

// A text field in the expressive style. `class` and `style` dress the whole field; every other
// attribute, such as `type`, `name`, `placeholder`, or `autocomplete`, and every listener belongs
// to the input.
defineOptions({ inheritAttrs: false });

// No defaults here: core fills them in.
const {
  variant,
  label,
  multiline,
  rows,
  grow,
  maxRows,
  prefix,
  suffix,
  supportingText,
  error,
  errorText,
  reserveSpace,
  color,
  density,
  maxlength,
  required,
  disabled,
  readonly,
  // Absent, Vue would make it false; core's default is true.
  validationMessages = undefined,
  locale,
  messages,
  modelValue,
} = defineProps<TextFieldAppProps<T> & /* @vue-ignore */ FieldAttrs>();
defineEmits<TextFieldEmits<T>>();
const model = useValueModel(() => modelValue);
const slots = defineSlots<TextFieldSlots>();

// Passed on from `useAttrs()`: given `$attrs` in the template, vue-tsc would type the base's own
// props, as `baseline`, as attributes an app may give this field.
const attrs = useAttrs();
const passed = computed(
  () =>
    // `satisfies` fails the build if a prop added to TextFieldAppProps isn't passed on. This
    // component keeps the model, and applies its modifiers as it reports it.
    ({
      variant,
      label,
      multiline,
      rows,
      grow,
      maxRows,
      prefix,
      suffix,
      supportingText,
      error,
      errorText,
      reserveSpace,
      color,
      density,
      maxlength,
      required,
      disabled,
      readonly,
      validationMessages,
      locale,
      messages,
    }) satisfies Record<
      Exclude<keyof TextFieldAppProps<T>, 'modelValue' | 'modelModifiers'>,
      unknown
    >,
);
</script>

<template>
  <TextFieldBase
    v-bind="{ ...attrs, ...passed }"
    :baseline="false"
    :model-value="model"
    @update:model-value="(value: string | number) => (model = value as T)"
  >
    <!-- Only the slots the app gives, as the base lays out for an icon where it has one -->
    <template v-for="(_, name) in slots" #[name]><slot :name /></template>
  </TextFieldBase>
</template>
