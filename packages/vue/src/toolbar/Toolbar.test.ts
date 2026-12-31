import { mdiFormatBold, mdiFormatItalic, mdiFormatUnderline, mdiPencil } from '@mdi/js';
import type { ButtonSize, IconButtonWidth, ToolbarProps } from '@rio-m3e/core';
import { createColorScheme, createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, ref, type VNode } from 'vue';
import Fab from '../fab/Fab.vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import RioIcon from '../icon/Icon.vue';
import OverflowItem from '../overflow/OverflowItem.vue';
import { holdMotion, releaseMotion } from '../test/motion';
import { scrollAndRead, scrollBox } from '../test/scroll';
import { past, pressedButton } from '../test/press';
import { keyboardFocus } from '../test/vrt';
import Tooltip from '../tooltip/Tooltip.vue';
import Toolbar from './Toolbar.vue';

const SOURCE = '#6750a4';
const theme = createThemeVariables({ sourceColor: SOURCE });
const scheme = createColorScheme({ sourceColor: SOURCE });
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

const icon = (path: string) => h(RioIcon, { icon: { type: 'svg', path } });
const formatting = () => [
  h(IconButton, { label: 'Bold' }, () => icon(mdiFormatBold)),
  h(IconButton, { label: 'Italic' }, () => icon(mdiFormatItalic)),
  h(IconButton, { label: 'Underline' }, () => icon(mdiFormatUnderline)),
];

const setup = async (
  props: ToolbarProps & Record<string, unknown> = {},
  items: () => VNode[] = formatting,
  dir = 'ltr',
) => {
  const screen = await render(
    defineComponent(
      () => () =>
        h('div', { dir, style: { padding: '24px', ...theme } }, [
          h('button', null, 'Before'),
          h(Toolbar, { 'aria-label': 'Formatting', ...props }, items),
          h('button', null, 'After'),
        ]),
    ),
  );
  const toolbar = screen.getByRole('toolbar', { name: 'Formatting' }).element() as HTMLElement;
  const named = (name: string) => screen.getByRole('button', { name }).element() as HTMLElement;
  return { screen, toolbar, named };
};

const focused = () => (document.activeElement as HTMLElement | null)?.getAttribute('aria-label');

