<script setup lang="ts">
// A text field, as `RioTextField` and `RioBaselineTextField` render it, in the style `baseline`
// picks, and as the date pickers' field. Not exported.
import {
  attachTextField,
  createTextField,
  mergePartAttrs,
  type TextFieldFit,
  type TextFieldProps,
  type TextFieldValidation,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/text-field.css';
import { shallowRef, useAttrs, useId, useTemplateRef } from 'vue';
import { useComposingInput } from '../ime/composing';
import { useLocale, useMessages } from '../locale/locale';
import { useValueModel } from '../model/model';
import { useRestAttrs, type FieldAttrs } from '../attrs/attrs';
import { useAttached } from '../attach/attach';
import type { TextFieldAppProps, TextFieldEmits, TextFieldSlots } from './props';

// `class` and `style` dress the whole field; every other attribute, such as `type`, `name`,
// `placeholder`, or `autocomplete`, and every listener belongs to the input.
defineOptions({ inheritAttrs: false });

// No defaults here: core fills them in.
const {
  baseline,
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
} = defineProps<
  TextFieldAppProps<string | number> & {
    /** The baseline style, as `RioBaselineTextField` has it, rather than the expressive one */
    baseline?: boolean;
  } & /* @vue-ignore */ FieldAttrs
>();
defineEmits<TextFieldEmits<string | number>>();
const model = useValueModel(() => modelValue);
const slots = defineSlots<TextFieldSlots>();

const id = useId();
const attrs = useAttrs();
const text = useMessages(
  'textField',
  useLocale(() => locale),
  () => messages,
);
/** A growing field's text area, fitted to its text, as `attachTextField` reports it */
const fit = shallowRef<TextFieldFit>();
/** The browser's validation message, as `attachTextField` reports it */
const validation = shallowRef<TextFieldValidation>();
const field = createTextField({
  // `satisfies` fails the build if a prop added to TextFieldProps is missing here.
  props: () =>
    ({
      variant,
      label,
      value: String(model.value ?? ''),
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
    }) satisfies Record<keyof TextFieldProps, unknown>,
  content: () => ({ leadingIcon: !!slots['leading-icon'], trailingIcon: !!slots['trailing-icon'] }),
  id,
  // The app's own id stays the input's, for a <label for> or aria-labelledby of its own.
  appId: () => (typeof attrs.id === 'string' ? attrs.id : undefined),
  fit: () => fit.value,
  validation: () => validation.value,
  messages: () => text.value,
  baseline: () => baseline,
});

// The value follows the text as an IME composes it, where `v-model` alone would wait.
const { onComposition, onInput } = useComposingInput((next) => (model.value = next));

const container = useTemplateRef<HTMLElement>('container');
const input = useTemplateRef<HTMLInputElement | HTMLTextAreaElement>('input');
// After each render, a growing field fits its text again, and the validity is read again: the
// value, its lines, its rules, or the field itself may differ.
useAttached(
  container,
  (element) =>
    attachTextField(element, () => input.value, {
      growth: field.growth,
      onFitChange: (next) => (fit.value = next),
      validates: field.validates,
      onValidationChange: (next) => (validation.value = next),
    }),
  { afterRender: (dom) => dom.update() },
);
const rest = useRestAttrs();
</script>

<template>
  <div v-bind="field.parts.root()" :class="$attrs.class" :style="$attrs.style">
    <div v-bind="field.parts.frame()">
      <span v-if="field.showsOutline()" v-bind="field.parts.outline()">
        <span v-bind="field.parts.outlineStart()" />
        <span v-bind="field.parts.outlineNotch()">{{ field.labelText() }}</span>
        <span v-bind="field.parts.outlineEnd()" />
      </span>
      <label v-if="field.showsLabel()" v-bind="field.parts.label()">{{ field.labelText() }}</label>
      <div ref="container" v-bind="field.parts.container()">
        <span v-if="field.showsLeadingIcon()" v-bind="field.parts.leadingIcon()">
          <slot name="leading-icon" />
        </span>
        <div v-bind="field.parts.content()">
          <span v-if="field.showsPrefix()" v-bind="field.parts.prefix()">{{ prefix }}</span>
          <!-- v-model, which keeps the input as it is while an IME composes, and onInput -->
          <input
            v-if="field.singleLine()"
            ref="input"
            v-model="model"
            @compositionstart="onComposition"
            @compositionend="onComposition"
            @input="onInput"
            v-bind="mergePartAttrs(rest, field.parts.input())"
          />
          <textarea
            v-else
            ref="input"
            v-model="model"
            @compositionstart="onComposition"
            @compositionend="onComposition"
            @input="onInput"
            v-bind="mergePartAttrs(rest, field.parts.textarea())"
          />
          <span v-if="field.showsSuffix()" v-bind="field.parts.suffix()">{{ suffix }}</span>
        </div>
        <span v-if="field.showsTrailingIcon()" v-bind="field.parts.trailingIcon()">
          <slot name="trailing-icon" />
        </span>
      </div>
    </div>
    <div v-if="field.showsSupporting()" v-bind="field.parts.supporting()">
      <!-- A new element for the error text, so it arrives with its alert role. -->
      <span
        v-if="field.showsSupportingText()"
        :key="field.showsErrorText() ? 'error' : 'supporting'"
        v-bind="field.parts.supportingText()"
        >{{ field.supportingTextNow() }}</span
      >
      <span v-if="field.showsCounter()" v-bind="field.parts.counter()"
        ><span v-bind="field.parts.counterText()">{{ field.counterText() }}</span
        ><span v-bind="field.parts.counterLabel()">{{ field.counterLabel() }}</span></span
      >
    </div>
    <!-- A new element for each announcement, so it arrives as an alert. -->
    <span
      v-if="field.announces()"
      :key="field.announcementKey()"
      v-bind="field.parts.announcer()"
      >{{ field.announcementText() }}</span
    >
  </div>
</template>
