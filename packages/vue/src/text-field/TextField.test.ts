import { mdiClose, mdiMagnify } from '@mdi/js';
import type { TextFieldMessages, TextFieldProps } from '@rio-m3e/core';
import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { cdp, page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, reactive, ref, watch } from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import { icon } from '../test/vrt';
import TextField from './TextField.vue';

const theme = createThemeVariables({ sourceColor: '#6750a4' });

interface Setup extends Omit<TextFieldProps, 'value'> {
  value?: string | number;
  locale?: string;
  messages?: Partial<TextFieldMessages>;
  attrs?: Record<string, unknown>;
  leading?: boolean;
  trailing?: boolean;
}

/** A text field in a form, as an app would write it, with a button after it. */
const setup = async ({ value = '', attrs = {}, leading, trailing, ...props }: Setup = {}) => {
  const state = reactive({ value: value as string | number, clicks: 0 });
  const screen = await render(
    defineComponent(
      () => () =>
        h('form', { style: { ...theme, padding: '40px', display: 'grid', gap: '16px' } }, [
          h(
            TextField,
            {
              ...props,
              ...attrs,
              modelValue: state.value,
              'onUpdate:modelValue': (next: string | number) => (state.value = next),
              style: { inlineSize: '320px', ...(attrs.style as object) },
            },
            {
              ...(leading ? { 'leading-icon': () => icon(mdiMagnify) } : {}),
              ...(trailing
                ? {
                    'trailing-icon': () =>
                      h(
                        IconButton,
                        { label: 'Clear', variant: 'standard', onClick: () => state.clicks++ },
                        () => icon(mdiClose),
                      ),
                  }
                : {}),
            },
          ),
          h('button', { type: 'button' }, 'After'),
        ]),
    ),
  );
  const container = screen.container as HTMLElement;
  const root = container.querySelector<HTMLElement>('.rio-text-field')!;
  const input = root.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    '.rio-text-field__input',
  )!;
  const label = root.querySelector<HTMLElement>('.rio-text-field__label');
  const part = (name: string) => root.querySelector<HTMLElement>(`.rio-text-field__${name}`);
  /** Waits for the label's motion to end. */
  const settled = () =>
    vi.waitFor(() => expect(root.getAnimations({ subtree: true })).toHaveLength(0));
  return { state, root, input, label, part, settled, container };
};

