import type {
  AnchorPoint,
  Density,
  MenuAnchorPoint,
  MenuMessages,
  MenuProps,
  MenuSelected,
} from '@rio-m3e/core';
import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import {
  createApp,
  defineComponent,
  h,
  nextTick,
  reactive,
  ref,
  type Component,
  type VNode,
  watch,
} from 'vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import List from '../list/List.vue';
import ListItem from '../list/ListItem.vue';
import SplitButton from '../split-button/SplitButton.vue';
import Toolbar from '../toolbar/Toolbar.vue';
import Menu from './Menu.vue';
import MenuDivider from './MenuDivider.vue';
import MenuGroup from './MenuGroup.vue';
import MenuItem from './MenuItem.vue';
import SubMenu from './SubMenu.vue';
import { rgb, scheme } from '../test/accent';
import { eventsLeaving } from '../test/events';

const theme = createThemeVariables({ sourceColor: '#6750a4' });

interface Setup {
  props?: Omit<MenuProps, 'open' | 'selected'> & {
    anchor?: AnchorPoint;
    locale?: string;
    messages?: Partial<MenuMessages>;
  };
  selected?: MenuSelected;
  /** Whether the app binds the selection with `v-model`. Without it, the menu keeps it. */
  bound?: boolean;
  items?: () => VNode[];
  dir?: 'ltr' | 'rtl';
  /** The density around the trigger and the menu */
  around?: Density;
}

/**
 * A trigger button, a button after it, and a menu the trigger opens, as an app would write them.
 * `state` holds what the app keeps: whether the menu is open, and the selection.
 */
const setup = async ({
  props = {},
  selected,
  bound = true,
  items = () => plainItems(),
  dir = 'ltr',
  around,
}: Setup = {}) => {
  const state = reactive({ open: false, selected });
  const trigger = ref<HTMLElement>();
  const screen = await render(
    defineComponent(
      () => () =>
        h('div', { dir, style: { padding: '40px', ...theme, '--rio-density': around } }, [
          h(
            'button',
            {
              ref: trigger,
              'aria-haspopup': 'menu',
              'aria-expanded': String(state.open),
              onClick: () => (state.open = !state.open),
            },
            'Open',
          ),
          h('button', null, 'After'),
          h(
            Menu,
            {
              label: 'Actions',
              anchor: trigger.value,
              ...props,
              open: state.open,
              'onUpdate:open': (next: boolean) => (state.open = next),
              ...(bound && {
                modelValue: state.selected,
                'onUpdate:modelValue': (next: MenuSelected) => (state.selected = next),
              }),
            },
            items,
          ),
        ]),
    ),
  );
  const menu = () => screen.container.ownerDocument.querySelector<HTMLElement>('[role="menu"]')!;
  const isOpen = () => menu().matches(':popover-open');
  const opened = async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await vi.waitFor(() => expect(isOpen()).toBe(true));
  };
  return { screen, state, menu, isOpen, opened, trigger: () => trigger.value! };
};

const clicks: string[] = [];
const plainItems = () => [
  h(MenuItem, { onClick: () => clicks.push('cut') }, () => 'Cut'),
  h(MenuItem, { onClick: () => clicks.push('copy') }, () => 'Copy'),
  h(MenuItem, { disabled: true, onClick: () => clicks.push('paste') }, () => 'Paste'),
  h(MenuItem, { onClick: () => clicks.push('delete') }, () => 'Delete'),
];
const focusedText = () => document.activeElement?.textContent?.trim();
const rect = (element: Element) => element.getBoundingClientRect();
/** Where an element's text starts and ends on the screen */
const textRect = (element: Element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
};
/**
 * Where the opacity of a menu's running fade starts: 0 for the opening motion from the start, more
 * for a closing turned back, and undefined with no fade running.
 */
const fadeFrom = (menu: HTMLElement) => {
  const fade = menu
    .getAnimations()
    .find(
      (animation): animation is CSSTransition =>
        animation instanceof CSSTransition && animation.transitionProperty === 'opacity',
    );
  const from = (fade?.effect as KeyframeEffect | undefined)?.getKeyframes()[0];
  return from && Number(from.opacity);
};

