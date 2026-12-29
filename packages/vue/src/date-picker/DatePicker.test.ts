import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { createApp, defineComponent, h, nextTick, reactive, ref } from 'vue';
import LocaleProvider from '../locale/LocaleProvider.vue';
import { createRio } from '../rio/rio';
import DatePicker from './DatePicker.vue';
import DatePickerDialog from './DatePickerDialog.vue';
import { eventsLeaving } from '../test/events';
import { past, pressedButton } from '../test/press';

const theme = createThemeVariables({ sourceColor: '#6750a4' });

interface Setup {
  value?: string;
  props?: Record<string, unknown>;
}

/** A date picker in a form, with a button after it, as an app would write them. */
const setup = async ({ value, props = {} }: Setup = {}) => {
  const state = reactive({ value, open: false });
  const submitted: unknown[] = [];
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'form',
          {
            style: { ...theme, padding: '40px', display: 'grid', gap: '16px' },
            onSubmit: (event: SubmitEvent) => {
              event.preventDefault();
              submitted.push(new FormData(event.target as HTMLFormElement).get('departure'));
            },
          },
          [
            h(DatePicker, {
              label: 'Departure',
              locale: 'en-US',
              name: 'departure',
              ...props,
              modelValue: state.value,
              'onUpdate:modelValue': (next: string | undefined) => (state.value = next),
              open: state.open,
              'onUpdate:open': (next: boolean) => (state.open = next),
              style: { justifySelf: 'start' },
            }),
            h('button', { type: 'button' }, 'After'),
          ],
        ),
    ),
  );
  const container = screen.container as HTMLElement;
  const input = container.querySelector<HTMLInputElement>('.rio-text-field__input')!;
  const menu = () => container.querySelector<HTMLElement>('.rio-date-picker__menu');
  const isOpen = () => !!menu()?.matches(':popover-open');
  const grid = () => container.querySelector<HTMLElement>('[role="grid"]:not([inert])');
  const day = (date: string) =>
    container.querySelector<HTMLElement>(`[data-date="${date}"]:not([data-outside])`)!;
  const form = container.querySelector('form')!;
  return { screen, state, container, input, menu, isOpen, grid, day, form, submitted };
};

const focusedDate = () => (document.activeElement as HTMLElement | null)?.dataset.date;

/** Where each of the header's buttons sits, from the calendar's left edge */
const headerButtons = (calendar: Element) => {
  const left = calendar.getBoundingClientRect().left;
  return [...calendar.querySelectorAll<HTMLElement>('.rio-date-picker__header button')].map(
    (button) => {
      const box = button.getBoundingClientRect();
      return { button, box, start: box.left - left, end: box.right - left };
    },
  );
};

/** Presses just inside the button's sides reach it, and 3px above and below it, its target. */
const expectPressesAtEdges = (button: HTMLElement) => {
  const box = button.getBoundingClientRect();
  const [x, y] = [Math.round(box.left + box.width / 2), Math.round(box.top + box.height / 2)];
  expect(pressedButton(Math.ceil(box.left + 1), y), `${button.ariaLabel} start`).toBe(button);
  expect(pressedButton(Math.floor(box.right - 1), y), `${button.ariaLabel} end`).toBe(button);
  expect(pressedButton(x, past(box.top, -3)), `${button.ariaLabel} above`).toBe(button);
  expect(pressedButton(x, past(box.bottom, 3)), `${button.ariaLabel} below`).toBe(button);
};

