import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, reactive } from 'vue';
import { past, pressedButton } from '../test/press';
import DateRangePickerDialog from './DateRangePickerDialog.vue';

const theme = createThemeVariables({ sourceColor: '#6750a4' });

/** A range dialog the app's own button opens, with the range shown in the page */
const setup = async (props: Record<string, unknown> = {}, start?: string, end?: string) => {
  const state = reactive({ start, end, open: false });
  const screen = await render(
    defineComponent(
      () => () =>
        h('div', { style: theme }, [
          h('button', { type: 'button', onClick: () => (state.open = true) }, 'Pick'),
          h(
            DateRangePickerDialog,
            {
              locale: 'en-US',
              ...props,
              start: state.start,
              'onUpdate:start': (next: string | undefined) => (state.start = next),
              end: state.end,
              'onUpdate:end': (next: string | undefined) => (state.end = next),
              open: state.open,
              'onUpdate:open': (next: boolean) => (state.open = next),
            },
            { 'edit-icon': () => 'E', 'calendar-icon': () => 'C' },
          ),
        ]),
    ),
  );
  const dialog = (screen.container as HTMLElement).querySelector('dialog')!;
  const open = async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Pick' }));
    await vi.waitFor(() => expect(dialog.open).toBe(true));
  };
  const months = () => dialog.querySelector<HTMLElement>('.rio-date-picker__months')!;
  const day = (date: string) => dialog.querySelector<HTMLElement>(`[data-date="${date}"]`)!;
  const headline = () => dialog.querySelector('.rio-date-picker-dialog__headline')!.textContent;
  return { screen, state, dialog, open, months, day, headline };
};

const focusedDate = () => (document.activeElement as HTMLElement | null)?.dataset.date;

