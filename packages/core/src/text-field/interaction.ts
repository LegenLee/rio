// The text field's behavior in the DOM.
//
// - The whole container reads as the field, so a press on it outside the input, such as on the
//   padding, the label, or a decorative icon, focuses the input, with the caret at the end. Presses
//   on something that takes the focus itself, such as an icon button, are left to it.
// - A text area can be made taller by dragging the container's corner: a press there is left to
//   the browser.
// - A growing field (`growth`) fits its text area to its text, from its fewest lines to its most,
//   past which it scrolls: as the text is typed, after each render (`update`), as the field's
//   width changes, and as fonts load. `onFitChange` reports the height and whether it scrolls, for
//   the text area's part to render. The text area is measured at no height while the container
//   keeps its own, so the page under it doesn't get shorter and scroll, and is given back to its
//   part right after. A change of width or font is measured in the next frame: inside a
//   `ResizeObserver` callback, the height it changes would ask for another round in the same
//   frame.
// - With `onValidationChange`, the browser's validation message shows as the field's error, in
//   place of the browser's own bubble: once the person has changed the field and left it, as
//   `:user-invalid` goes, or a check of the form, as a submit or the app's `reportValidity()`,
//   found it invalid. From then on it follows the text as it is typed, and goes once the text is
//   valid. A render shows a message only that was showing already, so values the app sets, as it
//   clears a form, don't bring messages up.
// - The message is announced as it first shows and as its reason changes (a value missing, a wrong
//   type, a pattern), not with each key, though its text follows the text typed. While an IME
//   composes, it waits for the composition to end. A check of the form announces nothing on its
//   own: a submit the person started focuses the form's first invalid field, which reads its
//   message as it takes the focus, and a field that has the focus already announces it again.
// - With `validates()` turned off, the browser shows its own bubble. The app's own `invalid`
//   listener on the input that cancels the event leaves the field to the app: the browser shows no
//   bubble, and the field no message. In a form with `novalidate`, changing a field shows nothing;
//   the app's checks stand. A form's reset hides the messages.

import { FOCUSABLE_SELECTOR } from '../utils/focus';
import type { TextFieldFit, TextFieldGrowth, TextFieldValidation } from './text-field';
import { clamp } from '../utils/number';
import { isRtl } from '../primitives/direction/direction';
import { zoomOf } from '../primitives/zoom/zoom';

export interface TextFieldDomOptions {
  /** For a growing field, the lines it takes, from `createTextField`'s `growth` */
  growth?: () => TextFieldGrowth | undefined;
  /**
   * A growing field's text area, fitted to its text, as it changes; none once it stops growing.
   * The adapter keeps it for `createTextField`'s `fit`.
   */
  onFitChange?: (fit: TextFieldFit | undefined) => void;
  /** Whether the browser's validation messages show, from `createTextField`'s `validates` */
  validates?: () => boolean;
  /**
   * The browser's validation message to show, and its announcement, as they change; none while the
   * field is valid or hasn't been checked. The adapter keeps it for `createTextField`'s
   * `validation`. Without it, the browser shows its own.
   */
  onValidationChange?: (validation: TextFieldValidation | undefined) => void;
}

export interface TextFieldDomHandle {
  /**
   * Fits a growing field to its text again, and reads its validity again. Call it after each
   * render: the text, or what it is checked against, may differ.
   */
  update(): void;
  detach(): void;
}

/** The corner a resizable container is dragged from, in px each way */
const RESIZE_CORNER = 16;

/**
 * `container` is the field's container, and `input` its input or text area, as `createTextField`
 * renders them. It writes nothing that stays on them: a growing field's fit and the validation
 * message come back through `onFitChange` and `onValidationChange`, for the parts to render. Call
 * `update()` after each render.
 */