describe('RioDatePicker, docked', () => {
  test('a picker turned docked after it mounts opens its calendar, after a turn to modal too', async () => {
    const variant = ref<'modal' | 'docked'>('modal');
    const open = ref(false);
    const screen = await render(
      defineComponent(
        () => () =>
          h(DatePicker, {
            label: 'Departure',
            locale: 'en-US',
            variant: variant.value,
            modelValue: '2026-11-27',
            open: open.value,
            'onUpdate:open': (next: boolean) => (open.value = next),
            style: theme,
          }),
      ),
    );
    const menu = () => screen.container.querySelector<HTMLElement>('.rio-date-picker__menu');
    const isOpen = () => !!menu()?.matches(':popover-open');
    for (const turns of [['docked'], ['modal', 'docked']] as const) {
      for (const next of turns) {
        variant.value = next;
        await nextTick();
      }
      open.value = true;
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      open.value = false;
      await vi.waitFor(() => expect(isOpen()).toBe(false));
    }
  });

  test("clicks and presses in the calendar stay in it, rather than reaching the app's markup; keys go on", async () => {
    const { input, menu, isOpen, day } = await setup({ value: '2026-11-27' });
    input.focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    const out = eventsLeaving(() => menu()!);
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.click(day('2026-11-10'));
    expect(out).toEqual(['keydown']);
  });

  test('a key that stays on its date, as Home on the 1st, leaves the focus where it goes next', async () => {
    const { input, isOpen, container } = await setup({ value: '2026-11-01' });
    input.focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-01'));
    await userEvent.keyboard('{Home}');
    expect(focusedDate()).toBe('2026-11-01');
    // A press on the month's button keeps the focus there, as it does without the key before.
    const month = container.querySelector<HTMLElement>('.rio-date-picker__menu-button')!;
    await userEvent.click(month);
    await vi.waitFor(() => expect(container.querySelector('[data-list]')).not.toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(document.activeElement).toBe(month);
  });

  test('the field writes the date the language’s way, and says the format', async () => {
    const { screen, input } = await setup({ value: '2026-11-27' });
    expect(input.value).toBe('11/27/2026');
    expect(input.placeholder).toBe('MM/DD/YYYY');
    await expect.element(screen.getByText('MM/DD/YYYY', { exact: true })).toBeVisible();
  });

  test('the field has no autofill, unless the app asks for it', async () => {
    const { input } = await setup();
    expect(input.autocomplete).toBe('off');
    const birthday = await setup({ props: { autocomplete: 'bday' } });
    expect(birthday.input.autocomplete).toBe('bday');
  });

  test('typed dates are read on Enter, with any separators, and written back', async () => {
    const { state, input } = await setup();
    await userEvent.type(input, '1-2-2026{Enter}');
    expect(state.value).toBe('2026-01-02');
    await vi.waitFor(() => expect(input.value).toBe('01/02/2026'));
  });

  test('reserveSpace keeps the line below the field without a supporting text', async () => {
    const heightWith = async (props: Record<string, unknown>) => {
      const { input } = await setup({ props: { supportingText: '', ...props } });
      return input.closest('.rio-text-field')!.getBoundingClientRect().height;
    };
    expect(await heightWith({})).toBe(56);
    expect(await heightWith({ reserveSpace: true })).toBe(74);
  });

  test('text that isn’t a date shows the error and leaves the value', async () => {
    const { screen, state, input } = await setup({ value: '2026-11-27' });
    await userEvent.clear(input);
    await userEvent.type(input, '27/11/2026{Enter}');
    expect(state.value).toBe('2026-11-27');
    await expect.element(screen.getByRole('alert')).toHaveTextContent('Enter a date as MM/DD/YYYY');
  });

  test('a date outside min and max is turned down, with the limit', async () => {
    const { screen, state, input } = await setup({ props: { min: '2026-01-01' } });
    await userEvent.type(input, '12/31/2025{Enter}');
    expect(state.value).toBeUndefined();
    await expect.element(screen.getByRole('alert')).toHaveTextContent('Choose 01/01/2026 or later');
  });

  test('a press on the field opens the calendar below it, and the focus stays to type', async () => {
    const { input, isOpen, menu, container } = await setup({ value: '2026-11-27' });
    await userEvent.click(input);
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    expect(document.activeElement).toBe(input);
    const field = container.querySelector('.rio-text-field__frame')!.getBoundingClientRect();
    expect(menu()!.getBoundingClientRect().top).toBeCloseTo(field.bottom, 0);
    // Typing still works, and the calendar stays.
    await userEvent.type(input, 'x');
    expect(isOpen()).toBe(true);
  });

  test('the calendar button opens it with the focus on the selected date', async () => {
    const { screen, isOpen, grid } = await setup({ value: '2026-11-27' });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    expect(grid()!.getAttribute('aria-label')).toBe('November 2026');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Friday, November 27, 2026');
    expect(document.activeElement!.closest('td')!.getAttribute('aria-selected')).toBe('true');
  });

  test('nothing in the calendar reaches past its sides, so it never scrolls sideways', async () => {
    const { screen, menu } = await setup({ value: '2026-11-27' });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    expect(menu()!.scrollWidth).toBe(menu()!.clientWidth);
  });

  test('the arrows take 48px places beside the menu buttons, and every button takes presses to its edges', async () => {
    const { screen, menu } = await setup({ value: '2026-11-27' });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    const calendar = menu()!.querySelector('.rio-date-picker__calendar')!;
    const [previousMonth, month, nextMonth, previousYear, year, nextYear] = headerButtons(calendar);
    // From the calendar's edge, 4px to each 40px arrow in its 48px place
    expect(previousMonth!.start).toBe(4);
    expect(month!.start - previousMonth!.end).toBe(4);
    expect(nextMonth!.start - month!.end).toBe(4);
    expect(year!.start - previousYear!.end).toBe(4);
    expect(nextYear!.start - year!.end).toBe(4);
    expect(calendar.getBoundingClientRect().width - nextYear!.end).toBe(4);
    expect(calendar.querySelector('.rio-date-picker__header')!.clientHeight).toBe(64);
    for (const { button } of [previousMonth, month, nextMonth, previousYear, year, nextYear]) {
      expectPressesAtEdges(button);
    }
    // An arrow's target reaches 4px past its container, to the menu button's, whose hit region the
    // browser rounds out by up to a pixel.
    const y = month!.box.top + month!.box.height / 2;
    expect(pressedButton(past(previousMonth!.box.right, 2), y)).toBe(previousMonth!.button);
    expect(pressedButton(past(nextMonth!.box.left, -2), y)).toBe(nextMonth!.button);
  });

  test('a long month name shrinks the arrows’ places, so the header stays inside the calendar', async () => {
    const { input, menu } = await setup({ value: '2026-10-15', props: { locale: 'vi' } });
    input.focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-10-15'));
    const calendar = menu()!.querySelector<HTMLElement>('.rio-date-picker__calendar')!;
    // So wide that the arrows' places take about 41px of their 48px, and no narrower than its
    // text, whatever the font
    const [month, year] = calendar.querySelectorAll<HTMLElement>('.rio-date-picker__menu-button');
    const tooWide = 360 - 4 * 41 - year!.getBoundingClientRect().width;
    month!.style.minInlineSize = `${Math.max(tooWide, month!.getBoundingClientRect().width)}px`;
    const buttons = headerButtons(calendar);
    expect(buttons[0]!.start).toBeGreaterThanOrEqual(0);
    expect(buttons[0]!.start).toBeLessThan(4);
    expect(buttons.at(-1)!.end).toBeLessThanOrEqual(360);
    expect(menu()!.scrollWidth).toBe(menu()!.clientWidth);
    // Each button keeps the presses on itself, the arrows closer than their 48px targets too.
    for (const { button } of buttons) expectPressesAtEdges(button);
    // They still fit in one row.
    expect(new Set(buttons.map(({ box }) => box.top)).size).toBe(1);
  });

  test('with larger text, the year goes below the month, so no arrow is cut off', async () => {
    document.documentElement.style.fontSize = '200%';
    onTestFinished(() => {
      document.documentElement.style.fontSize = '';
    });
    const { input, menu } = await setup({ value: '2026-10-15', props: { locale: 'vi' } });
    input.focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-10-15'));
    const calendar = menu()!.querySelector<HTMLElement>('.rio-date-picker__calendar')!;
    const buttons = headerButtons(calendar);
    for (const { button, start, end } of buttons) {
      expect(start, `${button.ariaLabel} start`).toBeGreaterThanOrEqual(0);
      expect(end, `${button.ariaLabel} end`).toBeLessThanOrEqual(calendar.clientWidth);
      expectPressesAtEdges(button);
    }
    const [month, year] = [buttons.slice(0, 3), buttons.slice(3)];
    expect(new Set(month.map(({ box }) => box.top)).size).toBe(1);
    expect(new Set(year.map(({ box }) => box.top)).size).toBe(1);
    // 8px apart, so the 48px targets of the two rows meet
    expect(year[0]!.box.top - month[0]!.box.bottom).toBe(8);
    expect(menu()!.scrollWidth).toBe(menu()!.clientWidth);
    // The other months' names, which hold the label's width, give the calendar no height to scroll.
    const label = calendar.querySelector('.rio-date-picker__month-label')!;
    expect(label.scrollHeight).toBe(label.clientHeight);
  });

  test.each(['en-US', 'vi', 'ru'])(
    'the header’s buttons stay where they are as the months turn, with larger text too: %s',
    async (locale) => {
      onTestFinished(() => {
        document.documentElement.style.fontSize = '';
      });
      const { input, menu } = await setup({ value: '2026-01-15', props: { locale } });
      input.focus();
      await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
      await vi.waitFor(() => expect(focusedDate()).toBe('2026-01-15'));
      const calendar = menu()!.querySelector<HTMLElement>('.rio-date-picker__calendar')!;
      const top = () => calendar.getBoundingClientRect().top;
      const places = () =>
        headerButtons(calendar).map(({ start, end, box }) => [start, end, box.top - top()]);
      const turn = (arrow: 0 | 2) => {
        headerButtons(calendar)[arrow]!.button.click();
        return nextTick();
      };
      for (const size of ['100%', '125%', '200%']) {
        document.documentElement.style.fontSize = size;
        const january = places();
        const names = new Set<string>();
        for (let month = 1; month <= 11; month++) {
          await turn(2);
          names.add(headerButtons(calendar)[1]!.button.textContent!.trim());
          expect(places(), `${size}, month ${month + 1}`).toEqual(january);
        }
        expect(names.size).toBe(11);
        for (let month = 1; month <= 11; month++) await turn(0);
      }
    },
  );

  test('Alt+Down in the field opens it with the focus in', async () => {
    const { input, isOpen } = await setup({ value: '2026-11-27' });
    input.focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
  });

  test('keys move by day, week, month, and year, and Enter chooses and closes', async () => {
    const { screen, state, input, grid, isOpen } = await setup({ value: '2026-11-27' });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    await userEvent.keyboard('{ArrowRight}');
    expect(focusedDate()).toBe('2026-11-28');
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-12-05'));
    expect(grid()!.getAttribute('aria-label')).toBe('December 2026');
    await userEvent.keyboard('{Home}');
    expect(focusedDate()).toBe('2026-12-01');
    await userEvent.keyboard('{End}');
    expect(focusedDate()).toBe('2026-12-31');
    await userEvent.keyboard('{PageUp}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-30'));
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2027-11-30'));
    await userEvent.keyboard('{Enter}');
    expect(state.value).toBe('2027-11-30');
    await vi.waitFor(() => expect(isOpen()).toBe(false));
    expect(document.activeElement).toBe(input);
  });

  test('a click chooses a day, and only OK confirms it; Cancel and Escape don’t', async () => {
    const { screen, state, day, isOpen } = await setup({ value: '2026-11-27' });
    const open = async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
      await vi.waitFor(() => expect(isOpen()).toBe(true));
    };
    await open();
    await userEvent.click(day('2026-11-10'));
    expect(state.value).toBe('2026-11-27');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await vi.waitFor(() => expect(isOpen()).toBe(false));
    expect(state.value).toBe('2026-11-27');

    await open();
    await userEvent.click(day('2026-11-10'));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(isOpen()).toBe(false));
    expect(state.value).toBe('2026-11-27');

    await open();
    await userEvent.click(day('2026-11-10'));
    await userEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(state.value).toBe('2026-11-10');
  });

  test('a press on the page outside, where nothing takes the focus, closes it', async () => {
    const { form, isOpen, input } = await setup();
    await userEvent.click(input);
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    await userEvent.click(form, { position: { x: 5, y: 5 } });
    await vi.waitFor(() => expect(isOpen()).toBe(false));
  });

  test('a click without a pointer, as assistive technology may send, doesn’t open it', async () => {
    const { input, isOpen } = await setup();
    input.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(isOpen()).toBe(false);
  });

  test('Enter in the field reads the date and closes the calendar', async () => {
    const { state, input, isOpen } = await setup();
    await userEvent.click(input);
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    await userEvent.type(input, '4/5/2026{Enter}');
    expect(state.value).toBe('2026-04-05');
    await vi.waitFor(() => expect(isOpen()).toBe(false));
  });

  test('a press outside, or the focus leaving, closes it, with the focus where the press put it', async () => {
    const { screen, isOpen } = await setup();
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(focusedDate()).toBeTruthy());
    const after = screen.getByRole('button', { name: 'After' });
    await userEvent.click(after);
    await vi.waitFor(() => expect(isOpen()).toBe(false));
    expect(document.activeElement).toBe(after.element());
  });

  test('Tab out of the calendar closes it', async () => {
    const { screen, isOpen } = await setup({ value: '2026-11-27' });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    (screen.getByRole('button', { name: 'OK' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Tab}');
    await vi.waitFor(() => expect(isOpen()).toBe(false));
  });

  test('Shift+M and Shift+Y go to the month and year buttons', async () => {
    const { screen } = await setup({ value: '2026-11-27' });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    await userEvent.keyboard('{Shift>}M{/Shift}');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Choose month, November');
    (document.querySelector('[data-date="2026-11-27"]') as HTMLElement).focus();
    await userEvent.keyboard('{Shift>}Y{/Shift}');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Choose year, 2026');
  });

  test('the month and year lists replace the days', async () => {
    const { screen, grid, container } = await setup({ value: '2026-11-27' });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await userEvent.click(screen.getByRole('button', { name: 'Choose month, November' }));
    expect(grid()).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'March' }));
    await vi.waitFor(() => expect(grid()!.getAttribute('aria-label')).toBe('March 2026'));
    await userEvent.click(screen.getByRole('button', { name: 'Choose year, 2026' }));
    const year = container.querySelector<HTMLElement>('[data-year="2030"]')!;
    await userEvent.click(year);
    await vi.waitFor(() => expect(grid()!.getAttribute('aria-label')).toBe('March 2030'));
  });

  test('the years list opens scrolled to the year shown', async () => {
    const { screen, container } = await setup({ value: '2026-11-27' });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await userEvent.click(screen.getByRole('button', { name: 'Choose year, 2026' }));
    const list = container.querySelector<HTMLElement>('[data-list]')!;
    const year = list.querySelector<HTMLElement>('[data-year="2026"]')!.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    expect(year.top).toBeGreaterThanOrEqual(box.top);
    expect(year.bottom).toBeLessThanOrEqual(box.bottom);
  });

  test('keys with Alt, Ctrl, or Meta are left to the app', async () => {
    const { screen } = await setup({ value: '2026-11-27' });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    for (const key of ['ArrowRight', 'PageDown', 'Enter']) {
      for (const modifier of ['altKey', 'ctrlKey', 'metaKey']) {
        const press = new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          cancelable: true,
          [modifier]: true,
        });
        document.activeElement!.dispatchEvent(press);
        expect(press.defaultPrevented, `${modifier} ${key}`).toBe(false);
      }
    }
    expect(focusedDate()).toBe('2026-11-27');
  });

  test('a chosen day out of reach is filled in its month, not where it follows another', async () => {
    const { screen, container, isOpen, day } = await setup({
      value: '2026-12-02',
      props: { max: '2026-12-01' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    const fill = (el: Element) => getComputedStyle(el).backgroundColor;
    expect(fill(day('2026-12-02'))).not.toBe(fill(day('2026-12-03')));
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    const after = container.querySelector('[data-date="2026-12-02"][data-outside]')!;
    expect(after.hasAttribute('data-selected')).toBe(true);
    expect(fill(after)).toBe('rgba(0, 0, 0, 0)');
  });

  test('min and max: days outside can’t be chosen, and the arrows stop', async () => {
    const { screen, day, state } = await setup({
      value: '2026-11-15',
      props: { min: '2026-11-10', max: '2026-11-20' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    expect(day('2026-11-09').getAttribute('aria-disabled')).toBe('true');
    await expect.element(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();
    await expect.element(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
    await userEvent.click(day('2026-11-09'), { force: true });
    await userEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(state.value).toBe('2026-11-15');
  });

  test('Enter on an unavailable day does nothing', async () => {
    const { screen, state, isOpen } = await setup({
      value: '2026-11-15',
      props: { isDateDisabled: (date: string) => date === '2026-11-16' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-15'));
    await userEvent.keyboard('{ArrowRight}');
    expect(focusedDate()).toBe('2026-11-16');
    await userEvent.keyboard('{Enter}');
    expect(state.value).toBe('2026-11-15');
    expect(isOpen()).toBe(true);
  });

  test('clearable: Clear empties the date', async () => {
    const { screen, state, input } = await setup({
      value: '2026-11-27',
      props: { clearable: true },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(state.value).toBeUndefined();
    await vi.waitFor(() => expect(input.value).toBe(''));
  });

  test('the Enter that reads a typed date also submits it', async () => {
    const { input, submitted } = await setup();
    await userEvent.type(input, '2/3/2026{Enter}');
    expect(submitted).toEqual(['2026-02-03']);
  });

  test('forms get the date as YYYY-MM-DD under its name', async () => {
    const { form } = await setup({ value: '2026-11-27' });
    expect(new FormData(form).get('departure')).toBe('2026-11-27');
  });

  test('disabled, its date stays out of forms, as any disabled control’s value', async () => {
    const { form } = await setup({ value: '2026-11-27', props: { disabled: true } });
    expect(new FormData(form).has('departure')).toBe(false);
  });

  test('the week starts on the language’s first day', async () => {
    const us = await setup({ value: '2026-11-27' });
    await userEvent.click(us.screen.getByRole('button', { name: 'Choose date' }));
    expect(us.container.querySelector('th')!.getAttribute('abbr')).toBe('Sunday');
  });
});

describe('RioDatePicker, modal', () => {
  test('the calendar button opens a dialog; a day and OK confirm it', async () => {
    const { screen, state, container } = await setup({
      value: '2026-11-27',
      props: { variant: 'modal' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    const dialog = container.querySelector('dialog')!;
    await vi.waitFor(() => expect(dialog.open).toBe(true));
    await expect.element(screen.getByRole('dialog', { name: 'Select date' })).toBeVisible();
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    expect(dialog.querySelector('.rio-date-picker-dialog__headline')!.textContent).toBe(
      'Fri, Nov 27',
    );
    await userEvent.click(dialog.querySelector<HTMLElement>('[data-date="2026-11-03"]')!);
    expect(dialog.querySelector('.rio-date-picker-dialog__headline')!.textContent).toBe(
      'Tue, Nov 3',
    );
    expect(state.value).toBe('2026-11-27');
    await userEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(state.value).toBe('2026-11-03');
    await vi.waitFor(() => expect(dialog.open).toBe(false));
  });

  test("clicks and presses in the dialog stay in it, rather than reaching the app's markup; keys go on", async () => {
    const { screen, container } = await setup({ value: '2026-11-27', props: { variant: 'modal' } });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    const dialog = container.querySelector('dialog')!;
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    const out = eventsLeaving(() => dialog);
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.click(dialog.querySelector<HTMLElement>('[data-date="2026-11-03"]')!);
    expect(out).toEqual(['keydown']);
  });

  test('the text input reads the date on OK, and keeps the dialog on an error', async () => {
    const { screen, state, container } = await setup({ props: { variant: 'modal' } });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    const dialog = container.querySelector('dialog')!;
    await vi.waitFor(() => expect(dialog.open).toBe(true));
    await userEvent.click(screen.getByRole('button', { name: 'Switch to text input' }));
    const field = dialog.querySelector<HTMLInputElement>('input')!;
    await vi.waitFor(() => expect(document.activeElement).toBe(field));
    await userEvent.type(field, 'soon');
    await userEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(dialog.open).toBe(true);
    await userEvent.clear(field);
    await userEvent.type(field, '3/4/2027{Enter}');
    expect(state.value).toBe('2027-03-04');
    await vi.waitFor(() => expect(dialog.open).toBe(false));
  });

  test('baselineField: its field, and the text input in its dialog, in the baseline style', async () => {
    const styles = async (baselineField?: boolean) => {
      const { screen, container } = await setup({
        props: { variant: 'modal', initialMode: 'input', baselineField },
      });
      await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
      const fields = () => [...container.querySelectorAll('.rio-text-field')];
      await vi.waitFor(() => expect(fields()).toHaveLength(2));
      const found = fields().map((field) => field.hasAttribute('data-baseline'));
      screen.unmount();
      return found;
    };
    expect(await styles()).toEqual([false, false]);
    expect(await styles(true)).toEqual([true, true]);
  });

  test('clearable: Clear, at the start of the buttons, empties the date', async () => {
    const { screen, state, container } = await setup({
      value: '2026-11-27',
      props: { variant: 'modal', clearable: true },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    const dialog = container.querySelector('dialog')!;
    await vi.waitFor(() => expect(dialog.open).toBe(true));
    const buttons = [...dialog.querySelectorAll('.rio-date-picker__actions button')];
    expect(buttons.map((button) => button.textContent!.trim())).toEqual(['Clear', 'Cancel', 'OK']);
    await userEvent.click(buttons[0]!);
    expect(state.value).toBeUndefined();
  });

  test('the arrows take 48px places side by side; a day and a year take presses 48px across', async () => {
    const { screen, container } = await setup({ value: '2026-11-27', props: { variant: 'modal' } });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    const calendar = container.querySelector('.rio-date-picker__calendar')!;
    const [, previous, next] = headerButtons(calendar);
    expect(next!.start - previous!.end).toBe(8);
    expect(calendar.getBoundingClientRect().width - next!.end).toBe(16);
    expectPressesAtEdges(previous!.button);
    expectPressesAtEdges(next!.button);
    const y = previous!.box.top + previous!.box.height / 2;
    expect(pressedButton(past(previous!.box.right, 3), y)).toBe(previous!.button);
    expect(pressedButton(past(next!.box.left, -3), y)).toBe(next!.button);
    // A day's 40px circle takes presses across its 48px cell, which meets the next.
    const day = container.querySelector<HTMLElement>('[data-current] [data-date="2026-11-18"]')!;
    const box = day.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    expect(pressedButton(past(box.left, -3), middle)).toBe(day);
    expect(pressedButton(past(box.right, 3), middle)).toBe(day);
    expect(pressedButton(box.left + 20, past(box.top, -3))).toBe(day);
    expect(pressedButton(past(box.right, 5), middle)?.dataset.date).toBe('2026-11-19');
    // A year's 36px pill takes presses 48px tall.
    await userEvent.click(screen.getByRole('button', { name: 'Choose year, November 2026' }));
    const year = container.querySelector<HTMLElement>('[data-year="2026"]')!;
    const pill = year.getBoundingClientRect();
    expect(pill.height).toBe(36);
    expect(pressedButton(pill.left + 36, past(pill.top, -5))).toBe(year);
    expect(pressedButton(pill.left + 36, past(pill.bottom, 5))).toBe(year);
  });

  test('a long month and year shrinks the arrows’ places, and every button takes presses to its edges', async () => {
    const { screen, container } = await setup({ value: '2026-11-27', props: { variant: 'modal' } });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    const calendar = container.querySelector('.rio-date-picker__calendar')!;
    // So wide that the arrows' places take about 41px of their 48px, as larger text can take it
    const header = calendar.querySelector<HTMLElement>('.rio-date-picker__header')!;
    const monthAndYear = header.querySelector<HTMLElement>('.rio-date-picker__menu-button')!;
    monthAndYear.style.minInlineSize = `${header.clientWidth - 2 * 41}px`;
    const buttons = headerButtons(calendar);
    expect(buttons).toHaveLength(3);
    const [, previous, next] = buttons;
    expect(next!.start - previous!.end).toBeLessThan(4);
    for (const { button } of buttons) expectPressesAtEdges(button);
  });

  test('the years grid replaces the days', async () => {
    const { screen, container } = await setup({ value: '2026-11-27', props: { variant: 'modal' } });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    await userEvent.click(screen.getByRole('button', { name: 'Choose year, November 2026' }));
    await userEvent.click(container.querySelector<HTMLElement>('[data-year="2028"]')!);
    await vi.waitFor(() =>
      expect(
        container.querySelector('[role="grid"]:not([inert])')!.getAttribute('aria-label'),
      ).toBe('November 2028'),
    );
  });
});

describe('RioDatePicker, modal: the months side by side', () => {
  const open = async (props: Record<string, unknown> = {}) => {
    const opened = await setup({ value: '2026-11-27', props: { variant: 'modal', ...props } });
    await userEvent.click(opened.screen.getByRole('button', { name: 'Choose date' }));
    const dialog = opened.container.querySelector('dialog')!;
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    const pages = dialog.querySelector<HTMLElement>('.rio-date-picker__pages')!;
    const label = () => dialog.querySelector('.rio-date-picker__menu-button')!.textContent!.trim();
    const shown = () =>
      dialog.querySelector('[role="grid"]:not([inert])')!.getAttribute('aria-label');
    return { ...opened, dialog, pages, label, shown };
  };

  test('the months before and after lie beside the one shown, out of reach; the weekdays stay above', async () => {
    const { dialog, pages } = await open();
    const grids = [...pages.querySelectorAll<HTMLElement>('[role="grid"]')];
    expect(grids.map((grid) => grid.getAttribute('aria-label'))).toEqual([
      'October 2026',
      'November 2026',
      'December 2026',
    ]);
    expect(grids.map((grid) => grid.inert)).toEqual([true, false, true]);
    expect(pages.scrollLeft).toBe(pages.clientWidth);
    const weekdays = dialog.querySelector('.rio-date-picker__weekdays')!;
    expect(weekdays.getAttribute('aria-hidden')).toBe('true');
    expect(weekdays.textContent!.replace(/\s/g, '')).toBe('SMTWTFS');
  });

  test('swiped to the next month, it turns there, and the focus goes with it', async () => {
    const { pages, label, shown } = await open();
    // As a swipe leaves it: at rest a month on
    pages.scrollTo({ left: 2 * pages.clientWidth, behavior: 'instant' });
    await vi.waitFor(() => expect(shown()).toBe('December 2026'));
    expect(label()).toBe('December 2026');
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-12-27'));
    // The new month in view, between its own neighbors
    expect(pages.scrollLeft).toBe(pages.clientWidth);
  });

  test('as the months move, the header names the one most in view', async () => {
    const { pages, label, shown } = await open();
    // Held part way, as a finger holds it
    pages.style.scrollSnapType = 'none';
    pages.dispatchEvent(new TouchEvent('touchstart'));
    pages.scrollTo({ left: 1.6 * pages.clientWidth, behavior: 'instant' });
    await vi.waitFor(() => expect(label()).toBe('December 2026'));
    pages.scrollTo({ left: 1.3 * pages.clientWidth, behavior: 'instant' });
    await vi.waitFor(() => expect(label()).toBe('November 2026'));
    expect(shown()).toBe('November 2026');
  });

  test('the arrows slide the months over, and turn as they rest', async () => {
    const { pages, screen, shown } = await open();
    const width = pages.clientWidth;
    const seen: number[] = [];
    pages.addEventListener('scroll', () => seen.push(pages.scrollLeft));
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    await vi.waitFor(() => expect(shown()).toBe('December 2026'));
    // Part way on its way
    expect(seen.some((left) => left > width + 1 && left < 2 * width - 1)).toBe(true);
    expect(pages.scrollLeft).toBe(width);
  });

  test('every press of an arrow counts, however quick', async () => {
    const { pages, screen, shown } = await open();
    const next = screen.getByRole('button', { name: 'Next month' });
    await userEvent.click(next);
    await userEvent.click(next);
    await userEvent.click(next);
    await vi.waitFor(() => expect(shown()).toBe('February 2027'));
    await vi.waitFor(() => expect(pages.scrollLeft).toBe(pages.clientWidth));
    // At rest there: no turn left over
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(shown()).toBe('February 2027');
  });

  test('under reduced motion, the arrows turn at once', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    }));
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const { pages, screen, shown } = await open();
    const seen: number[] = [];
    pages.addEventListener('scroll', () => seen.push(pages.scrollLeft));
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    await vi.waitFor(() => expect(shown()).toBe('December 2026'));
    expect(seen.every((left) => Math.abs(left - pages.clientWidth) < 1)).toBe(true);
  });

  test('the keys move into another month at once', async () => {
    const { pages, shown } = await open();
    await userEvent.keyboard('{PageDown}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-12-27'));
    expect(shown()).toBe('December 2026');
    expect(pages.scrollLeft).toBe(pages.clientWidth);
  });

  test('at the earliest month, none lies before it', async () => {
    const { pages, screen } = await open({ min: '2026-11-05' });
    expect(pages.children).toHaveLength(2);
    expect(pages.scrollLeft).toBe(0);
    const previous = screen.getByRole('button', { name: 'Previous month' }).element();
    expect((previous as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('RioDatePickerDialog', () => {
  test('opens from the app’s own button, and Cancel leaves the date', async () => {
    const state = reactive({ value: '2026-11-27' as string | undefined, open: false });
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: theme }, [
            h('button', { onClick: () => (state.open = true) }, 'Pick'),
            h(DatePickerDialog, {
              locale: 'en-US',
              modelValue: state.value,
              'onUpdate:modelValue': (next: string | undefined) => (state.value = next),
              open: state.open,
              'onUpdate:open': (next: boolean) => (state.open = next),
            }),
          ]),
      ),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Pick' }));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    await userEvent.keyboard('{ArrowLeft}');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await vi.waitFor(() => expect(state.open).toBe(false));
    expect(state.value).toBe('2026-11-27');
  });
});

describe('RioDatePickerDialog, full-screen', () => {
  /** A dialog the app's own button opens */
  const dialogSetup = async (props: Record<string, unknown> = {}, value?: string) => {
    const state = reactive({ value, open: false });
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: theme }, [
            h('button', { type: 'button', onClick: () => (state.open = true) }, 'Pick'),
            h(
              DatePickerDialog,
              {
                locale: 'en-US',
                ...props,
                modelValue: state.value,
                'onUpdate:modelValue': (next: string | undefined) => (state.value = next),
                open: state.open,
                'onUpdate:open': (next: boolean) => (state.open = next),
              },
              { 'close-icon': () => h('i', { class: 'mine' }) },
            ),
          ]),
      ),
    );
    const dialog = (screen.container as HTMLElement).querySelector('dialog')!;
    const open = async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Pick' }));
      await vi.waitFor(() => expect(dialog.open).toBe(true));
    };
    const day = (date: string) => dialog.querySelector<HTMLElement>(`[data-date="${date}"]`)!;
    const headline = () => dialog.querySelector('.rio-date-picker-dialog__headline')!.textContent;
    return { screen, state, dialog, open, day, headline };
  };
  const box = (el: Element) => el.getBoundingClientRect();

  test('basic by default, in a compact window too; adaptive covers a compact one', async () => {
    await page.viewport(412, 800);
    onTestFinished(() => page.viewport(1280, 720));
    const basic = await dialogSetup({}, '2026-11-27');
    await basic.open();
    expect(basic.dialog.hasAttribute('data-full-screen')).toBe(false);
    expect(basic.dialog.offsetWidth).toBe(360);
    expect(basic.dialog.querySelector('.rio-date-picker-dialog__bar')).toBeNull();
    basic.screen.unmount();
    const adaptive = await dialogSetup({ variant: 'adaptive' }, '2026-11-27');
    await adaptive.open();
    expect(adaptive.dialog.hasAttribute('data-full-screen')).toBe(true);
    expect([adaptive.dialog.offsetWidth, adaptive.dialog.offsetHeight]).toEqual([412, 800]);
  });

  test('the months one under another, from the date’s month, with the focus on the date', async () => {
    const { screen, dialog, open, day, headline } = await dialogSetup(
      { variant: 'full-screen' },
      '2026-11-27',
    );
    await open();
    await vi.waitFor(() => expect(dialog.getAnimations({ subtree: true })).toHaveLength(0));
    await expect.element(screen.getByRole('dialog', { name: 'Select date' })).toBeVisible();
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    const months = dialog.querySelector<HTMLElement>('.rio-date-picker__months')!;
    const november = day('2026-11-27').closest<HTMLElement>('[data-month]')!;
    await vi.waitFor(() => expect(months.scrollTop).toBe(november.offsetTop));
    const grid = screen.getByRole('grid', { name: 'November 2026' });
    await expect.element(grid).not.toHaveAttribute('aria-multiselectable');
    expect(day('2026-11-27').closest('td')!.getAttribute('aria-selected')).toBe('true');
    // No month and year buttons: the months scroll.
    expect(dialog.querySelector('.rio-date-picker__menu-button')).toBeNull();
    expect(headline()).toBe('Fri, Nov 27');
    // Laid out as the full-screen range picker: the bar, the 128px header, its headline title large
    expect([box(dialog).width, box(dialog).height]).toEqual([
      window.innerWidth,
      window.innerHeight,
    ]);
    const close = screen.getByRole('button', { name: 'Close' }).element();
    expect(box(close).left + box(close).width / 2).toBe(24);
    expect(close.querySelector('.mine')).not.toBeNull();
    const save = screen.getByRole('button', { name: 'Save' }).element();
    expect(window.innerWidth - box(save).right).toBe(12);
    const title = dialog.querySelector('.rio-date-picker-dialog__title')!;
    expect(box(title).left).toBe(64);
    expect(
      getComputedStyle(dialog.querySelector('.rio-date-picker-dialog__headline')!).fontSize,
    ).toBe('22px');
    expect(box(dialog.querySelector('.rio-date-picker-dialog__divider')!).top).toBe(128);
    // The months scroll under Cancel and OK, with a divider between.
    const actions = dialog.querySelector('.rio-date-picker__actions')!;
    expect(getComputedStyle(actions).borderTopWidth).toBe('1px');
    await expect.element(screen.getByRole('button', { name: 'OK' })).toBeVisible();
  });

  test('only the months near those in view render their days', async () => {
    const { dialog, open } = await dialogSetup({ variant: 'full-screen' }, '2026-11-27');
    await open();
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    const months = dialog.querySelectorAll('[data-month]').length;
    await vi.waitFor(() =>
      expect(dialog.querySelectorAll('[data-month] table').length).toBeLessThan(months),
    );
    expect(dialog.querySelector('[data-month="2026-11"] table')).not.toBeNull();
    expect(dialog.querySelector('[data-month="2027-11"] table')).toBeNull();
  });

  test('a press chooses one day; the close button leaves it, and Save saves it', async () => {
    const leave = await dialogSetup({ variant: 'full-screen' }, '2026-11-27');
    await leave.open();
    await userEvent.click(leave.day('2026-12-02'));
    expect(leave.headline()).toBe('Wed, Dec 2');
    await userEvent.click(leave.day('2026-12-09'));
    expect(leave.headline()).toBe('Wed, Dec 9');
    expect(leave.dialog.querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
    await userEvent.click(leave.screen.getByRole('button', { name: 'Close' }));
    await vi.waitFor(() => expect(leave.dialog.open).toBe(false));
    expect(leave.state.value).toBe('2026-11-27');
    leave.screen.unmount();

    const save = await dialogSetup({ variant: 'full-screen' }, '2026-11-27');
    await save.open();
    await userEvent.click(save.day('2026-12-02'));
    await userEvent.click(save.screen.getByRole('button', { name: 'Save' }));
    await vi.waitFor(() => expect(save.dialog.open).toBe(false));
    expect(save.state.value).toBe('2026-12-02');
  });

  test('keys move from month to month, and Enter chooses the day and closes', async () => {
    const { state, dialog, open } = await dialogSetup({ variant: 'full-screen' }, '2026-11-27');
    await open();
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-12-04'));
    await userEvent.keyboard('{PageDown}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2027-01-04'));
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(dialog.open).toBe(false));
    expect(state.value).toBe('2027-01-04');
  });

  test('adaptive, as the window narrows and widens while open, the calendar shown keeps the focused date', async () => {
    onTestFinished(() => page.viewport(1280, 720));
    const { dialog, open } = await dialogSetup({ variant: 'adaptive' }, '2026-11-27');
    await open();
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    await userEvent.keyboard('{PageDown}{PageDown}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2027-01-27'));
    await page.viewport(412, 800);
    await vi.waitFor(() => expect(dialog.hasAttribute('data-full-screen')).toBe(true));
    await vi.waitFor(() => expect(focusedDate()).toBe('2027-01-27'));
    const months = dialog.querySelector<HTMLElement>('.rio-date-picker__months')!;
    const january = dialog.querySelector<HTMLElement>('[data-month="2027-01"]')!;
    await vi.waitFor(() => expect(months.scrollTop).toBe(january.offsetTop));
    await userEvent.keyboard('{PageDown}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2027-02-27'));
    await page.viewport(1280, 720);
    await vi.waitFor(() => expect(dialog.hasAttribute('data-full-screen')).toBe(false));
    await vi.waitFor(() => expect(focusedDate()).toBe('2027-02-27'));
    expect(dialog.querySelector('[role="grid"]:not([inert])')!.getAttribute('aria-label')).toBe(
      'February 2027',
    );
  });

  test('the bar going away as the window widens, with the focus on Save, the focus goes to the date', async () => {
    await page.viewport(412, 800);
    onTestFinished(() => page.viewport(1280, 720));
    const { screen, dialog, open } = await dialogSetup({ variant: 'adaptive' }, '2026-11-27');
    await open();
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
    (screen.getByRole('button', { name: 'Save' }).element() as HTMLElement).focus();
    await page.viewport(1280, 720);
    await vi.waitFor(() => expect(dialog.hasAttribute('data-full-screen')).toBe(false));
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-11-27'));
  });

  test('RioDatePicker’s dialogVariant gives the modal picker’s dialog its variant', async () => {
    const { screen, state, container } = await setup({
      value: '2026-11-27',
      props: { variant: 'modal', dialogVariant: 'full-screen' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    const dialog = container.querySelector('dialog')!;
    await vi.waitFor(() => expect(dialog.open).toBe(true));
    expect(dialog.hasAttribute('data-full-screen')).toBe(true);
    await userEvent.click(dialog.querySelector<HTMLElement>('[data-date="2026-12-01"]')!);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(state.value).toBe('2026-12-01');
  });
});

describe('languages', () => {
  test('RioLocaleProvider gives its language: text, format, and the week', async () => {
    const screen = await render(
      defineComponent(
        () => () =>
          h(LocaleProvider, { locale: 'ko-KR' }, () =>
            h(DatePicker, { label: '출발', modelValue: '2026-11-27', style: theme }),
          ),
      ),
    );
    const input = (screen.container as HTMLElement).querySelector('input')!;
    expect(input.value).toBe('2026. 11. 27.');
    await userEvent.click(screen.getByRole('button', { name: '날짜 선택' }));
    await expect.element(screen.getByRole('button', { name: '취소' })).toBeVisible();
    expect((screen.container as HTMLElement).querySelector('th')!.getAttribute('abbr')).toBe(
      '일요일',
    );
  });

  test('createRio sets it for the app, and a ref changes it', async () => {
    const locale = ref('de-DE');
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp(
      defineComponent(() => () => h(DatePicker, { label: 'Datum', modelValue: '2026-11-27' })),
    );
    app.use(createRio({ locale }));
    app.mount(host);
    onTestFinished(() => {
      app.unmount();
      host.remove();
    });
    const input = host.querySelector('input')!;
    expect(input.value).toBe('27.11.2026');
    locale.value = 'en-GB';
    await vi.waitFor(() => expect(input.value).toBe('27/11/2026'));
  });

  test('a component’s messages replace the table’s', async () => {
    const screen = await render(DatePicker, {
      props: { locale: 'en-US', messages: { openCalendar: 'Pick a day' } },
    });
    await expect.element(screen.getByRole('button', { name: 'Pick a day' })).toBeVisible();
  });
});
