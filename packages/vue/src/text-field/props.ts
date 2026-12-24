import type { TextFieldMessages, TextFieldProps } from '@rio-m3e/core';
import type { ModelModifiers } from '../model/model';

/** What an app gives a text field, in either style */
export interface TextFieldAppProps<T extends string | number> extends Omit<
  TextFieldProps,
  'value'
> {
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

/** A text field's event, in either style */
export interface TextFieldEmits<T extends string | number> {
  'update:modelValue': [value: T];
}

/** A text field's slots, in either style */
export interface TextFieldSlots {
  /** An icon before the text, such as a search icon */
  'leading-icon'?: () => unknown;
  /** An icon or an icon button after the text, such as a clear button or an error icon */
  'trailing-icon'?: () => unknown;
}