describe('RioToolbar', () => {
  test('a toolbar, named by the app, with every item in the tab order', async () => {
    const { named } = await setup();
    named('Before').focus();
    await userEvent.tab();
    expect(focused()).toBe('Bold');
    await userEvent.tab();
    expect(focused()).toBe('Italic');
    await userEvent.tab();
    expect(focused()).toBe('Underline');
    await userEvent.tab();
    expect(document.activeElement).toBe(named('After'));
  });

  test('the arrows move along it and wrap around, Home and End go to the ends', async () => {
    const { named } = await setup();
    named('Bold').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Italic');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(focused()).toBe('Bold');
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Underline');
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('Bold');
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('Underline');
    // Up and down belong to a vertical toolbar
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('Underline');
  });

  test('right to left, left goes forward', async () => {
    const { named } = await setup({}, formatting, 'rtl');
    named('Bold').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Italic');
  });

  test('a vertical floating toolbar says so, and takes up and down', async () => {
    const { toolbar, named } = await setup({ type: 'floating', orientation: 'vertical' });
    expect(toolbar.getAttribute('aria-orientation')).toBe('vertical');
    named('Bold').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('Italic');
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(focused()).toBe('Underline');
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Underline');
  });

  test('passes over items that are disabled, hidden, or in an overlay open inside it', async () => {
    const { named } = await setup({}, () => [
      h(IconButton, { label: 'Bold' }, () => icon(mdiFormatBold)),
      h(IconButton, { label: 'Italic', disabled: true }, () => icon(mdiFormatItalic)),
      h('button', { 'aria-label': 'Hidden', hidden: true }),
      h('button', { 'aria-label': 'Invisible', style: { visibility: 'hidden' } }),
      h('div', { popover: 'manual', 'data-testid': 'popover' }, [
        h('button', { 'aria-label': 'Inside' }),
      ]),
      h(IconButton, { label: 'Underline' }, () => icon(mdiFormatUnderline)),
    ]);
    (document.querySelector('[data-testid="popover"]') as HTMLElement).showPopover();
    named('Bold').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Underline');
  });

  test('leaves the keys of a text field, and keys an item already used, to the item', async () => {
    const { named } = await setup({}, () => [
      h(IconButton, { label: 'Bold' }, () => icon(mdiFormatBold)),
      h('input', { 'aria-label': 'Find', value: 'abc' }),
      h('button', {
        'aria-label': 'Own',
        onKeydown: (event: KeyboardEvent) => event.preventDefault(),
      }),
      h(IconButton, { label: 'Underline' }, () => icon(mdiFormatUnderline)),
    ]);
    const find = document.querySelector<HTMLInputElement>('input[aria-label="Find"]')!;
    find.focus();
    await userEvent.keyboard('{ArrowLeft}{Home}');
    expect(document.activeElement).toBe(find);
    named('Own').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Own');
  });

  test('a radio group is one item, and its arrows check the radio buttons', async () => {
    const radio = (value: string, checked = false) =>
      h('input', { type: 'radio', name: 'align', value, 'aria-label': value, checked });
    const { named } = await setup({}, () => [
      h(IconButton, { label: 'Bold' }, () => icon(mdiFormatBold)),
      radio('Left', true),
      radio('Center'),
      h(IconButton, { label: 'Underline' }, () => icon(mdiFormatUnderline)),
    ]);
    const radios = [...document.querySelectorAll<HTMLInputElement>('input[name="align"]')];
    named('Bold').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(radios[0]);
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(radios[1]);
    expect(radios[1]!.checked).toBe(true);
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('Underline');
  });

  test('Home and End work from any radio button of a group with none checked', async () => {
    const radio = (value: string) =>
      h('input', { type: 'radio', name: 'size', value, 'aria-label': value });
    await setup({}, () => [
      h(IconButton, { label: 'Bold' }, () => icon(mdiFormatBold)),
      radio('Small'),
      radio('Large'),
      h(IconButton, { label: 'Underline' }, () => icon(mdiFormatUnderline)),
    ]);
    // The group's last radio button, as Shift+Tab can bring the focus to it
    document.querySelector<HTMLInputElement>('input[value="Large"]')!.focus();
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('Bold');
    document.querySelector<HTMLInputElement>('input[value="Large"]')!.focus();
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('Underline');
  });

  describe('measurements', () => {
    test('docked: 64px high, 16px at the ends, no shadow, its items gathered 32px apart', async () => {
      const { toolbar } = await setup();
      const style = getComputedStyle(toolbar);
      expect(toolbar.getBoundingClientRect().height).toBe(64);
      expect([style.paddingInlineStart, style.paddingInlineEnd]).toEqual(['16px', '16px']);
      expect([style.justifyContent, style.columnGap]).toEqual(['center', '32px']);
      expect([style.borderRadius, style.boxShadow]).toEqual(['0px', 'none']);
      expect(style.backgroundColor).toBe(rgb(scheme.surfaceContainer));
    });

    test('docked, in a compact window: its items spread across it, their places at least 4px apart', async () => {
      await page.viewport(400, 720);
      try {
        const { toolbar, named } = await setup();
        const style = getComputedStyle(toolbar);
        expect([style.justifyContent, style.columnGap]).toEqual(['space-between', '4px']);
        // 16px from the ends to the 48px places, the 40px icon buttons in their middle
        const box = toolbar.getBoundingClientRect();
        expect(named('Bold').getBoundingClientRect().left - box.left).toBe(20);
        expect(box.right - named('Underline').getBoundingClientRect().right).toBe(20);
      } finally {
        await page.viewport(1280, 720);
      }
    });

    test('floating: as large as its items, 8px around their 48px places, 4px between, round, a shadow', async () => {
      const { toolbar, named } = await setup({ type: 'floating' });
      const style = getComputedStyle(toolbar);
      const box = toolbar.getBoundingClientRect();
      expect(box.height).toBe(64);
      expect(style.padding).toBe('8px');
      expect(style.columnGap).toBe('4px');
      expect(style.borderRadius).not.toBe('0px');
      expect(style.boxShadow).not.toBe('none');
      // Each 40px icon button in the middle of its 48px place, as the M3 Design Kit's 168px toolbar
      const items = ['Bold', 'Italic', 'Underline'].map((name) =>
        named(name).getBoundingClientRect(),
      );
      expect(items[0]!.left - box.left).toBe(12);
      expect(items[1]!.left - items[0]!.right).toBe(12);
      expect(box.right - items[2]!.right).toBe(12);
      expect(box.width).toBe(168);
    });

    test('an icon button takes presses across its 48px place, and the space between places none', async () => {
      const { named } = await setup({ type: 'floating' });
      const [bold, italic] = [named('Bold'), named('Italic')];
      const box = bold.getBoundingClientRect();
      const y = Math.round(box.top + box.height / 2);
      expect(pressedButton(past(box.left, -3), y)).toBe(bold);
      expect(pressedButton(box.left + 20, past(box.top, -3))).toBe(bold);
      expect(pressedButton(past(box.right, 3), y)).toBe(bold);
      expect(pressedButton(past(box.right, 6), y)).toBeNull();
      expect(pressedButton(past(box.right, 9), y)).toBe(italic);
    });

    test('an icon button smaller than 48px takes a 48px place, in a tooltip too; a text button keeps its width', async () => {
      const sized = (label: string, size: ButtonSize, width?: IconButtonWidth) =>
        h(IconButton, { label, size, width }, () => icon(mdiFormatBold));
      const { named } = await setup({ type: 'floating' }, () => [
        sized('Extra small', 'xsmall'),
        sized('Extra small, narrow', 'xsmall', 'narrow'),
        sized('Extra small, wide', 'xsmall', 'wide'),
        sized('Small, narrow', 'small', 'narrow'),
        sized('Small, wide', 'small', 'wide'),
        sized('Medium', 'medium'),
        h(Tooltip, { text: 'In a tooltip' }, () => sized('Small, in a tooltip', 'small')),
        h(Button, { variant: 'text' }, () => 'Text'),
      ]);
      const place = (name: string) => {
        const style = getComputedStyle(named(name));
        const margins = [style.marginLeft, style.marginRight].map(parseFloat);
        return [named(name).getBoundingClientRect().width, ...margins];
      };
      expect(place('Extra small')).toEqual([32, 8, 8]);
      expect(place('Extra small, narrow')).toEqual([28, 10, 10]);
      expect(place('Extra small, wide')).toEqual([40, 4, 4]);
      expect(place('Small, narrow')).toEqual([32, 8, 8]);
      expect(place('Small, wide')).toEqual([52, 0, 0]);
      expect(place('Medium')).toEqual([56, 0, 0]);
      expect(place('Small, in a tooltip')).toEqual([40, 4, 4]);
      expect(place('Text').slice(1)).toEqual([0, 0]);
    });

    test('vertical: an icon button’s place goes down it', async () => {
      const { named } = await setup({ type: 'floating', orientation: 'vertical' });
      const style = getComputedStyle(named('Bold'));
      expect([style.marginTop, style.marginBottom]).toEqual(['4px', '4px']);
      expect([style.marginLeft, style.marginRight]).toEqual(['0px', '0px']);
    });

    test.each(['horizontal', 'vertical'] as const)(
      'an icon button in a RioOverflowItem takes its 48px place, in a tooltip too, %s',
      async (orientation) => {
        const { toolbar, named } = await setup({ type: 'floating', orientation }, () => {
          const [bold, italic, underline] = formatting();
          return [
            h(OverflowItem, null, () => bold),
            h(OverflowItem, null, () => h(Tooltip, { text: 'Slanted' }, () => italic)),
            h(OverflowItem, null, () => underline),
          ];
        });
        const box = toolbar.getBoundingClientRect();
        expect([box.width, box.height]).toEqual(orientation === 'vertical' ? [64, 168] : [168, 64]);
        // Along the toolbar: 8px to the first 48px place, and 4px between them
        const starts = ['Bold', 'Italic', 'Underline'].map((name) => {
          const button = named(name).getBoundingClientRect();
          return orientation === 'vertical' ? button.top - box.top : button.left - box.left;
        });
        expect(starts).toEqual([12, 64, 116]);
      },
    );

    test('flat takes the shadow off; vertical is 64px wide', async () => {
      const flat = await setup({ type: 'floating', flat: true });
      expect(getComputedStyle(flat.toolbar).boxShadow).toBe('none');
      flat.screen.unmount();
      const vertical = await setup({ type: 'floating', orientation: 'vertical' });
      expect(vertical.toolbar.getBoundingClientRect().width).toBe(64);
      expect(getComputedStyle(vertical.toolbar).flexDirection).toBe('column');
    });
  });

  describe('colors', () => {
    const toggles = () => [
      h(IconButton, { label: 'Bold', variant: 'standard' }, () => icon(mdiFormatBold)),
      h(IconButton, { label: 'Italic', variant: 'tonal', toggle: true }, () =>
        icon(mdiFormatItalic),
      ),
      h(IconButton, { label: 'Underline', variant: 'tonal', toggle: true, modelValue: true }, () =>
        icon(mdiFormatUnderline),
      ),
    ];
    const colors = (el: HTMLElement) => {
      const style = getComputedStyle(el);
      return [style.backgroundColor, style.color];
    };

    test('standard: a tonal toggle is the toolbar’s color until selected', async () => {
      const { toolbar, named } = await setup({ type: 'floating' }, toggles);
      expect(colors(toolbar)).toEqual([rgb(scheme.surfaceContainer), rgb(scheme.onSurfaceVariant)]);
      expect(getComputedStyle(named('Bold')).color).toBe(rgb(scheme.onSurfaceVariant));
      expect(colors(named('Italic'))).toEqual([
        rgb(scheme.surfaceContainer),
        rgb(scheme.onSurfaceVariant),
      ]);
      expect(colors(named('Underline'))).toEqual([
        rgb(scheme.secondaryContainer),
        rgb(scheme.onSecondaryContainer),
      ]);
    });

    test('vibrant: primary container, and the buttons follow it', async () => {
      const { toolbar, named } = await setup({ type: 'floating', variant: 'vibrant' }, toggles);
      expect(colors(toolbar)).toEqual([
        rgb(scheme.primaryContainer),
        rgb(scheme.onPrimaryContainer),
      ]);
      expect(getComputedStyle(named('Bold')).color).toBe(rgb(scheme.onPrimaryContainer));
      expect(colors(named('Italic'))).toEqual([
        rgb(scheme.primaryContainer),
        rgb(scheme.onPrimaryContainer),
      ]);
      expect(colors(named('Underline'))).toEqual([
        rgb(scheme.surfaceContainer),
        rgb(scheme.onSurface),
      ]);
    });

    test("a button's own color comes before the toolbar's", async () => {
      const { named } = await setup({ type: 'floating', variant: 'vibrant' }, () => [
        h(IconButton, { label: 'Bold', variant: 'standard', color: 'error' }, () =>
          icon(mdiFormatBold),
        ),
        h(IconButton, { label: 'Italic', variant: 'tonal', toggle: true, color: 'error' }, () =>
          icon(mdiFormatItalic),
        ),
      ]);
      expect(getComputedStyle(named('Bold')).color).toBe(rgb(scheme.error));
      expect(colors(named('Italic'))).toEqual([
        rgb(scheme.errorContainer),
        rgb(scheme.onErrorContainer),
      ]);
    });

    test('an accent from outside stops at the toolbar', async () => {
      const accent = {
        '--rio-accent': 'var(--rio-color-error)',
        '--rio-on-accent': 'var(--rio-color-on-error)',
        '--rio-accent-container': 'var(--rio-color-error-container)',
        '--rio-on-accent-container': 'var(--rio-color-on-error-container)',
      };
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: { ...theme, ...accent } }, [
              h(
                Toolbar,
                { 'aria-label': 'Formatting', type: 'floating', variant: 'vibrant' },
                () => [
                  h(IconButton, { label: 'Bold', variant: 'standard' }, () => icon(mdiFormatBold)),
                  h(IconButton, { label: 'Italic', variant: 'standard', color: 'error' }, () =>
                    icon(mdiFormatItalic),
                  ),
                ],
              ),
            ]),
        ),
      );
      const named = (name: string) => screen.getByRole('button', { name }).element();
      expect(getComputedStyle(named('Bold')).color).toBe(rgb(scheme.onPrimaryContainer));
      expect(getComputedStyle(named('Italic')).color).toBe(rgb(scheme.error));
    });

    test('buttons in an overlay open inside it keep their own colors', async () => {
      const { named } = await setup({ variant: 'vibrant' }, () => [
        h('div', { popover: 'manual', 'data-testid': 'popover' }, [
          h(IconButton, { label: 'Inside', variant: 'standard' }, () => icon(mdiFormatBold)),
        ]),
      ]);
      (document.querySelector('[data-testid="popover"]') as HTMLElement).showPopover();
      expect(getComputedStyle(named('Inside')).color).toBe(rgb(scheme.onSurfaceVariant));
    });
  });
});