describe('RioDateRangePickerDialog', () => {
  test('opens on the start, at the top of its month, with the focus on it', async () => {
    const { screen, open, months, day } = await setup({}, '2025-08-17', '2025-08-23');
    await open();
    await expect.element(screen.getByRole('dialog', { name: 'Select dates' })).toBeVisible();
    await vi.waitFor(() => expect(focusedDate()).toBe('2025-08-17'));
    const august = day('2025-08-17').closest<HTMLElement>('[data-month]')!;
    await vi.waitFor(() => expect(months().scrollTop).toBe(august.offsetTop));
    await expect
      .element(screen.getByRole('grid', { name: 'August 2025' }))
      .toHaveAttribute('aria-multiselectable', 'true');
  });

  test('two presses choose a range, the headline follows, and OK sets both ends', async () => {
    const { screen, state, open, day, headline } = await setup({}, '2025-08-01', '2025-08-02');
    await open();
    expect(headline()).toBe('Aug 1 – Aug 2');
    await userEvent.click(day('2025-08-17'));
    expect(headline()).toBe('Aug 17 – End date');
    await userEvent.click(day('2025-08-23'));
    expect(headline()).toBe('Aug 17 – Aug 23');
    expect(day('2025-08-20').closest('td')!.getAttribute('aria-selected')).toBe('true');
    expect([state.start, state.end]).toEqual(['2025-08-01', '2025-08-02']);
    await userEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect([state.start, state.end]).toEqual(['2025-08-17', '2025-08-23']);
    await vi.waitFor(() => expect(state.open).toBe(false));
  });

  test('Cancel and Escape leave the range', async () => {
    const { screen, state, open, day } = await setup({}, '2025-08-17', '2025-08-23');
    await open();
    await userEvent.click(day('2025-08-25'));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await vi.waitFor(() => expect(state.open).toBe(false));
    await open();
    await userEvent.click(day('2025-08-25'));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(state.open).toBe(false));
    expect([state.start, state.end]).toEqual(['2025-08-17', '2025-08-23']);
  });

  test('the arrows go from month to month; Enter on the end confirms the range', async () => {
    const { state, open } = await setup({}, '2025-08-17', '2025-08-18');
    await open();
    await vi.waitFor(() => expect(focusedDate()).toBe('2025-08-17'));
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2025-09-07'));
    expect(state.open).toBe(true);
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(state.open).toBe(false));
    expect([state.start, state.end]).toEqual(['2025-08-17', '2025-09-07']);
  });

  test('Page Up past the months rendered renders more and moves onto them', async () => {
    const { open, dialog } = await setup({}, '2025-08-17');
    await open();
    await vi.waitFor(() => expect(focusedDate()).toBe('2025-08-17'));
    await userEvent.keyboard('{Shift>}{PageUp}{/Shift}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2024-08-17'));
    expect(dialog.querySelector('[data-month="2024-08"]')).not.toBeNull();
  });

  test('scrolling near the end renders more months after the last', async () => {
    const { open, months } = await setup({}, '2025-08-17');
    await open();
    const last = () =>
      [...months().querySelectorAll<HTMLElement>('[data-month]')].at(-1)!.dataset.month;
    await vi.waitFor(() => expect(last()).toBe('2026-08'));
    months().scrollTop = months().scrollHeight;
    await vi.waitFor(() => expect(last()).toBe('2027-08'));
  });

  test('a key that stays on its date, as Home on the 1st, leaves the focus where it goes next', async () => {
    const { screen, open, months } = await setup({}, '2025-08-01');
    await open();
    await vi.waitFor(() => expect(focusedDate()).toBe('2025-08-01'));
    await userEvent.keyboard('{Home}');
    expect(focusedDate()).toBe('2025-08-01');
    // To the OK button, then months rendering below as the list scrolls: the focus stays there.
    const ok = screen.getByRole('button', { name: 'OK' }).element() as HTMLElement;
    ok.focus();
    const last = () =>
      [...months().querySelectorAll<HTMLElement>('[data-month]')].at(-1)!.dataset.month;
    const before = last();
    months().scrollTop = months().scrollHeight;
    await vi.waitFor(() => expect(last()).not.toBe(before));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(document.activeElement).toBe(ok);
  });

  test('months added above leave the months in view where they were', async () => {
    const { open, months, dialog } = await setup({}, '2025-08-17');
    await open();
    const first = () => months().querySelector<HTMLElement>('[data-month]')!.dataset.month;
    await vi.waitFor(() => expect(first()).toBe('2025-05'));
    // Opening on August puts May to July above the view, out of reach of the top.
    const june = () => dialog.querySelector<HTMLElement>('[data-month="2025-06"]')!;
    months().scrollTop = june().offsetTop;
    const top = june().getBoundingClientRect().top;
    await vi.waitFor(() => expect(first()).toBe('2024-05'));
    expect(june().getBoundingClientRect().top).toBe(top);
  });

  test('months far from those in view keep their name and their height, without their days', async () => {
    const { open, months, dialog } = await setup({}, '2025-08-17');
    await open();
    const month = (name: string) => dialog.querySelector<HTMLElement>(`[data-month="${name}"]`)!;
    const hasDays = (name: string) => !!month(name).querySelector('table');
    await vi.waitFor(() => expect(hasDays('2025-08')).toBe(true));
    expect(hasDays('2026-06')).toBe(false);
    expect(month('2026-06').querySelector('.rio-date-picker__subhead')!.textContent).toBe(
      'June 2026',
    );
    // A month's place is as tall as its weeks: June 2026 has five, as its grid will.
    const before = { top: month('2026-06').offsetTop, height: month('2026-06').offsetHeight };
    const below = { top: month('2026-07').offsetTop };
    months().scrollTop = before.top;
    const scrolled = months().scrollTop;
    await vi.waitFor(() => expect(hasDays('2026-06')).toBe(true));
    expect([month('2026-06').offsetTop, month('2026-06').offsetHeight]).toEqual([
      before.top,
      before.height,
    ]);
    expect(month('2026-07').offsetTop).toBe(below.top);
    expect(months().scrollTop).toBe(scrolled);
    // August 2025, out of view now, keeps the date that takes the focus, and its days.
    expect(hasDays('2025-08')).toBe(true);
    expect(hasDays('2025-11')).toBe(false);
  });

  test('with a large font, a month’s place is as tall as its grid still', async () => {
    document.documentElement.style.fontSize = '40px';
    onTestFinished(() => {
      document.documentElement.style.fontSize = '';
    });
    const { open, months, dialog } = await setup({}, '2025-08-17');
    await open();
    const month = (name: string) => dialog.querySelector<HTMLElement>(`[data-month="${name}"]`)!;
    await vi.waitFor(() => expect(month('2025-08').querySelector('table')).not.toBeNull());
    const before = { top: month('2026-06').offsetTop, height: month('2026-06').offsetHeight };
    const below = month('2026-07').offsetTop;
    months().scrollTop = before.top;
    await vi.waitFor(() => expect(month('2026-06').querySelector('table')).not.toBeNull());
    expect([month('2026-06').offsetTop, month('2026-06').offsetHeight]).toEqual([
      before.top,
      before.height,
    ]);
    expect(month('2026-07').offsetTop).toBe(below);
  });

  test('a press on an unavailable day keeps its month: scrolling far away stays there', async () => {
    const { open, months, day } = await setup(
      { isDateDisabled: (date: string) => date === '2025-09-10' },
      '2025-08-17',
    );
    await open();
    await vi.waitFor(() => expect(focusedDate()).toBe('2025-08-17'));
    // An unavailable day is `aria-disabled`, which the test driver waits on unless forced.
    await userEvent.click(day('2025-09-10'), { force: true });
    expect(focusedDate()).toBe('2025-09-10');
    months().scrollTop = months().scrollHeight;
    const far = months().scrollTop;
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(months().scrollTop).toBeGreaterThanOrEqual(far);
    expect(focusedDate()).toBe('2025-09-10');
  });

  test('an unavailable day in the range fades as one outside it, over the range', async () => {
    const { open, day } = await setup(
      { isDateDisabled: (date: string) => ['2025-08-20', '2025-08-27'].includes(date) },
      '2025-08-17',
      '2025-08-23',
    );
    await open();
    const color = (date: string) => getComputedStyle(day(date)).color;
    expect(day('2025-08-20').closest('td')!.hasAttribute('data-in-range')).toBe(true);
    expect(color('2025-08-20')).toBe(color('2025-08-27'));
    expect(color('2025-08-20')).not.toBe(color('2025-08-21'));
  });

  test('Shift+Page Down moves the focus to a month far away, which renders its days', async () => {
    const { open, dialog } = await setup({}, '2025-08-17');
    await open();
    await vi.waitFor(() => expect(focusedDate()).toBe('2025-08-17'));
    expect(dialog.querySelector('[data-month="2026-08"] table')).toBeNull();
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}');
    await vi.waitFor(() => expect(focusedDate()).toBe('2026-08-17'));
    expect(dialog.querySelector('[data-month="2026-08"] table')).not.toBeNull();
  });

  test('a long scroll leaves no days behind', async () => {
    const { open, months, dialog } = await setup({}, '2025-08-17');
    await open();
    const all = () => months().querySelectorAll('[data-month]').length;
    for (let i = 0; i < 4; i++) {
      const count = all();
      months().scrollTop = months().scrollHeight;
      await vi.waitFor(() => expect(all()).toBeGreaterThan(count));
    }
    // Five years of months, and the days of a few
    expect(all()).toBeGreaterThan(60);
    await vi.waitFor(() => expect(dialog.querySelectorAll('table').length).toBeLessThan(10));
    expect(dialog.querySelectorAll('[data-date]').length).toBeLessThan(10 * 31);
  });

  test('min and max keep the months within them', async () => {
    const { open, months } = await setup({ min: '2025-07-10', max: '2025-09-05' }, '2025-08-17');
    await open();
    const all = () => [...months().querySelectorAll<HTMLElement>('[data-month]')];
    await vi.waitFor(() =>
      expect(all().map((month) => month.dataset.month)).toEqual(['2025-07', '2025-08', '2025-09']),
    );
    months().scrollTop = 0;
    months().scrollTop = months().scrollHeight;
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(all()).toHaveLength(3);
  });

  test('a range before 1900 opens on its month', async () => {
    const { screen, open } = await setup({}, '1850-06-01');
    await open();
    await vi.waitFor(() => expect(focusedDate()).toBe('1850-06-01'));
    await expect.element(screen.getByRole('grid', { name: 'June 1850' })).toBeVisible();
  });

  test('a day takes presses across its 48px cell, which meets the next', async () => {
    const { open, day } = await setup({}, '2025-08-17', '2025-08-23');
    await open();
    await vi.waitFor(() => expect(focusedDate()).toBe('2025-08-17'));
    const box = day('2025-08-13').getBoundingClientRect();
    const [x, y] = [Math.round(box.left + box.width / 2), Math.round(box.top + box.height / 2)];
    const pressed = (px: number, py: number) => pressedButton(px, py)?.dataset.date;
    expect(box.width).toBe(40);
    expect(pressed(past(box.left, -3), y)).toBe('2025-08-13');
    expect(pressed(past(box.right, 3), y)).toBe('2025-08-13');
    expect(pressed(x, past(box.top, -3))).toBe('2025-08-13');
    expect(pressed(x, past(box.bottom, 3))).toBe('2025-08-13');
    expect(pressed(past(box.right, 5), y)).toBe('2025-08-14');
  });

  test('the band under the range reaches the container’s edges where a row ends', async () => {
    const { open, day } = await setup({}, '2025-08-14', '2025-08-20');
    await open();
    const band = (date: string) => getComputedStyle(day(date).closest('td')!, '::before');
    // August 14 is a Thursday, the 16th a Saturday, and the 17th a Sunday.
    expect(band('2025-08-14').insetInlineStart).toBe('24px');
    expect(band('2025-08-16').insetInlineEnd).toBe('-12px');
    expect(band('2025-08-17').insetInlineStart).toBe('-12px');
    expect(band('2025-08-20').insetInlineEnd).toBe('24px');
    expect(band('2025-08-21').content).toBe('none');
  });

  test('adaptive by default: a basic dialog 360 × 568 in a wider window, full-screen in a compact one', async () => {
    const { open, dialog } = await setup({}, '2025-08-17');
    await open();
    expect([dialog.offsetWidth, dialog.offsetHeight]).toEqual([360, 568]);
    expect(dialog.querySelector('.rio-date-picker-dialog__bar')).toBeNull();
    await page.viewport(412, 800);
    onTestFinished(() => page.viewport(1280, 720));
    await vi.waitFor(() => expect(dialog.hasAttribute('data-full-screen')).toBe(true));
    expect([dialog.offsetWidth, dialog.offsetHeight]).toEqual([412, 800]);
    expect(dialog.querySelector('.rio-date-picker-dialog__bar')).not.toBeNull();
  });

  test("'basic' stays a basic dialog in a compact window; 'full-screen' covers a wide one", async () => {
    await page.viewport(412, 800);
    onTestFinished(() => page.viewport(1280, 720));
    const basic = await setup({ variant: 'basic' }, '2025-08-17');
    await basic.open();
    expect(basic.dialog.hasAttribute('data-full-screen')).toBe(false);
    expect(basic.dialog.offsetWidth).toBe(360);
    basic.screen.unmount();
    await page.viewport(1280, 720);
    const full = await setup({ variant: 'full-screen' }, '2025-08-17');
    await full.open();
    expect([full.dialog.offsetWidth, full.dialog.offsetHeight]).toEqual([1280, 720]);
  });

  test('the text input takes both dates; Enter confirms, and a range backwards shows an error', async () => {
    const { screen, state, open } = await setup({ initialMode: 'input' });
    await open();
    const startField = screen.getByRole('textbox', { name: 'Start date' });
    const endField = screen.getByRole('textbox', { name: 'End date' });
    await vi.waitFor(() => expect(document.activeElement).toBe(startField.element()));
    await userEvent.fill(startField, '08/23/2025');
    await userEvent.fill(endField, '08/17/2025');
    await userEvent.keyboard('{Enter}');
    await expect.element(screen.getByText('Choose an end date after the start date')).toBeVisible();
    await userEvent.fill(endField, '08/30/2025');
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(state.open).toBe(false));
    expect([state.start, state.end]).toEqual(['2025-08-23', '2025-08-30']);
  });

  test.each([false, true])('its text fields, baselineField %s', async (baselineField) => {
    const { open, dialog } = await setup({ initialMode: 'input', baselineField });
    await open();
    const fields = [...dialog.querySelectorAll('.rio-text-field')];
    expect(fields.map((field) => field.hasAttribute('data-baseline'))).toEqual([
      baselineField,
      baselineField,
    ]);
  });

  test('the mode button switches to the text input and back, with the range', async () => {
    const { screen, open, dialog } = await setup({}, '2025-08-17', '2025-08-23');
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'Switch to text input' }));
    await expect
      .element(screen.getByRole('textbox', { name: 'Start date' }))
      .toHaveValue('08/17/2025');
    await userEvent.fill(screen.getByRole('textbox', { name: 'End date' }), '08/25/2025');
    await userEvent.click(screen.getByRole('button', { name: 'Switch to calendar' }));
    await vi.waitFor(() => expect(focusedDate()).toBe('2025-08-17'));
    expect(
      dialog
        .querySelector('[data-date="2025-08-25"]')!
        .closest('td')!
        .hasAttribute('data-range-end'),
    ).toBe(true);
  });
});

