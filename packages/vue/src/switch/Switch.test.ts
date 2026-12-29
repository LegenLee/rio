import { attachTheme } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { server, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, reactive } from 'vue';
import Switch from './Switch.vue';
import { expectRingOnFocus } from '../test/focus-ring';
import { forceColors, systemColor } from '../test/forced-colors';

const touch = (el: Element, type: string, clientX: number, pointerType = 'touch') =>
  el.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      isPrimary: true,
      pointerId: 3,
      pointerType,
      clientX,
      buttons: type === 'pointerdown' ? 1 : 0,
    }),
  );

const handleLeft = (root: Element) =>
  getComputedStyle(root.querySelector('.rio-switch__handle')!).insetInlineStart;

/** The switch's input, which has the role, the root around it, and the track beside it */
const parts = (screen: { getByRole: (role: 'switch') => { element(): Element } }) => {
  const input = screen.getByRole('switch').element() as HTMLInputElement;
  const root = input.closest<HTMLElement>('.rio-switch')!;
  return { input, root, track: root.querySelector<HTMLElement>('.rio-switch__track')! };
};

/** A switch in a form, as an app would write it, with its state kept by the app */
const inForm = async (attrs: Record<string, unknown> = {}, selected = false) => {
  const state = reactive({ selected, submitted: 0 });
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'form',
          {
            onSubmit: (event: Event) => {
              event.preventDefault();
              state.submitted++;
            },
          },
          [
            h(Switch, {
              ...attrs,
              modelValue: state.selected,
              'onUpdate:modelValue': (next: boolean) => (state.selected = next),
            }),
            // With a submit button, Enter in any of the form's inputs may submit it.
            h('button', 'Send'),
          ],
        ),
    ),
  );
  const form = screen.container.querySelector('form')!;
  return { screen, state, form, ...parts(screen) };
};