describe('hiding on scroll', () => {
  const show = async (props: Record<string, unknown>, style: string, dir = 'ltr') => {
    const screen = await render(
      scrollBox((target) => [
        h('div', { dir }, [
          h(
            Toolbar,
            { hideOnScroll: true, scrollTarget: target.value, style, ...props },
            formatting,
          ),
        ]),
      ]),
    );
    const box = screen.getByTestId('box').element() as HTMLElement;
    const toolbar = document.querySelector<HTMLElement>('.rio-toolbar')!;
    return { box, toolbar, rect: () => toolbar.getBoundingClientRect() };
  };
  const width = () => document.documentElement.clientWidth;
  const height = () => document.documentElement.clientHeight;

  test('docked: down off the window by its height', async () => {
    const { box, rect } = await show({}, 'position: fixed; inset-inline: 0; bottom: 0');
    expect(await scrollAndRead(box, 20, () => height() - rect().top)).toBe(64 - 20);
    expect(await scrollAndRead(box, 400, () => rect().top)).toBe(height());
  });

  test('floating: all the way past the bottom edge, from where it sits', async () => {
    const { box, rect } = await show(
      { type: 'floating' },
      'position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%)',
    );
    expect(height() - rect().bottom).toBe(16);
    await scrollAndRead(box, 400, () => undefined);
    await vi.waitFor(() => expect(rect().top).toBe(height()));
  });

  test('floating, under a CSS zoom: just past the bottom edge, no further', async () => {
    const { box, rect } = await show(
      { type: 'floating' },
      'position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%); zoom: 2',
    );
    expect(height() - rect().bottom).toBe(32);
    await scrollAndRead(box, 400, () => undefined);
    await vi.waitFor(() => expect(rect().top).toBe(height()));
  });

  test('vertical: toward the end edge, the left one right to left', async () => {
    const { box, rect } = await show(
      { type: 'floating', orientation: 'vertical' },
      'position: fixed; right: 16px; top: 100px',
    );
    await scrollAndRead(box, 400, () => undefined);
    await vi.waitFor(() => expect(rect().left).toBe(width()));
  });

  test('vertical, right to left: toward the left edge', async () => {
    const { box, rect } = await show(
      { type: 'floating', orientation: 'vertical' },
      'position: fixed; left: 16px; top: 100px',
      'rtl',
    );
    await scrollAndRead(box, 400, () => undefined);
    await vi.waitFor(() => expect(rect().right).toBe(0));
  });
});