describe('RioDateRangePickerDialog, full-screen', () => {
  const box = (el: Element) => el.getBoundingClientRect();
  /** A color as `getComputedStyle` writes it, from a variable of the theme */
  const color = (dialog: HTMLElement, value: string) => {
    const probe = dialog.appendChild(document.createElement('span'));
    probe.style.color = value;
    const result = getComputedStyle(probe).color;
    probe.remove();
    return result;
  };

  test('covers the window on surface container high, under the bar, by the spec’s measurements', async () => {
    const { screen, open, dialog } = await setup(
      { variant: 'full-screen' },
      '2025-08-17',
      '2025-08-23',
    );
    await open();
    await vi.waitFor(() => expect(dialog.getAnimations({ subtree: true })).toHaveLength(0));
    expect([box(dialog).width, box(dialog).height]).toEqual([
      window.innerWidth,
      window.innerHeight,
    ]);
    const container = getComputedStyle(dialog, '::before');
    expect(container.backgroundColor).toBe(
      color(dialog, 'var(--rio-color-surface-container-high)'),
    );
    expect([container.borderRadius, container.boxShadow]).toEqual(['0px', 'none']);

    // The bar: the close button in a 48px place at the start, 12px from the top; Save 12px from the
    // end
    const close = screen.getByRole('button', { name: 'Close' }).element();
    expect(box(close).left + box(close).width / 2).toBe(24);
    expect(box(close).top + box(close).height / 2).toBe(12 + 24);
    const save = screen.getByRole('button', { name: 'Save' }).element();
    expect(window.innerWidth - box(save).right).toBe(12);
    expect(box(save).top + box(save).height / 2).toBe(12 + 24);

    // The title and the headline 16px after the close button's place; the header is 128px tall.
    const title = dialog.querySelector('.rio-date-picker-dialog__title')!;
    const headline = dialog.querySelector('.rio-date-picker-dialog__headline')!;
    expect(box(title).left).toBe(64);
    expect(box(headline).left).toBe(64);
    expect(getComputedStyle(headline).fontSize).toBe('22px');
    expect(box(dialog.querySelector('.rio-date-picker-dialog__divider')!).top).toBe(128);
    // The mode button in a 48px place, 12px from the end
    const mode = screen.getByRole('button', { name: 'Switch to text input' }).element();
    expect(window.innerWidth - box(mode).right).toBe(12 + 4);
    // Cancel and OK stay at the bottom, as in the spec's drawing.
    await expect.element(screen.getByRole('button', { name: 'OK' })).toBeVisible();
  });

  test('the close button leaves without saving; Save saves the range, as OK does', async () => {
    const leave = await setup({ variant: 'full-screen' }, '2025-08-17', '2025-08-23');
    await leave.open();
    await userEvent.click(leave.day('2025-08-20'));
    await userEvent.click(leave.screen.getByRole('button', { name: 'Close' }));
    await vi.waitFor(() => expect(leave.dialog.open).toBe(false));
    expect([leave.state.start, leave.state.end]).toEqual(['2025-08-17', '2025-08-23']);
    leave.screen.unmount();

    const save = await setup({ variant: 'full-screen' }, '2025-08-17', '2025-08-23');
    await save.open();
    await userEvent.click(save.day('2025-08-20'));
    await userEvent.click(save.day('2025-08-22'));
    await userEvent.click(save.screen.getByRole('button', { name: 'Save' }));
    await vi.waitFor(() => expect(save.dialog.open).toBe(false));
    expect([save.state.start, save.state.end]).toEqual(['2025-08-20', '2025-08-22']);
  });

  test('the bar’s names follow the language; the close-icon slot takes the icon’s place', async () => {
    const ko = await setup({ variant: 'full-screen', locale: 'ko' });
    await ko.open();
    await expect.element(ko.screen.getByRole('button', { name: '닫기' })).toBeVisible();
    await expect.element(ko.screen.getByRole('button', { name: '저장' })).toBeVisible();
    ko.screen.unmount();
    // It opens after the render: the test renderer moves what it renders into place, which would
    // close it.
    const shown = reactive({ open: false });
    const screen = await render(
      defineComponent(
        () => () =>
          h(
            DateRangePickerDialog,
            {
              locale: 'en-US',
              variant: 'full-screen',
              open: shown.open,
              'onUpdate:open': (next: boolean) => (shown.open = next),
            },
            { 'close-icon': () => h('i', { class: 'mine' }) },
          ),
      ),
    );
    shown.open = true;
    const bar = await vi.waitFor(() => {
      const found = (screen.container as HTMLElement).querySelector('.rio-date-picker-dialog__bar');
      expect(found).not.toBeNull();
      return found!;
    });
    expect(bar.querySelector('.mine')).not.toBeNull();
  });
});
