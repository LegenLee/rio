<script setup lang="ts">
import {
  type AccentColor,
  attachTimePicker,
  createTimePicker,
  initialTimePickerState,
  type HourCycle,
  type TimePickerDomHandle,
  type TimePickerMessages,
  type TimePickerState,
  type TimePickerProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/base/touch-target.css';
import '@rio-m3e/styles/time-picker.css';
import { onBeforeUnmount, onMounted, reactive, useId, useTemplateRef, watch } from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import { useLocale, useMessages } from '../locale/locale';
import TimePickerBody from './TimePickerBody.vue';
import RioIcon from '../icon/Icon.vue';

const { locale, messages, hourCycle, color } = defineProps<{
  /** A language tag. Without it, the one provided, or the document's, or the browser's. */
  locale?: string;
  /** Overrides the language's clock: 12 hours with AM and PM, or 24. */
  hourCycle?: HourCycle;
  /** Replaces any of the text the picker shows. */
  messages?: Partial<TimePickerMessages>;
  /**
   * The theme color it takes in place of the spec's accents: `'secondary'`, `'tertiary'`,
   * `'error'`, or a static color of the theme. Its buttons take it too.
   */
  color?: AccentColor;
}>();
/** The time, `HH:MM` on a 24-hour clock, with `v-model`. */
const model = defineModel<string | undefined>();
defineSlots<{
  /**
   * The mode button's icon on the scroll fields, which switches to the text input. Without one, the
   * `keyboard` icon registered with `createRio`.
   */
  'keyboard-icon'?: () => unknown;
  /**
   * The mode button's icon in the text input, which switches back to the scroll fields. Without
   * one, the `swipe` icon registered with `createRio`.
   */
  'swipe-icon'?: () => unknown;
}>();

const resolvedLocale = useLocale(() => locale);
const text = useMessages('timePicker', resolvedLocale, () => messages);
const state = reactive<TimePickerState>(initialTimePickerState(model.value));
const id = useId();
const picker = createTimePicker({
  variant: 'scroll',
  // `satisfies` fails the build if a prop added to TimePickerProps is missing here.
  props: () =>
    ({
      value: model.value,
      locale: resolvedLocale.value,
      hourCycle,
      color,
      // The dialog's own
      open: undefined,
      layout: undefined,
      picker: undefined,
      initialMode: undefined,
    }) satisfies Record<keyof TimePickerProps, unknown>,
  messages: () => text.value,
  state: () => state,
  id,
  onChange: (next) => (model.value = next),
  onStateChange: (next) => Object.assign(state, next),
});
picker.valueChanged();
watch([model, resolvedLocale, () => hourCycle], () => picker.valueChanged());

const root = useTemplateRef<HTMLElement>('root');
let handle: TimePickerDomHandle | undefined;
onMounted(() => {
  handle = attachTimePicker(root.value!, {
    selection: () => state.selection,
    hourCycle: picker.hourCycle,
    onPick: picker.dialPick,
    onPeriod: picker.selectPeriod,
    onHoveredChange: picker.hover,
  });
});
// The fields render in TimePickerBody, so this follows the state, not this component's updates.
watch(state, () => handle?.sync(), { flush: 'post' });
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <div ref="root" v-bind="picker.parts.root()">
    <TimePickerBody :picker>
      <template #toggle>
        <IconButton
          :label="picker.modeButton().label"
          :variant="picker.modeButton().variant"
          @click="picker.switchMode()"
        >
          <slot v-if="picker.modeButtonIcon() === 'keyboard'" name="keyboard-icon"
            ><RioIcon :alias="picker.modeButton().icon"
          /></slot>
          <slot v-else name="swipe-icon"><RioIcon :alias="picker.modeButton().icon" /></slot>
        </IconButton>
      </template>
    </TimePickerBody>
    <div v-if="picker.showsError()" v-bind="picker.parts.error()">{{ picker.error() }}</div>
  </div>
</template>
