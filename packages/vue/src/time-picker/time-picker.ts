import {
  attachTimePicker,
  createTimePicker,
  initialTimePickerState,
  type TimePickerDomHandle,
  type TimePickerMessages,
  type TimePickerOptions,
  type TimePickerProps,
  type TimePickerState,
} from '@rio-m3e/core';
import { onBeforeUnmount, onMounted, reactive, useId, watch, type Ref, type ShallowRef } from 'vue';
import { useLocale, useMessages } from '../locale/locale';

/** What an app gives a time picker besides the props core reads */
export interface TimePickerAppProps {
  /** A language tag. Without it, the one provided, or the document's, or the browser's. */
  locale?: string;
  /** Replaces any of the text the picker shows. */
  messages?: Partial<TimePickerMessages>;
}

/** Every prop of the three time pickers: the inline ones don't take the dialog's own. */
export type TimePickerVueProps = Omit<TimePickerProps, 'value' | 'open' | 'locale'> &
  TimePickerAppProps;

/**
 * A time picker, as `RioTimeInput`, `RioTimeScroll`, and `RioTimePickerDialog` share it: its
 * language and text, its state, its core API, which starts from the value as it opens or as the
 * value changes, and the dial's and the AM and PM buttons' behavior on `root`.
 */
export function useTimePicker(
  variant: TimePickerOptions['variant'],
  options: {
    props: () => TimePickerVueProps;
    /** The time, `v-model`'s */
    model: Ref<string | undefined>;
    /** The dialog's `open` */
    open?: Ref<boolean>;
    /** The dialog's: whether its content still shows, closed, until the closing motion ends */
    shown?: () => boolean;
    root: Readonly<ShallowRef<HTMLElement | null>>;
  },
) {
  const { model, open } = options;
  const resolvedLocale = useLocale(() => options.props().locale);
  const text = useMessages('timePicker', resolvedLocale, () => options.props().messages);
  const state = reactive<TimePickerState>({
    ...initialTimePickerState(model.value),
    ...(variant === 'inline' ? { mode: 'input' as const } : {}),
  });
  const picker = createTimePicker({
    variant,
    // `satisfies` fails the build if a prop added to TimePickerProps is missing here.
    props: () => {
      const p = options.props();
      return {
        value: model.value,
        open: open?.value,
        locale: resolvedLocale.value,
        hourCycle: p.hourCycle,
        color: p.color,
        layout: p.layout,
        picker: p.picker,
        initialMode: p.initialMode,
      } satisfies Record<keyof TimePickerProps, unknown>;
    },
    messages: () => text.value,
    state: () => state,
    id: useId(),
    onChange: (next) => (model.value = next),
    onOpenChange: open && ((next) => (open.value = next)),
    onStateChange: (next) => Object.assign(state, next),
    shown: options.shown,
  });
  if (open) {
    // Each opening starts from the value.
    if (open.value) picker.opened();
    watch(open, (next) => {
      if (next) picker.opened();
    });
  } else {
    picker.valueChanged();
    watch([model, resolvedLocale, () => options.props().hourCycle], () => picker.valueChanged());
  }

  let handle: TimePickerDomHandle | undefined;
  onMounted(() => {
    handle = attachTimePicker(options.root.value!, {
      selection: () => state.selection,
      hourCycle: picker.hourCycle,
      onPick: picker.dialPick,
      onPeriod: picker.selectPeriod,
      onHoveredChange: picker.hover,
    });
  });
  // The dial and the fields render in TimePickerBody, so this follows the state, not the picker's
  // updates.
  watch(state, () => handle?.sync(), { flush: 'post' });
  onBeforeUnmount(() => handle?.detach());

  return { picker, state };
}
