import { accentVars, type AccentColor } from '../accent/accent';
import { densityVars, type Density } from '../density/density';
import { formatMessage, type TextFieldMessages } from '../locale/messages';
import { partStyle, px } from '../utils/style';
import type { PartAttrs, PartNode } from '../parts';
import { resolveProps } from '../utils/object';

/** M3 text field variants: the same field, with a filled container or an outline. */
export const TEXT_FIELD_VARIANTS = ['filled', 'outlined'] as const;
export type TextFieldVariant = (typeof TEXT_FIELD_VARIANTS)[number];

export interface TextFieldProps {
  /** Defaults to `'filled'`. */
  variant?: TextFieldVariant;
  /** Names the field. It rests inside the field while it is empty, and moves to the top. */
  label?: string;
  // The adapter owns it.
  /** The text in the field */
  value?: string;
  /**
   * A text area: several lines, at a fixed height that scrolls, instead of one line. With `grow`,
   * a multi-line field, which grows with its text.
   */
  multiline?: boolean;
  /**
   * How many lines a text area shows, 3 by default; for a growing field, the fewest, 1 by default,
   * so that it starts as high as a single line.
   */
  rows?: number;
  /** With `multiline`, the field grows with its text from `rows` lines. Defaults to false. */
  grow?: boolean;
  /** With `grow`, the most lines it grows to; past them, it scrolls. None by default. */
  maxRows?: number;
  /** Text before the input, such as a currency symbol */
  prefix?: string;
  /** Text after the input, such as a unit or an email domain */
  suffix?: string;
  /** Text below the field, about what to enter */
  supportingText?: string;
  /** Shows the field in the error color, and marks the input invalid. */
  error?: boolean;
  /**
   * Takes the supporting text's place while `error` is set, and is announced. It comes before the
   * browser's validation message.
   */
  errorText?: string;
  /**
   * Keeps the line below the field while it is empty, so an error, a supporting text, or the
   * counter that comes doesn't move what is below: room for one line. Defaults to false.
   */
  reserveSpace?: boolean;
  /**
   * The theme color it takes in place of primary while focused: `'secondary'`, `'tertiary'`, or a
   * static color of the theme. Without it, primary. `error` comes before it.
   */
  color?: AccentColor;
  /**
   * Density, 0 to -3: each step takes 4px off the container's height, 2px above the text and 2px
   * below; a field with its label inside, as every one with a label but a baseline outlined one,
   * stops at -1. Without it, the density around it (`--rio-density`).
   */
  density?: Density;
  /** The most characters the input takes. It also shows a counter below the field. */
  maxlength?: number;
  /** The input asks for a value; the label ends with an asterisk. */
  required?: boolean;
  disabled?: boolean;
  /** The text can be read and selected, but not changed. */
  readonly?: boolean;
  /**
   * Shows the browser's validation messages, for the input's own rules, as the error text, in
   * place of the browser's bubble. Defaults to true.
   */
  validationMessages?: boolean;
}

export const textFieldDefaults = {
  variant: 'filled',
  value: '',
  multiline: false,
  rows: 3,
  grow: false,
  error: false,
  reserveSpace: false,
  required: false,
  disabled: false,
  readonly: false,
  validationMessages: true,
} satisfies Omit<
  Required<TextFieldProps>,
  | 'label'
  | 'maxRows'
  | 'prefix'
  | 'suffix'
  | 'supportingText'
  | 'errorText'
  | 'color'
  | 'density'
  | 'maxlength'
>;

/** The browser's validation message a field shows, as `attachTextField` reports it */
export interface TextFieldValidation {
  /** The message, which the field shows as its error */
  message: string;
  /**
   * The last time it was announced: the text then, and a count that tells one announcement from
   * the next, so the same text can be announced again
   */
  announcement?: { text: string; count: number };
}

/** What the adapter has to put in the field, which only the adapter can see. */
export interface TextFieldContent {
  leadingIcon: boolean;
  trailingIcon: boolean;
}