describe('with a FAB', () => {
  const compose = (props: Record<string, unknown> = {}) =>
    h(Fab, { label: 'Compose', ...props }, () => icon(mdiPencil));
  /** A toolbar with a FAB over a box whose content scrolls, `expanded` the app's to change */
  const show = async (
    props: Record<string, unknown> = {},
    {
      style = 'position: fixed; right: 16px; bottom: 16px',
      dir = 'ltr',
      fabProps = {},
      zoom = undefined as number | undefined,
    } = {},
  ) => {
    const expanded = ref(true);
    const screen = await render(
      scrollBox((target) => [
        h('div', { dir, style: { zoom } }, [
          h(
            Toolbar,
            {
              type: 'floating',
              'aria-label': 'Formatting',
              class: 'mine',
              style,
              scrollTarget: target.value,
              expanded: expanded.value,
              ...props,
            },
            { default: formatting, fab: () => compose(fabProps) },
          ),
        ]),
      ]),
    );
    const box = screen.getByTestId('box').element() as HTMLElement;
    const group = () => document.querySelector<HTMLElement>('.rio-toolbar-group');
    const toolbar = () => document.querySelector<HTMLElement>('.rio-toolbar')!;
    const fab = () => document.querySelector<HTMLElement>('.rio-fab')!;
    const rect = (element: Element) => element.getBoundingClientRect();
    /** Waits for the toolbar's and the FAB's motion to end */
    const settled = () =>
      vi.waitFor(
        () => expect([...toolbar().getAnimations(), ...fab().getAnimations()]).toHaveLength(0),
        { timeout: 3000 },
      );
    return { screen, box, group, toolbar, fab, rect, expanded, settled };
  };

  test('the FAB 8px after the toolbar, outside its role, on secondary container', async () => {
    const { group, toolbar, fab, rect } = await show();
    expect(group()!.classList.contains('mine')).toBe(true);
    expect(toolbar().getAttribute('role')).toBe('toolbar');
    expect(toolbar().getAttribute('aria-label')).toBe('Formatting');
    expect(toolbar().contains(fab())).toBe(false);
    expect(rect(fab()).left - rect(toolbar()).right).toBe(8);
    expect([rect(fab()).width, rect(fab()).height]).toEqual([56, 56]);
    expect(rect(fab()).top + 28).toBe(rect(toolbar()).top + 32);
    expect(getComputedStyle(fab()).backgroundColor).toBe(rgb(scheme.secondaryContainer));
  });

  test('beside a vibrant toolbar, on tertiary container; a FAB’s own color stays', async () => {
    const vibrant = await show({ variant: 'vibrant' });
    expect(getComputedStyle(vibrant.fab()).backgroundColor).toBe(rgb(scheme.tertiaryContainer));
    vibrant.screen.unmount();
    const own = await show({}, { fabProps: { variant: 'filled' } });
    expect(getComputedStyle(own.fab()).backgroundColor).toBe(rgb(scheme.secondary));
  });

  test('only the FAB in the fab slot takes the toolbar’s look', async () => {
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: theme }, [
            h(
              Toolbar,
              { type: 'floating', 'aria-label': 'Formatting' },
              {
                default: () => [...formatting(), h(Fab, { label: 'Among' }, () => icon(mdiPencil))],
                fab: () => compose(),
              },
            ),
          ]),
      ),
    );
    const fab = (name: string) => screen.getByRole('button', { name }).element() as HTMLElement;
    expect(getComputedStyle(fab('Compose')).backgroundColor).toBe(rgb(scheme.secondaryContainer));
    expect(getComputedStyle(fab('Among')).backgroundColor).toBe(rgb(scheme.primaryContainer));
  });

  test('collapsed by the app with the focus in it, it gives the focus to the FAB', async () => {
    const { group, toolbar, fab, expanded } = await show();
    await keyboardFocus(toolbar().querySelector<HTMLElement>('.rio-icon-button')!);
    expanded.value = false;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(true));
    expect(document.activeElement).toBe(fab());
  });

  test('expanded unless the app says otherwise', async () => {
    const screen = await render(Toolbar, {
      props: { type: 'floating', 'aria-label': 'Formatting' },
      slots: { default: formatting, fab: () => compose() },
    });
    const group = screen.container.querySelector<HTMLElement>('.rio-toolbar-group')!;
    expect(group.hasAttribute('data-collapsed')).toBe(false);
    expect(
      group.querySelector<HTMLElement>('.rio-toolbar')!.getBoundingClientRect().width,
    ).toBeGreaterThan(100);
  });

  test('without a FAB, the app’s attributes win on the root; with one, the toolbar’s', async () => {
    const own = { 'aria-label': 'Formatting', role: 'group', class: 'mine' };
    const alone = await render(Toolbar, {
      props: { type: 'floating', ...own },
      slots: { default: formatting },
    });
    const root = alone.container.querySelector<HTMLElement>('.rio-toolbar')!;
    // As Vue's fallthrough has it: the app's value wins, and the classes add up.
    expect(root.getAttribute('role')).toBe('group');
    expect(root.classList.contains('mine')).toBe(true);
    alone.unmount();

    const paired = await render(Toolbar, {
      props: { type: 'floating', ...own },
      slots: { default: formatting, fab: () => compose() },
    });
    const toolbar = paired.container.querySelector<HTMLElement>('.rio-toolbar')!;
    expect(toolbar.getAttribute('role')).toBe('toolbar');
    expect(toolbar.classList.contains('mine')).toBe(false);
    expect(toolbar.parentElement!.classList.contains('mine')).toBe(true);
  });

  test('a docked toolbar shows no FAB', async () => {
    const { group } = await show({ type: 'docked' });
    expect(group()).toBeNull();
    expect(document.querySelector('.rio-fab')).toBeNull();
  });

  test('collapsed, the toolbar goes into the FAB, which grows to 80px where it was', async () => {
    const { group, toolbar, fab, rect, expanded, settled } = await show();
    const before = {
      group: rect(group()!).width,
      right: rect(fab()).right,
      toolbar: rect(toolbar()).width,
    };
    expanded.value = false;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(true));
    await settled();
    expect(rect(group()!).width).toBe(before.group);
    expect(rect(fab()).right).toBe(before.right);
    expect([rect(fab()).width, rect(fab()).height]).toEqual([80, 80]);
    // Within the group, which is 80px high, the grown FAB's size
    expect([rect(group()!).height, rect(fab()).bottom]).toEqual([80, rect(group()!).bottom]);
    expect(getComputedStyle(toolbar()).opacity).toBe('0');
    expect(rect(toolbar()).width).toBeLessThanOrEqual(16);
    // Collapsed by the app, its items are out of reach.
    expect(toolbar().inert).toBe(true);
    expanded.value = true;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(false));
    await settled();
    expect(rect(toolbar()).width).toBe(before.toolbar);
    expect(toolbar().style.width).toBe('');
    expect([rect(fab()).width, rect(fab()).right]).toEqual([56, before.right]);
  });

  test('under a CSS zoom, it collapses into the FAB and back by the lengths it shows at', async () => {
    const { group, toolbar, fab, rect, expanded, settled } = await show({}, { zoom: 2 });
    const before = { group: rect(group()!).width, toolbar: rect(toolbar()).width };
    expanded.value = false;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(true));
    await settled();
    expect(rect(group()!).width).toBe(before.group);
    expect([rect(fab()).width, rect(fab()).height]).toEqual([160, 160]);
    expanded.value = true;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(false));
    await settled();
    expect(rect(toolbar()).width).toBe(before.toolbar);
  });

  // A second-long motion at an even pace: 500ms into it, the toolbar is halfway.
  const slow = 'position: fixed; right: 16px; bottom: 16px; --rio-motion-fast-spatial: 1s linear';

  test('expanding grows it on its way, and lets its length go once there', async () => {
    const { group, toolbar, rect, expanded, settled } = await show({}, { style: slow });
    /** The length it moves to, on its style until it is there */
    const length = () => toolbar().style.getPropertyValue('--rio-toolbar-length');
    const full = rect(toolbar()).width;
    expanded.value = false;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(true));
    await settled();
    expanded.value = true;
    await nextTick();
    holdMotion(500);
    // From the 16px of its padding, which it collapses to
    expect(rect(toolbar()).width).toBeCloseTo((16 + full) / 2, 0);
    expect(length()).toBe(`${full}px`);
    releaseMotion();
    await settled();
    await vi.waitFor(() => expect(length()).toBe(''));
    expect(toolbar().style.width).toBe('');
    expect(rect(toolbar()).width).toBe(full);
  });

  test('turned back part way, it goes on from the length it has', async () => {
    const { toolbar, rect, expanded } = await show({}, { style: slow });
    const full = rect(toolbar()).width;
    expanded.value = false;
    await nextTick();
    holdMotion(500);
    expect(rect(toolbar()).width).toBeCloseTo(full / 2, 0);
    expanded.value = true;
    await nextTick();
    holdMotion(0);
    expect(rect(toolbar()).width).toBeCloseTo(full / 2, 0);
    holdMotion(500);
    expect(rect(toolbar()).width).toBeCloseTo(full * 0.75, 0);
  });

  test('collapseOnScroll: 40px down collapses it, 40px back up expands it', async () => {
    const { box, group } = await show({ collapseOnScroll: true, hideOnScroll: true });
    const collapsed = () => group()!.hasAttribute('data-collapsed');
    await scrollAndRead(box, 30, () => undefined);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(collapsed()).toBe(false);
    await scrollAndRead(box, 200, () => undefined);
    await vi.waitFor(() => expect(collapsed()).toBe(true));
    // It collapses rather than also hiding.
    expect(group()!.style.getPropertyValue('--rio-toolbar-offset')).toBe('');
    // 25px back up and a stop don't make the distance.
    await scrollAndRead(box, 175, () => undefined);
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(collapsed()).toBe(true);
    await scrollAndRead(box, 120, () => undefined);
    await vi.waitFor(() => expect(collapsed()).toBe(false));
  });

  test('scrolled into its FAB, the keyboard reaching its items expands it', async () => {
    const { box, group, toolbar, settled } = await show({ collapseOnScroll: true });
    await scrollAndRead(box, 200, () => undefined);
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(true));
    await settled();
    expect(toolbar().inert).toBe(false);
    await keyboardFocus(toolbar().querySelector<HTMLElement>('.rio-icon-button')!);
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(false));
  });

  test('scrolled into its FAB, the keyboard on the FAB leaves it collapsed', async () => {
    const { box, group, fab, settled } = await show({ collapseOnScroll: true });
    await scrollAndRead(box, 200, () => undefined);
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(true));
    await settled();
    await keyboardFocus(fab());
    expect(fab().matches(':focus-visible')).toBe(true);
    await userEvent.keyboard('{Shift}');
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(group()!.hasAttribute('data-collapsed')).toBe(true);
  });

  test('the room around the toolbar and the FAB, and a collapsed toolbar, leave the pointer to what is under them', async () => {
    const { group, toolbar, fab, rect, expanded, settled } = await show();
    const at = (x: number, y: number) => document.elementFromPoint(x, y);
    const box = rect(group()!);
    // Above the 64px toolbar, inside the 80px group
    const above = at(rect(toolbar()).left + 20, box.top + 4);
    expect(group()!.contains(above)).toBe(false);
    expect(toolbar().contains(at(rect(toolbar()).left + 20, rect(toolbar()).top + 32))).toBe(true);
    expect(fab().contains(at(rect(fab()).left + 28, rect(fab()).top + 28))).toBe(true);
    const left = rect(toolbar()).left + 4;
    expanded.value = false;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(true));
    // On its way under the FAB, the toolbar takes no pointer.
    expect(getComputedStyle(toolbar()).pointerEvents).toBe('none');
    await settled();
    expect(group()!.contains(at(left, box.top + 40))).toBe(false);
  });

  test('with an overflow menu: its items stay as they were while it collapses and expands', async () => {
    const { group, toolbar, rect, expanded, settled } = await show({ overflow: true });
    const gone = () =>
      [...toolbar().querySelectorAll('[data-overflowed]')].map((each) =>
        each.getAttribute('aria-label'),
      );
    await settled();
    const full = rect(toolbar()).width;
    expect(gone()).toEqual([]);
    expanded.value = false;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(true));
    await settled();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    expect(gone()).toEqual([]);
    expanded.value = true;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(false));
    await settled();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    expect(gone()).toEqual([]);
    expect(rect(toolbar()).width).toBe(full);
  });

  test('with an overflow menu, the ones in it stay there while it collapses and expands', async () => {
    const { group, toolbar, rect, expanded, settled } = await show({ overflow: true, maxItems: 2 });
    const gone = () =>
      [...toolbar().querySelectorAll('[data-overflowed]')].map((each) =>
        each.getAttribute('aria-label'),
      );
    await vi.waitFor(() => expect(gone()).toEqual(['Italic', 'Underline']));
    await settled();
    const full = rect(toolbar()).width;
    expanded.value = false;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(true));
    await settled();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    expect(gone()).toEqual(['Italic', 'Underline']);
    expanded.value = true;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(false));
    await settled();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    expect(gone()).toEqual(['Italic', 'Underline']);
    expect(rect(toolbar()).width).toBe(full);
  });

  test('vertical: the FAB 8px under it, growing upward', async () => {
    const { group, toolbar, fab, rect, expanded, settled } = await show(
      { orientation: 'vertical' },
      { style: 'position: fixed; right: 16px; top: 40px' },
    );
    expect(rect(fab()).top - rect(toolbar()).bottom).toBe(8);
    const bottom = rect(fab()).bottom;
    expanded.value = false;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(true));
    await settled();
    expect(rect(toolbar()).height).toBeLessThanOrEqual(16);
    expect([rect(fab()).height, rect(fab()).bottom]).toEqual([80, bottom]);
    expect([rect(group()!).width, rect(fab()).right]).toEqual([80, rect(group()!).right]);
  });

  test('right to left: the FAB on the left, growing to the right', async () => {
    const { group, toolbar, fab, rect, expanded, settled } = await show(
      {},
      { style: 'position: fixed; left: 16px; bottom: 16px', dir: 'rtl' },
    );
    expect(rect(toolbar()).left - rect(fab()).right).toBe(8);
    const left = rect(fab()).left;
    expanded.value = false;
    await vi.waitFor(() => expect(group()!.hasAttribute('data-collapsed')).toBe(true));
    await settled();
    expect([rect(fab()).width, rect(fab()).left]).toEqual([80, left]);
  });
});
