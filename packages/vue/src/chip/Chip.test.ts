import { attachTheme } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, reactive, ref, type Component } from 'vue';
import RioMenu from '../menu/Menu.vue';
import RioMenuItem from '../menu/MenuItem.vue';
import BaselineAssistChip from './BaselineAssistChip.vue';
import BaselineFilterChip from './BaselineFilterChip.vue';
import BaselineInputChip from './BaselineInputChip.vue';
import BaselineSuggestionChip from './BaselineSuggestionChip.vue';
import ChipSet from './ChipSet.vue';
import FilterChip from './FilterChip.vue';
import InputChip from './InputChip.vue';
import { expectRingOnFocus } from '../test/focus-ring';

const svg = () => h('svg', { viewBox: '0 0 24 24' });

const withTheme = () => {
  const theme = attachTheme(document.documentElement, {
    sourceColor: '#6750a4',
    colorScheme: false,
  });
  onTestFinished(() => theme.detach());
};

/** Renders after a button, and moves the focus in from it with Tab, as the keyboard does */
const tabInto = async (vnode: () => ReturnType<typeof h>) => {
  const screen = await render(
    defineComponent(() => () => h('div', [h('button', 'Before'), vnode()])),
  );
  (screen.getByRole('button', { name: 'Before' }).element() as HTMLElement).focus();
  await userEvent.tab();
  return screen;
};

/** Where a part sits inside its chip, along the inline axis, from the chip's start */
const offsets = (root: Element, part: string) => {
  const box = root.querySelector(`.rio-chip__${part}`)!.getBoundingClientRect();
  const chip = root.getBoundingClientRect();
  return { start: box.left - chip.left, end: chip.right - box.right, width: box.width };
};

/** The color a value, such as a color role's variable, gives inside an element */
const colorOf = (element: Element, value: string) => {
  const probe = element.appendChild(document.createElement('span'));
  probe.style.color = value;
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
};

/** The corner radius the chip's corners spring toward */
const cornerTarget = (chip: Element) =>
  getComputedStyle(chip).getPropertyValue('--rio-corner-morph-target');

/** A primary mouse button press on an element, or its release */
const pointer = (element: Element, type: 'pointerdown' | 'pointerup') =>
  element.dispatchEvent(
    new PointerEvent(type, { bubbles: true, isPrimary: true, buttons: 1, pointerType: 'mouse' }),
  );

/** What tells a filter or input chip's styles apart */
interface Style {
  /** Between the icons, or the avatar, and the label */
  gap: number;
  /** The corners: at rest, while selected (at density 0 and -2), and while pressed */
  corners: { rest: string; selected: [string, string]; pressed: string };
  /** An avatar chip's corners while pressed */
  avatarPressed: string;
  /** An unselected filter chip's leading icon, plain and with `color="tertiary"` */
  leading: [string, string];
  /** How much on-surface a disabled chip's outline takes, and a selected one's container */
  disabledOutline: string;
  /** Whether a selected input chip's icon gives way to the selected icon, as its avatar does */
  replacesIcon: boolean;
  /** Whether the corners spring between their states, with the corner-morph primitive */
  morphs: boolean;
}

const EXPRESSIVE: Style = {
  gap: 4,
  corners: { rest: '12px', selected: ['16px', '12px'], pressed: '8px' },
  avatarPressed: '8px',
  leading: ['var(--rio-color-on-surface-variant)', 'var(--rio-color-on-surface-variant)'],
  disabledOutline: '10%',
  replacesIcon: true,
  morphs: true,
};

const BASELINE: Style = {
  gap: 8,
  corners: { rest: '8px', selected: ['8px', '8px'], pressed: '8px' },
  avatarPressed: '16px',
  leading: ['var(--rio-color-primary)', 'var(--rio-color-tertiary)'],
  disabledOutline: '12%',
  replacesIcon: false,
  morphs: false,
};

const filterChips: [string, Component, Style][] = [
  ['RioFilterChip', FilterChip, EXPRESSIVE],
  ['RioBaselineFilterChip', BaselineFilterChip, BASELINE],
];

const inputChips: [string, Component, Style][] = [
  ['RioInputChip', InputChip, EXPRESSIVE],
  ['RioBaselineInputChip', BaselineInputChip, BASELINE],
];