export interface TextFieldOptions {
  props: () => TextFieldProps;
  /** Without it, the field has no icons. */
  content?: () => TextFieldContent;
  /** An id unique in the document, from which the ids of its parts are made */
  id: string;
  /** The app's own id for the input, which stays its id, for a `<label for>` of its own */
  appId?: () => string | undefined;
  /** A growing field's text area, fitted to its text, as `attachTextField` reports it */
  fit?: () => TextFieldFit | undefined;
  /**
   * The browser's validation message the field shows, as `attachTextField` reports it: the field
   * is in error while there is one, and it is the error text unless the app gives its own.
   */
  validation?: () => TextFieldValidation | undefined;
  /** What the field says to assistive technology */
  messages: () => TextFieldMessages;
  /**
   * The baseline style, from before M3 Expressive, as the adapter's baseline text field has it: the
   * root carries `data-baseline`. Without it, the expressive style.
   */
  baseline?: () => boolean;
}

/** The text field's markup, part by part. `textFieldSkeleton` says how the adapter nests them. */
export interface TextFieldParts {
  root: () => PartAttrs;
  /**
   * The field's box: the label over the container, the fill, and the outline. A baseline outlined
   * field's label, at the top, reaches past the container, which a text area clips so it can be
   * resized.
   */
  frame: () => PartAttrs;
  /**
   * The 56px box, less with density, with a baseline filled field's active indicator. A text
   * area's can be made taller.
   */
  container: () => PartAttrs;
  /** A baseline outlined field's outline, in three pieces around the gap the label rests in. */
  outline: () => PartAttrs;
  outlineStart: () => PartAttrs;
  /** Holds a copy of the label text at its top size, which sizes the gap. */
  outlineNotch: () => PartAttrs;
  outlineEnd: () => PartAttrs;
  /** The `<label>` for the input. Holds `labelText()`. */
  label: () => PartAttrs;
  leadingIcon: () => PartAttrs;
  /** The prefix, the input, and the suffix */
  content: () => PartAttrs;
  prefix: () => PartAttrs;
  /** The native `<input>`, for a single line */
  input: () => PartAttrs;
  /** The native `<textarea>`, for several lines */
  textarea: () => PartAttrs;
  suffix: () => PartAttrs;
  trailingIcon: () => PartAttrs;
  /**
   * The line below the field: the supporting or error text, and the counter. Empty with neither,
   * where `reserveSpace` keeps it.
   */
  supporting: () => PartAttrs;
  /** Holds `supportingTextNow()`. */
  supportingText: () => PartAttrs;
  /** Holds the counter's text and its label; the input's description */
  counter: () => PartAttrs;
  /** Holds `counterText()`, hidden from assistive technology */
  counterText: () => PartAttrs;
  /** Holds `counterLabel()`, for assistive technology only */
  counterLabel: () => PartAttrs;
  /**
   * Announces the browser's validation message, for assistive technology only: an alert holding
   * `announcementText()`, rendered anew for each `announcementKey()`
   */
  announcer: () => PartAttrs;
}

type TextFieldWhen =
  | 'showsOutline'
  | 'showsLeadingIcon'
  | 'showsLabel'
  | 'showsPrefix'
  | 'singleLine'
  | 'multiline'
  | 'showsSuffix'
  | 'showsTrailingIcon'
  | 'showsSupporting'
  | 'showsSupportingText'
  | 'showsCounter'
  | 'announces';

/** The field's frame, with its outline, label, and container, over the supporting text */
export const textFieldSkeleton: PartNode<keyof TextFieldParts, TextFieldWhen> = {
  part: 'root',
  tag: 'div',
  children: [
    {
      part: 'frame',
      tag: 'div',
      children: [
        {
          part: 'outline',
          tag: 'span',
          when: 'showsOutline',
          children: [
            { part: 'outlineStart', tag: 'span' },
            { part: 'outlineNotch', tag: 'span', content: true },
            { part: 'outlineEnd', tag: 'span' },
          ],
        },
        { part: 'label', tag: 'label', when: 'showsLabel', content: true },
        {
          part: 'container',
          tag: 'div',
          children: [
            { part: 'leadingIcon', tag: 'span', when: 'showsLeadingIcon', content: true },
            {
              part: 'content',
              tag: 'div',
              children: [
                { part: 'prefix', tag: 'span', when: 'showsPrefix', content: true },
                { part: 'input', tag: 'input', when: 'singleLine' },
                { part: 'textarea', tag: 'textarea', when: 'multiline' },
                { part: 'suffix', tag: 'span', when: 'showsSuffix', content: true },
              ],
            },
            { part: 'trailingIcon', tag: 'span', when: 'showsTrailingIcon', content: true },
          ],
        },
      ],
    },
    {
      part: 'supporting',
      tag: 'div',
      when: 'showsSupporting',
      children: [
        { part: 'supportingText', tag: 'span', when: 'showsSupportingText', content: true },
        {
          part: 'counter',
          tag: 'span',
          when: 'showsCounter',
          children: [
            { part: 'counterText', tag: 'span', content: true },
            { part: 'counterLabel', tag: 'span', content: true },
          ],
        },
      ],
    },
    { part: 'announcer', tag: 'span', when: 'announces', content: true },
  ],
};

