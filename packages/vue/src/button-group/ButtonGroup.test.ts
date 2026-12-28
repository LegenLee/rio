import { attachButtonGroup } from '@rio-m3e/core';
import { createColorScheme, createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { createApp, defineComponent, h, nextTick, ref, type VNode } from 'vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import Tooltip from '../tooltip/Tooltip.vue';
import ButtonGroup from './ButtonGroup.vue';

const theme = createThemeVariables({ sourceColor: '#6750a4' });
const scheme = createColorScheme({ sourceColor: '#6750a4' });
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

/**
 * Renders a group in a container of the given width. `themed` adds the theme's variables, which
 * the connected group's corners need; without them, springs jump straight to their targets.
 */
const renderGroup = (
  props: Record<string, unknown>,
  children: () => VNode[],
  { width = 600, themed = false } = {},
) =>
  render(
    defineComponent(
      () => () =>
        h('div', { style: { width: `${width}px`, ...(themed ? theme : {}) } }, [
          h(ButtonGroup, props, children),
        ]),
    ),
  );

const buttons = (labels: string[], props: (label: string) => object = () => ({})) =>
  labels.map((label) => h(Button, { value: label, ...props(label) }, () => label));

const press = (el: Element) =>
  el.dispatchEvent(
    new PointerEvent('pointerdown', { bubbles: true, isPrimary: true, buttons: 1, pointerId: 1 }),
  );
const release = (el: Element) =>
  el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, isPrimary: true, pointerId: 1 }));
const width = (el: Element) => el.getBoundingClientRect().width;
/** The button's own width, ignoring any width a spring wrote on it. */
const ownWidth = (el: HTMLElement) => {
  const inline = el.style.inlineSize;
  el.style.inlineSize = '';
  const own = width(el);
  el.style.inlineSize = inline;
  return own;
};
/** The widths of the elements over the next few frames. */
const widthsOverFrames = (elements: Element[], frames: number) =>
  new Promise<number[][]>((resolve) => {
    const seen: number[][] = [];
    requestAnimationFrame(function record() {
      seen.push(elements.map(width));
      if (seen.length < frames) requestAnimationFrame(record);
      else resolve(seen);
    });
  });
const corners = (el: Element) => {
  const style = getComputedStyle(el);
  return [style.borderStartStartRadius, style.borderStartEndRadius].map(parseFloat);
};