export function attachTextField(
  container: HTMLElement,
  input: () => HTMLInputElement | HTMLTextAreaElement | null,
  options: TextFieldDomOptions = {},
): TextFieldDomHandle {
  const view = container.ownerDocument.defaultView!;
  const onPointerDown = (event: PointerEvent) => {
    const control = input();
    // By a disabled `<fieldset>` too, which leaves the input's own `disabled` false
    if (!control || control.matches(':disabled') || event.button !== 0) return;
    const target = event.target as Element;
    if (target.closest(FOCUSABLE_SELECTOR) || target.closest('label')) return;
    // A press on a text area's resize corner drags it.
    const style = getComputedStyle(container);
    if (target === container && style.resize !== 'none') {
      const box = container.getBoundingClientRect();
      // In the page's px, as the box and the pointer are
      const corner = RESIZE_CORNER * zoomOf(container);
      const fromEnd = isRtl(container) ? event.clientX - box.left : box.right - event.clientX;
      if (fromEnd <= corner && box.bottom - event.clientY <= corner) return;
    }
    // Keeps the focus from leaving the input it is in, or landing nowhere.
    event.preventDefault();
    if (control.ownerDocument.activeElement === control) return;
    control.focus();
    const end = control.value.length;
    try {
      control.setSelectionRange(end, end);
    } catch {
      // Some input types, such as email and number, have no selection.
    }
  };

  container.addEventListener('pointerdown', onPointerDown);

  /**
   * A line's height in the text area: its `line-height`, or, for `normal`, the font's own, which
   * `1lh` resolves to, as in the container's least height
   */
  const lineOf = (control: HTMLTextAreaElement) => {
    const px = parseFloat(getComputedStyle(control).lineHeight);
    if (!Number.isNaN(px)) return px;
    control.style.blockSize = '1lh';
    // The box is in the page's px.
    return control.getBoundingClientRect().height / zoomOf(control);
  };

  /** What it reported last */
  let reported: TextFieldFit | undefined;
  const report = (next: TextFieldFit | undefined) => {
    if (next?.height === reported?.height && next?.scrolls === reported?.scrolls) return;
    reported = next;
    options.onFitChange?.(next);
  };
  const fit = () => {
    const control = input();
    const growth = options.growth?.();
    if (!growth || !(control instanceof view.HTMLTextAreaElement)) {
      report(undefined);
      watch(false);
      return;
    }
    watch(true);
    const kept = {
      container: container.style.minBlockSize,
      blockSize: control.style.blockSize,
      overflowY: control.style.overflowY,
    };
    container.style.minBlockSize = `${container.offsetHeight}px`;
    try {
      // Without a scrollbar, which would narrow the text while it is measured
      control.style.overflowY = 'hidden';
      const line = lineOf(control);
      const fewest = growth.rows * line;
      const most = growth.maxRows === undefined ? Infinity : growth.maxRows * line;
      control.style.blockSize = '0px';
      const text = control.scrollHeight;
      report({ height: clamp(text, fewest, most), scrolls: text > most + 0.5 });
    } finally {
      control.style.blockSize = kept.blockSize;
      control.style.overflowY = kept.overflowY;
      container.style.minBlockSize = kept.container;
    }
  };

  let frame: number | undefined;
  const fitSoon = () => {
    if (frame === undefined) frame = view.requestAnimationFrame(() => ((frame = undefined), fit()));
  };
  // Only a change of width wraps the text differently; the height is the fit's own.
  let width = -1;
  const resizes = new ResizeObserver(() => {
    if (container.clientWidth === width) return;
    width = container.clientWidth;
    fitSoon();
  });
  let watching = false;
  /** Follows the input, the width, and the fonts while the field grows, and nothing otherwise */
  const watch = (on: boolean) => {
    if (on === watching) return;
    watching = on;
    if (on) {
      width = container.clientWidth;
      container.addEventListener('input', fit);
      resizes.observe(container);
      container.ownerDocument.fonts?.addEventListener('loadingdone', fitSoon);
    } else {
      container.removeEventListener('input', fit);
      resizes.disconnect();
      container.ownerDocument.fonts?.removeEventListener('loadingdone', fitSoon);
    }
  };
  fit();

  // Validation

  /** The reasons a control's value is invalid, as the validity flags that are set */
  const REASONS = [
    'valueMissing',
    'typeMismatch',
    'patternMismatch',
    'tooLong',
    'tooShort',
    'rangeUnderflow',
    'rangeOverflow',
    'stepMismatch',
    'badInput',
    'customError',
  ] as const;
  const reasonOf = (control: HTMLInputElement | HTMLTextAreaElement) =>
    REASONS.filter((reason) => control.validity[reason]).join(' ');
  const validates = () => !!options.onValidationChange && (options.validates?.() ?? true);
  /** Whether the field's validity shows: it was changed and left, or a check found it invalid */
  let checked = false;
  let shown: TextFieldValidation | undefined;
  /** The reason of the message shown */
  let reason = '';
  let announcements = 0;
  /** The form a submit the person started is in, until the task ends */
  let submitting: HTMLFormElement | null = null;
  const show = (next: TextFieldValidation | undefined) => {
    const same =
      next?.message === shown?.message && next?.announcement?.count === shown?.announcement?.count;
    shown = next;
    if (!same) options.onValidationChange?.(next);
  };
  /**
   * Shows the validity now. `fresh`, it may show a message not showing yet; `announce`, it
   * announces it: always, or only as its reason changes.
   */
  const validate = (fresh: boolean, announce: 'changed' | 'always' | 'never') => {
    const control = input();
    if (!validates() || !checked || !control?.willValidate || control.validity.valid) {
      reason = '';
      show(undefined);
      return;
    }
    if (!fresh && !shown) return;
    const next = reasonOf(control);
    const announced =
      announce === 'always' || (announce === 'changed' && (next !== reason || !shown));
    reason = next;
    const message = control.validationMessage;
    show({
      message,
      announcement: announced ? { text: message, count: ++announcements } : shown?.announcement,
    });
  };
  const firstInvalidOf = (form: HTMLFormElement) =>
    [...form.elements].find(
      (element) =>
        (element as HTMLInputElement).willValidate && !(element as HTMLInputElement).validity.valid,
    );
  // The input's own listeners, the app's, come first: this one, added as the event passes the
  // container, runs after them, and sees whether one of them canceled it.
  const onInvalid = (event: Event) => {
    const control = input();
    if (!control || event.target !== control || event.defaultPrevented || !validates()) return;
    // The field shows the message; the browser's bubble would say it again.
    event.preventDefault();
    checked = true;
    const focused = control.ownerDocument.activeElement === control;
    const form = control.form;
    if (!focused && form && submitting === form && firstInvalidOf(form) === control) {
      validate(true, 'never');
      control.focus();
      return;
    }
    validate(true, focused ? 'always' : 'never');
  };
  const onInvalidPassing = (event: Event) => {
    const control = input();
    if (control && event.target === control) {
      control.addEventListener('invalid', onInvalid, { once: true });
    }
  };
  const onChange = (event: Event) => {
    if (event.target !== input() || input()?.form?.noValidate) return;
    checked = true;
    validate(true, 'changed');
  };
  const onInput = (event: Event) => {
    if (event.target !== input()) return;
    // While an IME composes, the text is unfinished: a valid one hides the message, and nothing
    // else changes until the composition ends.
    if ((event as InputEvent).isComposing) {
      if (input()?.validity.valid) validate(false, 'never');
      return;
    }
    validate(true, 'changed');
  };
  const onCompositionEnd = (event: Event) => {
    if (event.target === input()) validate(true, 'changed');
  };
  const onReset = (event: Event) => {
    if (event.defaultPrevented || event.target !== input()?.form) return;
    checked = false;
    reason = '';
    show(undefined);
  };
  /** Marks a submit the person starts: a click on a submit button, or Enter in an input. */
  const onSubmitIntent = (event: Event) => {
    const form = input()?.form;
    if (!form) return;
    const target = event.target as Element | null;
    if (event.type === 'keydown') {
      // Enter that ends an IME composition submits nothing.
      if (
        (event as KeyboardEvent).key !== 'Enter' ||
        (event as KeyboardEvent).isComposing ||
        !(target instanceof view.HTMLInputElement) ||
        target.form !== form
      ) {
        return;
      }
    } else {
      const button = target?.closest?.('button, input') as
        | HTMLButtonElement
        | HTMLInputElement
        | null;
      if (
        !button ||
        button.form !== form ||
        (button.type !== 'submit' && button.type !== 'image')
      ) {
        return;
      }
    }
    submitting = form;
    // A submit checks the form within the task of the click or the key; a microtask would end
    // before it.
    view.setTimeout(() => {
      if (submitting === form) submitting = null;
    }, 0);
  };
  const document = container.ownerDocument;
  if (options.onValidationChange) {
    // `invalid` doesn't bubble; it reaches the container while capturing.
    container.addEventListener('invalid', onInvalidPassing, true);
    container.addEventListener('change', onChange);
    container.addEventListener('input', onInput);
    container.addEventListener('compositionend', onCompositionEnd);
    document.addEventListener('reset', onReset);
    document.addEventListener('click', onSubmitIntent, true);
    document.addEventListener('keydown', onSubmitIntent, true);
  }

  return {
    update() {
      fit();
      // A render may hide or change a message showing, but shows none anew.
      validate(false, 'never');
    },
    detach() {
      container.removeEventListener('pointerdown', onPointerDown);
      if (frame !== undefined) view.cancelAnimationFrame(frame);
      watch(false);
      report(undefined);
      if (options.onValidationChange) {
        container.removeEventListener('invalid', onInvalidPassing, true);
        input()?.removeEventListener('invalid', onInvalid);
        container.removeEventListener('change', onChange);
        container.removeEventListener('input', onInput);
        container.removeEventListener('compositionend', onCompositionEnd);
        document.removeEventListener('reset', onReset);
        document.removeEventListener('click', onSubmitIntent, true);
        document.removeEventListener('keydown', onSubmitIntent, true);
        show(undefined);
      }
    },
  };
}