export interface TextFieldApi extends Record<TextFieldWhen, () => boolean> {
  parts: TextFieldParts;
  /** The label, with an asterisk when the field is required */
  labelText: () => string;
  /**
   * The error text while in error and there is one, or else the browser's validation message, or
   * else the supporting text
   */
  supportingTextNow: () => string;
  /**
   * Whether the supporting text part holds an error now: the app's, as an alert, or the browser's
   * validation message
   */
  showsErrorText: () => boolean;
  /** Characters used and the most allowed, such as `12 / 20` */
  counterText: () => string;
  /** The counter as assistive technology reads it, such as "Character count: 12 of 20" */
  counterLabel: () => string;
  /** The validation message as last announced */
  announcementText: () => string;
  /** Tells one announcement from the next: the adapter renders the announcer anew for each. */
  announcementKey: () => number;
  /** Whether the browser's validation messages show, for `attachTextField` */
  validates: () => boolean;
  /** For a growing field, the fewest and the most lines it takes, for `attachTextField` */
  growth: () => TextFieldGrowth | undefined;
}

/** The lines a growing field takes: from `rows` up to `maxRows`, or without end */
export interface TextFieldGrowth {
  rows: number;
  maxRows: number | undefined;
}

/** A growing field's text area, fitted to its text, as `attachTextField` measures it */
export interface TextFieldFit {
  /** Its height, in px */
  height: number;
  /** Whether its text goes past its most lines, and scrolls */
  scrolls: boolean;
}

const NO_CONTENT: TextFieldContent = { leadingIcon: false, trailingIcon: false };

/** A text field's parts that only carry their class, as a select's field takes them too */
export const textFieldFrameParts = {
  frame: () => ({ class: 'rio-text-field__frame' }),
  outline: () => ({ class: 'rio-text-field__outline', 'aria-hidden': 'true' }),
  outlineStart: () => ({ class: 'rio-text-field__outline-start' }),
  outlineNotch: () => ({ class: 'rio-text-field__outline-notch' }),
  outlineEnd: () => ({ class: 'rio-text-field__outline-end' }),
  leadingIcon: () => ({ class: 'rio-text-field__leading-icon' }),
  content: () => ({ class: 'rio-text-field__content' }),
  supporting: () => ({ class: 'rio-text-field__supporting' }),
} satisfies Partial<TextFieldParts>;