describe('RioButtonGroup', () => {
  test('is a group whose buttons take its size and shape unless they set their own', async () => {
    const screen = await render(ButtonGroup, {
      props: { size: 'medium', shape: 'square' },
      slots: { default: () => [h(Button, () => 'A'), h(Button, { size: 'xsmall' }, () => 'B')] },
    });
    await expect.element(screen.getByRole('group')).toBeVisible();
    const [a, b] = screen.getByRole('button').elements();
    expect([a!.dataset.size, a!.dataset.shape]).toEqual(['medium', 'square']);
    expect([b!.dataset.size, b!.dataset.shape]).toEqual(['xsmall', 'square']);
  });

  test('a disabled group disables every button in it, whatever its own disabled', async () => {
    const changes: unknown[] = [];
    const screen = await renderGroup(
      {
        selection: 'single',
        modelValue: 'Day',
        disabled: true,
        'onUpdate:modelValue': (next: unknown) => changes.push(next),
      },
      () => [
        ...buttons(['Day', 'Week'], (label) => (label === 'Week' ? { disabled: false } : {})),
        h(IconButton, { label: 'Settings' }, () => 'S'),
      ],
    );
    const all = [...(screen.container as HTMLElement).querySelectorAll('button')];
    expect(all.map((each) => each.disabled)).toEqual([true, true, true]);
    await userEvent.click(all[1]!, { force: true });
    expect(changes).toEqual([]);
  });

  test("icon buttons take the group's size and shape too", async () => {
    const screen = await render(ButtonGroup, {
      props: { size: 'large', shape: 'square' },
      slots: { default: () => [h(IconButton, { label: 'A' }, () => '♡')] },
    });
    const button = screen.getByRole('button').element() as HTMLElement;
    expect([button.dataset.size, button.dataset.shape]).toEqual(['large', 'square']);
  });

  describe('selection', () => {
    test('single: selecting another button replaces the selection', async () => {
      const screen = await render(ButtonGroup, {
        props: { selection: 'single', modelValue: 'One' },
        slots: { default: () => buttons(['One', 'Two']) },
      });
      const one = screen.getByRole('button', { name: 'One' });
      const two = screen.getByRole('button', { name: 'Two' });
      await expect.element(one).toHaveAttribute('aria-pressed', 'true');
      await expect.element(two).toHaveAttribute('aria-pressed', 'false');
      await two.click();
      expect(screen.emitted('update:modelValue')).toEqual([['Two']]);
      await expect.element(two).toHaveAttribute('aria-pressed', 'true');
      await expect.element(one).toHaveAttribute('aria-pressed', 'false');
    });

    test('bound with its event, the selection is the app’s', async () => {
      const screen = await render(ButtonGroup, {
        props: { selection: 'single', modelValue: 'One', 'onUpdate:modelValue': () => {} },
        slots: { default: () => buttons(['One', 'Two']) },
      });
      const one = screen.getByRole('button', { name: 'One' });
      const two = screen.getByRole('button', { name: 'Two' });
      await two.click();
      expect(screen.emitted('update:modelValue')).toEqual([['Two']]);
      // The app didn't follow.
      await expect.element(one).toHaveAttribute('aria-pressed', 'true');
      await screen.rerender({ modelValue: 'Two' });
      await expect.element(two).toHaveAttribute('aria-pressed', 'true');
      await expect.element(one).toHaveAttribute('aria-pressed', 'false');
    });

    test('single and required: the selected button stays on', async () => {
      const screen = await render(ButtonGroup, {
        // `required` written bare in a template, which Vue turns into `true`: its prop type alone
        // takes it.
        props: { selection: 'single', required: '', modelValue: 'One' } as Record<string, unknown>,
        slots: { default: () => buttons(['One', 'Two']) },
      });
      await screen.getByRole('button', { name: 'One' }).click();
      expect(screen.emitted('update:modelValue')).toBeUndefined();
    });

    test('multiple: toggles values in and out', async () => {
      const screen = await render(ButtonGroup, {
        props: { selection: 'multiple', modelValue: ['One'] },
        slots: { default: () => buttons(['One', 'Two']) },
      });
      await screen.getByRole('button', { name: 'Two' }).click();
      expect(screen.emitted('update:modelValue')).toEqual([[['One', 'Two']]]);
    });

    test('a button without a value stays a plain button', async () => {
      const screen = await render(ButtonGroup, {
        props: { selection: 'single' },
        slots: { default: () => [h(Button, () => 'Plain')] },
      });
      const plain = screen.getByRole('button', { name: 'Plain' });
      await expect.element(plain).not.toHaveAttribute('aria-pressed');
      await plain.click();
      expect(screen.emitted('update:modelValue')).toBeUndefined();
    });

    test('a selected icon button shows its selected icon', async () => {
      const screen = await render(ButtonGroup, {
        props: { selection: 'single', modelValue: 'fav' },
        slots: {
          default: () => [
            h(
              IconButton,
              { label: 'Favorite', value: 'fav' },
              { default: () => '♡', 'selected-icon': () => '♥' },
            ),
          ],
        },
      });
      await expect.element(screen.getByRole('button')).toHaveTextContent('♥');
    });
  });

  describe('keyboard', () => {
    test('arrow keys move between buttons, skipping disabled ones', async () => {
      const screen = await render(ButtonGroup, {
        slots: {
          default: () => [
            h(Button, () => 'A'),
            h(Button, { disabled: true }, () => 'B'),
            h(Button, () => 'C'),
          ],
        },
      });
      const [a, , c] = screen.getByRole('button').elements() as HTMLElement[];
      a!.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(document.activeElement).toBe(c);
      await userEvent.keyboard('{ArrowRight}'); // no wrapping past the end
      expect(document.activeElement).toBe(c);
      await userEvent.keyboard('{ArrowLeft}');
      expect(document.activeElement).toBe(a);
    });

    test('arrow keys pass a hidden button', async () => {
      const screen = await render(ButtonGroup, {
        slots: {
          default: () => [
            h(Button, () => 'A'),
            h(Button, { style: { display: 'none' } }, () => 'B'),
            h(Button, () => 'C'),
          ],
        },
      });
      const [a, , c] = [...(screen.container as HTMLElement).querySelectorAll('button')];
      a!.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(document.activeElement).toBe(c);
    });

    test('arrow keys with Alt, Ctrl, Meta, or Shift are left to the app', async () => {
      const screen = await render(ButtonGroup, {
        slots: { default: () => [h(Button, () => 'A'), h(Button, () => 'B')] },
      });
      const [a, b] = screen.getByRole('button').elements() as HTMLElement[];
      a!.focus();
      const arrow = (init: KeyboardEventInit) =>
        a!.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowRight',
            bubbles: true,
            cancelable: true,
            ...init,
          }),
        );
      for (const modifier of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey']) {
        expect(arrow({ [modifier]: true }), modifier).toBe(true);
        expect(document.activeElement).toBe(a);
      }
      expect(arrow({})).toBe(false);
      expect(document.activeElement).toBe(b);
    });

    test('an arrow key the app has handled is left to it', async () => {
      const screen = await render(ButtonGroup, {
        slots: { default: () => [h(Button, () => 'A'), h(Button, () => 'B')] },
      });
      const [a] = screen.getByRole('button').elements() as HTMLElement[];
      a!.addEventListener('keydown', (event) => event.preventDefault());
      a!.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(document.activeElement).toBe(a);
    });

    test('arrow keys work in another document, as an iframe’s', async () => {
      const frame = document.createElement('iframe');
      document.body.append(frame);
      onTestFinished(() => frame.remove());
      const frameDocument = frame.contentDocument!;
      const app = createApp(() =>
        h(ButtonGroup, null, () => [h(Button, () => 'A'), h(Button, () => 'B')]),
      );
      app.mount(frameDocument.body);
      onTestFinished(() => app.unmount());
      await nextTick();
      const [a, b] = [...frameDocument.querySelectorAll('button')];
      a!.focus();
      // The frame's own window, as its keys come from
      const view = frame.contentWindow as Window & typeof globalThis;
      a!.dispatchEvent(
        new view.KeyboardEvent('keydown', {
          key: 'ArrowRight',
          bubbles: true,
          cancelable: true,
        }),
      );
      expect(frameDocument.activeElement).toBe(b);
    });

    test('in right-to-left layouts, the left arrow goes forward', async () => {
      const screen = await render(ButtonGroup, {
        attrs: { dir: 'rtl' },
        slots: { default: () => [h(Button, () => 'A'), h(Button, () => 'B')] },
      });
      const [a, b] = screen.getByRole('button').elements() as HTMLElement[];
      a!.focus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(document.activeElement).toBe(b);
    });
  });

  describe('standard', () => {
    // With the theme the widths move on springs, which is where a stale starting point shows.
    const renderThemed = () =>
      render(ButtonGroup, {
        attrs: { style: theme },
        slots: { default: () => buttons(['One', 'Two', 'Six']) },
      });

    test('after a change of size, a press starts from the new widths', async () => {
      const screen = await renderThemed();
      const items = screen.getByRole('button').elements() as HTMLElement[];
      const [one, two] = items;
      // A press at small leaves the springs resting at the small widths.
      press(two!);
      release(two!);
      await vi.waitFor(() => expect(two!.style.inlineSize).toBe(''), { timeout: 2000 });

      await screen.rerender({ size: 'large' });
      const large = items.map(width);
      press(two!);
      const frames = await widthsOverFrames(items, 5);
      for (const [left, middle] of frames) {
        // Never back at the small widths, not even for the first frame.
        expect(middle!).toBeGreaterThanOrEqual(large[1]! - 0.5);
        expect(left!).toBeGreaterThan(large[0]! * 0.8);
      }
      release(one!);
    });

    test('a change of size during a press applies at once', async () => {
      const screen = await renderThemed();
      const [, two] = screen.getByRole('button').elements() as HTMLElement[];
      press(two!);
      await vi.waitFor(() => expect(two!.style.inlineSize).not.toBe(''));

      await screen.rerender({ size: 'large' });
      await vi.waitFor(() => expect(width(two!)).toBeCloseTo(ownWidth(two!) * 1.15, 0));

      release(two!);
      await vi.waitFor(() => expect(two!.style.inlineSize).toBe(''), { timeout: 2000 });
      expect(width(two!)).toBe(ownWidth(two!));
    });

    describe('a change of density', () => {
      /** Three icon buttons in a themed group, and a way to change the density around it */
      const renderDense = async (props: object, from: number) => {
        const screen = await renderGroup(
          {},
          () => ['A', 'B', 'C'].map((label) => h(IconButton, { label, ...props }, () => label)),
          { themed: true },
        );
        const around = (screen.container as HTMLElement).firstElementChild as HTMLElement;
        const setDensity = (density: number) =>
          around.style.setProperty('--rio-density', String(density));
        setDensity(from);
        const items = screen.getByRole('button').elements() as HTMLElement[];
        return { items, setDensity };
      };

      test.each([
        ['small', {}, 0, 28],
        // Its height is 24px at both, so only its target's tells.
        ['extra small and wide', { size: 'xsmall', width: 'wide' }, -2, 28],
        // Its target is as wide as it is, so the widths written change what reports the density.
        ['medium', { size: 'medium' }, 0, 44],
      ])('during a press, applies at once: %s', async (_, props, from, own) => {
        const errors: string[] = [];
        const onError = (event: ErrorEvent) => errors.push(event.message);
        window.addEventListener('error', onError);
        onTestFinished(() => window.removeEventListener('error', onError));
        const { items, setDensity } = await renderDense(props, from);
        const [one, two] = items;
        press(two!);
        await vi.waitFor(() => expect(width(two!)).toBeCloseTo(ownWidth(two!) * 1.15, 1));
        // Held until the widths stop, so nothing but the density changes
        await vi.waitFor(async () =>
          expect(new Set((await widthsOverFrames([two!], 4)).flat()).size).toBe(1),
        );

        setDensity(-3);
        const frames = await widthsOverFrames([one!, two!], 4);
        expect(ownWidth(two!)).toBe(own);
        // A frame late at most
        for (const [left, middle] of frames.slice(2)) {
          expect(middle!).toBeCloseTo(own * 1.15, 1);
          expect(left!).toBeCloseTo(own * 0.925, 1);
        }

        release(two!);
        await vi.waitFor(() =>
          expect(items.map((el) => el.style.inlineSize)).toEqual(['', '', '']),
        );
        expect(items.map(width)).toEqual([own, own, own]);
        // No "ResizeObserver loop" error
        expect(errors).toEqual([]);
      });

      test('as a press ends, applies at once', async () => {
        const { items, setDensity } = await renderDense({}, 0);
        const two = items[1]!;
        press(two);
        await vi.waitFor(() => expect(width(two)).toBeCloseTo(46, 1));

        two.removeAttribute('data-pressed');
        setDensity(-3);
        const frames = await widthsOverFrames(items, 4);
        for (const widths of frames.slice(2)) expect(widths).toEqual([28, 28, 28]);
        release(two);
      });

      test('at rest, writes no widths, and the next press moves on the springs', async () => {
        const { items, setDensity } = await renderDense({}, 0);
        const two = items[1]!;
        press(two);
        await vi.waitFor(() => expect(width(two)).toBeCloseTo(46, 1));
        release(two);
        await vi.waitFor(
          () => expect(items.map((el) => el.style.inlineSize)).toEqual(['', '', '']),
          {
            timeout: 2000,
          },
        );

        setDensity(-3);
        await widthsOverFrames(items, 3);
        expect(items.map((el) => el.style.inlineSize)).toEqual(['', '', '']);

        press(two);
        const [first] = await widthsOverFrames([two], 1);
        expect(first![0]).toBeLessThan(28 * 1.15 - 0.5);
        await vi.waitFor(() => expect(width(two)).toBeCloseTo(28 * 1.15, 1));
        release(two);
      });
    });

    test('a pressed button grows by 15% and its neighbors make room', async () => {
      const screen = await renderGroup({}, () => buttons(['One', 'Two', 'Six']));
      const group = screen.getByRole('group').element();
      const [one, two, six] = screen.getByRole('button').elements();
      const before = [one!, two!, six!].map(width);

      press(two!);
      await vi.waitFor(() => expect(width(two!)).toBeGreaterThan(before[1]!));
      const share = (before[1]! * 0.15) / 2;
      expect(width(two!)).toBeCloseTo(before[1]! * 1.15, 0);
      expect(width(one!)).toBeCloseTo(before[0]! - share, 0);
      expect(width(six!)).toBeCloseTo(before[2]! - share, 0);
      expect(width(group)).toBeCloseTo(before.reduce((a, b) => a + b) + 2 * 12, 0);

      release(two!);
      await vi.waitFor(() => expect([one!, two!, six!].map(width)).toEqual(before));
      expect(two!.style.inlineSize).toBe('');
    });

    describe('buttons with a width of the app’s', () => {
      // 120, 160, and 200px, in rem: the springs write px, so an inline width in rem is the app's,
      // where a px one could be a spring's, rounded, just before it rests.
      const renderWide = async () => {
        const wide = ref('10rem');
        const screen = await renderGroup(
          {},
          () => [
            h(Button, { style: { inlineSize: '7.5rem' } }, () => 'One'),
            h(Button, { style: { inlineSize: wide.value } }, () => 'Two'),
            h(Button, () => 'Six'),
          ],
          { themed: true },
        );
        const items = screen.getByRole('button').elements() as HTMLElement[];
        return { wide, items, own: width(items[2]!) };
      };
      const inline = (items: HTMLElement[]) => items.map((el) => el.style.inlineSize);

      test('grow and make room from it, and have it back after a press, each time', async () => {
        const { items, own } = await renderWide();
        const [one, two, six] = items;
        // 15% of 160px, half from each neighbor, or as much as 15% of its own
        const given = Math.min(12, own * 0.15);
        for (let i = 0; i < 2; i++) {
          press(two!);
          await vi.waitFor(() => {
            expect(width(one!)).toBeCloseTo(108, 1);
            expect(width(two!)).toBeCloseTo(160 + 12 + given, 1);
            expect(width(six!)).toBeCloseTo(own - given, 1);
          });
          release(two!);
          await vi.waitFor(() => expect(inline(items)).toEqual(['7.5rem', '10rem', '']));
          expect(items.map(width)).toEqual([120, 160, own]);
        }
      });

      test('changed at rest, the next press starts from the new one', async () => {
        const { wide, items } = await renderWide();
        const [, two] = items;
        press(two!);
        await vi.waitFor(() => expect(width(two!)).toBeGreaterThan(170));
        release(two!);
        await vi.waitFor(() => expect(inline(items)).toEqual(['7.5rem', '10rem', '']));

        wide.value = '12.5rem';
        await nextTick();
        press(two!);
        const frames = await widthsOverFrames([two!], 5);
        for (const [middle] of frames) expect(middle!).toBeGreaterThanOrEqual(200);
        release(two!);
      });

      test('changed during a press, it is the new one they go back to', async () => {
        const { wide, items, own } = await renderWide();
        const [, two] = items;
        press(two!);
        await vi.waitFor(() => expect(width(two!)).toBeGreaterThan(170));
        wide.value = '12.5rem';
        await nextTick();
        release(two!);
        await vi.waitFor(() => expect(inline(items)).toEqual(['7.5rem', '12.5rem', '']));
        expect(items.map(width)).toEqual([120, 200, own]);

        press(two!);
        await vi.waitFor(() => expect(width(two!)).toBeGreaterThan(210));
        wide.value = '';
        await nextTick();
        release(two!);
        await vi.waitFor(() => expect(inline(items)).toEqual(['7.5rem', '', '']));
      });
    });

    test('a hidden button takes no part: those showing beside it are its neighbors', async () => {
      const screen = await renderGroup({}, () => [
        h(Button, () => 'One'),
        h(Button, { style: { display: 'none' } }, () => 'Two'),
        h(Button, () => 'Three'),
        h(Button, () => 'Four'),
      ]);
      const [one, two, three, four] = [
        ...(screen.container as HTMLElement).querySelectorAll('button'),
      ];
      const before = [one!, three!, four!].map(width);

      press(three!);
      await vi.waitFor(() => expect(width(three!)).toBeGreaterThan(before[1]!));
      const share = (before[1]! * 0.15) / 2;
      expect(width(three!)).toBeCloseTo(before[1]! * 1.15, 0);
      expect(width(one!)).toBeCloseTo(before[0]! - share, 0);
      expect(width(four!)).toBeCloseTo(before[2]! - share, 0);
      expect(two!.style.inlineSize).toBe('');

      release(three!);
      await vi.waitFor(() => expect([one!, three!, four!].map(width)).toEqual(before));
    });

    test('a button hidden while it makes room shows at its own width again', async () => {
      const screen = await renderGroup({}, () => buttons(['One', 'Two', 'Six']));
      const [one, two] = screen.getByRole('button').elements() as HTMLElement[];
      const own = width(one!);

      press(two!);
      await vi.waitFor(() => expect(width(one!)).toBeLessThan(own));
      one!.style.display = 'none';
      release(two!);
      await vi.waitFor(() => expect(two!.style.inlineSize).toBe(''));
      one!.style.display = '';
      expect(one!.style.inlineSize).toBe('');
      expect(width(one!)).toBe(own);
    });

    test.each(['taken out of the group', 'hidden'])(
      'a pressed button %s lets its neighbors back to their own widths, on the spring',
      async (how) => {
        const gone = ref(false);
        const screen = await renderGroup(
          {},
          () =>
            ['A', 'B', 'C']
              .filter((label) => how === 'hidden' || label !== 'B' || !gone.value)
              .map((label) =>
                h(
                  IconButton,
                  {
                    key: label,
                    label,
                    style: label === 'B' && gone.value ? { display: 'none' } : {},
                  },
                  () => label,
                ),
              ),
          { themed: true },
        );
        const [one, two, three] = screen.getByRole('button').elements() as HTMLElement[];
        press(two!);
        await vi.waitFor(() => expect([one!, three!].map(width)).toEqual([37, 37]));

        gone.value = true;
        const frames = await widthsOverFrames([one!, three!], 8);
        for (const side of [0, 1])
          expect(frames.some((widths) => widths[side]! > 37.1 && widths[side]! < 39.9)).toBe(true);
        await vi.waitFor(() =>
          expect([one!, three!].map((el) => el.style.inlineSize)).toEqual(['', '']),
        );
        expect([one!, three!].map(width)).toEqual([40, 40]);
      },
    );

    test('detached during a press, it leaves the widths alone, whatever the density', async () => {
      const screen = await render(
        defineComponent(
          () => () =>
            h(
              'div',
              { class: 'rio-button-group', 'data-variant': 'standard', style: theme },
              ['A', 'B', 'C'].map((label) => h(IconButton, { label }, () => label)),
            ),
        ),
      );
      const root = (screen.container as HTMLElement).querySelector<HTMLElement>(
        '.rio-button-group',
      )!;
      const items = screen.getByRole('button').elements() as HTMLElement[];
      const group = attachButtonGroup(root);
      press(items[1]!);
      await vi.waitFor(() => expect(width(items[1]!)).toBeCloseTo(46, 1));

      group.detach();
      root.style.setProperty('--rio-density', '-3');
      const frames = await widthsOverFrames(items, 4);
      for (const widths of frames) expect(widths).toEqual([28, 28, 28]);
      expect(items.map((el) => el.style.inlineSize)).toEqual(['', '', '']);
    });

    test('under a CSS zoom, a pressed button grows by 15% of the width it shows at', async () => {
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: { width: '600px', zoom: 2 } }, [
              h(ButtonGroup, {}, () => buttons(['One', 'Two', 'Six'])),
            ]),
        ),
      );
      const group = screen.getByRole('group').element();
      const [one, two, six] = screen.getByRole('button').elements();
      const before = [one!, two!, six!].map(width);
      const whole = width(group);

      press(two!);
      await vi.waitFor(() => expect(width(two!)).toBeGreaterThan(before[1]!));
      expect(width(two!)).toBeCloseTo(before[1]! * 1.15, 0);
      expect(width(group)).toBeCloseTo(whole, 0);
      release(two!);
      await vi.waitFor(() => expect(two!.style.inlineSize).toBe(''));
    });

    test('in a row too narrow for it, the group keeps its width, and nothing jumps', async () => {
      // The buttons shrink below their own widths, as an app's `min-width: 0` lets them.
      const style = document.head.appendChild(document.createElement('style'));
      style.textContent = '.narrow * { min-width: 0; }';
      onTestFinished(() => style.remove());
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { class: 'narrow', style: { width: '200px', display: 'flex', ...theme } }, [
              h(IconButton, { label: 'Shuffle', variant: 'standard' }, () => 'S'),
              h(ButtonGroup, {}, () => [
                h(IconButton, { label: 'Previous', variant: 'tonal' }, () => 'P'),
                h(IconButton, { label: 'Play', width: 'wide' }, () => 'Y'),
                h(IconButton, { label: 'Next', variant: 'tonal' }, () => 'N'),
              ]),
              h(IconButton, { label: 'Repeat', variant: 'standard' }, () => 'R'),
            ]),
        ),
      );
      const group = screen.getByRole('group').element();
      const items = [...group.querySelectorAll<HTMLElement>('.rio-icon-button')];
      const [, two] = items;
      const before = items.map(width);
      const whole = width(group);
      /** A button's width before the row shrinks it */
      const unshrunk = (el: HTMLElement) => {
        el.style.flexShrink = '0';
        const own = width(el);
        el.style.flexShrink = '';
        return own;
      };
      expect(before[1]).toBeLessThan(unshrunk(two!) - 5);

      press(two!);
      const pressing = await widthsOverFrames([group, ...items], 30);
      release(two!);
      const releasing = await widthsOverFrames([group, ...items], 60);
      for (const [at] of [...pressing, ...releasing]) expect(at).toBeCloseTo(whole, 1);
      // From where it was, a step at a time, and back
      expect(pressing[0]![2]).toBeCloseTo(before[1]!, 0);
      expect(pressing.at(-1)![2]).toBeCloseTo(before[1]! * 1.15, 0);
      for (const frames of [pressing, releasing]) {
        for (let i = 1; i < frames.length; i++) {
          expect(Math.abs(frames[i]![2]! - frames[i - 1]![2]!)).toBeLessThan(6);
        }
      }
      expect(releasing.at(-1)!.slice(1)).toEqual(before);
    });

    test('has the spec spacing for each size', async () => {
      for (const [size, gap] of [
        ['xsmall', '18px'],
        ['small', '12px'],
        ['medium', '8px'],
        ['xlarge', '8px'],
      ] as const) {
        const screen = await render(ButtonGroup, { props: { size } });
        expect(getComputedStyle(screen.getByRole('group').element()).columnGap).toBe(gap);
        screen.unmount();
      }
    });
  });

  describe('connected', () => {
    test('fills its container, with equal buttons 2px apart', async () => {
      const screen = await renderGroup({ variant: 'connected' }, () => buttons(['A', 'B', 'C']));
      expect(width(screen.getByRole('group').element())).toBe(600);
      for (const button of screen.getByRole('button').elements()) {
        expect(width(button)).toBeCloseTo((600 - 2 * 2) / 3, 1);
      }
    });

    test('rounds the ends of the row and keeps the facing corners small', async () => {
      const screen = await renderGroup({ variant: 'connected' }, () => buttons(['A', 'B', 'C']), {
        themed: true,
      });
      const [a, b, c] = screen.getByRole('button').elements();
      // Small: 40px high, so round is 20px; facing corners are corner-small (8px).
      expect([corners(a!), corners(b!), corners(c!)]).toEqual([
        [20, 8],
        [8, 8],
        [8, 20],
      ]);
    });

    test('a square group uses the facing radius at the ends too', async () => {
      const screen = await renderGroup(
        { variant: 'connected', shape: 'square' },
        () => buttons(['A', 'B']),
        { themed: true },
      );
      expect(screen.getByRole('button').elements().map(corners)).toEqual([
        [8, 8],
        [8, 8],
      ]);
    });

    test('a selected button is fully round', async () => {
      const screen = await renderGroup(
        { variant: 'connected', selection: 'single', modelValue: 'B' },
        () => buttons(['A', 'B', 'C']),
        { themed: true },
      );
      expect(corners(screen.getByRole('button', { name: 'B' }).element())).toEqual([20, 20]);
    });

    test('pressing tightens the facing corners and leaves the widths alone', async () => {
      const screen = await renderGroup({ variant: 'connected' }, () => buttons(['A', 'B', 'C']), {
        themed: true,
      });
      const [a, b] = screen.getByRole('button').elements();
      const before = width(b!);
      press(a!);
      // corner-extra-small (4px) on the facing side; the round end stays.
      await vi.waitFor(() => expect(corners(a!)).toEqual([20, 4]));
      expect(width(b!)).toBe(before);
      release(a!);
    });

    test('extra small icon buttons keep a 48px minimum width', async () => {
      const icons = () => ['A', 'B', 'C'].map((label) => h(IconButton, { label }, () => '♡'));
      const screen = await renderGroup({ variant: 'connected', size: 'xsmall' }, icons, {
        width: 100,
      });
      for (const button of screen.getByRole('button').elements()) {
        expect(width(button)).toBe(48);
      }
    });
  });

  // A tooltip's wrapper has no box, and the group looks through it.
  describe('buttons in tooltips', () => {
    const tipped = (labels: string[]) => () =>
      labels.map((label) => h(Tooltip, { text: `About ${label}` }, () => buttons([label])));

    test('connected: the ends of the row and the sizes still go by the buttons', async () => {
      const screen = await renderGroup({ variant: 'connected' }, tipped(['A', 'B', 'C']), {
        themed: true,
      });
      const [a, b, c] = screen.getByRole('button').elements();
      expect([corners(a!), corners(b!), corners(c!)]).toEqual([
        [20, 8],
        [8, 8],
        [8, 20],
      ]);
      for (const button of [a!, b!, c!]) expect(width(button)).toBeCloseTo((600 - 2 * 2) / 3, 1);
    });

    test('arrow keys move between them', async () => {
      const screen = await renderGroup({}, tipped(['A', 'B', 'C']));
      const [a, b, c] = screen.getByRole('button').elements();
      a!.focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(document.activeElement).toBe(b);
      await userEvent.keyboard('{ArrowRight}');
      expect(document.activeElement).toBe(c);
    });

    test('a pressed one grows, and its neighbors make room', async () => {
      const screen = await renderGroup({}, tipped(['One', 'Two', 'Six']));
      const [one, two, six] = screen.getByRole('button').elements();
      const before = [one!, two!, six!].map(width);
      press(two!);
      await vi.waitFor(() => expect(width(two!)).toBeCloseTo(before[1]! * 1.15, 0));
      expect(width(one!)).toBeLessThan(before[0]!);
      release(two!);
      await vi.waitFor(() => expect([one!, two!, six!].map(width)).toEqual(before));
    });
  });

  describe('color', () => {
    const background = (el: Element) => getComputedStyle(el).backgroundColor;

    test('its buttons take it, unless they set their own', async () => {
      const screen = await renderGroup(
        { color: 'error' },
        () => [
          h(Button, null, () => 'Own'),
          h(Button, { color: 'tertiary' }, () => 'Set'),
          h(IconButton, { label: 'Icon' }, () => '+'),
        ],
        { themed: true },
      );
      const [own, set, icon] = screen.getByRole('button').elements();
      expect([own!, set!, icon!].map(background)).toEqual([
        rgb(scheme.error),
        rgb(scheme.tertiary),
        rgb(scheme.error),
      ]);
    });

    test("buttons in a menu, dialog, or tooltip opened inside keep the theme's colors", async () => {
      const screen = await renderGroup(
        { color: 'error' },
        () => [
          h(Button, null, () => 'Outside'),
          h('div', { popover: 'manual' }, [h(Button, null, () => 'Inside')]),
        ],
        { themed: true },
      );
      (document.querySelector('[popover]') as HTMLElement).showPopover();
      const inside = screen.getByRole('button', { name: 'Inside' }).element();
      expect(background(inside)).toBe(rgb(scheme.primary));
    });
  });
});
