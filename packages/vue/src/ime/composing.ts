// Rio's text inputs follow the text as an IME composes it, in every language, where Vue's `v-model`
// on an input waits for the composition to end: a search follows each syllable, and many Android
// keyboards, as Gboard, which compose whole words, even in English, don't hold the value back a
// word.
//
// The listeners go on an input that also has `v-model`, before the app's own. `v-model` skips the
// input events from compositionstart to compositionend, and `onInput` takes them. `v-model` still
// doesn't write the value into the input while it composes, so an app that rewrites the value
// doesn't break what is being composed; the input takes it once the composition ends.

export interface ComposingOptions {
  /**
   * The input's `maxlength`. Past it, the browser lets a composition run on and takes it back as
   * it ends, so the value keeps to what stays.
   */
  maxlength?: () => number | undefined;
}

/**
 * Listeners for an input with `v-model`, which hand the text being composed to `update`: a number
 * for `type="number"`, as `v-model` gives it, and otherwise the text.
 */
export function useComposingInput(
  update: (value: string | number) => void,
  options: ComposingOptions = {},
) {
  let composing = false;
  return {
    /** For `compositionstart` and `compositionend` */
    onComposition(event: CompositionEvent) {
      composing = event.type === 'compositionstart';
    },
    /** For `input` */
    onInput(event: Event) {
      if (!composing) return;
      const target = event.target as HTMLInputElement | HTMLTextAreaElement;
      const maxlength = options.maxlength?.();
      if (maxlength !== undefined && target.value.length > maxlength) return;
      const number = target.type === 'number' ? parseFloat(target.value) : NaN;
      update(Number.isNaN(number) ? target.value : number);
    },
  };
}