describe.each([
  ['RioBaselineAssistChip', BaselineAssistChip],
  ['RioBaselineSuggestionChip', BaselineSuggestionChip],
] as [string, Component][])('%s', (_, Chip) => {
  test('a button named by its label, 32px tall with a 48px target', async () => {
    const onClick = vi.fn();
    const screen = await render(Chip, { attrs: { onClick }, slots: { default: () => 'Book' } });
    const button = screen.getByRole('button', { name: 'Book' }).element() as HTMLElement;
    expect(button.getBoundingClientRect().height).toBe(32);
    const touch = button.querySelector('.rio-chip__touch')!.getBoundingClientRect();
    expect(touch.height).toBe(48);
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('16px on each side; 8px before a leading icon, which is 18px and 8px from the label', async () => {
    const plain = await render(Chip, { slots: { default: () => 'Book' } });
    const root = plain.container.querySelector('.rio-chip')!;
    expect(offsets(root, 'label')).toMatchObject({ start: 16, end: 16 });
    plain.unmount();
    const withIcon = await render(Chip, { slots: { default: () => 'Book', icon: svg } });
    const chip = withIcon.container.querySelector('.rio-chip')!;
    const icon = offsets(chip, 'icon');
    expect([icon.start, icon.width]).toEqual([8, 18]);
    expect(offsets(chip, 'label').start).toBe(8 + 18 + 8);
  });

  test('with href, a link; disabled, it keeps no address', async () => {
    const screen = await render(Chip, {
      props: { href: '#here', disabled: false },
      slots: { default: () => 'Go' },
    });
    await expect.element(screen.getByRole('link', { name: 'Go' })).toHaveAttribute('href', '#here');
    await screen.rerender({ disabled: true });
    await expect.element(screen.getByRole('link', { name: 'Go' })).not.toHaveAttribute('href');
  });

  test('turned into a link, it ripples on the new state part, and no longer on the old', async () => {
    const screen = await render(Chip, { slots: { default: () => 'Go' } });
    const before = screen.container.querySelector('.rio-chip__state')!;
    expect(before.hasAttribute('data-ripple')).toBe(true);
    await screen.rerender({ href: '#here' });
    const after = screen.container.querySelector('.rio-chip__state')!;
    expect(after).not.toBe(before);
    await vi.waitFor(() => expect(after.hasAttribute('data-ripple')).toBe(true));
    expect(before.hasAttribute('data-ripple')).toBe(false);
  });

  test('disabled takes no focus and no click; soft-disabled takes the focus, not the click', async () => {
    const onClick = vi.fn();
    const disabled = await render(Chip, {
      props: { disabled: true },
      attrs: { onClick },
      slots: { default: () => 'Off' },
    });
    const button = disabled.getByRole('button').element() as HTMLButtonElement;
    button.focus();
    expect(document.activeElement).not.toBe(button);
    disabled.unmount();
    const soft = await render(Chip, {
      props: { softDisabled: true },
      attrs: { onClick },
      slots: { default: () => 'Off' },
    });
    const softButton = soft.getByRole('button').element() as HTMLButtonElement;
    softButton.focus();
    expect(document.activeElement).toBe(softButton);
    await userEvent.click(softButton, { force: true });
    expect(onClick).not.toHaveBeenCalled();
  });

  test('focus from the keyboard darkens the outline to the label’s color', async () => {
    withTheme();
    const screen = await tabInto(() => h(Chip, null, () => 'Book'));
    const chip = screen.container.querySelector('.rio-chip') as HTMLElement;
    expect(chip.matches(':focus-visible')).toBe(true);
    const outline = () => getComputedStyle(chip).borderTopColor;
    const label = () => getComputedStyle(chip).color;
    // The colors fade, so wait for them to settle.
    await vi.waitFor(() => expect(outline()).toBe(label()));
    (screen.getByRole('button', { name: 'Before' }).element() as HTMLElement).focus();
    await vi.waitFor(() => expect(outline()).not.toBe(label()));
  });

  test('a press ripples on the state part, which covers the chip', async () => {
    const screen = await render(Chip, { slots: { default: () => 'Book' } });
    const root = screen.container.querySelector('.rio-chip')!;
    const state = root.querySelector('.rio-chip__state')!;
    expect(state.hasAttribute('data-ripple')).toBe(true);
    const box = state.getBoundingClientRect();
    expect(box.width).toBe(root.getBoundingClientRect().width);
  });
});

describe.each(filterChips)('%s', (_, Chip, style) => {
  const check = { 'selected-icon': svg };

  /** A filter chip whose selection the app keeps */
  const setup = async (props: Record<string, unknown> = {}, keep = false) => {
    const state = reactive({ selected: false, changes: [] as boolean[] });
    const screen = await render(
      defineComponent(
        () => () =>
          h(
            Chip,
            {
              ...props,
              modelValue: state.selected,
              'onUpdate:modelValue': (next: boolean) => {
                state.changes.push(next);
                if (!keep) state.selected = next;
              },
            },
            { default: () => 'Wi-Fi', ...check },
          ),
      ),
    );
    const button = screen.getByRole('button', { name: 'Wi-Fi' }).element() as HTMLElement;
    return { screen, state, button };
  };

  test('a toggle button: pressed while selected, the app owning the state', async () => {
    const { button, state } = await setup();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(button);
    expect(state.selected).toBe(true);
    await vi.waitFor(() => expect(button.getAttribute('aria-pressed')).toBe('true'));
  });

  test('a change the app turns down doesn’t stick', async () => {
    const { button, state } = await setup({}, true);
    await userEvent.click(button);
    expect(state.changes).toEqual([true]);
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  test('without v-model, it keeps its state, and reports each change', async () => {
    const screen = await render(Chip, { slots: { default: () => 'Wi-Fi' } });
    const button = screen.getByRole('button', { name: 'Wi-Fi' });
    await button.click();
    await expect.element(button).toHaveAttribute('aria-pressed', 'true');
    await button.click();
    await expect.element(button).toHaveAttribute('aria-pressed', 'false');
    expect(screen.emitted('update:modelValue')).toEqual([[true], [false]]);
  });

  test('Space and Enter toggle it, as a button', async () => {
    const { button, state } = await setup();
    button.focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{Enter}');
    expect(state.changes).toEqual([true, false]);
  });

  test(`selected, the selected icon leads, 8px in and ${style.gap}px from the label`, async () => {
    const { button, state } = await setup();
    expect(button.querySelector('.rio-chip__icon')).toBeNull();
    expect(offsets(button, 'label')).toMatchObject({ start: 16, end: 16 });
    state.selected = true;
    await vi.waitFor(() => expect(button.querySelector('.rio-chip__icon')).not.toBeNull());
    const icon = offsets(button, 'icon');
    expect([icon.start, icon.width]).toEqual([8, 18]);
    expect(offsets(button, 'label').start).toBe(8 + 18 + style.gap);
  });

  test(`a menu chip’s dropdown icon ${style.gap}px from the label and 8px from the end`, async () => {
    const screen = await render(Chip, {
      props: { menu: true },
      slots: { default: () => 'Size', icon: svg, 'dropdown-icon': svg },
    });
    const root = screen.container.querySelector('.rio-chip')!;
    const label = offsets(root, 'label');
    const trailing = offsets(root, 'trailing');
    expect(label.start).toBe(8 + 18 + style.gap);
    expect([trailing.end, trailing.width]).toEqual([8, 18]);
    expect(label.end - trailing.end - trailing.width).toBe(style.gap);
  });

  test(`its corners: ${style.corners.rest}, ${style.corners.selected[0]} selected (${style.corners.selected[1]} at density -2), ${style.corners.pressed} while pressed`, async () => {
    withTheme();
    const screen = await render(() =>
      h('div', [
        h(Chip, null, () => 'Off'),
        h(Chip, { modelValue: true }, () => 'On'),
        h(Chip, { modelValue: true, density: -2 }, () => 'Dense'),
      ]),
    );
    const [off, on, dense] = [...screen.container.querySelectorAll<HTMLElement>('.rio-chip')];
    expect(cornerTarget(off!)).toBe(style.corners.rest);
    expect(cornerTarget(on!)).toBe(style.corners.selected[0]);
    expect(cornerTarget(dense!)).toBe(style.corners.selected[1]);
    expect(getComputedStyle(on!).borderStartStartRadius).toBe(style.corners.selected[0]);
    for (const chip of [off!, on!]) pointer(chip, 'pointerdown');
    await vi.waitFor(() => {
      expect(cornerTarget(off!)).toBe(style.corners.pressed);
      expect(cornerTarget(on!)).toBe(style.corners.pressed);
    });
    // An expressive chip's spring moves the corners, writing them inline; a baseline chip has none.
    expect(off!.hasAttribute('data-corner-morph')).toBe(style.morphs);
    if (style.morphs) {
      await vi.waitFor(() =>
        expect(off!.style.getPropertyValue('--rio-corner-morph-start')).not.toBe(''),
      );
    }
    for (const chip of [off!, on!]) pointer(chip, 'pointerup');
    await vi.waitFor(() => expect(cornerTarget(on!)).toBe(style.corners.selected[0]));
    await vi.waitFor(() =>
      expect(getComputedStyle(on!).borderStartStartRadius).toBe(style.corners.selected[0]),
    );
  });

  test('a keyboard press shows the pressed corners too, then the selected ones', async () => {
    withTheme();
    const { button } = await setup();
    const state = button.querySelector('.rio-chip__state')!;
    // Read the moment the press shows: a keyboard press shows for a moment only.
    const pressed: string[] = [];
    const observer = new MutationObserver(() => {
      if (state.hasAttribute('data-pressed')) pressed.push(cornerTarget(button));
    });
    observer.observe(state, { attributeFilter: ['data-pressed'] });
    onTestFinished(() => observer.disconnect());
    button.focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(pressed).toEqual([style.corners.pressed]));
    await vi.waitFor(() => expect(state.hasAttribute('data-pressed')).toBe(false));
    expect(cornerTarget(button)).toBe(style.corners.selected[0]);
  });

  test('unselected, its leading icon takes the style’s color, with a color too', async () => {
    withTheme();
    for (const [color, expected] of [
      [undefined, style.leading[0]],
      ['tertiary', style.leading[1]],
    ] as const) {
      const screen = await render(Chip, {
        props: { color },
        slots: { default: () => 'Wi-Fi', icon: svg },
      });
      const root = screen.container.querySelector('.rio-chip')!;
      const icon = root.querySelector('.rio-chip__icon')!;
      expect(getComputedStyle(icon).color).toBe(colorOf(root, expected));
      screen.unmount();
    }
  });

  test(`disabled, its outline is on-surface at ${style.disabledOutline}, or its container while selected, elevated too`, async () => {
    withTheme();
    const expected = `color-mix(in srgb, var(--rio-color-on-surface) ${style.disabledOutline}, transparent)`;
    for (const [props, property] of [
      [{}, 'borderTopColor'],
      [{ modelValue: true }, 'backgroundColor'],
      [{ modelValue: true, elevated: true }, 'backgroundColor'],
    ] as const) {
      const screen = await render(Chip, {
        props: { disabled: true, ...props },
        slots: { default: () => 'Wi-Fi' },
      });
      const root = screen.container.querySelector('.rio-chip')!;
      expect(getComputedStyle(root)[property]).toBe(colorOf(root, expected));
      screen.unmount();
    }
  });

  test('a press shows the color it leads to: selected’s on an unselected chip, and the other way round', async () => {
    withTheme();
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', [h(Chip, null, () => 'Off'), h(Chip, { modelValue: true }, () => 'On')]),
      ),
    );
    const [off, on] = [...screen.container.querySelectorAll<HTMLElement>('.rio-chip')];
    for (const chip of [off!, on!]) pointer(chip, 'pointerdown');
    const [offState, onState] = [off!, on!].map((chip) => chip.querySelector('.rio-chip__state')!);
    await vi.waitFor(() => expect(offState!.hasAttribute('data-pressed')).toBe(true));
    expect(getComputedStyle(offState!).color).toBe(getComputedStyle(on!).color);
    expect(getComputedStyle(onState!).color).toBe(getComputedStyle(off!).color);
    for (const chip of [off!, on!]) pointer(chip, 'pointerup');
  });

  test('a menu chip opens its menu, anchored to it, and turns its dropdown icon over', async () => {
    const state = reactive({ open: false, size: '' });
    const screen = await render(
      defineComponent(() => {
        const chip = ref();
        return () => [
          h(
            Chip,
            {
              ref: chip,
              menu: true,
              open: state.open,
              modelValue: state.size !== '',
              'onUpdate:open': (next: boolean) => (state.open = next),
            },
            { default: () => state.size || 'Size', 'dropdown-icon': svg },
          ),
          h(
            RioMenu,
            {
              open: state.open,
              anchor: chip.value,
              label: 'Size',
              'onUpdate:open': (next: boolean) => (state.open = next),
            },
            () => h(RioMenuItem, { onClick: () => (state.size = 'Large') }, () => 'Large'),
          ),
        ];
      }),
    );
    const button = screen.getByRole('button', { name: 'Size' }).element() as HTMLElement;
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    expect(button.getAttribute('aria-pressed')).toBeNull();
    await userEvent.click(button);
    await expect.element(screen.getByRole('menu')).toBeVisible();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(getComputedStyle(button.querySelector('.rio-chip__trailing')!).rotate).toBe('180deg');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Large' }));
    await vi.waitFor(() => expect(button.getAttribute('data-selected')).toBe(''));
    expect(button.textContent).toContain('Large');
  });
});

describe.each(inputChips)('%s', (_, Chip, style) => {
  const remove = { 'remove-icon': svg };

  test('remove-only: with the keyboard focus on the remove button, the ring goes round the chip', async () => {
    withTheme();
    const screen = await tabInto(() =>
      h(Chip, { removeOnly: true }, { default: () => 'Ada', ...remove }),
    );
    const chip = screen.container.querySelector('.rio-chip') as HTMLElement;
    const button = chip.querySelector('.rio-chip__remove') as HTMLElement;
    expect(document.activeElement).toBe(button);
    expect(getComputedStyle(chip).outlineStyle).toBe('solid');
    expect(getComputedStyle(button).outlineStyle).toBe('none');
  });

  const setup = async (props: Record<string, unknown> = {}, slots = {}) => {
    const onRemove = vi.fn();
    const onClick = vi.fn();
    const screen = await render(Chip, {
      props,
      attrs: { onRemove, onClick },
      slots: { default: () => 'Ada', ...remove, ...slots },
    });
    return { screen, onRemove, onClick, root: screen.container.querySelector('.rio-chip')! };
  };

  test('a press on the action ripples on the state part', async () => {
    const { root } = await setup();
    expect(root.querySelector('.rio-chip__state')!.hasAttribute('data-ripple')).toBe(true);
  });

  test('the chip’s action and its remove button, named after the label', async () => {
    const { screen, onRemove, onClick } = await setup();
    await userEvent.click(screen.getByRole('button', { name: 'Ada', exact: true }));
    expect(onClick).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'Remove Ada' }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  test('the remove button is named in the chip’s language, or by the app’s message', async () => {
    const korean = await setup({ locale: 'ko' });
    await expect
      .element(korean.screen.getByRole('button', { name: 'Ada 삭제' }))
      .toBeInTheDocument();
    korean.screen.unmount();
    const own = await setup({ messages: { remove: 'Drop {label}' } });
    await expect.element(own.screen.getByRole('button', { name: 'Drop Ada' })).toBeInTheDocument();
  });

  test('Backspace and Delete remove it, from the action or the remove button', async () => {
    const { screen, onRemove } = await setup();
    (screen.getByRole('button', { name: 'Ada', exact: true }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Backspace}');
    (screen.getByRole('button', { name: 'Remove Ada' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Delete}');
    expect(onRemove).toHaveBeenCalledTimes(2);
  });

  test('disabled or soft-disabled, nothing removes it', async () => {
    for (const props of [{ disabled: true }, { softDisabled: true }]) {
      const { screen, onRemove } = await setup(props);
      const button = screen.getByRole('button', { name: 'Remove Ada' });
      await userEvent.click(button, { force: true });
      (button.element() as HTMLElement).focus();
      await userEvent.keyboard('{Delete}');
      expect(onRemove).not.toHaveBeenCalled();
      screen.unmount();
    }
  });

  test('remove-only: the remove button is the one focusable element, and a press anywhere removes it', async () => {
    const { screen, onRemove } = await setup({ removeOnly: true });
    expect(screen.getByRole('button').elements()).toHaveLength(1);
    const button = screen.getByRole('button', { name: 'Remove Ada' }).element() as HTMLElement;
    button.focus();
    await userEvent.keyboard('{Enter}');
    expect(onRemove).toHaveBeenCalledOnce();
    // At the chip's start: on a chip this short, the remove button's 48px target covers the label.
    await userEvent.click(screen.container.querySelector('.rio-chip')!, {
      position: { x: 6, y: 16 },
    });
    expect(onRemove).toHaveBeenCalledTimes(2);
  });

  test('Backspace and Delete with Alt, Ctrl, or Meta are left to the app', async () => {
    const { screen, onRemove } = await setup();
    (screen.getByRole('button', { name: 'Ada', exact: true }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Control>}{Backspace}{/Control}');
    await userEvent.keyboard('{Alt>}{Delete}{/Alt}');
    expect(onRemove).not.toHaveBeenCalled();
  });

  test(`12px before the label, or 8px before an icon or 4px before an avatar, ${style.gap}px from it; the remove icon ${style.gap}px after the label and 8px from the end, with a 48px target`, async () => {
    // A label long enough that the chip's 88px minimum width doesn't hold it
    const plain = await setup({}, { default: () => 'Ada Lovelace' });
    const label = offsets(plain.root, 'label');
    expect(label.start).toBe(12);
    const removeIcon = offsets(plain.root, 'remove-icon');
    expect([removeIcon.end, removeIcon.width]).toEqual([8, 18]);
    expect(label.end - removeIcon.end - removeIcon.width).toBe(style.gap);
    const target = plain.root.querySelector('.rio-chip__remove .rio-chip__touch')!;
    expect(target.getBoundingClientRect().height).toBe(48);
    plain.screen.unmount();
    const icon = await setup({}, { icon: svg });
    expect(offsets(icon.root, 'icon').start).toBe(8);
    expect(offsets(icon.root, 'label').start).toBe(8 + 18 + style.gap);
    icon.screen.unmount();
    const avatar = await setup({}, { avatar: svg, icon: svg });
    const box = offsets(avatar.root, 'avatar');
    expect([box.start, box.width]).toEqual([4, 24]);
    expect(avatar.root.querySelector('.rio-chip__icon')).toBeNull();
    expect(offsets(avatar.root, 'label').start).toBe(4 + 24 + style.gap);
  });

  test(`with an avatar, fully rounded, with density too; without one, ${style.corners.rest} corners`, async () => {
    withTheme();
    const plain = await setup();
    expect(cornerTarget(plain.root)).toBe(style.corners.rest);
    expect(getComputedStyle(plain.root).borderTopLeftRadius).toBe(style.corners.rest);
    plain.screen.unmount();
    for (const [density, radius] of [
      [0, '16px'],
      [-1, '14px'],
      [-2, '14px'],
    ] as const) {
      const avatar = await setup({ density }, { avatar: svg });
      const corners = getComputedStyle(avatar.root);
      expect([corners.borderTopLeftRadius, corners.borderBottomRightRadius]).toEqual([
        radius,
        radius,
      ]);
      avatar.screen.unmount();
    }
  });

  test(`pressed, ${style.corners.pressed} corners, and ${style.avatarPressed} with an avatar`, async () => {
    withTheme();
    for (const [slots, expected] of [
      [{}, style.corners.pressed],
      [{ avatar: svg }, style.avatarPressed],
    ] as const) {
      const { root, screen } = await setup({}, slots);
      expect(root.hasAttribute('data-corner-morph')).toBe(style.morphs);
      const action = root.querySelector('.rio-chip__action')!;
      pointer(action, 'pointerdown');
      await vi.waitFor(() => expect(cornerTarget(root)).toBe(expected));
      pointer(action, 'pointerup');
      screen.unmount();
    }
  });

  describe('toggle', () => {
    const selectedIcon = { 'selected-icon': svg };
    const action = (screen: Awaited<ReturnType<typeof setup>>['screen']) =>
      screen.getByRole('button', { name: 'Ada', exact: true });

    test('a press, Space, and Enter turn it over, unbound too; its remove button doesn’t', async () => {
      const changes: boolean[] = [];
      const { screen, root, onClick, onRemove } = await setup({
        toggle: true,
        'onUpdate:modelValue': (selected: boolean) => changes.push(selected),
      });
      const button = action(screen);
      await expect.element(button).toHaveAttribute('aria-pressed', 'false');
      expect(root.hasAttribute('data-selected')).toBe(false);
      await userEvent.click(button);
      await expect.element(button).toHaveAttribute('aria-pressed', 'true');
      expect(root.hasAttribute('data-selected')).toBe(true);
      (button.element() as HTMLElement).focus();
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');
      expect(changes).toEqual([true, false, true]);
      expect(onClick).toHaveBeenCalledTimes(3);
      const remove = screen.getByRole('button', { name: 'Remove Ada' });
      await userEvent.click(remove);
      expect(remove.element().hasAttribute('aria-pressed')).toBe(false);
      expect(onRemove).toHaveBeenCalledOnce();
      expect(changes).toHaveLength(3);
    });

    test('with v-model, the app selects it, and may turn a change down', async () => {
      const selected = ref(false);
      const accepts = ref(false);
      const screen = await render(
        defineComponent(
          () => () =>
            h(
              Chip,
              {
                toggle: true,
                modelValue: selected.value,
                'onUpdate:modelValue': (next: boolean) => {
                  if (accepts.value) selected.value = next;
                },
              },
              { default: () => 'Ada', ...remove },
            ),
        ),
      );
      const button = action(screen);
      await userEvent.click(button);
      await expect.element(button).toHaveAttribute('aria-pressed', 'false');
      selected.value = true;
      await expect.element(button).toHaveAttribute('aria-pressed', 'true');
      accepts.value = true;
      await userEvent.click(button);
      await expect.element(button).toHaveAttribute('aria-pressed', 'false');
      expect(selected.value).toBe(false);
    });

    test('without it, or remove-only, a model selects nothing', async () => {
      for (const props of [{}, { toggle: true, removeOnly: true }]) {
        const { root, screen } = await setup({ ...props, modelValue: true }, selectedIcon);
        expect(root.hasAttribute('data-selected')).toBe(false);
        expect(root.querySelector('[aria-pressed]')).toBeNull();
        screen.unmount();
      }
    });

    test('selected, secondary container without an outline, and on-secondary-container on it, or its color’s', async () => {
      withTheme();
      for (const [color, role] of [
        [undefined, 'secondary'],
        ['tertiary', 'tertiary'],
      ]) {
        const { root, screen } = await setup({ toggle: true, modelValue: true, color });
        const on = colorOf(root, `var(--rio-color-on-${role}-container)`);
        const chip = getComputedStyle(root);
        expect(chip.backgroundColor).toBe(colorOf(root, `var(--rio-color-${role}-container)`));
        expect(chip.borderTopColor).toBe('rgba(0, 0, 0, 0)');
        expect(chip.color).toBe(on);
        for (const part of ['remove-icon', 'state'])
          expect(getComputedStyle(root.querySelector(`.rio-chip__${part}`)!).color).toBe(on);
        screen.unmount();
      }
    });

    test(`selected, ${style.corners.selected[0]} corners; an avatar’s stay fully rounded`, async () => {
      withTheme();
      const selected = { toggle: true, modelValue: true };
      const plain = await setup(selected);
      expect(getComputedStyle(plain.root).borderTopLeftRadius).toBe(style.corners.selected[0]);
      plain.screen.unmount();
      const avatar = await setup(selected, { avatar: svg, ...selectedIcon });
      expect(getComputedStyle(avatar.root).borderTopLeftRadius).toBe('16px');
    });

    test('selected, a checkmark in a 24px circle takes the avatar’s place, in the container’s color on the label’s', async () => {
      withTheme();
      const { root } = await setup(
        { toggle: true, modelValue: true },
        { avatar: svg, ...selectedIcon },
      );
      expect(root.querySelector('.rio-chip__avatar')).toBeNull();
      const box = offsets(root, 'selected-icon');
      expect([box.start, box.width]).toEqual([4, 24]);
      expect(offsets(root, 'label').start).toBe(4 + 24 + style.gap);
      const circle = getComputedStyle(root.querySelector('.rio-chip__selected-icon')!);
      expect(circle.color).toBe(getComputedStyle(root).backgroundColor);
      expect(circle.backgroundColor).toBe(getComputedStyle(root).color);
    });

    test(`selected, its icon ${style.replacesIcon ? 'gives way to the checkmark' : 'stays, in primary'}`, async () => {
      withTheme();
      for (const [color, role] of [
        [undefined, 'primary'],
        ['tertiary', 'on-tertiary-container'],
      ]) {
        const { root, screen } = await setup(
          { toggle: true, modelValue: true, color },
          { icon: svg, ...selectedIcon },
        );
        const icon = root.querySelector('.rio-chip__icon');
        const circle = root.querySelector('.rio-chip__selected-icon');
        if (style.replacesIcon) {
          expect(icon).toBeNull();
          expect(offsets(root, 'selected-icon').start).toBe(4);
        } else {
          expect(circle).toBeNull();
          expect(offsets(root, 'icon').start).toBe(8);
          expect(getComputedStyle(icon!).color).toBe(colorOf(root, `var(--rio-color-${role})`));
        }
        screen.unmount();
      }
    });

    test('selected, without a checkmark, its icon or its avatar stays; with neither, no checkmark is added', async () => {
      const selected = { toggle: true, modelValue: true };
      for (const leading of ['icon', 'avatar']) {
        const { root, screen } = await setup(selected, { [leading]: svg });
        expect(root.querySelector(`.rio-chip__${leading}`)).not.toBeNull();
        expect(root.querySelector('.rio-chip__selected-icon')).toBeNull();
        screen.unmount();
      }
      const plain = await setup(selected, selectedIcon);
      expect(plain.root.querySelector('.rio-chip__selected-icon')).toBeNull();
      expect(offsets(plain.root, 'label').start).toBe(12);
    });

    test(`selected and disabled, on-surface at ${style.disabledOutline}, with the checkmark in surface on a dim circle`, async () => {
      withTheme();
      const { root } = await setup(
        { toggle: true, modelValue: true, disabled: true },
        { avatar: svg, ...selectedIcon },
      );
      expect(getComputedStyle(root).backgroundColor).toBe(
        colorOf(
          root,
          `color-mix(in srgb, var(--rio-color-on-surface) ${style.disabledOutline}, transparent)`,
        ),
      );
      const circle = getComputedStyle(root.querySelector('.rio-chip__selected-icon')!);
      expect(circle.color).toBe(colorOf(root, 'var(--rio-color-surface)'));
      expect(circle.backgroundColor).toBe(getComputedStyle(root).color);
    });

    test('in a chip set that keeps a selection, without a value, it keeps its own', async () => {
      const changes = vi.fn();
      const screen = await render(ChipSet, {
        props: { selection: 'single', 'onUpdate:modelValue': changes },
        slots: { default: () => h(Chip, { toggle: true }, { default: () => 'Ada', ...remove }) },
      });
      const button = action(screen);
      await userEvent.click(button);
      await expect.element(button).toHaveAttribute('aria-pressed', 'true');
      expect(changes).not.toHaveBeenCalled();
    });
  });

  test('with an action of its own, at least 88px wide; remove-only, as wide as it needs', async () => {
    const short = await render(Chip, { slots: { default: () => 'A', ...remove } });
    expect(short.container.querySelector('.rio-chip')!.getBoundingClientRect().width).toBe(88);
    short.unmount();
    const only = await render(Chip, {
      props: { removeOnly: true },
      slots: { default: () => 'A', ...remove },
    });
    expect(only.container.querySelector('.rio-chip')!.getBoundingClientRect().width).toBeLessThan(
      88,
    );
  });

  test('class and style dress the chip; every other attribute goes to the action', async () => {
    const screen = await render(Chip, {
      attrs: { class: 'mine', style: 'margin: 3px', 'aria-describedby': 'hint' },
      slots: { default: () => 'Ada' },
    });
    const root = screen.container.querySelector('.rio-chip') as HTMLElement;
    expect(root.classList.contains('mine')).toBe(true);
    expect(root.style.margin).toBe('3px');
    expect(root.querySelector('.rio-chip__action')!.getAttribute('aria-describedby')).toBe('hint');
    expect(root.hasAttribute('aria-describedby')).toBe(false);
  });
});

describe.each(filterChips)('%s, removable', (_, Chip, style) => {
  const remove = { 'remove-icon': svg };
  const setup = async (props: Record<string, unknown> = {}, slots = {}) => {
    const onRemove = vi.fn();
    const changes: boolean[] = [];
    const screen = await render(Chip, {
      props: { removable: true, ...props },
      attrs: { onRemove, 'onUpdate:modelValue': (next: boolean) => changes.push(next) },
      slots: { default: () => 'Vegan', ...remove, ...slots },
    });
    return { screen, onRemove, changes, root: screen.container.querySelector('.rio-chip')! };
  };

  test('its toggle and a remove button named after the label: each does its own', async () => {
    const { screen, root, onRemove, changes } = await setup();
    expect(root.tagName).toBe('SPAN');
    expect(root.hasAttribute('data-removable')).toBe(true);
    const toggle = screen.getByRole('button', { name: 'Vegan', exact: true });
    await expect.element(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(toggle);
    expect(changes).toEqual([true]);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Vegan' }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(changes).toEqual([true]);
  });

  test('selected, it keeps the selected look, its icon, and a press on the toggle ripples', async () => {
    const { root } = await setup({ modelValue: true }, { 'selected-icon': svg });
    expect(root.getAttribute('data-selected')).toBe('');
    expect(root.querySelector('.rio-chip__action .rio-chip__icon')).not.toBeNull();
    expect(root.querySelector('.rio-chip__state')!.hasAttribute('data-ripple')).toBe(true);
  });

  test('Backspace and Delete remove it, from the toggle or the remove button', async () => {
    const { screen, onRemove } = await setup();
    (screen.getByRole('button', { name: 'Vegan', exact: true }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Backspace}');
    (screen.getByRole('button', { name: 'Remove Vegan' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Delete}');
    expect(onRemove).toHaveBeenCalledTimes(2);
  });

  test.each([
    ['disabled', { disabled: true }],
    ['soft-disabled', { softDisabled: true }],
  ])('%s, nothing removes it', async (state, props) => {
    const { screen, root, onRemove, changes } = await setup(props);
    const toggle = screen.container.querySelector<HTMLButtonElement>('.rio-chip__action')!;
    const remove = screen.container.querySelector<HTMLButtonElement>('.rio-chip__remove')!;
    for (const button of [toggle, remove]) {
      if (state === 'disabled') expect(button.disabled).toBe(true);
      else expect(button.getAttribute('aria-disabled')).toBe('true');
      await userEvent.click(button, { force: true });
    }
    if (state === 'soft-disabled') {
      toggle.focus();
      await userEvent.keyboard('{Delete}');
      remove.focus();
      await userEvent.keyboard('{Backspace}');
    }
    expect(onRemove).not.toHaveBeenCalled();
    expect(changes).toEqual([]);
    expect(root.hasAttribute('data-disabled')).toBe(true);
  });

  test('removable turned on and off, the chip changes its shape', async () => {
    const own = reactive({ removable: false });
    const screen = await render(() =>
      h(Chip, { removable: own.removable }, { default: () => 'Vegan', 'remove-icon': svg }),
    );
    const root = () => screen.container.querySelector('.rio-chip')!;
    expect(root().tagName).toBe('BUTTON');
    expect(root().hasAttribute('data-corner-morph')).toBe(style.morphs);
    own.removable = true;
    await vi.waitFor(() => expect(root().tagName).toBe('SPAN'));
    expect(root().querySelector('.rio-chip__remove')).not.toBeNull();
    expect(root().hasAttribute('data-corner-morph')).toBe(style.morphs);
    own.removable = false;
    await vi.waitFor(() => expect(root().tagName).toBe('BUTTON'));
    expect(screen.container.querySelector('.rio-chip__remove')).toBeNull();
  });

  test('selected with a color, the X takes the color’s on-container, as the label does', async () => {
    withTheme();
    const { root } = await setup({ modelValue: true, color: 'tertiary' });
    const expected = colorOf(root, 'var(--rio-color-on-tertiary-container)');
    expect(getComputedStyle(root.querySelector('.rio-chip__remove-icon')!).color).toBe(expected);
    expect(getComputedStyle(root.querySelector('.rio-chip__label')!).color).toBe(expected);
  });

  test(`laid out as an input chip: the remove icon ${style.gap}px after the label and 8px from the end, at least 88px wide`, async () => {
    const short = await setup({}, { default: () => 'A' });
    expect(short.root.getBoundingClientRect().width).toBe(88);
    short.screen.unmount();
    // A label long enough that the minimum width doesn't hold it
    const { root } = await setup({}, { default: () => 'Vegetarian' });
    const label = offsets(root, 'label');
    expect(label.start).toBe(16);
    const removeIcon = offsets(root, 'remove-icon');
    expect([removeIcon.end, removeIcon.width]).toEqual([8, 18]);
    expect(label.end - removeIcon.end - removeIcon.width).toBe(style.gap);
  });

  test('a menu chip keeps its dropdown arrow, and no remove button', async () => {
    const { screen, root } = await setup({ menu: true }, { 'dropdown-icon': svg });
    expect(root.tagName).toBe('BUTTON');
    expect(screen.container.querySelector('.rio-chip__remove')).toBeNull();
  });

  test('class and style dress the chip; every other attribute goes to the toggle', async () => {
    const screen = await render(Chip, {
      props: { removable: true },
      attrs: { class: 'mine', style: 'margin: 3px', 'aria-describedby': 'hint' },
      slots: { default: () => 'Vegan' },
    });
    const root = screen.container.querySelector('.rio-chip') as HTMLElement;
    expect(root.classList.contains('mine')).toBe(true);
    expect(root.style.margin).toBe('3px');
    expect(root.querySelector('.rio-chip__action')!.getAttribute('aria-describedby')).toBe('hint');
  });
});

describe.each([
  ['RioInputChip and a removable RioFilterChip', FilterChip, InputChip],
  [
    'RioBaselineInputChip and a removable RioBaselineFilterChip',
    BaselineFilterChip,
    BaselineInputChip,
  ],
] as [string, Component, Component][])('%s, the focus ring', (_, Filter, Input) => {
  test('goes round a removable filter chip while its toggle has keyboard focus', async () => {
    withTheme();
    const screen = await render(() =>
      h('div', { style: { padding: '40px' } }, [
        h(Filter, { removable: true }, { default: () => 'Vegan', 'remove-icon': svg }),
      ]),
    );
    const container = screen.container as HTMLElement;
    await expectRingOnFocus(
      container.querySelector('.rio-chip__action')!,
      container.querySelector('.rio-chip')!,
    );
  });

  test('goes round an input chip while its action has keyboard focus', async () => {
    withTheme();
    const screen = await render(() =>
      h('div', { style: { padding: '40px' } }, [h(Input, null, () => 'Chip')]),
    );
    const container = screen.container as HTMLElement;
    await expectRingOnFocus(
      container.querySelector('.rio-chip__action')!,
      container.querySelector('.rio-chip')!,
    );
  });
});
