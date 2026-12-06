<script setup lang="ts" generic="T extends string | number">
import {
  attachTextField,
  createTextField,
  mergePartAttrs,
  type TextFieldDomHandle,
  type TextFieldFit,
  type TextFieldMessages,
  type TextFieldProps,
  type TextFieldValidation,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/text-field.css';
import {
  onBeforeUnmount,
  onMounted,
  onUpdated,
  shallowRef,
  useAttrs,
  useId,
  useTemplateRef,
} from 'vue';
import { useComposingInput } from '../ime/composing';
import { useLocale, useMessages } from '../locale/locale';
import { type ModelModifiers, useValueModel } from '../model/model';
import type { FieldAttrs } from '../attrs/attrs';

export interface Props<T extends string | number> extends Omit<TextFieldProps, 'value'> {
  /**
   * The text in the field, with `v-model`. With `type="number"` it is a number, as Vue's `v-model`
   * on an input makes it, or `''` once the field is emptied. Without one, the field starts empty.
   */
  modelValue?: T;
  /** A language tag for what the field says to assistive technology, as the counter's label */
  locale?: string;
  /** Replaces any of what the field says to assistive technology. */
  messages?: Partial<TextFieldMessages>;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
}

// `class` and `style` dress the whole field; every other attribute, such as `type`, `name`,
// `placeholder`, or `autocomplete`, and every listener belongs to the input.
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
} = defineProps<Props<T> & /* @vue-ignore */ FieldAttrs>();
defineEmits<{ 'update:modelValue': [value: T] }>();
const model = useValueModel(() => modelValue);
const slots = defineSlots<{
  /** An icon before the text, such as a search icon */
  'leading-icon'?: () => unknown;
  /** An icon or an icon button after the text, such as a clear button or an error icon */
  'trailing-icon'?: () => unknown;
}>();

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
      color,
      density,
      maxlength,
      required,
      disabled,
      readonly,
      validationMessages,
    }) satisfies Record<keyof TextFieldProps, unknown>,
  content: () => ({ leadingIcon: !!slots['leading-icon'], trailingIcon: !!slots['trailing-icon'] }),
  ids: {
    // The app's own id stays the input's, for a <label for> or aria-labelledby of its own.
    get input() {
      return typeof attrs.id === 'string' && attrs.id ? attrs.id : `${id}-input`;
    },
    prefix: `${id}-prefix`,
    suffix: `${id}-suffix`,
    supportingText: `${id}-supporting`,
    counter: `${id}-counter`,
  },
  fit: () => fit.value,
  validation: () => validation.value,
  messages: () => text.value,
});

// The value follows the text as an IME composes it, where `v-model` alone would wait.
const { onComposition, onInput } = useComposingInput((next) => (model.value = next as T));

const container = useTemplateRef<HTMLElement>('container');
const input = useTemplateRef<HTMLInputElement | HTMLTextAreaElement>('input');
let handle: TextFieldDomHandle | undefined;
onMounted(() => {
  handle = attachTextField(container.value!, () => input.value, {
    growth: field.growth,
    onFitChange: (next) => (fit.value = next),
    validates: field.validates,
    onValidationChange: (next) => (validation.value = next),
  });
});
// A growing field fits its text again, and the validity is read again: the value, its lines, its
// rules, or the field itself may differ.
onUpdated(() => handle?.update());
onBeforeUnmount(() => handle?.detach());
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
            v-bind="
              mergePartAttrs({ ...$attrs, class: undefined, style: undefined }, field.parts.input())
            "
          />
          <textarea
            v-else
            ref="input"
            v-model="model"
            @compositionstart="onComposition"
            @compositionend="onComposition"
            @input="onInput"
            v-bind="
              mergePartAttrs(
                { ...$attrs, class: undefined, style: undefined },
                field.parts.textarea(),
              )
            "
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