describe('RioSwitch', () => {
  test('is an off native checkbox with the switch role, on a track of the spec size', async () => {
    const screen = await render(Switch);
    const { input, track } = parts(screen);
    expect([input.type, input.checked]).toEqual(['checkbox', false]);
    const style = getComputedStyle(track);
    expect([style.width, style.height]).toEqual(['52px', '32px']);
  });

  test('without v-model, it keeps its state, and reports each change', async () => {
    const screen = await render(Switch);
    const { input } = parts(screen);
    await userEvent.click(input);
    await vi.waitFor(() => expect(input.checked).toBe(true));
    await userEvent.click(input);
    await vi.waitFor(() => expect(input.checked).toBe(false));
    expect(screen.emitted('update:modelValue')).toEqual([[true], [false]]);
  });

  test('bound with its event, the app owns the state: a change it turns down doesn’t stick', async () => {
    const screen = await render(Switch, {
      props: { modelValue: false, 'onUpdate:modelValue': () => {} },
    });
    const { input } = parts(screen);
    await userEvent.click(input);
    expect(screen.emitted('update:modelValue')).toEqual([[true]]);
    // The app didn't follow, so it shows off again.
    await vi.waitFor(() => expect(input.checked).toBe(false));
    await screen.rerender({ modelValue: true });
    await vi.waitFor(() => expect(input.checked).toBe(true));
  });

  test('bound one way, the prop sets it, and a click shows until the prop changes', async () => {
    const screen = await render(Switch, { props: { modelValue: true } });
    const { input } = parts(screen);
    await userEvent.click(input);
    await vi.waitFor(() => expect(input.checked).toBe(false));
    expect(screen.emitted('update:modelValue')).toEqual([[false]]);
    await screen.rerender({ modelValue: false });
    await screen.rerender({ modelValue: true });
    await vi.waitFor(() => expect(input.checked).toBe(true));
  });

  test('Space and Enter both toggle, as the spec says', async () => {
    const screen = await render(Switch);
    parts(screen).input.focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{Enter}');
    expect(screen.emitted('update:modelValue')).toHaveLength(2);
  });

  test('disabled is not focusable and emits nothing', async () => {
    const screen = await render(Switch, { props: { disabled: true } });
    const { input } = parts(screen);
    input.focus();
    expect(document.activeElement).not.toBe(input);
    await userEvent.click(input, { force: true });
    expect(screen.emitted('update:modelValue')).toBeUndefined();
  });

  test('softDisabled stays focusable but emits nothing, even when dragged', async () => {
    const screen = await render(Switch, { props: { softDisabled: true } });
    const { input } = parts(screen);
    input.focus();
    expect(document.activeElement).toBe(input);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    touch(input, 'pointerdown', 10);
    touch(input, 'pointermove', 60);
    touch(input, 'pointerup', 60);
    expect(screen.emitted('update:modelValue')).toBeUndefined();
    expect(input.checked).toBe(false);
  });

  describe('in a form', () => {
    test('submits its value under its name while on, and nothing while off', async () => {
      const off = await inForm({ name: 'wifi' });
      expect(new FormData(off.form).has('wifi')).toBe(false);
      off.screen.unmount();
      const on = await inForm({ name: 'wifi' }, true);
      await vi.waitFor(() => expect(new FormData(on.form).get('wifi')).toBe('on'));
      on.screen.unmount();
      const custom = await inForm({ name: 'wifi', value: 'yes' }, true);
      await vi.waitFor(() => expect(new FormData(custom.form).get('wifi')).toBe('yes'));
    });

    test('a click or Enter toggles it, and never submits the form', async () => {
      const { state, input } = await inForm({ name: 'wifi' });
      await userEvent.click(input);
      expect(state.selected).toBe(true);
      input.focus();
      await userEvent.keyboard('{Enter}');
      expect(state.selected).toBe(false);
      expect(state.submitted).toBe(0);
    });

    test('Enter with Ctrl is left to the app', async () => {
      const { state, input } = await inForm({ name: 'wifi' });
      // Whether the switch let Enter through, as the form sees it bubble
      const prevented: boolean[] = [];
      input.form!.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') prevented.push(event.defaultPrevented);
      });
      input.focus();
      await userEvent.keyboard('{Control>}{Enter}{/Control}');
      expect(state.selected).toBe(false);
      expect(prevented).toEqual([false]);
    });

    test('required: the form is invalid until it is on', async () => {
      const { form, input, state } = await inForm({ name: 'terms', required: true });
      expect(form.checkValidity()).toBe(false);
      expect(input.validity.valueMissing).toBe(true);
      state.selected = true;
      await vi.waitFor(() => expect(form.checkValidity()).toBe(true));
    });

    test('a reset leaves the app’s state, which the switch keeps showing', async () => {
      const { form, input } = await inForm({ name: 'wifi' }, true);
      await vi.waitFor(() => expect(input.checked).toBe(true));
      form.reset();
      await vi.waitFor(() => expect(input.checked).toBe(true));
    });
  });

  test('a <label> around it names it, and a click on its text toggles it', async () => {
    const state = reactive({ selected: false });
    const screen = await render(
      defineComponent(
        () => () =>
          h('label', null, [
            h('span', 'Wi-Fi'),
            h(Switch, {
              modelValue: state.selected,
              'onUpdate:modelValue': (next: boolean) => (state.selected = next),
            }),
          ]),
      ),
    );
    await expect.element(screen.getByRole('switch', { name: 'Wi-Fi' })).toBeVisible();
    await userEvent.click(screen.getByText('Wi-Fi'));
    expect(state.selected).toBe(true);
  });

  test('class and style go to the root; every other attribute goes to the input', async () => {
    const screen = await render(Switch, {
      attrs: { class: 'mine', style: 'margin: 3px', id: 'wifi', 'aria-label': 'Wi-Fi' },
    });
    const { input, root } = parts(screen);
    expect(root.classList.contains('mine')).toBe(true);
    expect(root.style.margin).toBe('3px');
    expect([input.id, input.getAttribute('aria-label')]).toEqual(['wifi', 'Wi-Fi']);
    expect(root.hasAttribute('id')).toBe(false);
  });

  test('keyboard focus shows the state layer around the handle and rings the track', async () => {
    const theme = attachTheme(document.documentElement, {
      sourceColor: '#6750a4',
      colorScheme: false,
    });
    onTestFinished(() => theme.detach());
    const screen = await render(Switch);
    const { input, track } = parts(screen);
    const layer = track.querySelector('.rio-switch__state')!;
    expect(getComputedStyle(layer, '::before').opacity).toBe('0');
    await userEvent.tab();
    expect(input.matches(':focus-visible')).toBe(true);
    await expect.poll(() => getComputedStyle(layer, '::before').opacity).toBe('0.1');
    expect(getComputedStyle(track).outlineStyle).toBe('solid');
  });

  test('shows the icon for the current state and grows the handle for it', async () => {
    const screen = await render(Switch, {
      props: { modelValue: true },
      slots: { 'selected-icon': () => '✓' },
    });
    const { root } = parts(screen);
    expect(root.hasAttribute('data-icon')).toBe(true);
    expect(root.querySelector('.rio-switch__icon')?.textContent).toBe('✓');
    await screen.rerender({ modelValue: false });
    expect(root.hasAttribute('data-icon')).toBe(false);
    expect(root.querySelector('.rio-switch__icon')).toBeNull();
  });

  test('puts the handle at the start when off and at the end when on', async () => {
    const screen = await render(Switch);
    const { root } = parts(screen);
    // Off: center 16px, size 16px, inside a 2px outline → 16 - 8 - 2
    expect(handleLeft(root)).toBe('6px');
    await screen.rerender({ modelValue: true });
    // On: center 36px, size 24px → 36 - 12 - 2
    await vi.waitFor(() => expect(handleLeft(root)).toBe('22px'));
  });

  test('a press grows the handle', async () => {
    const screen = await render(Switch);
    const { input, root } = parts(screen);
    const press = { bubbles: true, isPrimary: true, pointerType: 'mouse' };
    input.dispatchEvent(new PointerEvent('pointerdown', { ...press, buttons: 1 }));
    await nextTick();
    await vi.waitFor(() =>
      expect(getComputedStyle(root).getPropertyValue('--rio-switch-handle-size-target')).toBe(
        '28px',
      ),
    );
    input.dispatchEvent(new PointerEvent('pointerup', press));
  });

  test('ripples in the circle around the handle, not on the track', async () => {
    const screen = await render(Switch);
    const { root, track } = parts(screen);
    expect(root.hasAttribute('data-ripple')).toBe(false);
    expect(track.hasAttribute('data-ripple')).toBe(false);
    expect(track.querySelector('.rio-switch__state')!.hasAttribute('data-ripple')).toBe(true);
  });

  test('dragging the handle across with touch turns it on, once', async () => {
    const screen = await render(Switch);
    const { input } = parts(screen);
    touch(input, 'pointerdown', 10);
    touch(input, 'pointermove', 40);
    touch(input, 'pointerup', 45);
    input.click(); // the browser's click after the gesture is swallowed
    expect(screen.emitted('update:modelValue')).toEqual([[true]]);
  });

  test('a short touch is a tap', async () => {
    const screen = await render(Switch);
    const { input } = parts(screen);
    touch(input, 'pointerdown', 10);
    touch(input, 'pointermove', 12);
    touch(input, 'pointerup', 12);
    input.click();
    expect(screen.emitted('update:modelValue')).toEqual([[true]]);
  });

  test('the mouse clicks instead of dragging, as the spec says', async () => {
    const screen = await render(Switch);
    const { input } = parts(screen);
    touch(input, 'pointerdown', 10, 'mouse');
    touch(input, 'pointermove', 40, 'mouse');
    touch(input, 'pointerup', 40, 'mouse');
    input.click();
    expect(screen.emitted('update:modelValue')).toEqual([[true]]);
  });

  test.each(['ltr', 'rtl'])('the 48px target is centered on the track, %s', async (dir) => {
    const screen = await render(defineComponent(() => () => h('div', { dir }, [h(Switch)])));
    const { input, track } = parts(screen);
    const target = input.getBoundingClientRect();
    const box = track.getBoundingClientRect();
    expect([target.width, target.height]).toEqual([52, 48]);
    // Within half a pixel: engines round layout differently (WebKit to 1/64px).
    expect(target.left + target.width / 2).toBeCloseTo(box.left + box.width / 2, 0);
    expect(target.top + target.height / 2).toBeCloseTo(box.top + box.height / 2, 0);
  });

  test("lays out at the 48px target, so stacked switches don't overlap their targets", async () => {
    const screen = await render(() =>
      h('div', { style: 'display: flex; flex-direction: column; align-items: flex-start' }, [
        h(Switch, { 'aria-label': 'Wi-Fi' }),
        h(Switch, { 'aria-label': 'Bluetooth' }),
      ]),
    );
    const [first, second] = screen.container.querySelectorAll<HTMLElement>('.rio-switch');
    const room = first!.getBoundingClientRect();
    const track = first!.querySelector('.rio-switch__track')!.getBoundingClientRect();
    expect([room.width, room.height]).toEqual([52, 48]);
    expect([track.width, track.height]).toEqual([52, 32]);
    expect(track.top - room.top).toBeCloseTo(8, 0);
    const targets = [first, second].map((root) =>
      root!.querySelector('.rio-switch__input')!.getBoundingClientRect(),
    );
    expect(targets[0]!.bottom).toBeLessThanOrEqual(targets[1]!.top + 0.5);
  });

  test('a target size of 0 lays it out at its track, its input over it; one that isn’t a length keeps 48px', async () => {
    const sizes = [];
    for (const size of ['0px', '12']) {
      const screen = await render(() =>
        h('div', { style: `--rio-target-size: ${size}` }, [h(Switch, { 'aria-label': 'Wi-Fi' })]),
      );
      const root = screen.container.querySelector('.rio-switch')!.getBoundingClientRect();
      const input = screen.container.querySelector('input')!.getBoundingClientRect();
      sizes.push([root.width, root.height, input.width, input.height]);
      screen.unmount();
    }
    expect(sizes).toEqual([
      [52, 32, 52, 32],
      [52, 48, 52, 48],
    ]);
  });

  test("an app's margin goes round the room", async () => {
    const screen = await render(() =>
      h('div', { style: 'display: flex; flex-direction: column; align-items: flex-start' }, [
        h(Switch, { style: 'margin-block: 4px' }),
      ]),
    );
    expect((screen.container.firstElementChild as HTMLElement).offsetHeight).toBe(56);
  });

  test('the room above and below the track takes presses, on the input', async () => {
    const screen = await render(() => h('div', { style: 'padding: 16px' }, [h(Switch)]));
    const { input, track } = parts(screen);
    const box = track.getBoundingClientRect();
    const x = box.left + box.width / 2;
    expect(document.elementFromPoint(x, box.top - 4)).toBe(input);
    expect(document.elementFromPoint(x, box.bottom + 4)).toBe(input);
  });
});

