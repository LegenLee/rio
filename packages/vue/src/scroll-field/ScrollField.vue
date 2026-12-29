<script setup lang="ts" generic="T extends ScrollFieldValue">
import {
  attachScrollField,
  createScrollField,
  scrollFieldDefaults,
  type ScrollFieldProps,
  type ScrollFieldValue,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/scroll-field.css';
import { computed, mergeProps, ref, useAttrs, useId, useTemplateRef } from 'vue';
import { useFieldset } from '../fieldset/fieldset';
import { useLocale } from '../locale/locale';
import { type ModelModifiers, useValueModel } from '../model/model';
import { useAttached } from '../attach/attach';

export interface Props<T extends ScrollFieldValue> extends Omit<
  ScrollFieldProps,
  'value' | 'options' | 'format' | 'editing' | 'invalid'
> {
  /** The value in the middle, with `v-model`. */
  modelValue?: T;
  /** The values it takes, in order, in place of `min`, `max`, and `step`. */
  options?: readonly T[];
  /**
   * Writes a value. By default, a number is written in the language's digits, with at least two
   * of them, and text as it is.
   */
  format?: (value: T) => string;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
}

const {
  modelValue,
  locale,
  min,
  max,
  step,
  options,
  format,
  label,
  loop,
  size,
  name,
  color,
  disabled,
  softDisabled,
} = defineProps<Props<T>>();
defineEmits<{ 'update:modelValue': [value: T] }>();
const model = useValueModel(() => modelValue);
/**
 * Whether it takes typed text in place of scrolling, with `v-model:editing`. The field keeps it
 * when it isn't bound.
 */
const editing = defineModel<boolean>('editing', { default: scrollFieldDefaults.editing });
/**
 * Shows the value as incorrect, with `v-model:invalid`. The field sets it when typed text isn't one
 * of its values; the app can set it too, as for values that don't go together.
 */
const invalid = defineModel<boolean>('invalid', { default: scrollFieldDefaults.invalid });

const resolvedLocale = useLocale(() => locale);
// What attachScrollField reports: the item in the middle, and whether a scroll at once put it there
const center = ref<number>();
const centerAtOnce = ref(false);
const id = useId();
const attrs = useAttrs();
const root = useTemplateRef<HTMLDivElement>('root');
const fieldset = useFieldset(root, {
  element: () => root.value,
  attrs: () => mergeProps(field.parts.root(), attrs),
});
const field = createScrollField({
  // `satisfies` fails the build if a prop added to ScrollFieldProps is missing here.
  props: () =>
    ({
      value: model.value,
      min,
      max,
      step,
      options,
      // The field passes it only the values it takes, of the type the app binds.
      format: format as ((value: ScrollFieldValue) => string) | undefined,
      label,
      loop,
      size,
      editing: editing.value,
      invalid: invalid.value,
      locale: resolvedLocale.value,
      name,
      color,
      disabled,
      softDisabled,
    }) satisfies Record<keyof ScrollFieldProps, unknown>,
  id,
  center: () => center.value,
  centerAtOnce: () => centerAtOnce.value,
  fieldsetDisabled: fieldset.disabled,
  // One of the values it takes, which are the app's, of the type it binds
  onChange: (next) => (model.value = next as T),
  onEditingChange: (next) => (editing.value = next),
});
/** What each item is made from, once for a render */
const depsOf = computed(() => field.itemDeps());

const viewport = useTemplateRef<HTMLDivElement>('viewport');
const input = useTemplateRef<HTMLInputElement>('input');

useAttached(
  root,
  (element) =>
    attachScrollField(element, {
      field,
      viewport: () => viewport.value,
      input: () => input.value,
      onCenterChange(index, atOnce) {
        center.value = index;
        centerAtOnce.value = atOnce;
      },
      onChange: (next) => (model.value = next as T),
      onEditingChange: (next) => (editing.value = next),
      onInvalidChange: (next) => (invalid.value = next),
    }),
  {
    afterRender: (dom) => dom.sync(),
  },
);
</script>

<template>
  <div ref="root" v-bind="field.parts.root()" @keydown="field.handleKeydown">
    <div ref="viewport" v-bind="field.parts.viewport()">
      <!-- An item renders again only when what it is made from changes. -->
      <div
        v-for="item in field.items()"
        :key="item"
        v-memo="depsOf(item)"
        v-bind="field.parts.item(item)"
        @click="field.selectItem(item)"
      >
        {{ field.itemText(item) }}
      </div>
    </div>
    <input v-if="field.showsInput()" ref="input" v-bind="field.parts.input()" />
    <input v-bind="field.parts.hiddenInput()" />
  </div>
</template>