describe('RioTextField', () => {
  test('a native input named by its label, that v-model follows', async () => {
    const { state, input, label } = await setup({ label: 'Name' });
    expect(input.tagName).toBe('INPUT');
    expect(label!.tagName).toBe('LABEL');
    expect(page.getByLabelText('Name').element()).toBe(input);
    await userEvent.type(input, 'Ada');
    expect(state.value).toBe('Ada');
    state.value = 'Grace';
    await vi.waitFor(() => expect(input.value).toBe('Grace'));
  });

  test('the label rests in the field, and moves up when focused or populated', async () => {
    const { state, root, input, label, settled } = await setup({ label: 'Name' });
    const at = () => [getComputedStyle(label!).insetBlockStart, getComputedStyle(label!).fontSize];
    await settled();
    expect(at()).toEqual(['16px', '16px']);
    input.focus();
    await settled();
    expect(at()).toEqual(['8px', '12px']);
    input.blur();
    await settled();
    expect(at()).toEqual(['16px', '16px']);
    state.value = 'Ada';
    await vi.waitFor(() => expect(root.hasAttribute('data-populated')).toBe(true));
    await settled();
    expect(at()).toEqual(['8px', '12px']);
  });

  test('outlined: the label moves into a gap in the outline', async () => {
    const { input, label, part, settled } = await setup({ variant: 'outlined', label: 'Email' });
    const notch = part('outline-notch')!;
    expect(notch.textContent).toBe('Email');
    expect(getComputedStyle(notch).borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
    input.focus();
    await settled();
    expect(getComputedStyle(label!).insetBlockStart).toBe('-8px');
    expect(getComputedStyle(notch).borderTopColor).toBe('rgba(0, 0, 0, 0)');
    // The gap is as wide as the label at its top size, plus 4px at each side.
    expect(notch.getBoundingClientRect().width).toBeCloseTo(
      label!.getBoundingClientRect().width + 8,
      0,
    );
    expect(getComputedStyle(part('outline-start')!).borderTopWidth).toBe('3px');
  });

  test('required: an asterisk ends the label, and the input is required', async () => {
    const { input, label } = await setup({ label: 'Email', required: true });
    expect(label!.textContent).toBe('Email*');
    expect(input.required).toBe(true);
    expect(page.getByLabelText('Email*').element()).toBe(input);
  });

  test('supporting text describes the input; error text takes its place and is announced', async () => {
    const { input, part } = await setup({
      label: 'Code',
      supportingText: 'From your email',
      errorText: 'Six characters',
    });
    const text = part('supporting-text')!;
    expect(text.textContent).toBe('From your email');
    expect(input.getAttribute('aria-describedby')).toBe(text.id);
    expect(text.hasAttribute('role')).toBe(false);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  test('in error, the error text shows instead, with role="alert"', async () => {
    const { input, part, root } = await setup({
      label: 'Code',
      supportingText: 'From your email',
      error: true,
      errorText: 'Six characters',
    });
    const text = part('supporting-text')!;
    expect(text.textContent).toBe('Six characters');
    expect(text.getAttribute('role')).toBe('alert');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(root.hasAttribute('data-error')).toBe(true);
  });

  test('error without error text keeps the supporting text', async () => {
    const { part } = await setup({ label: 'Code', supportingText: 'From your email', error: true });
    expect(part('supporting-text')!.textContent).toBe('From your email');
    expect(part('supporting-text')!.hasAttribute('role')).toBe(false);
  });

  test('reserveSpace: an error that comes moves nothing below, where it did without', async () => {
    const heights = async (props: Partial<TextFieldProps>) => {
      const error = ref(false);
      const screen = await render(
        defineComponent(
          () => () =>
            h(TextField, {
              label: 'Code',
              ...props,
              error: error.value,
              errorText: 'Six characters',
              style: { ...theme, inlineSize: '320px' },
            }),
        ),
      );
      const root = screen.container.querySelector<HTMLElement>('.rio-text-field')!;
      const height = () => root.getBoundingClientRect().height;
      const before = height();
      error.value = true;
      await nextTick();
      expect(root.querySelector('[role="alert"]')!.textContent).toBe('Six characters');
      return [before, height()];
    };
    expect(await heights({})).toEqual([56, 76]);
    expect(await heights({ reserveSpace: true })).toEqual([76, 76]);
  });

  test('maxlength limits the input and counts the characters', async () => {
    const { input, part } = await setup({ label: 'Code', maxlength: 6 });
    const counter = part('counter')!;
    expect(part('counter-text')!.textContent).toBe('0 / 6');
    expect(input.maxLength).toBe(6);
    await userEvent.type(input, 'abcdefgh');
    expect(input.value).toBe('abcdef');
    expect(part('counter-text')!.textContent).toBe('6 / 6');
    expect(input.getAttribute('aria-describedby')).toBe(counter.id);
    // Assistive technology reads the count in words, in the field's language.
    expect(part('counter-text')!.getAttribute('aria-hidden')).toBe('true');
    await expect.element(input).toHaveAccessibleDescription('Character count: 6 of 6');
    // The words are out of sight: the counter is as wide as its numbers.
    expect(part('counter')!.getBoundingClientRect().width).toBe(
      part('counter-text')!.getBoundingClientRect().width,
    );
  });

  test('the counter’s words follow the language', async () => {
    const { input } = await setup({ label: '코드', maxlength: 6, locale: 'ko' });
    await expect.element(input).toHaveAccessibleDescription('글자 수: 6자 중 0자');
  });

  test('the app’s messages replace the counter’s words', async () => {
    const { input } = await setup({
      label: 'Code',
      maxlength: 6,
      messages: { counter: '{count} used, {max} at most' },
    });
    await expect.element(input).toHaveAccessibleDescription('0 used, 6 at most');
  });

  test('prefix and suffix show once the label moves up, and describe the input', async () => {
    const { input, part, settled } = await setup({ label: 'Amount', prefix: '$', suffix: 'USD' });
    const prefix = part('prefix')!;
    expect(prefix.textContent).toBe('$');
    expect(input.getAttribute('aria-describedby')).toBe(`${prefix.id} ${part('suffix')!.id}`);
    await settled();
    expect(getComputedStyle(prefix).opacity).toBe('0');
    input.focus();
    await settled();
    expect(getComputedStyle(prefix).opacity).toBe('1');
  });

  test.each(['filled', 'outlined'] as const)(
    '%s: focused under the pointer, the label and the line keep the focused color',
    async (variant) => {
      const { root, input, label, part, settled } = await setup({ label: 'Name', variant });
      const primary = (() => {
        const probe = root.appendChild(document.createElement('span'));
        probe.style.color = 'var(--rio-color-primary)';
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
      })();
      await userEvent.hover(root);
      input.focus();
      await settled();
      expect(getComputedStyle(label!).color).toBe(primary);
      const line =
        variant === 'outlined'
          ? getComputedStyle(part('outline-start')!).borderTopColor
          : getComputedStyle(part('container')!).boxShadow;
      expect(line).toContain(primary);
    },
  );

  test('the placeholder shows only once the label is out of its way', async () => {
    const { input } = await setup({ label: 'Search', attrs: { placeholder: 'Songs' } });
    const color = () => getComputedStyle(input, '::placeholder').color;
    expect(color()).toBe('rgba(0, 0, 0, 0)');
    input.focus();
    await vi.waitFor(() => expect(color()).not.toBe('rgba(0, 0, 0, 0)'));
  });

  test('an input that always shows something keeps the label at the top', async () => {
    const { label, settled } = await setup({ label: 'Date', attrs: { type: 'date' } });
    await settled();
    expect(getComputedStyle(label!).fontSize).toBe('12px');
  });

  test('multiline: a text area, three rows by default', async () => {
    const { input } = await setup({ label: 'Notes', multiline: true });
    expect(input.tagName).toBe('TEXTAREA');
    expect((input as HTMLTextAreaElement).rows).toBe(3);
    const five = await setup({ label: 'Notes', multiline: true, rows: 5 });
    expect((five.input as HTMLTextAreaElement).rows).toBe(5);
  });

  test('a text area is made taller from the field’s corner, never shorter than its rows', async () => {
    const { input, part } = await setup({ label: 'Notes', multiline: true });
    const container = part('container')!;
    expect(getComputedStyle(input).resize).toBe('none');
    expect(getComputedStyle(container).resize).toBe('vertical');
    const start = container.getBoundingClientRect().height;
    container.style.blockSize = '20px';
    expect(container.getBoundingClientRect().height).toBe(start);
    container.style.blockSize = `${start + 48}px`;
    expect(input.getBoundingClientRect().height).toBeGreaterThan(72);
  });

  test('its least height follows its rows, as they change', async () => {
    const rows = ref(3);
    const screen = await render(
      defineComponent(
        () => () =>
          h(TextField, { label: 'Notes', multiline: true, rows: rows.value, style: theme }),
      ),
    );
    const container = (screen.container as HTMLElement).querySelector<HTMLElement>(
      '.rio-text-field__container',
    )!;
    const least = () => parseFloat(getComputedStyle(container).minBlockSize);
    const three = least();
    rows.value = 5;
    await vi.waitFor(() => expect(least()).toBeGreaterThan(three));
    const line = (least() - three) / 2;
    expect(least()).toBeCloseTo(5 * line + 32, 0);
  });

  test('a drag from the corner resizes it, rather than focusing the input', async () => {
    const { part, container: screen } = await setup({ label: 'Notes', multiline: true });
    const container = part('container')!;
    const { width, height } = container.getBoundingClientRect();
    // Down to the button below the field
    const below = screen.querySelector<HTMLElement>('button')!;
    await userEvent.dragAndDrop(page.elementLocator(container), page.elementLocator(below), {
      sourcePosition: { x: width - 3, y: height - 3 },
      targetPosition: { x: 4, y: below.getBoundingClientRect().height / 2 },
    });
    expect(container.getBoundingClientRect().height).toBeGreaterThan(height + 20);
  });

  test('under a CSS zoom, the corner a press leaves to the resizing is as large as it shows', async () => {
    const { part } = await setup({
      label: 'Notes',
      multiline: true,
      attrs: { style: { zoom: 2 } },
    });
    const container = part('container')!;
    const box = container.getBoundingClientRect();
    /** Presses the container `inset` of the page's px from its bottom end corner */
    const pressAt = (inset: number) => {
      const event = new PointerEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        button: 0,
        clientX: box.right - inset,
        clientY: box.bottom - inset,
      });
      container.dispatchEvent(event);
      return event.defaultPrevented;
    };
    // The 16px corner shows at 32: a press in it is the resizing's.
    expect(pressAt(24)).toBe(false);
    expect(pressAt(40)).toBe(true);
  });

  describe('a growing field', () => {
    const height = (element: Element) => element.getBoundingClientRect().height;

    test('starts as high as a single line, and grows and shrinks with its text', async () => {
      const { state, input, part } = await setup({ label: 'Message', multiline: true, grow: true });
      const container = part('container')!;
      expect(height(container)).toBe(56);
      expect(getComputedStyle(container).resize).toBe('none');
      input.focus();
      await userEvent.keyboard('one{Enter}two{Enter}three');
      expect(state.value).toBe('one\ntwo\nthree');
      expect(height(container)).toBe(56 + 2 * 24);
      await userEvent.keyboard('{Backspace>6}');
      expect(state.value).toBe('one\ntwo');
      expect(height(container)).toBe(56 + 24);
      expect(getComputedStyle(input).overflowY).toBe('hidden');
    });

    test('from its rows, up to maxRows, past which it scrolls; a value the app sets fits', async () => {
      const { state, input, part } = await setup({
        label: 'Message',
        multiline: true,
        grow: true,
        rows: 2,
        maxRows: 4,
      });
      const container = part('container')!;
      expect(height(container)).toBe(32 + 2 * 24);
      state.value = Array.from({ length: 8 }, (_, i) => `line ${i}`).join('\n');
      await vi.waitFor(() => expect(height(container)).toBe(32 + 4 * 24));
      expect(getComputedStyle(input).overflowY).toBe('auto');
      expect(input.scrollHeight).toBeGreaterThan(input.clientHeight);
      state.value = 'one';
      await vi.waitFor(() => expect(height(container)).toBe(32 + 2 * 24));
    });

    test('narrower, its text wraps onto more lines, and it grows', async () => {
      const { state, root, part } = await setup({
        label: 'Message',
        multiline: true,
        grow: true,
        value: 'A sentence long enough to wrap once the field is narrow',
        attrs: { style: { inlineSize: '100%' } },
      });
      // The width the page gives it, 320px inside the form's padding, and then less: two lines,
      // and then more
      const form = root.parentElement!;
      form.style.boxSizing = 'border-box';
      form.style.inlineSize = '400px';
      const container = part('container')!;
      await vi.waitFor(() => expect(height(container)).toBe(56 + 24));
      form.style.inlineSize = '240px';
      await vi.waitFor(() => expect(height(container)).toBeGreaterThan(56 + 24));
      expect(state.value).toContain('narrow');
    });

    // Chromium settles the page's scroll after the fit, so here this holds even without the
    // container keeping its height while the text area is measured; that is for engines that
    // settle it as they lay out.
    test('at the end of a page scrolled to it, typing doesn’t scroll the page', async () => {
      const { input, root } = await setup({
        label: 'Message',
        multiline: true,
        grow: true,
        value: 'one\ntwo\nthree',
        attrs: { style: { marginBlockStart: '3000px' } },
      });
      onTestFinished(() => window.scrollTo(0, 0));
      root.scrollIntoView({ block: 'end' });
      window.scrollTo(0, document.documentElement.scrollHeight);
      const before = window.scrollY;
      expect(before).toBeGreaterThan(0);
      input.focus({ preventScroll: true });
      input.setSelectionRange(input.value.length, input.value.length);
      await userEvent.keyboard('s');
      expect(window.scrollY).toBe(before);
    });

    test('with a line height of `normal`, as from the app’s font shorthand, lines still fit', async () => {
      const { state, input } = await setup({
        label: 'Message',
        multiline: true,
        grow: true,
        maxRows: 3,
        attrs: { style: { font: '14px sans-serif' } },
      });
      expect(getComputedStyle(input).lineHeight).toBe('normal');
      const one = height(input);
      expect(one).toBeGreaterThan(10);
      state.value = 'a\nb';
      await vi.waitFor(() => expect(height(input)).toBeCloseTo(2 * one, 0));
      expect(getComputedStyle(input).overflowY).toBe('hidden');
      expect(input.scrollHeight).toBeLessThanOrEqual(input.clientHeight + 1);
      state.value = 'a\nb\nc\nd\ne';
      await vi.waitFor(() => expect(height(input)).toBeCloseTo(3 * one, 0));
      expect(getComputedStyle(input).overflowY).toBe('auto');
    });

    test('under a CSS zoom, with a line height of `normal`, lines still fit', async () => {
      const { state, input } = await setup({
        label: 'Message',
        multiline: true,
        grow: true,
        maxRows: 3,
        attrs: { style: { font: '14px sans-serif', zoom: 2 } },
      });
      const one = height(input);
      state.value = 'a\nb';
      await vi.waitFor(() => expect(height(input)).toBeCloseTo(2 * one, 0));
      expect(input.scrollHeight).toBeLessThanOrEqual(input.clientHeight + 1);
      state.value = 'a\nb\nc\nd\ne';
      await vi.waitFor(() => expect(height(input)).toBeCloseTo(3 * one, 0));
    });

    test('without grow, a text area keeps its height', async () => {
      const { input, part } = await setup({ label: 'Notes', multiline: true });
      const container = part('container')!;
      const before = height(container);
      input.focus();
      await userEvent.keyboard('a{Enter}b{Enter}c{Enter}d{Enter}e');
      expect(height(container)).toBe(before);
    });
  });

  test('a single line can’t be resized', async () => {
    const { part } = await setup({ label: 'Name' });
    expect(getComputedStyle(part('container')!).resize).toBe('none');
  });

  /** An IME composing `steps` in the input, an input event each, without ending */
  const compose = (input: HTMLInputElement | HTMLTextAreaElement, steps: string[]) => {
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    for (const step of steps) {
      input.value = step;
      input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    }
  };
  const endComposing = (input: HTMLInputElement | HTMLTextAreaElement) =>
    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));

  test('while an IME composes, the value follows the composing text', async () => {
    const { state, input, part } = await setup({ label: 'Name', maxlength: 10 });
    input.focus();
    compose(input, ['ㅎ', '하', '한']);
    expect(state.value).toBe('한');
    await vi.waitFor(() => expect(part('counter-text')?.textContent).toBe('1 / 10'));
    endComposing(input);
    expect(state.value).toBe('한');
    // After it, typing goes on as before.
    await userEvent.type(input, 'a');
    expect(state.value).toBe('한a');
  });

  test('with Chromium’s own composition: each syllable as it forms, and the committed text', async () => {
    const { state, input } = await setup({ label: 'Search' });
    input.focus();
    const ime = (text: string) =>
      cdp().send('Input.imeSetComposition', {
        text,
        selectionStart: text.length,
        selectionEnd: text.length,
      });
    await ime('ㅎ');
    await vi.waitFor(() => expect(state.value).toBe('ㅎ'));
    await ime('하');
    await vi.waitFor(() => expect(state.value).toBe('하'));
    await ime('한');
    await vi.waitFor(() => expect(state.value).toBe('한'));
    await cdp().send('Input.insertText', { text: '한' });
    await ime('ㄱ');
    await vi.waitFor(() => expect(state.value).toBe('한ㄱ'));
    await cdp().send('Input.insertText', { text: '글' });
    await vi.waitFor(() => expect(state.value).toBe('한글'));
    expect(input.value).toBe('한글');
  });

  test('past maxlength, the value keeps to what stays as the composition ends', async () => {
    const { state, input, part } = await setup({ label: 'Tag', maxlength: 2 });
    input.focus();
    await cdp().send('Input.insertText', { text: '한글' });
    await vi.waitFor(() => expect(state.value).toBe('한글'));
    // Chromium lets the composition run past the limit, and takes it back as it ends.
    await cdp().send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
    await vi.waitFor(() => expect(input.value).toBe('한글ㅎ'));
    expect(state.value).toBe('한글');
    expect(part('counter-text')?.textContent).toBe('2 / 2');
    await cdp().send('Input.insertText', { text: '하' });
    await vi.waitFor(() => expect(input.value).toBe('한글'));
    expect(state.value).toBe('한글');
  });

  test('in a text area too, in any language', async () => {
    const { state, input } = await setup({ label: 'Notes', multiline: true });
    input.focus();
    compose(input, ['かん']);
    expect(state.value).toBe('かん');
    compose(input, ['漢']);
    endComposing(input);
    expect(state.value).toBe('漢');
  });

  test('a value the app rewrites while an IME composes waits for the composition to end', async () => {
    const { state, input } = await setup({ label: 'Code' });
    // The app keeps the value in capitals.
    watch(
      () => state.value,
      (next) => (state.value = String(next).toUpperCase()),
    );
    input.focus();
    compose(input, ['ab']);
    await nextTick();
    expect(state.value).toBe('AB');
    // The input keeps what is being composed.
    expect(input.value).toBe('ab');
    endComposing(input);
    await vi.waitFor(() => expect(input.value).toBe('AB'));
    expect(state.value).toBe('AB');
  });

  test('with type="number", v-model gives a number, and the counter still counts', async () => {
    const { state, input, part } = await setup({
      label: 'Age',
      maxlength: 3,
      attrs: { type: 'number' },
    });
    await userEvent.type(input, '42');
    expect(state.value).toBe(42);
    expect(part('counter-text')!.textContent).toBe('2 / 3');
  });

  test('the app’s own id stays the input’s, and the label points at it', async () => {
    const { input, label } = await setup({
      label: 'Email',
      supportingText: 'Hint',
      attrs: { id: 'email' },
    });
    expect(input.id).toBe('email');
    expect(label!.getAttribute('for')).toBe('email');
    expect(page.getByLabelText('Email').element()).toBe(input);
  });

  test('the error text comes as a new element, with its alert role', async () => {
    const props = reactive({ error: false });
    const screen = await render(
      defineComponent(
        () => () =>
          h(TextField, {
            label: 'Code',
            supportingText: 'Hint',
            errorText: 'Wrong',
            error: props.error,
          }),
      ),
    );
    const text = () => screen.container.querySelector('.rio-text-field__supporting-text')!;
    const before = text();
    props.error = true;
    await vi.waitFor(() => expect(text().textContent).toBe('Wrong'));
    expect(text()).not.toBe(before);
    expect(text().getAttribute('role')).toBe('alert');
  });

  test('class and style dress the root; other attributes and listeners go to the input', async () => {
    const blurs: string[] = [];
    const { root, input } = await setup({
      label: 'Email',
      attrs: { class: 'mine', type: 'email', name: 'email', onBlur: () => blurs.push('blur') },
    });
    expect(root.classList.contains('mine')).toBe(true);
    expect(root.style.inlineSize).toBe('320px');
    expect(input.classList.contains('mine')).toBe(false);
    expect([input.type, input.name]).toEqual(['email', 'email']);
    input.focus();
    input.blur();
    expect(blurs).toEqual(['blur']);
  });

  test('a press on the field outside the input focuses it; an icon button keeps its own', async () => {
    const { state, input, root, container } = await setup({
      label: 'Search',
      value: 'blue',
      leading: true,
      trailing: true,
    });
    const box = root.querySelector('.rio-text-field__container')!;
    await userEvent.click(page.elementLocator(box), { position: { x: 4, y: 28 } });
    expect(document.activeElement).toBe(input);
    expect((input as HTMLInputElement).selectionStart).toBe(4);
    const clear = container.querySelector<HTMLElement>('[aria-label="Clear"]')!;
    await userEvent.click(clear);
    expect(state.clicks).toBe(1);
    expect(document.activeElement).toBe(clear);
  });

  test.each([false, true])(
    'icon buttons in the icon places put the icon, the label, and the text where plain icons would, multiline %s',
    async (multiline) => {
      const field = (button: boolean) =>
        h(
          TextField,
          { variant: 'outlined', label: 'Name', multiline, rows: 2 },
          {
            'leading-icon': () =>
              button ? h(IconButton, { label: 'Find' }, () => icon(mdiMagnify)) : icon(mdiMagnify),
            'trailing-icon': () =>
              button ? h(IconButton, { label: 'Clear' }, () => icon(mdiClose)) : icon(mdiClose),
          },
        );
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: { ...theme, padding: '24px', inlineSize: '320px' } }, [
              field(false),
              field(true),
            ]),
        ),
      );
      /** Where each part starts or ends, from the container's start or end edge */
      const places = (root: Element) => {
        const box = root.querySelector('.rio-text-field__container')!.getBoundingClientRect();
        const [leading, trailing] = [...root.querySelectorAll('svg')].map((svg) =>
          svg.getBoundingClientRect(),
        );
        const label = root.querySelector('.rio-text-field__label')!.getBoundingClientRect();
        const input = root.querySelector('.rio-text-field__input')!.getBoundingClientRect();
        return {
          label: label.left - box.left,
          text: [input.left - box.left, box.right - input.right],
          icons: [leading!.left - box.left, box.right - trailing!.right],
        };
      };
      const [plain, buttons] = [...screen.container.querySelectorAll('.rio-text-field')].map(
        places,
      );
      expect(buttons!.label).toBe(plain!.label);
      expect(buttons!.text).toEqual(plain!.text);
      expect(plain!.text[0]).toBe(plain!.label);
      // A text area keeps its buttons' focus rings 1px further in.
      expect(buttons!.icons).toEqual(multiline ? [13, 13] : plain!.icons);
    },
  );

  test('v-model’s modifiers apply to the value reported, and stay off the input', async () => {
    const reported: unknown[] = [];
    const screen = await render(TextField, {
      props: {
        label: 'Name',
        modelValue: '',
        modelModifiers: { trim: true },
        'onUpdate:modelValue': (next: unknown) => reported.push(next),
      },
    });
    const input = screen.container.querySelector('input')!;
    await userEvent.type(input, ' Ada ');
    expect(reported.at(-1)).toBe('Ada');
    expect(input.hasAttribute('modelmodifiers')).toBe(false);
  });

  test('a press on anything in the field that takes the focus itself is left to it', async () => {
    const screen = await render(
      defineComponent(
        () => () =>
          h(
            TextField,
            { label: 'Search', modelValue: '' },
            {
              'trailing-icon': () => [
                h('a', { href: '#', 'data-kind': '' }, 'a'),
                h('button', { type: 'button', 'data-kind': '' }, 'b'),
                h('input', { 'data-kind': '' }),
                h('select', { 'data-kind': '' }),
                h('textarea', { 'data-kind': '' }),
                h('span', { tabindex: '-1', 'data-kind': '' }, 't'),
                h('span', { contenteditable: '', 'data-kind': '' }, 'c'),
                h('span', { class: 'plain' }, 'p'),
              ],
            },
          ),
      ),
    );
    const root = screen.container.querySelector<HTMLElement>('.rio-text-field')!;
    /** Whether the field let the press through, as the browser takes it */
    const leftAlone = (el: Element) =>
      el.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0 }),
      );
    // The field's own input too, where a press places the caret.
    const own = root.querySelector('.rio-text-field__input')!;
    for (const el of [own, ...root.querySelectorAll('[data-kind]')]) {
      expect(leftAlone(el), el.outerHTML).toBe(true);
    }
    expect(leftAlone(root.querySelector('.plain')!)).toBe(false);
  });

  test('disabled: the input is disabled, and a press doesn’t focus it', async () => {
    const { input, root } = await setup({ label: 'Name', disabled: true });
    expect(input.disabled).toBe(true);
    expect(root.hasAttribute('data-disabled')).toBe(true);
    await userEvent.click(page.elementLocator(root.querySelector('.rio-text-field__container')!), {
      position: { x: 4, y: 28 },
      force: true,
    });
    expect(document.activeElement).not.toBe(input);
  });

  test('readonly: the text can’t change', async () => {
    const { input, state } = await setup({ label: 'Name', value: 'Ada', readonly: true });
    expect(input.readOnly).toBe(true);
    await userEvent.type(input, 'x');
    expect(state.value).toBe('Ada');
  });

  test('measures as the spec does', async () => {
    const { root, part } = await setup({ label: 'Search', leading: true, supportingText: 'Hint' });
    const container = part('container')!.getBoundingClientRect();
    const icon = part('leading-icon')!.getBoundingClientRect();
    const content = part('content')!.getBoundingClientRect();
    const supporting = part('supporting-text')!.getBoundingClientRect();
    expect(container.height).toBe(56);
    expect(icon.left - container.left).toBe(12);
    expect(icon.width).toBe(24);
    expect(content.left - icon.right).toBe(16);
    expect(supporting.top - container.bottom).toBe(4);
    expect(getComputedStyle(part('container')!).borderTopLeftRadius).toBe('4px');
    expect(getComputedStyle(part('container')!).borderBottomLeftRadius).toBe('0px');
    expect(getComputedStyle(root.querySelector('.rio-text-field__input')!).fontSize).toBe('16px');
  });
});