describe('RioSwitch, the focus ring', () => {
  test('goes round the track while the input has keyboard focus', async () => {
    const theme = attachTheme(document.documentElement, {
      sourceColor: '#6750a4',
      colorScheme: false,
    });
    onTestFinished(() => theme.detach());
    const screen = await render(() => h('div', { style: { padding: '40px' } }, [h(Switch)]));
    const container = screen.container as HTMLElement;
    await expectRingOnFocus(
      container.querySelector('input')!,
      container.querySelector('.rio-switch__track')!,
    );
  });
});

describe.skipIf(server.browser !== 'chromium')('RioSwitch, in forced colors mode', () => {
  const CLEAR = 'rgba(0, 0, 0, 0)';

  test.each([
    ['off', {}, ['Canvas', 'CanvasText', 'CanvasText', 'Canvas']],
    ['on', { modelValue: true }, ['Highlight', CLEAR, 'HighlightText', 'Highlight']],
    ['off, disabled', { disabled: true }, ['Canvas', 'GrayText', 'GrayText', 'Canvas']],
    [
      'on, disabled',
      { modelValue: true, disabled: true },
      ['GrayText', 'GrayText', 'Canvas', 'GrayText'],
    ],
  ])('the handle and its icon show on the track: %s', async (_, props, colors) => {
    await forceColors();
    const icons = { 'selected-icon': () => h('i'), 'unselected-icon': () => h('i') };
    const screen = await render(() =>
      h('div', { style: { '--rio-motion-fast-effects': '0s' } }, [h(Switch, props, icons)]),
    );
    const { root, track, input } = parts(screen);
    const handle = root.querySelector('.rio-switch__handle')!;
    const drawn = () => {
      const { backgroundColor, borderTopColor } = getComputedStyle(track);
      const { backgroundColor: fill, color } = getComputedStyle(handle);
      return [backgroundColor, borderTopColor, fill, color];
    };
    const expected = colors.map((name) => (name === CLEAR ? name : systemColor(name)));
    expect(drawn()).toEqual(expected);
    // Under the pointer too, where the handle has a color of its own
    await userEvent.hover(input, { force: true });
    expect(root.matches(':hover')).toBe(true);
    expect(drawn()).toEqual(expected);
    const state = root.querySelector('.rio-switch__state')!;
    expect(getComputedStyle(state, '::before').display).toBe('none');
  });

  test('the focus ring is Highlight', async () => {
    await forceColors();
    const { track } = parts(await render(() => h(Switch)));
    await userEvent.tab();
    const { outlineStyle, outlineColor } = getComputedStyle(track);
    expect([outlineStyle, outlineColor]).toEqual(['solid', systemColor('Highlight')]);
  });
});