describe('RioMenu', () => {
  test('keys with Alt, Ctrl, or Meta are left to the app', async () => {
    const { opened, isOpen } = await setup();
    await opened();
    const start = focusedText();
    for (const key of ['ArrowDown', 'End', 'Tab']) {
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
    expect(focusedText()).toBe(start);
    expect(isOpen()).toBe(true);
  });

  test('a right-click on a field in it opens the browser’s menu, for pasting', async () => {
    const { opened } = await setup({
      items: () => [
        h('input', { 'aria-label': 'Filter' }),
        h('input', { type: 'checkbox', 'aria-label': 'Exact' }),
      ],
    });
    await opened();
    const rightClick = (selector: string) => {
      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      document.querySelector(selector)!.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(rightClick('input[aria-label="Filter"]')).toBe(false);
    // A checkbox takes no text.
    expect(rightClick('input[aria-label="Exact"]')).toBe(true);
  });

  test('a right-click in it opens nothing, not the browser’s own menu either', async () => {
    const { opened, screen } = await setup();
    await opened();
    const item = screen.getByRole('menuitem', { name: 'Cut' }).element();
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    item.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  test("clicks and presses in it stay in it, rather than reaching the app's markup; keys go on", async () => {
    const { opened, menu, screen } = await setup();
    await opened();
    const out = eventsLeaving(menu);
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Cut' }));
    expect(out).toEqual(['keydown']);
  });

  test('opens next to its anchor, named, with the focus on the first item', async () => {
    const { screen, opened, menu, trigger } = await setup();
    await opened();
    await expect.element(screen.getByRole('menu', { name: 'Actions' })).toBeVisible();
    expect(focusedText()).toBe('Cut');
    expect(rect(menu()).top).toBeCloseTo(rect(trigger()).bottom, 0);
    expect(rect(menu()).left).toBeCloseTo(rect(trigger()).left, 0);
    expect(menu().dataset.side).toBe('bottom');
  });

  test('Escape closes it and gives the focus back to the anchor', async () => {
    const { state, opened, isOpen } = await setup();
    await opened();
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(isOpen()).toBe(false));
    expect(state.open).toBe(false);
    expect(focusedText()).toBe('Open');
  });

  test('choosing an item runs it, closes the menu, and gives the focus back', async () => {
    clicks.length = 0;
    const { screen, state, opened } = await setup();
    await opened();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Copy' }));
    expect(clicks).toEqual(['copy']);
    await vi.waitFor(() => expect(state.open).toBe(false));
    expect(focusedText()).toBe('Open');
  });

  test('a disabled item takes the focus but does nothing', async () => {
    clicks.length = 0;
    const { state, opened } = await setup();
    await opened();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(focusedText()).toBe('Paste');
    expect(document.activeElement!.getAttribute('aria-disabled')).toBe('true');
    await userEvent.keyboard('{Enter}');
    expect(clicks).toEqual([]);
    expect(state.open).toBe(true);
  });

  test('arrow keys wrap around, Home and End go to the ends, and letters jump', async () => {
    const { opened } = await setup();
    await opened();
    await userEvent.keyboard('{ArrowUp}');
    expect(focusedText()).toBe('Delete');
    await userEvent.keyboard('{ArrowDown}');
    expect(focusedText()).toBe('Cut');
    await userEvent.keyboard('{End}');
    expect(focusedText()).toBe('Delete');
    await userEvent.keyboard('{Home}');
    expect(focusedText()).toBe('Cut');
    await userEvent.keyboard('p');
    expect(focusedText()).toBe('Paste');
    // A new search after a pause; repeating a letter cycles through the items starting with it
    await new Promise((resolve) => setTimeout(resolve, 600));
    await userEvent.keyboard('c');
    expect(focusedText()).toBe('Cut');
    await userEvent.keyboard('c');
    expect(focusedText()).toBe('Copy');
  });

  test('after a pause in typing, Space presses the item the letters moved to', async () => {
    clicks.length = 0;
    const { state, opened } = await setup();
    await opened();
    await userEvent.keyboard('d');
    expect(focusedText()).toBe('Delete');
    await new Promise((resolve) => setTimeout(resolve, 600));
    await userEvent.keyboard(' ');
    expect(clicks).toEqual(['delete']);
    await vi.waitFor(() => expect(state.open).toBe(false));
  });

  test('an item going with the focus leaves it to the one in its place, or to the last', async () => {
    const labels = reactive(['Cut', 'Copy', 'Paste', 'Print', 'Delete']);
    const { opened, isOpen } = await setup({
      items: () => labels.map((label) => h(MenuItem, { key: label }, () => label)),
    });
    await opened();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(focusedText()).toBe('Paste');
    // Another going before it leaves the focus where it is, now in second place.
    labels.splice(0, 1);
    await nextTick();
    expect(focusedText()).toBe('Paste');
    labels.splice(1, 1);
    await vi.waitFor(() => expect(focusedText()).toBe('Print'));
    await userEvent.keyboard('{End}');
    labels.pop();
    await vi.waitFor(() => expect(focusedText()).toBe('Print'));
    expect(isOpen()).toBe(true);
  });

  test('an item going without the focus, or as the menu closes, brings none into it, and the close gives it to the anchor', async () => {
    const labels = reactive(['Cut', 'Copy', 'Paste']);
    const { state, screen, menu, opened, trigger } = await setup({
      items: () => labels.map((label) => h(MenuItem, { key: label }, () => label)),
    });
    await opened();
    const after = screen.getByRole('button', { name: 'After' }).element() as HTMLElement;
    after.focus();
    labels.shift();
    await nextTick();
    expect(document.activeElement).toBe(after);
    menu().querySelector<HTMLElement>('[role="menuitem"]')!.focus();
    // Closed, it still shows, as while it fades out, but its items can take the focus, which
    // Chromium keeps from them in the fade.
    menu().style.cssText += 'display: block; transition: none;';
    labels.shift();
    state.open = false;
    await nextTick();
    expect(menu().getClientRects().length).toBe(1);
    expect(document.activeElement).toBe(trigger());
  });

  test('opened again empty, its items coming later, it leaves the focus where it is', async () => {
    const labels = reactive<string[]>([]);
    const { state, menu, isOpen } = await setup({
      props: { anchor: { x: 40, y: 40 } },
      items: () => labels.map((label) => h(MenuItem, { key: label }, () => label)),
    });
    const items = () => menu().querySelectorAll<HTMLElement>('[role="menuitem"]');
    const fill = async () => {
      (document.activeElement as HTMLElement).blur();
      state.open = true;
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      labels.push('Cut', 'Copy', 'Paste');
      await nextTick();
    };
    await fill();
    items()[2]!.focus();
    state.open = false;
    await vi.waitFor(() => expect(isOpen()).toBe(false));
    labels.length = 0;
    await nextTick();
    await fill();
    expect(items().length).toBe(3);
    expect(document.activeElement).toBe(document.body);
  });

  test('opened afresh at a new point, an item going still leaves the focus to the next', async () => {
    const labels = reactive(['Cut', 'Copy', 'Paste']);
    const props = reactive({ anchor: { x: 40, y: 40 } });
    const { state, isOpen } = await setup({
      props,
      items: () => labels.map((label) => h(MenuItem, { key: label }, () => label)),
    });
    state.open = true;
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    expect(focusedText()).toBe('Cut');
    props.anchor = { x: 90, y: 60 };
    await nextTick();
    expect(isOpen()).toBe(true);
    expect(focusedText()).toBe('Cut');
    labels.shift();
    await nextTick();
    expect(focusedText()).toBe('Copy');
  });

  test('an item going from a group with the focus leaves it to the one in its place', async () => {
    const labels = reactive(['Cut', 'Copy', 'Paste']);
    const { opened } = await setup({
      items: () => [
        h(MenuGroup, { label: 'Edit' }, () =>
          labels.map((label) => h(MenuItem, { key: label }, () => label)),
        ),
      ],
    });
    await opened();
    expect(focusedText()).toBe('Cut');
    labels.shift();
    await nextTick();
    expect(focusedText()).toBe('Copy');
  });

  test.each(['the keyboard', 'a press'])(
    'an item another takes the place of as it is chosen, with %s: the focus goes back to the anchor',
    async (by) => {
      const pinned = ref(false);
      const { screen, opened, isOpen, trigger } = await setup({
        items: () => [
          pinned.value
            ? h(MenuItem, { key: 'unpin', onClick: () => (pinned.value = false) }, () => 'Unpin')
            : h(MenuItem, { key: 'pin', onClick: () => (pinned.value = true) }, () => 'Pin'),
          h(MenuItem, { key: 'delete' }, () => 'Delete'),
        ],
      });
      await opened();
      expect(focusedText()).toBe('Pin');
      if (by === 'a press') await userEvent.click(screen.getByRole('menuitem', { name: 'Pin' }));
      else await userEvent.keyboard('{Enter}');
      await vi.waitFor(() => expect(isOpen()).toBe(false));
      expect(pinned.value).toBe(true);
      expect(document.activeElement).toBe(trigger());
    },
  );

  test('a submenu’s item another takes the place of as it is chosen: the focus goes back to the anchor', async () => {
    const pinned = ref(false);
    const { menu, opened, isOpen, trigger } = await setup({
      items: () => [
        h(SubMenu, { label: 'More' }, () =>
          h(
            MenuItem,
            { key: String(pinned.value), onClick: () => (pinned.value = !pinned.value) },
            () => (pinned.value ? 'Unpin' : 'Pin'),
          ),
        ),
      ],
    });
    await opened();
    await userEvent.keyboard('{ArrowRight}');
    await vi.waitFor(() => expect(focusedText()).toBe('Pin'));
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(isOpen()).toBe(false));
    expect(menu().textContent).toContain('Unpin');
    expect(document.activeElement).toBe(trigger());
  });

  test('an item that moves the focus elsewhere as it is chosen leaves it there', async () => {
    const renaming = ref(false);
    const rename = () => {
      // The change first, so the menu closes in the render it asks for, right after the focus moved
      renaming.value = true;
      after.focus();
    };
    const { screen, opened, isOpen } = await setup({
      items: () => [h(MenuItem, { disabled: renaming.value, onClick: rename }, () => 'Rename')],
    });
    const after = screen.getByRole('button', { name: 'After' }).element() as HTMLElement;
    await opened();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(isOpen()).toBe(false));
    expect(document.activeElement).toBe(after);
  });

  test('its items going as a click outside closes it, the focus stays where the click put it', async () => {
    // Rendered only while it is open, as `v-if` does
    const shown = ref(true);
    const { state, menu, opened } = await setup({
      items: () => (shown.value ? plainItems() : []),
    });
    await opened();
    watch(
      () => state.open,
      (open) => (shown.value = open),
      { flush: 'sync' },
    );
    await userEvent.click(document.documentElement, { position: { x: 5, y: 5 } });
    await vi.waitFor(() => expect(state.open).toBe(false));
    await nextTick();
    expect(menu().querySelector('[role="menuitem"]')).toBe(null);
    expect(document.activeElement).toBe(document.body);
  });

  test('Tab closes it and moves on from the anchor', async () => {
    const { state, opened } = await setup();
    await opened();
    await userEvent.keyboard('{Tab}');
    await vi.waitFor(() => expect(state.open).toBe(false));
    expect(focusedText()).toBe('After');
  });

  test('a click outside closes it', async () => {
    const { screen, state, opened, isOpen } = await setup();
    await opened();
    await userEvent.click(screen.getByRole('button', { name: 'After' }));
    await vi.waitFor(() => expect(state.open).toBe(false));
    expect(isOpen()).toBe(false);
  });

  test('clicking the anchor again closes it, without opening it again', async () => {
    const { screen, state, opened, isOpen } = await setup();
    await opened();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(state.open).toBe(false);
    expect(isOpen()).toBe(false);
  });

  describe('selection', () => {
    const options = () =>
      ['name', 'date', 'size'].map((by) => h(MenuItem, { value: by }, () => by));

    test('single: radio items; it opens on the selected one, and choosing closes it', async () => {
      const { screen, state, opened } = await setup({
        props: { selection: 'single' },
        selected: 'date',
        items: options,
      });
      await opened();
      expect(focusedText()).toBe('date');
      await expect
        .element(screen.getByRole('menuitemradio', { name: 'date' }))
        .toHaveAttribute('aria-checked', 'true');
      await userEvent.click(screen.getByRole('menuitemradio', { name: 'size' }));
      expect(state.selected).toBe('size');
      await vi.waitFor(() => expect(state.open).toBe(false));
    });

    test('without v-model, it keeps its selection', async () => {
      const { screen, opened } = await setup({
        props: { selection: 'single' },
        bound: false,
        items: options,
      });
      await opened();
      await userEvent.click(screen.getByRole('menuitemradio', { name: 'size' }));
      await opened();
      await expect
        .element(screen.getByRole('menuitemradio', { name: 'size' }))
        .toHaveAttribute('aria-checked', 'true');
    });

    test('multiple: checkbox items, toggled while it stays open', async () => {
      const { screen, state, opened } = await setup({
        props: { selection: 'multiple' },
        selected: ['name'],
        items: options,
      });
      await opened();
      await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'size' }));
      await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'name' }));
      expect(state.selected).toEqual(['size']);
      expect(state.open).toBe(true);
    });
  });

  describe('the trigger', () => {
    test('Down on it opens the menu at its first item, and Up at its last', async () => {
      const { state, isOpen, trigger } = await setup();
      trigger().focus();
      await userEvent.keyboard('{ArrowDown}');
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      expect(focusedText()).toBe('Cut');
      await userEvent.keyboard('{Escape}');
      await vi.waitFor(() => expect(document.activeElement).toBe(trigger()));
      await userEvent.keyboard('{ArrowUp}');
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      expect(focusedText()).toBe('Delete');
      expect(state.open).toBe(true);
    });

    test('with a selection, it opens at the selected item either way', async () => {
      const { isOpen, trigger } = await setup({
        props: { selection: 'single' },
        selected: 'date',
        items: () => ['name', 'date', 'size'].map((by) => h(MenuItem, { value: by }, () => by)),
      });
      trigger().focus();
      await userEvent.keyboard('{ArrowUp}');
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      expect(focusedText()).toBe('date');
    });

    test('it points at the menu, and its other keys are its own', async () => {
      const { menu, isOpen, trigger } = await setup();
      expect(menu().id).not.toBe('');
      expect(trigger().getAttribute('aria-controls')).toBe(menu().id);
      trigger().focus();
      for (const key of ['{Shift>}{ArrowDown}{/Shift}', '{Alt>}{ArrowDown}{/Alt}', '{ArrowLeft}']) {
        await userEvent.keyboard(key);
      }
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(isOpen()).toBe(false);
      // Enter clicks it, as before.
      await userEvent.keyboard('{Enter}');
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      expect(focusedText()).toBe('Cut');
    });

    test('a soft-disabled trigger opens nothing, by click or by key', async () => {
      const open = ref(false);
      const trigger = ref<{ $el: HTMLElement }>();
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h(
                IconButton,
                {
                  ref: trigger,
                  label: 'More',
                  softDisabled: true,
                  'aria-haspopup': 'menu',
                  onClick: () => (open.value = true),
                },
                () => '⋮',
              ),
              h(
                Menu,
                {
                  label: 'Actions',
                  anchor: trigger.value,
                  open: open.value,
                  'onUpdate:open': (next: boolean) => (open.value = next),
                },
                plainItems,
              ),
            ]),
        ),
      );
      const button = screen.getByRole('button', { name: 'More' }).element() as HTMLElement;
      button.focus();
      for (const key of ['{ArrowDown}', '{ArrowUp}', '{Enter}']) {
        await userEvent.keyboard(key);
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(open.value, key).toBe(false);
        expect(document.activeElement, key).toBe(button);
      }
    });

    test('an anchor that isn’t a menu button takes neither', async () => {
      const open = ref(false);
      const anchor = ref<HTMLElement>();
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h('button', { ref: anchor }, 'Plain'),
              h(
                Menu,
                {
                  label: 'Actions',
                  anchor: anchor.value,
                  open: open.value,
                  'onUpdate:open': (next: boolean) => (open.value = next),
                },
                plainItems,
              ),
            ]),
        ),
      );
      const button = screen.getByRole('button', { name: 'Plain' }).element() as HTMLElement;
      expect(button.hasAttribute('aria-controls')).toBe(false);
      button.focus();
      await userEvent.keyboard('{ArrowDown}');
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(open.value).toBe(false);
    });

    test('in a vertical toolbar, Up and Down stay the toolbar’s', async () => {
      const open = ref(false);
      const trigger = ref<{ $el: HTMLElement }>();
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h(
                Toolbar,
                { type: 'floating', orientation: 'vertical', 'aria-label': 'Tools' },
                () => [
                  h(
                    Button,
                    { ref: trigger, 'aria-haspopup': 'menu', onClick: () => (open.value = true) },
                    () => 'More',
                  ),
                  h(Button, () => 'Next'),
                ],
              ),
              h(
                Menu,
                {
                  label: 'Actions',
                  anchor: trigger.value,
                  open: open.value,
                  'onUpdate:open': (next: boolean) => (open.value = next),
                },
                plainItems,
              ),
            ]),
        ),
      );
      (screen.getByRole('button', { name: 'More' }).element() as HTMLElement).focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(focusedText()).toBe('Next');
      expect(open.value).toBe(false);
    });

    test('in a list, Up and Down stay the list’s', async () => {
      const open = ref(false);
      const trigger = ref<{ $el: HTMLElement }>();
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h(List, null, () => [
                h(
                  ListItem,
                  { onClick: () => {} },
                  {
                    default: () => 'Inbox',
                    trailing: () =>
                      h(
                        IconButton,
                        {
                          ref: trigger,
                          label: 'More',
                          'aria-haspopup': 'menu',
                          onClick: () => (open.value = true),
                        },
                        () => h('span', 'm'),
                      ),
                  },
                ),
                h(ListItem, { onClick: () => {} }, () => 'Sent'),
              ]),
              h(
                Menu,
                {
                  label: 'Actions',
                  anchor: trigger.value,
                  open: open.value,
                  'onUpdate:open': (next: boolean) => (open.value = next),
                },
                plainItems,
              ),
            ]),
        ),
      );
      (screen.getByRole('button', { name: 'More' }).element() as HTMLElement).focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(focusedText()).toBe('Sent');
      expect(open.value).toBe(false);
      await userEvent.keyboard('{ArrowUp}');
      expect(document.activeElement?.getAttribute('aria-label')).toBe('More');
      expect(open.value).toBe(false);
    });

    test('a trigger it no longer opens from lets go; the app’s own aria-controls stays', async () => {
      const shown = ref(true);
      const anchor = ref<HTMLElement>();
      const other = ref<HTMLElement>();
      const open = ref(false);
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h('button', { ref: anchor, 'aria-haspopup': 'menu' }, 'First'),
              h(
                'button',
                { ref: other, 'aria-haspopup': 'menu', 'aria-controls': 'elsewhere' },
                'Second',
              ),
              h(
                Menu,
                {
                  label: 'Actions',
                  anchor: shown.value ? anchor.value : other.value,
                  open: open.value,
                  'onUpdate:open': (next: boolean) => (open.value = next),
                },
                plainItems,
              ),
            ]),
        ),
      );
      const first = screen.getByRole('button', { name: 'First' }).element() as HTMLElement;
      const second = screen.getByRole('button', { name: 'Second' }).element() as HTMLElement;
      await vi.waitFor(() => expect(first.getAttribute('aria-controls')).toBeTruthy());
      shown.value = false;
      await vi.waitFor(() => expect(first.hasAttribute('aria-controls')).toBe(false));
      expect(second.getAttribute('aria-controls')).toBe('elsewhere');
      // The old trigger's keys are its own again; the new one's open the menu.
      first.focus();
      await userEvent.keyboard('{ArrowDown}');
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(open.value).toBe(false);
      second.focus();
      await userEvent.keyboard('{ArrowDown}');
      await vi.waitFor(() => expect(open.value).toBe(true));
    });

    test('the aria-controls it wrote follows the menu’s id; the app’s own stays, even the same', async () => {
      const id = ref('menu-a');
      const onFirst = ref(true);
      const anchor = ref<HTMLElement>();
      const other = ref<HTMLElement>();
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h('button', { ref: anchor, 'aria-haspopup': 'menu' }, 'First'),
              h(
                'button',
                { ref: other, 'aria-haspopup': 'menu', 'aria-controls': 'menu-b' },
                'Second',
              ),
              h(
                Menu,
                {
                  id: id.value,
                  label: 'Actions',
                  anchor: onFirst.value ? anchor.value : other.value,
                  open: false,
                },
                plainItems,
              ),
            ]),
        ),
      );
      const first = screen.getByRole('button', { name: 'First' }).element() as HTMLElement;
      const second = screen.getByRole('button', { name: 'Second' }).element() as HTMLElement;
      await vi.waitFor(() => expect(first.getAttribute('aria-controls')).toBe('menu-a'));
      id.value = 'menu-b';
      await vi.waitFor(() => expect(first.getAttribute('aria-controls')).toBe('menu-b'));
      onFirst.value = false;
      await vi.waitFor(() => expect(first.hasAttribute('aria-controls')).toBe(false));
      onFirst.value = true;
      await vi.waitFor(() => expect(first.getAttribute('aria-controls')).toBe('menu-b'));
      // The app's own, the menu's id too, stays as the menu lets go of it.
      expect(second.getAttribute('aria-controls')).toBe('menu-b');
    });

    test('a split button’s trailing button is a trigger', async () => {
      const open = ref(false);
      const split = ref<{ trailing: HTMLElement | null }>();
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: { padding: '40px', ...theme } }, [
              h(
                SplitButton,
                {
                  ref: split,
                  menuLabel: 'More save options',
                  open: open.value,
                  'onUpdate:open': (next: boolean) => (open.value = next),
                },
                () => 'Save',
              ),
              h(
                Menu,
                {
                  label: 'More save options',
                  anchor: split.value?.trailing,
                  open: open.value,
                  'onUpdate:open': (next: boolean) => (open.value = next),
                },
                plainItems,
              ),
            ]),
        ),
      );
      const trailing = screen
        .getByRole('button', { name: 'More save options' })
        .element() as HTMLElement;
      const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
      await vi.waitFor(() => expect(trailing.getAttribute('aria-controls')).toBe(menu.id));
      trailing.focus();
      await userEvent.keyboard('{ArrowUp}');
      await vi.waitFor(() => expect(focusedText()).toBe('Delete'));
      expect(trailing.getAttribute('aria-expanded')).toBe('true');
    });
  });

  describe('placement', () => {
    test('a point anchor, for a context menu', async () => {
      const { state, menu, isOpen } = await setup({ props: { anchor: { x: 300, y: 200 } } });
      state.open = true;
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      expect([rect(menu()).left, rect(menu()).top]).toEqual([300, 200]);
    });

    // Mounted with `createApp`: vitest-browser-vue moves what it renders into place afterwards,
    // which closes a popover that is open by then.
    const mount = (component: Component) => {
      const host = document.body.appendChild(document.createElement('div'));
      const app = createApp(component);
      app.mount(host);
      onTestFinished(() => {
        app.unmount();
        host.remove();
      });
    };

    test('open from the start, with a template ref that fills in after the first render', async () => {
      const anchor = ref<HTMLElement>();
      mount(
        defineComponent(
          () => () =>
            h('div', { style: { padding: '80px' } }, [
              h('button', { ref: anchor }, 'Anchor'),
              h(Menu, { open: true, anchor: anchor.value, label: 'Early' }, plainItems),
            ]),
        ),
      );
      const menu = document.querySelector<HTMLElement>('[aria-label="Early"]')!;
      await vi.waitFor(() => expect(rect(menu).top).toBeCloseTo(rect(anchor.value!).bottom, 0));
    });

    test('a new point while the menu is open opens it afresh there', async () => {
      const point = ref<AnchorPoint>({ x: 300, y: 200 });
      mount(
        defineComponent(
          () => () =>
            // The theme brings the motion tokens, so the menu has its transitions.
            h('div', { style: theme }, [
              h(Menu, { open: true, anchor: point.value, label: 'Context' }, plainItems),
            ]),
        ),
      );
      const menu = document.querySelector<HTMLElement>('[aria-label="Context"]')!;
      await vi.waitFor(() => expect([rect(menu).left, rect(menu).top]).toEqual([300, 200]));
      await vi.waitFor(() => expect(menu.getAnimations()).toEqual([]), { timeout: 2000 });
      // A right-click elsewhere replaces the point. The menu moves with the update, not a frame
      // or two later, when something else happens to place it again, and opens as it did first.
      point.value = { x: 400, y: 260 };
      await nextTick();
      expect([rect(menu).left, rect(menu).top]).toEqual([400, 260]);
      expect(fadeFrom(menu)).toBe(0);
      expect(menu.matches(':popover-open')).toBe(true);
    });

    test('under a CSS zoom, below its anchor still', async () => {
      const anchor = ref<HTMLElement>();
      mount(
        defineComponent(
          () => () =>
            h('div', { style: { ...theme, zoom: 2, padding: '40px' } }, [
              h('button', { ref: anchor }, 'Anchor'),
              h(Menu, { open: true, anchor: anchor.value, label: 'Zoomed' }, plainItems),
            ]),
        ),
      );
      const menu = document.querySelector<HTMLElement>('[aria-label="Zoomed"]')!;
      await vi.waitFor(() => {
        expect(rect(menu).top).toBeCloseTo(rect(anchor.value!).bottom, 0);
        expect(rect(menu).left).toBeCloseTo(rect(anchor.value!).left, 0);
      });
    });

    test('a render that changes neither the anchor nor the menu doesn’t place it again', async () => {
      const count = ref(0);
      mount(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              // A new object for the same point, and an attribute that renders the menu again
              h(
                Menu,
                {
                  open: true,
                  anchor: { x: 300, y: 200 },
                  label: 'Still',
                  'data-count': count.value,
                },
                plainItems,
              ),
            ]),
        ),
      );
      const menu = document.querySelector<HTMLElement>('[aria-label="Still"]')!;
      await vi.waitFor(() => expect([rect(menu).left, rect(menu).top]).toEqual([300, 200]));
      await vi.waitFor(() => expect(menu.getAnimations()).toEqual([]), { timeout: 2000 });
      // Placing writes the menu's `left` and `top` afresh.
      const writes: MutationRecord[] = [];
      const observer = new MutationObserver((records) => writes.push(...records));
      observer.observe(menu, { attributeFilter: ['style'] });
      onTestFinished(() => observer.disconnect());
      count.value++;
      await nextTick();
      expect(menu.dataset.count).toBe('1');
      expect([...writes, ...observer.takeRecords()]).toEqual([]);
      expect(fadeFrom(menu)).toBeUndefined();
    });

    test('an anchor that fills in only places the menu; another element opens it afresh', async () => {
      const anchors = [ref<HTMLElement>(), ref<HTMLElement>()];
      const which = ref<number>();
      mount(
        defineComponent(
          () => () =>
            h('div', { style: { ...theme, padding: '80px' } }, [
              h('button', { ref: anchors[0] }, 'First'),
              h('button', { ref: anchors[1], style: { marginLeft: '200px' } }, 'Second'),
              h(
                Menu,
                {
                  open: true,
                  anchor: which.value === undefined ? null : anchors[which.value]!.value,
                  label: 'Moving',
                },
                plainItems,
              ),
            ]),
        ),
      );
      const menu = document.querySelector<HTMLElement>('[aria-label="Moving"]')!;
      await vi.waitFor(() => expect(menu.matches(':popover-open')).toBe(true));
      await vi.waitFor(() => expect(menu.getAnimations()).toEqual([]), { timeout: 2000 });

      which.value = 0;
      await nextTick();
      expect(rect(menu).left).toBeCloseTo(rect(anchors[0]!.value!).left, 0);
      expect(fadeFrom(menu)).toBeUndefined();

      which.value = 1;
      await nextTick();
      expect(rect(menu).left).toBeCloseTo(rect(anchors[1]!.value!).left, 0);
      expect(fadeFrom(menu)).toBe(0);
    });

    test.each([
      ['keeps to that spot on it as it scrolls', true],
      ['without an element, stays where it is on the screen', false],
    ])('a point on an element %s', async (_, withElement) => {
      const open = ref(false);
      const point = ref<MenuAnchorPoint>();
      const renders = ref(0);
      const scroller = ref<HTMLElement>();
      const target = ref<HTMLElement>();
      mount(
        defineComponent(
          () => () =>
            h('div', { ref: scroller, style: { height: '300px', overflow: 'auto' } }, [
              h('div', { style: { height: '1000px', paddingTop: '100px' } }, [
                h('div', { ref: target, 'data-renders': renders.value }, 'Target'),
              ]),
              // A new object on every render, as an inline point is
              h(
                Menu,
                { open: open.value, anchor: point.value && { ...point.value }, label: 'Scrolling' },
                plainItems,
              ),
            ]),
        ),
      );
      await nextTick();
      const at = rect(target.value!);
      point.value = {
        x: at.left + 10,
        y: at.top + 10,
        element: withElement ? target.value : undefined,
      };
      open.value = true;
      const menu = document.querySelector<HTMLElement>('[aria-label="Scrolling"]')!;
      await vi.waitFor(() => expect(rect(menu).top).toBeCloseTo(at.top + 10, 0));

      scroller.value!.scrollTop = 50;
      const top = withElement ? at.top - 40 : at.top + 10;
      await vi.waitFor(() => expect(rect(menu).top).toBeCloseTo(top, 0));
      // A render after the scroll, with a new object for the same point, leaves it there.
      renders.value++;
      await nextTick();
      await new Promise(requestAnimationFrame);
      expect(rect(menu).top).toBeCloseTo(top, 0);
    });

    test('a context menu on something inside an open popover opens within it', async () => {
      const open = ref(false);
      const point = ref<MenuAnchorPoint>();
      const panel = ref<HTMLElement>();
      const target = ref<HTMLElement>();
      mount(
        defineComponent(
          () => () =>
            h('div', [
              h('div', { ref: panel, popover: 'auto' }, [h('div', { ref: target }, 'Inside')]),
              h(Menu, { open: open.value, anchor: point.value, label: 'Inner' }, plainItems),
            ]),
        ),
      );
      await nextTick();
      panel.value!.showPopover();
      const at = rect(target.value!);
      point.value = { x: at.left + 5, y: at.top + 5, element: target.value };
      open.value = true;
      const menu = document.querySelector<HTMLElement>('[aria-label="Inner"]')!;
      await vi.waitFor(() => expect(menu.matches(':popover-open')).toBe(true));
      // Past the `toggle` events
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(panel.value!.matches(':popover-open')).toBe(true);
      expect(menu.matches(':popover-open')).toBe(true);
    });

    // By the spec's light dismiss, releasing the button that opened a context menu counts as a
    // click outside; WebKit closed the menu at once in the playground. Rio opens and moves the menu
    // once the press ends. This frame doesn't reproduce the closing in any engine, so the test
    // guards the flow; Chromium, WebKit, and Firefox were checked in the playground.
    test('a right-click opens a context menu there, and another moves it', async () => {
      const open = ref(false);
      const point = ref<AnchorPoint>();
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: { padding: '40px' } }, [
              h(
                'div',
                {
                  'data-testid': 'area',
                  style: { width: '300px', height: '120px' },
                  onContextmenu: (event: MouseEvent) => {
                    event.preventDefault();
                    point.value = { x: event.clientX, y: event.clientY };
                    open.value = true;
                  },
                },
                'Right-click here',
              ),
              h(
                Menu,
                {
                  open: open.value,
                  'onUpdate:open': (next: boolean) => (open.value = next),
                  anchor: point.value,
                  label: 'Context',
                },
                plainItems,
              ),
            ]),
        ),
      );
      const area = screen.getByTestId('area');
      const menu = () => document.querySelector<HTMLElement>('[aria-label="Context"]')!;
      await userEvent.click(area, { button: 'right', position: { x: 20, y: 20 } });
      await vi.waitFor(() => expect(menu().matches(':popover-open')).toBe(true));
      const first = rect(menu());
      await userEvent.click(area, { button: 'right', position: { x: 200, y: 80 } });
      await vi.waitFor(() => expect(rect(menu()).left).toBeCloseTo(first.left + 180, 0));
      expect(menu().matches(':popover-open')).toBe(true);
      expect(open.value).toBe(true);
    });

    // The waiting itself, with synthetic events, so it holds in any engine
    describe('a context menu asked for during a press', () => {
      const contextArea = async (prevent = true) => {
        const open = ref(false);
        const point = ref<AnchorPoint>();
        const screen = await render(
          defineComponent(
            () => () =>
              h('div', { style: theme }, [
                h(
                  'div',
                  {
                    'data-testid': 'area',
                    style: { width: '200px', height: '80px' },
                    onContextmenu: (event: MouseEvent) => {
                      if (!prevent) return;
                      event.preventDefault();
                      point.value = { x: event.clientX, y: event.clientY };
                      open.value = true;
                    },
                  },
                  'Area',
                ),
                h(
                  Menu,
                  {
                    open: open.value,
                    'onUpdate:open': (next: boolean) => (open.value = next),
                    anchor: point.value ?? { x: 10, y: 10 },
                    label: 'Context',
                  },
                  plainItems,
                ),
              ]),
          ),
        );
        const area = screen.getByTestId('area').element();
        const menu = () => document.querySelector<HTMLElement>('[aria-label="Context"]')!;
        const contextmenu = () =>
          area.dispatchEvent(
            new MouseEvent('contextmenu', {
              bubbles: true,
              cancelable: true,
              buttons: 2,
              clientX: 20,
              clientY: 20,
            }),
          );
        return { open, menu, contextmenu };
      };
      const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

      test('opens when the press ends', async () => {
        const { menu, contextmenu } = await contextArea();
        contextmenu();
        await pause(100);
        expect(menu().matches(':popover-open')).toBe(false);
        document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
        await vi.waitFor(() => expect(menu().matches(':popover-open')).toBe(true));
      });

      test('opens after a second at most, when the release never comes', async () => {
        const { menu, contextmenu } = await contextArea();
        contextmenu();
        await pause(400);
        expect(menu().matches(':popover-open')).toBe(false);
        await vi.waitFor(() => expect(menu().matches(':popover-open')).toBe(true), {
          timeout: 1500,
        });
      });

      test("the browser's own context menu, which keeps the release, ends the wait", async () => {
        const { open, menu, contextmenu } = await contextArea(false);
        contextmenu();
        open.value = true;
        await vi.waitFor(() => expect(menu().matches(':popover-open')).toBe(true), {
          timeout: 300,
        });
      });

      test('a handler on window, added after the menu, still holds the menu back', async () => {
        const { open, menu, contextmenu } = await contextArea(false);
        // The app opens the menu from `window`, with a listener added after Rio's.
        const late = (event: Event) => {
          event.preventDefault();
          open.value = true;
        };
        window.addEventListener('contextmenu', late);
        onTestFinished(() => window.removeEventListener('contextmenu', late));
        contextmenu();
        await pause(100);
        expect(menu().matches(':popover-open')).toBe(false);
        document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
        await vi.waitFor(() => expect(menu().matches(':popover-open')).toBe(true));
      });

      // The release may close the menu, as the spec's light dismiss does, and in a browser that
      // animates the closing, the menu is still fading out when it opens again. The Chromium in VS
      // Code's integrated browser was seen doing so; this closes it the same way.
      test.each([
        ['', false],
        [', also where the release closes it with the closing motion', true],
      ])(
        'moving an open menu waits for the release, then it opens afresh there%s',
        async (_, closedByRelease) => {
          const { open, menu } = await contextArea();
          open.value = true;
          await vi.waitFor(() => expect(menu().matches(':popover-open')).toBe(true));
          // Settled after its opening motion
          await vi.waitFor(() => expect(menu().getAnimations()).toEqual([]), { timeout: 2000 });
          const before = rect(menu());
          if (closedByRelease) {
            const dismiss = () => menu().hidePopover();
            window.addEventListener('pointerup', dismiss, { capture: true });
            onTestFinished(() =>
              window.removeEventListener('pointerup', dismiss, { capture: true }),
            );
          }

          // A right-click elsewhere, still held
          document.querySelector('[data-testid="area"]')!.dispatchEvent(
            new MouseEvent('contextmenu', {
              bubbles: true,
              cancelable: true,
              buttons: 2,
              clientX: 150,
              clientY: 60,
            }),
          );
          await pause(100);
          expect([rect(menu()).left, rect(menu()).top]).toEqual([before.left, before.top]);

          document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
          // Opening again at the new point, fading in from nothing: not a closing turned back
          await vi.waitFor(() => {
            expect(menu().style.left).toBe('150px');
            expect(fadeFrom(menu())).toBe(0);
          });
          expect(menu().matches(':popover-open')).toBe(true);
          expect(open.value).toBe(true);
        },
      );

      // On Windows the `contextmenu` comes after the release, which may have closed the menu by
      // then, as a click outside, while it is still fading out. Whether it comes before or after
      // the `toggle` event that tells of the closing is up to the browser.
      test.each([
        ['after', true],
        ['before', false],
      ])(
        'a right-click elsewhere after the release, as on Windows, opens it afresh there (%s the closing is told)',
        async (_, told) => {
          const { open, menu } = await contextArea();
          open.value = true;
          await vi.waitFor(() => expect(menu().matches(':popover-open')).toBe(true));
          await vi.waitFor(() => expect(menu().getAnimations()).toEqual([]), { timeout: 2000 });
          menu().hidePopover();
          if (told) await vi.waitFor(() => expect(open.value).toBe(false), { interval: 5 });
          expect(fadeFrom(menu())).toBeGreaterThan(0);

          document.querySelector('[data-testid="area"]')!.dispatchEvent(
            new MouseEvent('contextmenu', {
              bubbles: true,
              cancelable: true,
              clientX: 150,
              clientY: 60,
            }),
          );
          await vi.waitFor(() => {
            expect(menu().style.left).toBe('150px');
            expect(fadeFrom(menu())).toBe(0);
          });
          // Past the `toggle` event, however late
          await pause(50);
          expect(menu().matches(':popover-open')).toBe(true);
          expect(open.value).toBe(true);
        },
      );

      test('a contextmenu from the keyboard opens at once', async () => {
        const { menu } = await contextArea();
        document
          .querySelector('[data-testid="area"]')!
          .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
        await vi.waitFor(() => expect(menu().matches(':popover-open')).toBe(true), {
          timeout: 300,
        });
      });

      test('a press without a release holds back nothing else', async () => {
        const { open, menu } = await contextArea();
        document.body.dispatchEvent(
          new PointerEvent('pointerdown', { bubbles: true, button: 2, buttons: 2 }),
        );
        open.value = true;
        await vi.waitFor(() => expect(menu().matches(':popover-open')).toBe(true), {
          timeout: 300,
        });
      });
    });

    test('side, align, and offset', async () => {
      const { opened, menu, trigger } = await setup({
        props: { side: 'end', align: 'start', offset: 4 },
      });
      await opened();
      expect(rect(menu()).left).toBeCloseTo(rect(trigger()).right + 4, 0);
      expect(rect(menu()).top).toBeCloseTo(rect(trigger()).top, 0);
      expect([menu().dataset.side, menu().dataset.align]).toEqual(['end', 'start']);
    });

    test.each([
      ['ltr', 'start'],
      ['ltr', 'end'],
      ['rtl', 'start'],
      ['rtl', 'end'],
    ] as const)('%s, aligned to its %s, it expands from that side', async (dir, align) => {
      const { opened, menu } = await setup({ dir, props: { align } });
      await opened();
      const x = parseFloat(getComputedStyle(menu()).transformOrigin);
      const fromLeft = (align === 'start') === (dir === 'ltr');
      expect(x).toBeCloseTo(fromLeft ? 0 : rect(menu()).width, 0);
    });

    test("a component anchor stands for its root element, such as a RioButton's", async () => {
      const open = ref(false);
      const button = ref();
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: { padding: '40px' } }, [
              h(Button, { ref: button, onClick: () => (open.value = true) }, () => 'More'),
              h(Menu, { open: open.value, anchor: button.value, label: 'More' }, plainItems),
            ]),
        ),
      );
      await userEvent.click(screen.getByRole('button', { name: 'More' }));
      const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
      await vi.waitFor(() => expect(menu.matches(':popover-open')).toBe(true));
      const anchor = screen.getByRole('button', { name: 'More' }).element();
      expect(rect(menu).top).toBeCloseTo(rect(anchor).bottom, 0);
    });
  });

  test('groups are named by their label, and dividers are separators', async () => {
    const { screen, opened } = await setup({
      items: () => [
        h(MenuItem, () => 'Cut'),
        h(MenuDivider),
        h(MenuGroup, { label: 'Share' }, () => [h(MenuItem, () => 'Email')]),
      ],
    });
    await opened();
    await expect.element(screen.getByRole('separator')).toBeInTheDocument();
    await expect.element(screen.getByRole('group', { name: 'Share' })).toBeVisible();
    // Items in groups are part of the menu's arrow key order
    await userEvent.keyboard('{ArrowDown}');
    expect(focusedText()).toBe('Email');
  });

  describe('spacing and colors', () => {
    const mark = () => h('svg', { viewBox: '0 0 20 20' });
    const items = () => [
      h(MenuItem, null, { default: () => 'Cut', icon: mark, 'trailing-text': () => 'Ctrl+X' }),
      h(MenuItem, null, { default: () => 'Copy', icon: mark, 'trailing-icon': mark }),
      h(
        MenuItem,
        { disabled: true },
        {
          default: () => 'Paste',
          icon: mark,
          'supporting-text': () => 'Nothing copied',
          'trailing-text': () => 'Ctrl+V',
        },
      ),
      h(MenuDivider),
      h(MenuGroup, { label: 'Share' }, () => [h(MenuItem, () => 'Email')]),
    ];
    const part = (menu: HTMLElement, label: string, name: string) =>
      [...menu.querySelectorAll('.rio-menu-item')]
        .find((item) => item.querySelector('.rio-menu-item__label')!.textContent === label)!
        .querySelector<HTMLElement>(`.rio-menu-item__${name}`)!;
    const color = (element: Element) => getComputedStyle(element).color;

    test('an item’s content is 16px in from its sides, 20px from the menu’s, as a group’s label', async () => {
      const { menu, opened } = await setup({ items });
      await opened();
      const cut = part(menu(), 'Cut', 'icon').parentElement!;
      expect(rect(part(menu(), 'Cut', 'icon')).left - rect(cut).left).toBe(16);
      expect(rect(cut).left - rect(menu()).left).toBe(4);
      expect(rect(cut).right - textRect(part(menu(), 'Cut', 'trailing-text')).right).toBe(16);
      const share = menu().querySelector('.rio-menu-group__label')!;
      expect(textRect(share).left).toBe(textRect(part(menu(), 'Email', 'label')).left);
      expect(textRect(share).left - rect(menu()).left).toBe(20);
    });

    test('vibrant: an item’s icons turn tertiary while it is focused or hovered', async () => {
      const { menu, opened } = await setup({ items, props: { variant: 'vibrant' } });
      await opened();
      const idle = rgb(scheme.onTertiaryContainer);
      const active = rgb(scheme.tertiary);
      expect(color(part(menu(), 'Copy', 'icon'))).toBe(idle);
      await userEvent.keyboard('{ArrowDown}');
      expect(focusedText()).toContain('Copy');
      await vi.waitFor(() => {
        expect(color(part(menu(), 'Copy', 'icon'))).toBe(active);
        expect(color(part(menu(), 'Copy', 'trailing-icon'))).toBe(active);
      });
      await userEvent.hover(part(menu(), 'Cut', 'icon').parentElement!);
      await vi.waitFor(() => expect(color(part(menu(), 'Cut', 'icon'))).toBe(active));
      // Its texts keep their color.
      expect(color(part(menu(), 'Cut', 'trailing-text'))).toBe(idle);
      // A disabled item's icons keep theirs.
      await userEvent.hover(part(menu(), 'Paste', 'icon').parentElement!);
      expect(color(part(menu(), 'Paste', 'icon'))).toBe(idle);
    });

    test('standard: a disabled item’s icons and texts take the label’s color, at 38%', async () => {
      const { menu, opened } = await setup({ items });
      await opened();
      const onSurface = rgb(scheme.onSurface);
      for (const name of ['icon', 'label', 'supporting-text', 'trailing-text']) {
        expect([name, color(part(menu(), 'Paste', name))]).toEqual([name, onSurface]);
      }
      expect(getComputedStyle(part(menu(), 'Paste', 'icon')).opacity).toBe(
        theme['--rio-state-disabled-state-layer-opacity'],
      );
      // An enabled item's icon and trailing text are on surface variant.
      expect(color(part(menu(), 'Cut', 'icon'))).toBe(rgb(scheme.onSurfaceVariant));
      expect(color(part(menu(), 'Cut', 'trailing-text'))).toBe(rgb(scheme.onSurfaceVariant));
    });

    test('a divider is a 1px line of outline variant', async () => {
      const { screen, opened } = await setup({ items });
      await opened();
      const divider = screen.getByRole('separator').element();
      expect(getComputedStyle(divider).backgroundColor).toBe(rgb(scheme.outlineVariant));
      expect(getComputedStyle(divider).height).toBe('1px');
    });
  });

  describe('density', () => {
    const sizes = (menu: HTMLElement) => {
      const [first, second] = menu.querySelectorAll('.rio-menu-item');
      return {
        item: rect(first!).height,
        row: rect(first!.querySelector('.rio-menu-item__touch')!).height,
        apart: rect(second!).top - rect(first!).top,
      };
    };

    test.each([
      [undefined, 44, 48],
      [-1, 40, 44],
      [-2, 36, 40],
      [-3, 32, 36],
    ] as const)('%s: items of %spx, in rows of %spx', async (density, item, row) => {
      // Instant, so it is measured at its size rather than while it opens
      const { menu, opened } = await setup({ props: { density, instant: true } });
      await opened();
      expect(sizes(menu())).toEqual({ item, row, apart: row });
    });

    test('the density around stays outside; a submenu takes the menu’s own', async () => {
      const items = () => [
        h(MenuItem, () => 'Cut'),
        h(SubMenu, { label: 'Share' }, () => [
          h(MenuItem, () => 'Email'),
          h(MenuItem, () => 'Copy link'),
        ]),
      ];
      const around = await setup({ items, around: -3, props: { instant: true } });
      await around.opened();
      expect(sizes(around.menu()).item).toBe(44);
      around.screen.unmount();

      const { opened } = await setup({ items, around: -3, props: { density: -2, instant: true } });
      await opened();
      await userEvent.keyboard('{ArrowDown}{ArrowRight}');
      const share = document.querySelector<HTMLElement>('.rio-menu[aria-label="Share"]')!;
      await vi.waitFor(() => expect(share.matches(':popover-open')).toBe(true));
      expect(sizes(share).item).toBe(36);
    });
  });

  describe('grouped', () => {
    const items = () => [
      h(MenuGroup, null, () => [h(MenuItem, () => 'Cut'), h(MenuItem, () => 'Copy')]),
      h(MenuGroup, { label: 'Share' }, () => [h(MenuItem, () => 'Email')]),
      h(MenuGroup, null, () => [h(SubMenu, { label: 'More' }, () => [h(MenuItem, () => 'Print')])]),
    ];
    const groups = (menu: HTMLElement) => [
      ...menu.querySelectorAll<HTMLElement>(':scope > .rio-menu-group'),
    ];
    /** Top left, top right, bottom right, bottom left */
    const corners = (element: HTMLElement) => {
      const style = getComputedStyle(element);
      return [
        style.borderTopLeftRadius,
        style.borderTopRightRadius,
        style.borderBottomRightRadius,
        style.borderBottomLeftRadius,
      ];
    };
    const large = theme['--rio-shape-corner-large'];
    const small = theme['--rio-shape-corner-small'];

    test('each group is a surface of its own, 2px apart; the menu draws nothing', async () => {
      const { menu, opened } = await setup({ items, props: { layout: 'grouped', instant: true } });
      await opened();
      const own = getComputedStyle(menu());
      expect([own.backgroundColor, own.boxShadow]).toEqual(['rgba(0, 0, 0, 0)', 'none']);
      const [first, middle, last] = groups(menu());
      for (const group of [first!, middle!, last!]) {
        const style = getComputedStyle(group);
        expect(style.backgroundColor).toBe(rgb(scheme.surfaceContainerLow));
        expect(style.boxShadow).not.toBe('none');
      }
      expect(rect(middle!).top - rect(first!).bottom).toBe(2);
      expect(rect(last!).top - rect(middle!).bottom).toBe(2);
      // Its items sit in it as in the menu's surface.
      const cut = first!.querySelector('.rio-menu-item')!;
      expect([rect(cut).top - rect(first!).top, rect(cut).left - rect(first!).left]).toEqual([
        4, 4,
      ]);
    });

    test('the first and last groups have the outer corners, large, and the others small', async () => {
      const { menu, opened } = await setup({ items, props: { layout: 'grouped', instant: true } });
      await opened();
      const [first, middle, last] = groups(menu());
      expect(corners(first!)).toEqual([large, large, small, small]);
      expect(corners(middle!)).toEqual([small, small, small, small]);
      expect(corners(last!)).toEqual([small, small, large, large]);
    });

    test('inactive, with its submenu active, every corner is small', async () => {
      const { menu, opened } = await setup({ items, props: { layout: 'grouped', instant: true } });
      await opened();
      await userEvent.keyboard('{End}{ArrowRight}');
      await vi.waitFor(() => expect(menu().hasAttribute('data-inactive')).toBe(true));
      const [first, , last] = groups(menu());
      await vi.waitFor(() => {
        expect(corners(first!)).toEqual([small, small, small, small]);
        expect(corners(last!)).toEqual([small, small, small, small]);
      });
    });

    test('the groups sit where the menu’s surface would, with room around for their shadows', async () => {
      const { menu, opened, trigger } = await setup({
        items,
        props: { layout: 'grouped', instant: true },
      });
      await opened();
      const [first, , last] = groups(menu());
      expect([rect(first!).left, rect(first!).top]).toEqual([
        rect(trigger()).left,
        rect(trigger()).bottom,
      ]);
      // The shadow reaches 8px at the sides, 6px above, and 10px below.
      expect([
        rect(first!).left - rect(menu()).left,
        rect(first!).top - rect(menu()).top,
        rect(menu()).right - rect(last!).right,
        rect(menu()).bottom - rect(last!).bottom,
      ]).toEqual([8, 6, 8, 10]);
    });
  });

  describe('badges', () => {
    const items = () => [
      h(MenuItem, { badge: 3 }, { default: () => 'Inbox', 'trailing-text': () => 'Ctrl+I' }),
      h(MenuItem, { badge: true }, { default: () => 'Updates', 'trailing-text': () => 'Ctrl+U' }),
      h(MenuItem, { badge: { value: 'New', color: 'primary', variant: 'tonal' } }, () => 'Drafts'),
      h(MenuItem, { badge: 3, disabled: true }, () => 'Spam'),
      h(MenuItem, { badge: false }, () => 'Archive'),
    ];
    const item = (menu: HTMLElement, label: string) =>
      [...menu.querySelectorAll<HTMLElement>('.rio-menu-item')].find(
        (element) => element.querySelector('.rio-menu-item__label')!.textContent === label,
      )!;

    test('a badge after the text, at the end before the trailing text, read in that order', async () => {
      const { screen, menu, opened } = await setup({ items });
      await opened();
      for (const name of [
        'Inbox 3 Ctrl+I',
        'Updates New notification Ctrl+U',
        'Drafts New',
        'Archive',
      ]) {
        await expect
          .element(screen.getByRole('menuitem', { name, exact: true }))
          .toBeInTheDocument();
      }
      const inbox = item(menu(), 'Inbox');
      const badge = inbox.querySelector('.rio-menu-item__badge')!;
      expect(badge.querySelector('.rio-badge')!.textContent).toBe('3');
      expect(rect(inbox.querySelector('.rio-menu-item__trailing-text')!).left).toBe(
        rect(badge).right + 12,
      );
      // Without trailing text, the badge ends 16px in from the item's end.
      const drafts = item(menu(), 'Drafts');
      expect(rect(drafts).right - rect(drafts.querySelector('.rio-badge')!).right).toBe(16);
      expect(item(menu(), 'Archive').querySelector('.rio-menu-item__badge')).toBeNull();
    });

    test('its own color and variant; a disabled item’s keeps its colors', async () => {
      const { menu, opened } = await setup({ items });
      await opened();
      const drafts = getComputedStyle(item(menu(), 'Drafts').querySelector('.rio-badge')!);
      expect([drafts.backgroundColor, drafts.color]).toEqual([
        rgb(scheme.primaryContainer),
        rgb(scheme.onPrimaryContainer),
      ]);
      const spam = item(menu(), 'Spam');
      expect(getComputedStyle(spam.querySelector('.rio-menu-item__badge')!).opacity).toBe('1');
      expect(getComputedStyle(spam.querySelector('.rio-badge')!).backgroundColor).toBe(
        rgb(scheme.error),
      );
      expect(getComputedStyle(spam.querySelector('.rio-menu-item__text')!).opacity).toBe(
        theme['--rio-state-disabled-state-layer-opacity'],
      );
    });

    test('the menu’s language and messages reach its items’ badges, a submenu’s too', async () => {
      const { screen, opened } = await setup({
        props: { locale: 'ar-EG', messages: { newNotification: 'Unread' } },
        items: () => [
          h(MenuItem, { badge: 12 }, () => 'Inbox'),
          h(SubMenu, { label: 'Share', badge: true }, () => [
            h(MenuItem, { badge: true }, () => 'Email'),
          ]),
        ],
      });
      await opened();
      await expect
        .element(screen.getByRole('menuitem', { name: 'Inbox ١٢', exact: true }))
        .toBeInTheDocument();
      await expect
        .element(screen.getByRole('menuitem', { name: 'Share Unread', exact: true }))
        .toBeInTheDocument();
      const email = screen.container.ownerDocument.querySelector('[role="menu"] [role="menu"]')!;
      expect(email.querySelector('.rio-menu-item__badge-text')!.textContent).toBe('Unread');
    });
  });

  test.each([
    ['opens a menu', { 'aria-haspopup': 'menu' }, theme['--rio-state-pressed-state-layer-opacity']],
    // Such as an accordion's
    ['expands something else', {}, '0'],
  ])(
    'a button that %s shows the pressed state while expanded, or not',
    async (_, attrs, opacity) => {
      const screen = await render(Button, {
        attrs: { style: theme, 'aria-expanded': 'true', ...attrs },
        slots: { default: () => 'More' },
      });
      const button = screen.getByRole('button').element();
      await vi.waitFor(() => expect(getComputedStyle(button, '::before').opacity).toBe(opacity));
    },
  );
});
