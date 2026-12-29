/// <reference types="@vitest/browser-playwright" />
// `loading` on the button, the icon button, and the split button, which share core's button and its
// stylesheet: what shows, what stays, and what it stops
import { mdiPlus } from '@mdi/js';
import { BUTTON_SIZES, BUTTON_VARIANTS, ICON_BUTTON_VARIANTS } from '@rio-m3e/core';
import { createThemeVariables } from '@rio-m3e/tokens';
import { beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';
import { cdp, server, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { createSSRApp, defineComponent, h, nextTick, reactive, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';
import ButtonGroup from '../button-group/ButtonGroup.vue';
import IconButton from '../icon-button/IconButton.vue';
import LoadingIndicator from '../loading-indicator/LoadingIndicator.vue';
import CircularProgress from '../progress/CircularProgress.vue';
import SplitButton from '../split-button/SplitButton.vue';
import Button from './Button.vue';

const theme = createThemeVariables({ sourceColor: '#6750a4' });
const plus = () =>
  h('svg', { viewBox: '0 0 24 24' }, [h('path', { d: mdiPlus, fill: 'currentColor' })]);
type Slots = Record<string, () => unknown>;
const withIcon: Slots = { default: () => 'Save', icon: plus };
const withoutIcon: Slots = { default: () => 'Save' };
/** A loading indicator is larger than the place it is in, so only centering keeps it there. */
const indicators = [CircularProgress, LoadingIndicator] as const;

/** Renders in the theme, again as reactive state changes */
const show = async (vnode: () => VNode | VNode[], attrs: Record<string, unknown> = {}) => {
  const screen = await render(
    defineComponent(() => () => h('div', { ...attrs, style: theme }, vnode())),
  );
  return screen.container.firstElementChild as HTMLElement;
};

const buttonIn = (root: Element) => root.querySelector<HTMLElement>('.rio-button')!;
const part = (root: Element, name: string) =>
  root.querySelector<HTMLElement>(`.rio-button__${name}`);
const indicatorIn = (root: Element) =>
  part(root, 'loading')?.firstElementChild as HTMLElement | null | undefined;

/** The middle of a box, from the middle of another */
const offset = (of: Element, from: Element) => {
  const [a, b] = [of.getBoundingClientRect(), from.getBoundingClientRect()];
  return [a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2];
};
const expectCentered = (of: Element, from: Element, what?: string) => {
  for (const each of offset(of, from)) expect(Math.abs(each), what).toBeLessThan(0.05);
};

describe('what shows', () => {
  test('`loading` alone is in the center, and without it nothing shows', async () => {
    const screen = await render({
      components: { RioButton: Button },
      render: () => [
        h(Button, { loading: '' as never }, withIcon),
        h(Button, { loading: true }, withIcon),
        h(Button, { loading: 'center' }, withIcon),
        h(Button, { loading: 'leading' }, withIcon),
        h(Button, { loading: false }, withIcon),
        h(Button, withIcon),
      ],
    });
    const positions = [...screen.container.querySelectorAll('.rio-button')].map(
      (button) => part(button, 'loading')?.dataset.position,
    );
    expect(positions).toEqual(['center', 'center', 'center', 'leading', undefined, undefined]);
  });

  test.each(BUTTON_SIZES)(
    'in the center: over the icon and the label, which keep the width, %s',
    async (size) => {
      for (const density of [0, -1, -2, -3] as const) {
        for (const [slots, loadingIndicator] of [
          [withIcon, CircularProgress],
          [withoutIcon, CircularProgress],
          [withIcon, LoadingIndicator],
        ] as const) {
          const state = reactive({ loading: false });
          const root = await show(() =>
            h(Button, { size, density, loadingIndicator, ...state }, slots),
          );
          const button = buttonIn(root);
          const { width, height } = button.getBoundingClientRect();
          state.loading = true;
          await nextTick();
          expect(button.getBoundingClientRect().width).toBe(width);
          expect(button.getBoundingClientRect().height).toBe(height);
          expectCentered(indicatorIn(root)!, button, `density ${density}`);
          const hidden = [part(root, 'icon'), part(root, 'label')].filter((each) => !!each);
          expect(hidden).toHaveLength(slots.icon ? 2 : 1);
          for (const each of hidden) expect(getComputedStyle(each).opacity).toBe('0');
        }
      }
    },
  );

  test.each(['ltr', 'rtl'])(
    'in a split button’s center: where its icon and label were, between its paddings, %s',
    async (dir) => {
      for (const size of BUTTON_SIZES) {
        for (const loadingIndicator of indicators) {
          const props = { menuLabel: 'More', size, loading: true, loadingIndicator };
          const root = await show(() => h(SplitButton, props, withoutIcon), { dir });
          // The label alone fills the place between the paddings, which differ.
          expectCentered(indicatorIn(root)!, part(root, 'label')!, size);
        }
      }
    },
  );

  test.each(BUTTON_SIZES)('leading: in the icon’s place, beside the label, %s', async (size) => {
    const kinds = [
      (props: object) => h(Button, { size, ...props }, withIcon),
      (props: object) => h(SplitButton, { menuLabel: 'More', size, ...props }, withIcon),
    ];
    for (const dir of ['ltr', 'rtl']) {
      for (const loadingIndicator of indicators) {
        for (const kind of kinds) {
          const state = reactive({ loading: false as false | 'leading' });
          const root = await show(() => kind({ loadingIndicator, ...state }), { dir });
          const button = buttonIn(root);
          const { width } = button.getBoundingClientRect();
          const icon = part(root, 'icon')!.getBoundingClientRect();
          state.loading = 'leading';
          await nextTick();
          expect(part(root, 'icon')).toBeNull();
          expect(button.getBoundingClientRect().width).toBe(width);
          const place = part(root, 'loading')!.getBoundingClientRect();
          expect([place.left, place.top, place.width]).toEqual([icon.left, icon.top, icon.width]);
          expectCentered(indicatorIn(root)!, part(root, 'loading')!);
          const label = part(root, 'label')!;
          expect(getComputedStyle(label).opacity).toBe('1');
          // Before the label: left of it, or right of it right to left
          const [fromLabel] = offset(indicatorIn(root)!, label);
          expect(Math.sign(fromLabel!), dir).toBe(dir === 'rtl' ? 1 : -1);
        }
      }
    }
  });

  test('leading, without an icon: it makes its place, as an icon would', async () => {
    const root = await show(() => [
      h(Button, { loading: 'leading' }, withoutIcon),
      h(Button, null, withIcon),
    ]);
    const [loading, icon] = [...root.querySelectorAll('.rio-button')].map(
      (button) => button.getBoundingClientRect().width,
    );
    expect(loading).toBe(icon);
  });

  test('from one place to the other, the indicator stays, and goes on from where it is', async () => {
    const state = reactive({ loading: 'center' as 'center' | 'leading' });
    const root = await show(() => h(Button, { ...state }, withIcon));
    const indicator = indicatorIn(root)!;
    state.loading = 'leading';
    await nextTick();
    expect(indicatorIn(root)).toBe(indicator);
    expect(part(root, 'loading')!.dataset.position).toBe('leading');
  });

  test('an icon button’s is in its icon’s place, the selected one’s too, and keeps its width', async () => {
    for (const width of ['narrow', 'default', 'wide'] as const) {
      for (const size of BUTTON_SIZES) {
        for (const loadingIndicator of indicators) {
          const state = reactive({ loading: false });
          const props = { label: 'Add', size, width, toggle: true, modelValue: true };
          const root = await show(() =>
            h(
              IconButton,
              { ...props, loadingIndicator, ...state },
              { default: plus, 'selected-icon': plus },
            ),
          );
          const button = buttonIn(root);
          const box = button.getBoundingClientRect();
          state.loading = true;
          await nextTick();
          expect(part(root, 'icon')).toBeNull();
          expect(button.getBoundingClientRect().width).toBe(box.width);
          expectCentered(indicatorIn(root)!, button, `${size}, ${width}`);
        }
      }
    }
  });
});

describe('the indicator', () => {
  /** The icon's size in the button, as the stylesheet has it */
  const iconSize = async (vnode: () => VNode) => {
    const root = await show(vnode);
    return part(root, 'icon')!.getBoundingClientRect().width;
  };

  test.each(BUTTON_SIZES)(
    'is as large as the icon it stands in for, in %s buttons',
    async (size) => {
      type Props = { loading?: true; loadingIndicator?: typeof LoadingIndicator };
      const kinds = [
        (props: Props) => h(Button, { size, ...props }, withIcon),
        (props: Props) => h(IconButton, { label: 'Add', size, ...props }, plus),
        (props: Props) => h(SplitButton, { menuLabel: 'More', size, ...props }, withIcon),
      ];
      for (const kind of kinds) {
        const icon = await iconSize(() => kind({}));
        const circular = indicatorIn(await show(() => kind({ loading: true })))!;
        expect(circular.className).toBe('rio-circular-progress');
        expect(circular.getBoundingClientRect().width).toBe(icon);
        const morphing = indicatorIn(
          await show(() => kind({ loading: true, loadingIndicator: LoadingIndicator })),
        )!;
        expect(morphing.className).toBe('rio-loading-indicator');
        // The shape takes 38 of its 48dp.
        const shape = (morphing.getBoundingClientRect().width * 38) / 48;
        expect(Math.abs(shape - icon)).toBeLessThan(0.5);
      }
    },
  );

  test('the circular one, given or not, is the same', async () => {
    const [own, given] = [
      await show(() => h(Button, { loading: true }, withoutIcon)),
      await show(() =>
        h(Button, { loading: true, loadingIndicator: CircularProgress }, withoutIcon),
      ),
    ].map((root) => indicatorIn(root)!.getAttribute('style'));
    expect(own).toContain('--rio-progress-thickness: 3px');
    expect(given).toBe(own);
  });

  test('is in the label’s color, whatever color the app gives its indicators', async () => {
    const root = await show(() =>
      h('div', { style: '--rio-progress-color: red; --rio-loading-indicator-color: red' }, [
        h(Button, { loading: 'leading', variant: 'tonal', color: 'error' }, withIcon),
        h(
          Button,
          {
            loading: 'leading',
            variant: 'tonal',
            color: 'error',
            loadingIndicator: LoadingIndicator,
          },
          withIcon,
        ),
      ]),
    );
    const { color } = getComputedStyle(part(root, 'label')!);
    expect(color).not.toBe('rgb(255, 0, 0)');
    const circle = root.querySelector('.rio-circular-progress__indicator')!;
    expect(getComputedStyle(circle).stroke).toBe(color);
    const shape = root.querySelector('.rio-loading-indicator__indicator')!;
    expect(getComputedStyle(shape).fill).toBe(color);
  });
});

describe('what stays', () => {
  const looks = (button: Element) => {
    const { backgroundColor, color, borderTopColor, boxShadow, borderRadius } =
      getComputedStyle(button);
    return { backgroundColor, color, borderTopColor, boxShadow, borderRadius };
  };

  test.each([
    ...BUTTON_VARIANTS.flatMap((variant) => [
      [`a ${variant} button`, Button, { variant }] as const,
      [`a ${variant} link`, Button, { variant, href: '#a' }] as const,
    ]),
    ...ICON_BUTTON_VARIANTS.map(
      (variant) => [`a ${variant} icon button`, IconButton, { variant, label: 'Add' }] as const,
    ),
    ['a selected toggle', Button, { toggle: true, modelValue: true }] as const,
    ['a split button', SplitButton, { menuLabel: 'More' }] as const,
  ])('its look, unless it is disabled too: %s', async (_, component, props) => {
    const look = async (more: object) => {
      const root = await show(() =>
        h(component as typeof Button, { ...props, ...more } as object, withIcon),
      );
      return looks(buttonIn(root));
    };
    const [rest, disabled] = [await look({}), await look({ disabled: true })];
    expect(disabled).not.toEqual(rest);
    expect(await look({ loading: true })).toEqual(rest);
    expect(await look({ loading: true, disabled: true })).toEqual(disabled);
    expect(await look({ loading: true, softDisabled: true })).toEqual(disabled);
  });

  // Neither is a prop of the button's, so core doesn't know of them.
  test.each([
    ['a <fieldset>', 'fieldset', { disabled: true }, {}],
    ['the app’s own `aria-disabled`', 'div', {}, { 'aria-disabled': 'true' }],
  ])('a button that %s disables looks disabled', async (_, tag, around, own) => {
    const kinds = (props: object) => [
      ...BUTTON_VARIANTS.map((variant) => h(Button, { variant, ...props }, withIcon)),
      // Its own color is on the outline too, which is otherwise the same color disabled.
      h(Button, { variant: 'outlined', color: 'error', ...props }, withIcon),
      ...ICON_BUTTON_VARIANTS.map((variant) =>
        h(IconButton, { variant, label: 'Add', ...props }, plus),
      ),
      h(Button, { variant: 'outlined', toggle: true, modelValue: true, ...props }, withIcon),
    ];
    const all = async (attrs: object, props: object) => {
      const root = await show(() => h(tag, attrs, kinds(props)));
      return [...root.querySelectorAll('.rio-button')].map((button) => ({
        ...looks(button),
        cursor: getComputedStyle(button).cursor,
      }));
    };
    const disabled = await all({}, { disabled: true });
    expect(await all({}, {})).not.toEqual(disabled);
    expect(await all(around, own)).toEqual(disabled);
  });

  test('a <fieldset>’s disabled shows on a loading one, and on both buttons of a split button', async () => {
    const both = async (disabled: boolean, props: object) => {
      const root = await show(() =>
        h('fieldset', { disabled }, [
          h(Button, { loading: true, ...props }, withIcon),
          h(SplitButton, { menuLabel: 'More', ...props }, withIcon),
        ]),
      );
      return [...root.querySelectorAll('.rio-button')].map(looks);
    };
    const disabled = await both(false, { disabled: true });
    expect(disabled).toHaveLength(3);
    expect(await both(true, {})).toEqual(disabled);
  });

  test('a group’s disabled shows on it too', async () => {
    const root = await show(() =>
      h(ButtonGroup, { label: 'Actions', disabled: true }, () => [
        h(Button, { loading: true }, withoutIcon),
      ]),
    );
    const button = buttonIn(root) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.dataset.disabled).toBe('');
    expect(indicatorIn(root)).toBeTruthy();
  });

  test('hovered, it neither lifts nor shows a state layer', async () => {
    const root = await show(() => h(Button, { loading: true, variant: 'elevated' }, withoutIcon));
    const button = buttonIn(root);
    const { boxShadow } = getComputedStyle(button);
    expect(boxShadow).not.toBe('none');
    await userEvent.hover(button);
    expect(button.matches(':hover')).toBe(true);
    // The indicator's own animations never end.
    const transitions = button
      .getAnimations({ subtree: true })
      .filter((each) => each instanceof CSSTransition);
    await Promise.all(transitions.map((each) => each.finished));
    expect(getComputedStyle(button).boxShadow).toBe(boxShadow);
    expect(getComputedStyle(button, '::before').opacity).toBe('0');
    expect(getComputedStyle(button).cursor).toBe('default');
  });

  test('its name: the label’s, which the indicator doesn’t add to', async () => {
    const screen = await render(Button, { props: { loading: true }, slots: withIcon });
    await expect
      .element(screen.getByRole('button', { name: 'Save', exact: true }))
      .toHaveAttribute('aria-disabled', 'true');
    expect(part(screen.container, 'loading')!.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByRole('progressbar').elements()).toEqual([]);
  });
});

describe('what it stops', () => {
  /** A button whose click starts it loading, as an app's does */
  const saving = async (props: Record<string, unknown> = {}, slots = withIcon) => {
    const state = reactive({ loading: false });
    const onClick = vi.fn((event: Event) => {
      event.preventDefault();
      state.loading = true;
    });
    const root = await show(() => h(Button, { ...props, ...state, onClick }, slots));
    return { state, onClick, root, button: buttonIn(root) };
  };

  test('clicks from the one that starts it, which takes only the first of two', async () => {
    const { state, onClick, button } = await saving();
    await userEvent.dblClick(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(state.loading).toBe(true);
    // Nothing of the press is left on it.
    await vi.waitFor(() => {
      expect(button.dataset.pressed).toBeUndefined();
      expect(button.style.getPropertyValue('--rio-corner-morph-start')).toBe('');
    });
    button.click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  test.each([
    ['a button', {}],
    ['a link', { href: '#a' }],
  ])('not the focus, there and back: %s', async (_, props) => {
    const { state, onClick, root, button } = await saving(props);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await nextTick();
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.hasAttribute('href')).toBe(false);
    expect(document.activeElement).toBe(button);
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
    state.loading = false;
    await nextTick();
    expect(document.activeElement).toBe(button);
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    expect(button.getAttribute('href')).toBe((props as { href?: string }).href ?? null);
    expect(part(root, 'loading')).toBeNull();
    expect(getComputedStyle(part(root, 'icon')!).opacity).toBe('1');
    expect(getComputedStyle(part(root, 'label')!).opacity).toBe('1');
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  test('its form’s submission, by a click and by Enter in a field', async () => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    const state = reactive({ loading: true });
    const root = await show(() =>
      h('form', { onSubmit }, [
        h('input', { 'aria-label': 'Name' }),
        h(Button, { type: 'submit', ...state }, withoutIcon),
      ]),
    );
    buttonIn(root).click();
    root.querySelector('input')!.focus();
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
    state.loading = false;
    await nextTick();
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  test('a toggle’s change, in an icon button too', async () => {
    const onUpdate = vi.fn();
    const props = { toggle: true, loading: true, 'onUpdate:modelValue': onUpdate };
    const root = await show(() => [
      h(Button, props, withoutIcon),
      h(IconButton, { label: 'Add', ...props }, plus),
    ]);
    for (const button of root.querySelectorAll<HTMLElement>('.rio-button')) button.click();
    expect(onUpdate).not.toHaveBeenCalled();
  });

  test('a split button’s leading button only', async () => {
    const [onClick, onOpen] = [vi.fn(), vi.fn()];
    const root = await show(() =>
      h(
        SplitButton,
        { menuLabel: 'More', loading: true, onClick, 'onUpdate:open': onOpen },
        withIcon,
      ),
    );
    const [leading, trailing] = root.querySelectorAll<HTMLElement>('.rio-button');
    leading!.click();
    expect(onClick).not.toHaveBeenCalled();
    expect(trailing!.hasAttribute('aria-disabled')).toBe(false);
    expect(part(trailing!, 'loading')).toBeNull();
    trailing!.click();
    expect(onOpen).toHaveBeenCalledWith(true);
  });
});

test('the page takes over the server’s HTML, and it stops loading there', async () => {
  const state = reactive({ loading: true });
  const app = defineComponent(
    () => () =>
      h('div', [
        h(Button, { ...state }, withIcon),
        h(IconButton, { label: 'Add', loadingIndicator: LoadingIndicator, ...state }, plus),
        h(SplitButton, { menuLabel: 'More', ...state }, withIcon),
      ]),
  );
  const host = document.body.appendChild(document.createElement('div'));
  host.innerHTML = await renderToString(createSSRApp(app));
  expect(host.querySelectorAll('.rio-button__loading')).toHaveLength(3);
  // A mismatch would warn, which fails the test.
  const client = createSSRApp(app);
  client.mount(host);
  onTestFinished(() => {
    client.unmount();
    host.remove();
  });
  state.loading = false;
  await nextTick();
  expect(host.querySelectorAll('.rio-button__loading')).toHaveLength(0);
  expect(host.querySelectorAll('.rio-button__icon')).toHaveLength(3);
});

describe.skipIf(server.browser !== 'chromium')('in forced colors mode', () => {
  beforeEach(async () => {
    await cdp().send('Emulation.setEmulatedMedia', {
      features: [{ name: 'forced-colors', value: 'active' }],
    });
    return async () => {
      await cdp().send('Emulation.setEmulatedMedia', { features: [] });
    };
  });

  /** A system color, as the browser computes it */
  const system = (name: string) => {
    const probe = document.body.appendChild(document.createElement('span'));
    probe.style.color = name;
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  };

  test.each([
    ['a button', {}, 'ButtonText'],
    ['a disabled one', { disabled: true }, 'GrayText'],
    ['a link', { href: '#a' }, 'CanvasText'],
  ])('the indicator is in the label’s system color: %s', async (_, props, color) => {
    for (const loadingIndicator of [undefined, LoadingIndicator]) {
      const root = await show(() =>
        h(Button, { ...props, loading: 'leading', loadingIndicator }, withIcon),
      );
      expect(getComputedStyle(part(root, 'label')!).color).toBe(system(color));
      const circle = root.querySelector('.rio-circular-progress__indicator');
      const shape = root.querySelector('.rio-loading-indicator__indicator');
      const drawn = circle ? getComputedStyle(circle).stroke : getComputedStyle(shape!).fill;
      expect(drawn, circle ? 'circular' : 'morphing').toBe(system(color));
    }
  });
});
