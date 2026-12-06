import { useModel, type ModelRef } from 'vue';

/** The modifiers an app gives `v-model`, as `.trim`, which Vue applies to the value reported */
export type ModelModifiers = Partial<Record<string, true>>;

/**
 * What a selection that can be cleared reports: a list as it is; a single value, or `undefined`
 * once its last one is turned off, unless `required` keeps one (`R` true).
 */
export type SelectionChange<T, R extends boolean> = T extends readonly unknown[]
  ? T
  : R extends true
    ? T
    : T | undefined;

/**
 * `v-model`'s value, as `defineModel` keeps it: the app's while it binds one, and the component's
 * own otherwise. The component declares the `modelValue` prop and its `update:modelValue` event
 * itself, with the value alone as the event's type, so an app's ref of a narrower type binds under
 * `strictTemplates`, where `defineModel`'s event would add `undefined`. Call it in `setup`, with a
 * getter of the destructured prop.
 */
export function useValueModel<T>(value: () => T | undefined): ModelRef<T | undefined> {
  return useModel(
    {
      get modelValue() {
        return value();
      },
    },
    'modelValue',
  );
}