/** A text field: its parts, its decisions, and the texts it shows */
export function createTextField(options: TextFieldOptions): TextFieldApi {
  const props = () => resolveProps(textFieldDefaults, options.props());
  const content = () => options.content?.() ?? NO_CONTENT;
  const ids = {
    get input() {
      return options.appId?.() || `${options.id}-input`;
    },
    prefix: `${options.id}-prefix`,
    suffix: `${options.id}-suffix`,
    supportingText: `${options.id}-supporting`,
    counter: `${options.id}-counter`,
  };

  const showsLabel = () => !!props().label;
  const showsPrefix = () => !!props().prefix;
  const showsSuffix = () => !!props().suffix;
  const showsCounter = () => (props().maxlength ?? -1) >= 0;
  const validation = () =>
    props().validationMessages && options.validation?.()?.message
      ? options.validation()
      : undefined;
  const invalid = () => props().error || !!validation();
  const baseline = () => !!options.baseline?.();
  /** The app's error text, while in error */
  const appError = () => (props().error && props().errorText) || undefined;
  /** The app's error text while in error, or else the browser's validation message */
  const errorTextNow = () => appError() ?? validation()?.message;
  const showingError = () => errorTextNow() !== undefined;
  const supportingTextNow = () => errorTextNow() ?? props().supportingText ?? '';
  const showsSupportingText = () => supportingTextNow() !== '';
  const showsSupporting = () => showsSupportingText() || showsCounter() || props().reserveSpace;

  const labelText = () => `${props().label ?? ''}${props().required ? '*' : ''}`;

  const grows = () => props().multiline && props().grow;
  /** A text area's lines, or a growing field's fewest: one by default, as a single line's height */
  const rows = () => (grows() && options.props().rows === undefined ? 1 : props().rows);

  const control = (): PartAttrs => {
    const p = props();
    const describedBy = [
      showsPrefix() && ids.prefix,
      showsSuffix() && ids.suffix,
      showsSupportingText() && ids.supportingText,
      showsCounter() && ids.counter,
    ].filter(Boolean);
    return {
      class: 'rio-text-field__input',
      id: ids.input,
      disabled: p.disabled ? '' : undefined,
      readonly: p.readonly ? '' : undefined,
      required: p.required ? '' : undefined,
      maxlength: showsCounter() ? String(p.maxlength) : undefined,
      'aria-invalid': invalid() ? 'true' : undefined,
      'aria-describedby': describedBy.length ? describedBy.join(' ') : undefined,
    };
  };

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-text-field',
          'data-variant': p.variant,
          'data-baseline': baseline() ? '' : undefined,
          'data-populated': p.value !== '' ? '' : undefined,
          'data-label': showsLabel() ? '' : undefined,
          'data-leading-icon': content().leadingIcon ? '' : undefined,
          'data-trailing-icon': content().trailingIcon ? '' : undefined,
          'data-multiline': p.multiline ? '' : undefined,
          'data-grow': grows() ? '' : undefined,
          'data-error': invalid() ? '' : undefined,
          'data-disabled': p.disabled ? '' : undefined,
          style: partStyle({ ...accentVars(p.color), ...densityVars(p.density) }),
        };
      },
      ...textFieldFrameParts,
      container: () => {
        const p = props();
        return {
          class: 'rio-text-field__container',
          // A text area's least height, which the stylesheet works out from its rows
          style: partStyle({ '--rio-text-field-rows': p.multiline ? rows() : undefined }),
        };
      },
      label: () => ({ class: 'rio-text-field__label', for: ids.input }),
      prefix: () => ({ class: 'rio-text-field__prefix', id: ids.prefix }),
      input: control,
      textarea: () => {
        const fit = grows() ? options.fit?.() : undefined;
        return {
          ...control(),
          rows: String(rows()),
          'data-scrolls': fit?.scrolls ? '' : undefined,
          style: partStyle({
            '--rio-text-field-text-height': px(fit?.height),
          }),
        };
      },
      suffix: () => ({ class: 'rio-text-field__suffix', id: ids.suffix }),
      trailingIcon: () => ({ class: 'rio-text-field__trailing-icon' }),
      supportingText: () => ({
        class: 'rio-text-field__supporting-text',
        id: ids.supportingText,
        // The app's error is announced as it appears; the browser's, by the announcer.
        role: appError() !== undefined ? 'alert' : undefined,
      }),
      counter: () => ({ class: 'rio-text-field__counter', id: ids.counter }),
      counterText: () => ({ class: 'rio-text-field__counter-text', 'aria-hidden': 'true' }),
      counterLabel: () => ({ class: 'rio-text-field__counter-label' }),
      announcer: () => ({ class: 'rio-text-field__announcer', role: 'alert' }),
    },
    showsOutline: () => baseline() && props().variant === 'outlined',
    showsLeadingIcon: () => content().leadingIcon,
    showsLabel,
    showsPrefix,
    singleLine: () => !props().multiline,
    multiline: () => props().multiline,
    showsSuffix,
    showsTrailingIcon: () => content().trailingIcon,
    showsSupporting,
    showsSupportingText,
    showsCounter,
    announces: () => appError() === undefined && !!validation()?.announcement,
    labelText,
    supportingTextNow,
    showsErrorText: showingError,
    counterText: () => `${props().value.length} / ${props().maxlength}`,
    counterLabel: () =>
      formatMessage(options.messages().counter, {
        count: String(props().value.length),
        max: String(props().maxlength),
      }),
    announcementText: () => validation()?.announcement?.text ?? '',
    announcementKey: () => validation()?.announcement?.count ?? 0,
    validates: () => props().validationMessages,
    growth: () => {
      if (!grows()) return undefined;
      const maxRows = props().maxRows;
      return {
        rows: rows(),
        maxRows: maxRows === undefined ? undefined : Math.max(maxRows, rows()),
      };
    },
  };
}