describe('the browser’s validation messages', () => {
  /** A form of text fields, each with its props, and a submit button, recording submits */
  const form = async (
    fields: Record<string, unknown>[],
    formProps: Record<string, unknown> = {},
  ) => {
    const submits = ref(0);
    const values = reactive(fields.map(() => ''));
    const screen = await render(
      defineComponent(
        () => () =>
          h(
            'form',
            {
              ...formProps,
              style: { ...theme, padding: '40px', display: 'grid', gap: '16px' },
              onSubmit: (event: SubmitEvent) => {
                event.preventDefault();
                submits.value++;
              },
            },
            [
              ...fields.map((props, i) =>
                h(TextField, {
                  ...props,
                  modelValue: values[i],
                  'onUpdate:modelValue': (next: string | number) => (values[i] = String(next)),
                }),
              ),
              h('button', { type: 'submit' }, 'Send'),
              h('button', { type: 'reset' }, 'Clear'),
            ],
          ),
      ),
    );
    const container = screen.container as HTMLElement;
    const formElement = container.querySelector('form')!;
    const roots = [...container.querySelectorAll<HTMLElement>('.rio-text-field')];
    const inputs = roots.map((root) => root.querySelector<HTMLInputElement>('input')!);
    /** The error the field shows, if any */
    const errorOf = (i: number) =>
      roots[i]!.hasAttribute('data-error')
        ? (roots[i]!.querySelector('.rio-text-field__supporting-text')?.textContent ?? undefined)
        : undefined;
    /** What the field announced last, if anything */
    const announcedOf = (i: number) =>
      roots[i]!.querySelector('.rio-text-field__announcer[role="alert"]')?.textContent ?? undefined;
    const send = () => userEvent.click(screen.getByRole('button', { name: 'Send' }));
    return { screen, submits, values, roots, inputs, errorOf, announcedOf, send, formElement };
  };

  test('a submit that finds a field invalid shows its message as the error, and focuses it', async () => {
    const { submits, roots, inputs, errorOf, announcedOf, send } = await form([
      { label: 'Nickname' },
      { label: 'Name', required: true, supportingText: 'As on your passport' },
    ]);
    await send();
    expect(submits.value).toBe(0);
    await vi.waitFor(() => expect(errorOf(1)).toBe(inputs[1]!.validationMessage));
    expect(errorOf(1)).not.toBe('');
    expect(roots[1]!.hasAttribute('data-error')).toBe(true);
    expect(inputs[1]!.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(inputs[1]);
    expect(errorOf(0)).toBeUndefined();
    // The field reads its message as it takes the focus; nothing is announced over it.
    expect(announcedOf(1)).toBeUndefined();
    await expect.element(inputs[1]!).toHaveAccessibleDescription(inputs[1]!.validationMessage);
  });

  test('a second invalid field shows its message without an announcement or the focus', async () => {
    const { inputs, errorOf, announcedOf, send } = await form([
      { label: 'Name', required: true },
      { label: 'City', required: true },
    ]);
    await send();
    await vi.waitFor(() => expect(errorOf(1)).toBe(inputs[1]!.validationMessage));
    expect(document.activeElement).toBe(inputs[0]);
    expect([announcedOf(0), announcedOf(1)]).toEqual([undefined, undefined]);
  });

  test('submitting again from the field with the focus announces its message again', async () => {
    const { inputs, errorOf, announcedOf, roots } = await form([{ label: 'Name', required: true }]);
    inputs[0]!.focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(errorOf(0)).toBeDefined());
    const announcer = () => roots[0]!.querySelector('.rio-text-field__announcer');
    await vi.waitFor(() => expect(announcedOf(0)).toBe(inputs[0]!.validationMessage));
    const first = announcer();
    await userEvent.keyboard('{Enter}');
    // A new element, so the same words are announced again
    await vi.waitFor(() => expect(announcer()).not.toBe(first));
    expect(announcedOf(0)).toBe(inputs[0]!.validationMessage);
  });

  test('a check the app makes, as on each input, shows the messages but moves no focus', async () => {
    const { inputs, errorOf, formElement } = await form([
      { label: 'Nickname' },
      { label: 'Name', required: true },
    ]);
    formElement.addEventListener('input', () => formElement.checkValidity());
    await userEvent.type(inputs[0]!, 'ab');
    expect(document.activeElement).toBe(inputs[0]);
    expect(inputs[0]!.value).toBe('ab');
    expect(inputs[1]!.value).toBe('');
    await vi.waitFor(() => expect(errorOf(1)).toBe(inputs[1]!.validationMessage));
  });

  test('typing it valid takes the error away; emptied again, it comes back at once', async () => {
    const { inputs, errorOf, announcedOf, send, submits } = await form([
      { label: 'Name', required: true },
    ]);
    await send();
    await vi.waitFor(() => expect(errorOf(0)).toBeDefined());
    await userEvent.type(inputs[0]!, 'Ada');
    await vi.waitFor(() => expect(errorOf(0)).toBeUndefined());
    expect(inputs[0]!.hasAttribute('aria-invalid')).toBe(false);
    await userEvent.clear(inputs[0]!);
    await vi.waitFor(() => expect(errorOf(0)).toBe(inputs[0]!.validationMessage));
    // Typed away from valid, it is announced.
    expect(announcedOf(0)).toBe(inputs[0]!.validationMessage);
    await userEvent.type(inputs[0]!, 'Ada');
    await send();
    expect(submits.value).toBe(1);
  });

  test('the app clearing the values after a submit brings up no messages', async () => {
    const { inputs, errorOf, send, submits, values } = await form([
      { label: 'Name', required: true },
      { label: 'City', required: true },
    ]);
    await userEvent.type(inputs[0]!, 'Ada');
    await userEvent.type(inputs[1]!, 'Seoul');
    await send();
    expect(submits.value).toBe(1);
    values[0] = '';
    values[1] = '';
    await nextTick();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect([errorOf(0), errorOf(1)]).toEqual([undefined, undefined]);
  });

  test('before a check, typing shows nothing; changed and left, it shows; its words follow the text, its announcement the reason', async () => {
    const { inputs, errorOf, announcedOf } = await form([
      { label: 'Code', minlength: 8 },
      { label: 'Next' },
    ]);
    await userEvent.type(inputs[0]!, 'abc');
    expect(errorOf(0)).toBeUndefined();
    await userEvent.tab();
    await vi.waitFor(() => expect(errorOf(0)).toBe(inputs[0]!.validationMessage));
    const announced = announcedOf(0);
    expect(announced).toBe(inputs[0]!.validationMessage);
    // The browser's message counts the characters: the field's follows; the announcement stays.
    await userEvent.type(inputs[0]!, 'd');
    await vi.waitFor(() => expect(errorOf(0)).toBe(inputs[0]!.validationMessage));
    expect(errorOf(0)).not.toBe(announced);
    expect(announcedOf(0)).toBe(announced);
    await userEvent.type(inputs[0]!, 'efgh');
    await vi.waitFor(() => expect(errorOf(0)).toBeUndefined());
  });

  test('the app’s error text comes first', async () => {
    const { inputs, errorOf, send } = await form([
      { label: 'Name', required: true, error: true, errorText: 'Tell us your name' },
    ]);
    expect(errorOf(0)).toBe('Tell us your name');
    await send();
    await vi.waitFor(() => expect(document.activeElement).toBe(inputs[0]));
    expect(errorOf(0)).toBe('Tell us your name');
  });

  test('turned off on a field, the browser’s bubble stands; canceled by the app, the field is the app’s', async () => {
    const seen: boolean[] = [];
    const { inputs, errorOf, send } = await form([
      { label: 'Name', required: true, validationMessages: false },
      {
        label: 'City',
        required: true,
        onInvalid: (event: Event) => {
          event.preventDefault();
          seen.push(true);
        },
      },
    ]);
    const prevented: boolean[] = [];
    inputs[0]!.addEventListener('invalid', (event) =>
      setTimeout(() => prevented.push(event.defaultPrevented)),
    );
    await send();
    await vi.waitFor(() => expect(prevented).toEqual([false]));
    expect(seen).toEqual([true]);
    expect([errorOf(0), errorOf(1)]).toEqual([undefined, undefined]);
  });

  test('a form’s reset hides it again', async () => {
    const { screen, errorOf, send } = await form([{ label: 'Name', required: true }]);
    await send();
    await vi.waitFor(() => expect(errorOf(0)).toBeDefined());
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    await vi.waitFor(() => expect(errorOf(0)).toBeUndefined());
  });

  test('in a novalidate form, changing a field shows nothing, and the form submits; the app’s reportValidity() shows the messages', async () => {
    const { inputs, errorOf, send, submits, formElement } = await form(
      [{ label: 'Name', required: true }, { label: 'Next' }],
      { novalidate: true },
    );
    await userEvent.type(inputs[0]!, 'a');
    await userEvent.clear(inputs[0]!);
    await userEvent.tab();
    await send();
    expect(submits.value).toBe(1);
    expect(errorOf(0)).toBeUndefined();
    formElement.reportValidity();
    await vi.waitFor(() => expect(errorOf(0)).toBe(inputs[0]!.validationMessage));
  });
});
