import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, ref, type VNode } from 'vue';
import AppBar from '../app-bar/AppBar.vue';
import ButtonGroup from '../button-group/ButtonGroup.vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import LocaleProvider from '../locale/LocaleProvider.vue';
import MenuItem from '../menu/MenuItem.vue';
import Fab from '../fab/Fab.vue';
import { createRio } from '../rio/rio';
import Search from '../search/Search.vue';
import TextField from '../text-field/TextField.vue';
import Toolbar from '../toolbar/Toolbar.vue';
import Tooltip from '../tooltip/Tooltip.vue';
import OverflowItem from './OverflowItem.vue';

const theme = createThemeVariables({ sourceColor: '#6750a4' });
const LABELS = ['Cut', 'Copy', 'Paste', 'Bold', 'Italic', 'Link', 'Undo'];

/** Renders `content` in a box `width` px wide, the width a ref, as a window narrowing */
const inBox = async (content: () => VNode, width = 300) => {
  const box = ref(width);
  await render(
    defineComponent(
      () => () => h('div', { style: { ...theme, inlineSize: `${box.value}px` } }, [content()]),
    ),
  );
  return box;
};

/** A labeled icon button, its icon a letter, recording its clicks */
const action = (label: string, clicks: string[], props: Record<string, unknown> = {}) =>
  h(IconButton, { label, variant: 'standard', onClick: () => clicks.push(label), ...props }, () =>
    h('span', { class: 'glyph' }, label[0]),
  );

const settle = () => new Promise((resolve) => setTimeout(resolve, 100));
const shownIn = (row: Element) =>
  [...row.querySelectorAll<HTMLElement>('.rio-button')]
    .filter((button) => !button.closest('.rio-overflow') && button.getClientRects().length)
    .map((button) => button.getAttribute('aria-label') ?? button.textContent?.trim());
const more = (row: Element) => row.querySelector<HTMLElement>('.rio-overflow .rio-icon-button')!;
const menuItems = () =>
  [...document.querySelectorAll<HTMLElement>('.rio-menu:popover-open .rio-menu-item')].map((item) =>
    item.querySelector('.rio-menu-item__label')?.textContent?.trim(),
  );

describe('an overflow menu, in a toolbar', () => {
  const toolbar = async (width: number, props: Record<string, unknown> = {}) => {
    const clicks: string[] = [];
    const box = await inBox(
      () =>
        h(Toolbar, { overflow: true, 'aria-label': 'Text', ...props }, () =>
          LABELS.map((label) => action(label, clicks)),
        ),
      width,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    return { box, row, clicks };
  };

  test('the trailing buttons that don’t fit go into a menu; the rest and the button fit', async () => {
    const { row } = await toolbar(300);
    const shown = shownIn(row);
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.length).toBeLessThan(LABELS.length);
    // The first ones stay, in order.
    expect(shown).toEqual(LABELS.slice(0, shown.length));
    expect(row.hasAttribute('data-overflowing')).toBe(true);
    // The button that opens the menu fits too, at the end.
    const button = more(row);
    expect(button.getClientRects().length).toBe(1);
    expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(
      row.getBoundingClientRect().right,
    );
    expect(button.getAttribute('aria-label')).toBe('More options');
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    // The menu holds the rest, in order.
    await userEvent.click(button);
    await vi.waitFor(() => expect(menuItems()).toEqual(LABELS.slice(shown.length)));
    expect(button.getAttribute('aria-expanded')).toBe('true');
  });

  test('wider, they come back; narrower, more go', async () => {
    const { box, row } = await toolbar(300);
    const narrow = shownIn(row).length;
    box.value = 900;
    await vi.waitFor(() => expect(shownIn(row)).toEqual(LABELS));
    expect(row.hasAttribute('data-overflowing')).toBe(false);
    expect(more(row).getClientRects().length).toBe(0);
    box.value = 200;
    await vi.waitFor(() => expect(shownIn(row).length).toBeLessThan(narrow));
  });

  test('a choice in the menu clicks the button it stands for, and closes the menu', async () => {
    const { row, clicks } = await toolbar(300);
    const hidden = LABELS.slice(shownIn(row).length);
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(hidden));
    const last = [...document.querySelectorAll<HTMLElement>('.rio-menu-item')].at(-1)!;
    await userEvent.click(last);
    expect(clicks).toEqual([hidden.at(-1)]);
    await vi.waitFor(() => expect(document.querySelector('.rio-menu:popover-open')).toBeNull());
  });

  test('the button opens its menu with Down and Up, as a menu’s trigger', async () => {
    const { row } = await toolbar(900, { maxItems: 4 });
    const button = more(row);
    const menu = document.querySelector<HTMLElement>('.rio-overflow .rio-menu')!;
    const focusedLabel = () =>
      document.activeElement?.querySelector('.rio-menu-item__label')?.textContent?.trim();
    expect(button.getAttribute('aria-controls')).toBe(menu.id);
    button.focus();
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(menu.matches(':popover-open')).toBe(true));
    expect(focusedLabel()).toBe(LABELS[3]);
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(document.activeElement).toBe(button));
    await userEvent.keyboard('{ArrowUp}');
    await vi.waitFor(() => expect(menu.matches(':popover-open')).toBe(true));
    expect(focusedLabel()).toBe(LABELS.at(-1));
  });

  test('the row widening with the menu open: the focus stays in it while items are left, then goes to the last button, and the menu closes', async () => {
    const { box, row } = await toolbar(160);
    const menu = document.querySelector<HTMLElement>('.rio-overflow .rio-menu')!;
    const label = () => document.activeElement?.querySelector('.rio-menu-item__label')?.textContent;
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(label()?.trim()).toBe('Copy'));
    box.value = 280;
    await vi.waitFor(() => expect(menuItems()).toEqual(LABELS.slice(2)));
    await vi.waitFor(() => expect(label()?.trim()).toBe('Paste'));
    box.value = 900;
    await vi.waitFor(() => expect(shownIn(row)).toEqual(LABELS));
    expect(document.activeElement?.getAttribute('aria-label')).toBe(LABELS.at(-1));
    expect(menu.matches(':popover-open')).toBe(false);
    // Narrow again, it stays closed.
    box.value = 160;
    await vi.waitFor(() => expect(more(row).getClientRects().length).toBe(1));
    await settle();
    expect(menu.matches(':popover-open')).toBe(false);
    expect(more(row).getAttribute('aria-expanded')).toBe('false');
  });

  test('a button another takes the place of as it is chosen in the menu: the focus goes back to the “More options” button', async () => {
    const playing = ref(false);
    await inBox(
      () =>
        h(Toolbar, { overflow: true, maxItems: 4, 'aria-label': 'Player' }, () => [
          ...LABELS.slice(0, 5).map((label) => action(label, [])),
          action(playing.value ? 'Pause' : 'Play', [], {
            key: String(playing.value),
            onClick: () => (playing.value = !playing.value),
          }),
        ]),
      900,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems().at(-1)).toBe('Play'));
    await userEvent.keyboard('{End}{Enter}');
    await vi.waitFor(() => expect(playing.value).toBe(true));
    await settle();
    expect(menuItems()).toEqual([]);
    expect(document.activeElement).toBe(more(row));
  });

  test('the only button in the menu, another taking its place as it is chosen: the focus goes back to the “More options” button', async () => {
    const playing = ref(false);
    await inBox(
      () =>
        h(Toolbar, { type: 'docked', overflow: true, 'aria-label': 'Player' }, () => [
          action('Cut', []),
          h(
            Button,
            {
              key: String(playing.value),
              style: 'inline-size: 150px',
              onClick: () => (playing.value = !playing.value),
            },
            () => (playing.value ? 'Pause' : 'Play'),
          ),
        ]),
      200,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(['Play']));
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(playing.value).toBe(true));
    await settle();
    expect(menuItems()).toEqual([]);
    expect(shownIn(row)).toEqual(['Cut']);
    expect(document.activeElement).toBe(more(row));
  });

  test('the only button in the menu, a short one taking its place, which fits: it gets the focus', async () => {
    const short = ref(false);
    await inBox(
      () =>
        h(Toolbar, { type: 'docked', overflow: true, 'aria-label': 'Player' }, () => [
          action('Cut', []),
          short.value
            ? action('Pause', [], { key: 'pause' })
            : h(
                Button,
                { key: 'play', style: 'inline-size: 150px', onClick: () => (short.value = true) },
                () => 'Play',
              ),
        ]),
      200,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(['Play']));
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(shownIn(row)).toEqual(['Cut', 'Pause']));
    await settle();
    expect(more(row).getClientRects().length).toBe(0);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Pause');
  });

  test('maxItems: past it, one fewer shows, the button taking the last place', async () => {
    const { row } = await toolbar(900, { maxItems: 4 });
    expect(shownIn(row)).toEqual(LABELS.slice(0, 3));
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(LABELS.slice(3)));
  });

  test('content other than Rio’s buttons stays; RioOverflowItem gives its own menu content', async () => {
    const clicks: string[] = [];
    await inBox(
      () =>
        h(Toolbar, { overflow: true, maxItems: 2, 'aria-label': 'Text' }, () => [
          h('input', { 'aria-label': 'Search', style: 'inline-size: 80px' }),
          action('Cut', clicks),
          h(
            OverflowItem,
            {},
            {
              default: () => h('span', { class: 'own' }, 'Own'),
              menu: () => h(MenuItem, { onClick: () => clicks.push('own') }, () => 'Own item'),
            },
          ),
          action('Copy', clicks),
        ]),
      900,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    expect(row.querySelector('input')!.getClientRects().length).toBe(1);
    expect(shownIn(row)).toEqual(['Cut']);
    expect(row.querySelector('.own')!.getClientRects().length).toBe(0);
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(['Own item', 'Copy']));
    await userEvent.click(document.querySelector<HTMLElement>('.rio-menu-item')!);
    expect(clicks).toEqual(['own']);
  });

  test('RioOverflowItem goes as one: the buttons it holds don’t register of their own', async () => {
    await inBox(
      () =>
        h(Toolbar, { overflow: true, maxItems: 3, 'aria-label': 'Text' }, () => [
          action('Cut', []),
          action('Copy', []),
          h(
            OverflowItem,
            {},
            {
              default: () => h(Button, { variant: 'text' }, () => 'Inner'),
              menu: () => h(MenuItem, {}, () => 'Inner item'),
            },
          ),
          action('Paste', []),
        ]),
      900,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    expect(shownIn(row)).toEqual(['Cut', 'Copy']);
    // The wrapper alone is marked, not the button inside it.
    expect(row.querySelectorAll('[data-overflowed]')).toHaveLength(2);
    expect(row.querySelector('.rio-overflow-item [data-overflowed]')).toBeNull();
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(['Inner item', 'Paste']));
  });

  test('the button going with the focus as every item fits, the last button takes it, in RioOverflowItem too', async () => {
    const box = await inBox(
      () =>
        h(Toolbar, { overflow: true, 'aria-label': 'Text' }, () => [
          ...LABELS.slice(0, 5).map((label) => h(OverflowItem, null, () => action(label, []))),
          h(OverflowItem, null, () => h('span', 'Saved')),
        ]),
      160,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await vi.waitFor(() => expect(more(row).getClientRects().length).toBe(1));
    more(row).focus();
    box.value = 900;
    await vi.waitFor(() => expect(shownIn(row)).toEqual(LABELS.slice(0, 5)));
    expect(document.activeElement?.getAttribute('aria-label')).toBe(LABELS[4]);
  });

  test('a button group stays whole; in RioOverflowItem, it goes as one', async () => {
    const group = (labels: string[]) =>
      h(ButtonGroup, { 'aria-label': labels.join() }, () =>
        labels.map((label) => h(Button, { variant: 'tonal' }, () => label)),
      );
    await inBox(
      () =>
        h(Toolbar, { overflow: true, maxItems: 2, 'aria-label': 'Text' }, () => [
          action('Cut', []),
          group(['G1', 'G2']),
          h(
            OverflowItem,
            {},
            { default: () => group(['H1', 'H2']), menu: () => h(MenuItem, {}, () => 'H') },
          ),
          action('Copy', []),
        ]),
      900,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    expect(shownIn(row)).toEqual(['Cut', 'G1', 'G2']);
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(['H', 'Copy']));
  });

  test('the items go by their order in the row, as a v-for sorts them', async () => {
    const labels = ref(['Cut', 'Copy', 'Paste', 'Bold']);
    await inBox(
      () =>
        h(Toolbar, { overflow: true, maxItems: 3, 'aria-label': 'Text' }, () =>
          labels.value.map((label) => h(IconButton, { key: label, label }, () => label[0])),
        ),
      900,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    expect(shownIn(row)).toEqual(['Cut', 'Copy']);
    labels.value = [...labels.value].reverse();
    await vi.waitFor(() => expect(shownIn(row)).toEqual(['Bold', 'Paste']));
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(['Copy', 'Cut']));
  });

  test('a toggle shows as selected, and turns in the open menu; a disabled or loading one can’t be chosen', async () => {
    const bold = ref(false);
    const clicks: string[] = [];
    await inBox(
      () =>
        h(Toolbar, { overflow: true, maxItems: 2, 'aria-label': 'Text' }, () => [
          action('Cut', clicks),
          action('Bold', clicks, {
            toggle: true,
            modelValue: bold.value,
            'onUpdate:modelValue': (next: boolean) => (bold.value = next),
          }),
          action('Link', clicks, { disabled: true }),
          action('Save', clicks, { loading: true }),
        ]),
      900,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(['Bold', 'Link', 'Save']));
    const [boldItem, linkItem, saveItem] = document.querySelectorAll<HTMLElement>('.rio-menu-item');
    expect(boldItem!.getAttribute('aria-checked')).toBe('false');
    await userEvent.click(boldItem!);
    await vi.waitFor(() => expect(bold.value).toBe(true));
    await nextTick();
    expect(boldItem!.getAttribute('aria-checked')).toBe('true');
    expect(document.querySelector('.rio-menu:popover-open')).not.toBeNull();
    expect(linkItem!.getAttribute('aria-disabled')).toBe('true');
    expect(saveItem!.getAttribute('aria-disabled')).toBe('true');
  });

  test('a button that doesn’t toggle, as a text button or a link, is a plain item there', async () => {
    const clicks: string[] = [];
    await inBox(
      () =>
        h(Toolbar, { overflow: true, maxItems: 2, 'aria-label': 'Text' }, () => [
          action('Cut', clicks),
          h(
            Button,
            { variant: 'text', toggle: true, onClick: () => clicks.push('Note') },
            () => 'Note',
          ),
          action('Link', clicks, { toggle: true, href: '#link' }),
        ]),
      900,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(['Note', 'Link']));
    const items = [
      ...document.querySelectorAll<HTMLElement>('.rio-menu:popover-open .rio-menu-item'),
    ];
    expect(items.map((item) => item.getAttribute('aria-checked'))).toEqual([null, null]);
    await userEvent.click(items[0]!);
    expect(clicks).toEqual(['Note']);
  });

  test('a button’s icon slot that comes later shows in its item too', async () => {
    const withIcon = ref(false);
    await inBox(
      () =>
        h(Toolbar, { overflow: true, maxItems: 2, 'aria-label': 'Text' }, () => [
          action('Cut', []),
          h(Button, null, {
            default: () => 'Note',
            ...(withIcon.value ? { icon: () => h('span', { class: 'note-icon' }) } : {}),
          }),
          action('Link', []),
        ]),
      900,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    withIcon.value = true;
    await nextTick();
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(['Note', 'Link']));
    const [note] = document.querySelectorAll<HTMLElement>('.rio-menu:popover-open .rio-menu-item');
    expect(note!.querySelector('.note-icon')).not.toBeNull();
  });

  test('a vertical floating toolbar overflows down its column', async () => {
    const clicks: string[] = [];
    await render(
      defineComponent(
        () => () =>
          h('div', { style: { ...theme, blockSize: '300px' } }, [
            h(
              Toolbar,
              {
                type: 'floating',
                orientation: 'vertical',
                overflow: true,
                'aria-label': 'Text',
                style: 'max-block-size: 260px',
              },
              () => LABELS.map((label) => action(label, clicks)),
            ),
          ]),
      ),
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    const shown = shownIn(row);
    expect(shown.length).toBeLessThan(LABELS.length);
    expect(more(row).getBoundingClientRect().bottom).toBeLessThanOrEqual(
      row.getBoundingClientRect().bottom,
    );
  });

  test('a button inside another component in the row stays with it, as a text field’s', async () => {
    const clicks: string[] = [];
    await inBox(
      () =>
        h(Toolbar, { overflow: true, maxItems: 2, 'aria-label': 'Text' }, () => [
          action('Alpha', clicks),
          action('Beta', clicks),
          action('Gamma', clicks),
          h(TextField, { label: 'Find' }, { 'trailing-icon': () => action('Clear', clicks) }),
        ]),
      600,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    expect(shownIn(row)).toEqual(['Alpha', 'Clear']);
    await userEvent.click(more(row));
    await vi.waitFor(() => expect(menuItems()).toEqual(['Beta', 'Gamma']));
  });

  test('a FAB coming and going: the overflow follows the toolbar the group holds', async () => {
    const clicks: string[] = [];
    const fab = ref(false);
    await inBox(
      () =>
        h(
          Toolbar,
          { type: 'floating', overflow: true, maxItems: 2, 'aria-label': 'Text' },
          {
            default: () => ['Alpha', 'Beta', 'Gamma'].map((label) => action(label, clicks)),
            ...(fab.value ? { fab: () => h(Fab, { label: 'Compose' }, () => '+') } : {}),
          },
        ),
      600,
    );
    const row = () => document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    expect(shownIn(row())).toEqual(['Alpha']);
    fab.value = true;
    await nextTick();
    await settle();
    expect(row().hasAttribute('data-overflowing')).toBe(true);
    expect(shownIn(row())).toEqual(['Alpha']);
    await userEvent.click(more(row()));
    await vi.waitFor(() => expect(menuItems()).toEqual(['Beta', 'Gamma']));
  });

  test('with a FAB, the toolbar and the FAB together are 32px short of what holds them', async () => {
    const clicks: string[] = [];
    await inBox(
      () =>
        h(
          Toolbar,
          { type: 'floating', overflow: true, 'aria-label': 'Text' },
          {
            default: () => LABELS.map((label) => action(label, clicks)),
            fab: () => h(Fab, { label: 'Compose' }, () => '+'),
          },
        ),
      360,
    );
    const group = document.querySelector<HTMLElement>('.rio-toolbar-group')!;
    const box = group.parentElement!;
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    const fab = document.querySelector<HTMLElement>('.rio-toolbar__fab')!;
    await settle();
    expect(row.hasAttribute('data-overflowing')).toBe(true);
    const rect = (element: Element) => element.getBoundingClientRect();
    expect(rect(box).width - rect(group).width).toBeGreaterThanOrEqual(32);
    expect(rect(row).left).toBeGreaterThanOrEqual(rect(group).left);
    expect(rect(fab).left - rect(row).right).toBe(8);
    expect(rect(fab).right).toBeLessThanOrEqual(rect(group).right);
    expect(rect(more(row)).right).toBeLessThanOrEqual(rect(row).right);
    // The buttons that show and the button for the menu fill the toolbar's room.
    const shown = shownIn(row).length;
    expect(shown).toBeGreaterThan(0);
    expect(rect(box).width - 32 - 64 - rect(row).width).toBeLessThan(48);
  });

  test('vertical, with a FAB: the two together are 32px shorter than what holds them', async () => {
    const clicks: string[] = [];
    await render(
      defineComponent(
        () => () =>
          h('div', { style: { ...theme, blockSize: '400px', display: 'flex' } }, [
            h(
              Toolbar,
              { type: 'floating', orientation: 'vertical', overflow: true, 'aria-label': 'Text' },
              {
                default: () => LABELS.map((label) => action(label, clicks)),
                fab: () => h(Fab, { label: 'Compose' }, () => '+'),
              },
            ),
          ]),
      ),
    );
    const group = document.querySelector<HTMLElement>('.rio-toolbar-group')!;
    const box = group.parentElement!;
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    const fab = document.querySelector<HTMLElement>('.rio-toolbar__fab')!;
    await settle();
    expect(row.hasAttribute('data-overflowing')).toBe(true);
    const rect = (element: Element) => element.getBoundingClientRect();
    expect(rect(box).height - rect(group).height).toBeGreaterThanOrEqual(32);
    expect(rect(row).top).toBeGreaterThanOrEqual(rect(group).top);
    expect(rect(fab).top - rect(row).bottom).toBe(8);
    expect(rect(fab).bottom).toBeLessThanOrEqual(rect(group).bottom);
    expect(rect(more(row)).bottom).toBeLessThanOrEqual(rect(row).bottom);
    expect(rect(box).height - 32 - 64 - rect(row).height).toBeLessThan(48);
  });

  test('without overflow, nothing goes', async () => {
    await inBox(
      () => h(Toolbar, { 'aria-label': 'Text' }, () => LABELS.map((label) => action(label, []))),
      200,
    );
    const row = document.querySelector<HTMLElement>('.rio-toolbar')!;
    await settle();
    expect(shownIn(row)).toEqual(LABELS);
    expect(row.querySelector('.rio-overflow')).toBeNull();
  });
});

describe('an overflow menu, in a button group and an app bar', () => {
  test('a button group: buttons with labels and icons, a filled button for the menu', async () => {
    const clicks: string[] = [];
    await inBox(
      () =>
        h(ButtonGroup, { overflow: true, 'aria-label': 'Edit' }, () =>
          ['Cut', 'Copy', 'Paste', 'Delete', 'Select all'].map((label) =>
            h(
              Button,
              { variant: 'tonal', onClick: () => clicks.push(label) },
              { default: () => label, icon: () => h('span', { class: 'glyph' }, '*') },
            ),
          ),
        ),
      260,
    );
    const group = document.querySelector<HTMLElement>('.rio-button-group')!;
    await settle();
    const shown = shownIn(group);
    expect(shown.length).toBeLessThan(5);
    const button = more(group);
    expect(button.getAttribute('data-variant')).toBe('filled');
    await userEvent.click(button);
    await vi.waitFor(() =>
      expect(menuItems()).toEqual(
        ['Cut', 'Copy', 'Paste', 'Delete', 'Select all'].slice(shown.length),
      ),
    );
    // The button's icon is the item's.
    expect(document.querySelector('.rio-menu-item .glyph')).not.toBeNull();
  });

  test('a disabled button group: its menu button is disabled too', async () => {
    const clicks: string[] = [];
    await inBox(
      () =>
        h(ButtonGroup, { overflow: true, maxItems: 2, disabled: true, 'aria-label': 'Edit' }, () =>
          ['Cut', 'Copy', 'Paste'].map((label) => action(label, clicks)),
        ),
      600,
    );
    const group = document.querySelector<HTMLElement>('.rio-button-group')!;
    await settle();
    expect(group.hasAttribute('data-overflowing')).toBe(true);
    expect(more(group).hasAttribute('disabled')).toBe(true);
  });

  test('a button group: the arrow keys skip the buttons in the menu, and reach its button', async () => {
    await inBox(
      () =>
        h(ButtonGroup, { overflow: true, maxItems: 3, 'aria-label': 'Edit' }, () =>
          ['Cut', 'Copy', 'Paste', 'Delete'].map((label) =>
            h(Button, { variant: 'tonal' }, () => label),
          ),
        ),
      900,
    );
    const group = document.querySelector<HTMLElement>('.rio-button-group')!;
    await settle();
    expect(shownIn(group)).toEqual(['Cut', 'Copy']);
    group.querySelector<HTMLElement>('.rio-button')!.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement?.textContent?.trim()).toBe('Copy');
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(more(group));
  });

  test('a connected group: the last button that shows ends the row, in a tooltip too', async () => {
    const corners = (element: Element) => {
      const style = getComputedStyle(element);
      return [style.borderStartStartRadius, style.borderStartEndRadius].map(parseFloat);
    };
    const items = ref(4);
    await inBox(
      () =>
        h(
          ButtonGroup,
          { variant: 'connected', overflow: true, maxItems: items.value, 'aria-label': 'View' },
          () =>
            ['Day', 'Week', 'Month'].map((label) =>
              h(Tooltip, { text: label }, () => h(IconButton, { label }, () => label[0])),
            ),
        ),
      600,
    );
    const group = document.querySelector<HTMLElement>('.rio-button-group')!;
    const button = (label: string) => group.querySelector(`[aria-label="${label}"]`)!;
    await settle();
    // Small: 40px high, so the ends are round (20px), and facing corners corner-small (8px).
    await vi.waitFor(() => expect(corners(button('Month'))).toEqual([8, 20]));
    items.value = 2;
    await vi.waitFor(() => expect(shownIn(group)).toEqual(['Day']));
    await vi.waitFor(() => expect(corners(button('Day'))).toEqual([20, 20]));
  });

  test('an app bar: the trailing buttons, the headline giving way first', async () => {
    const clicks: string[] = [];
    const box = await inBox(
      () =>
        h(
          AppBar,
          { headline: 'A long headline for the bar', overflow: true },
          { trailing: () => ['Search', 'Share', 'Edit', 'Delete'].map((l) => action(l, clicks)) },
        ),
      600,
    );
    const bar = document.querySelector<HTMLElement>('.rio-app-bar')!;
    await settle();
    expect(shownIn(bar)).toEqual(['Search', 'Share', 'Edit', 'Delete']);
    box.value = 150;
    await vi.waitFor(() => expect(shownIn(bar).length).toBeLessThan(4));
    const trailing = bar.querySelector('.rio-app-bar__trailing')!;
    expect(more(bar).getBoundingClientRect().right).toBeLessThanOrEqual(
      trailing.getBoundingClientRect().right + 0.5,
    );
  });

  test('an app bar: the leading button stays, whatever the room and maxItems', async () => {
    const box = await inBox(
      () =>
        h(
          AppBar,
          { headline: 'Trip', overflow: true, maxItems: 3 },
          {
            leading: () => action('Back', []),
            trailing: () => ['Search', 'Edit', 'Share', 'Delete'].map((l) => action(l, [])),
          },
        ),
      600,
    );
    const bar = document.querySelector<HTMLElement>('.rio-app-bar')!;
    await settle();
    expect(shownIn(bar)).toEqual(['Back', 'Search', 'Edit']);
    box.value = 100;
    await vi.waitFor(() => expect(shownIn(bar)).toEqual(['Back']));
    expect(bar.querySelector('.rio-app-bar__leading [data-overflowed]')).toBeNull();
    await userEvent.click(more(bar));
    await vi.waitFor(() => expect(menuItems()).toEqual(['Search', 'Edit', 'Share', 'Delete']));
  });

  test('an app bar under a CSS zoom keeps as many buttons as without it', async () => {
    for (const width of [220, 260, 300, 340]) {
      const shown: (string | null | undefined)[][] = [];
      for (const zoom of [1, 2]) {
        const screen = await render(
          defineComponent(
            () => () =>
              h('div', { style: { ...theme, inlineSize: `${width}px`, zoom } }, [
                h(
                  AppBar,
                  { headline: 'Trip', overflow: true },
                  {
                    leading: () => action('Back', []),
                    trailing: () => ['Search', 'Edit', 'Share', 'Delete'].map((l) => action(l, [])),
                  },
                ),
              ]),
          ),
        );
        await settle();
        shown.push(shownIn(document.querySelector('.rio-app-bar')!));
        screen.unmount();
      }
      expect(shown[1], `${width}`).toEqual(shown[0]);
    }
  });

  test('a centered app bar: the buttons keep their room, the text between them', async () => {
    const box = await inBox(
      () =>
        h(
          AppBar,
          {
            headline: 'A rather long headline for a centered bar',
            align: 'center',
            overflow: true,
          },
          {
            leading: () => action('Back', []),
            trailing: () => ['Search', 'Share'].map((l) => action(l, [])),
          },
        ),
      360,
    );
    const bar = document.querySelector<HTMLElement>('.rio-app-bar')!;
    const rect = (selector: string) => bar.querySelector(selector)!.getBoundingClientRect();
    await settle();
    expect(shownIn(bar)).toEqual(['Back', 'Search', 'Share']);
    expect(rect('[aria-label="Back"]').width).toBe(40);
    const text = rect('.rio-app-bar__text');
    expect(text.left).toBeGreaterThanOrEqual(rect('.rio-app-bar__leading').right - 0.5);
    expect(text.right).toBeLessThanOrEqual(rect('.rio-app-bar__trailing').left + 0.5);
    // Narrower than the buttons need, the text gives way, and then the buttons go.
    box.value = 150;
    await vi.waitFor(() => expect(shownIn(bar)).toEqual(['Back']));
    expect(rect('.rio-app-bar__trailing').right).toBeLessThanOrEqual(
      bar.getBoundingClientRect().right + 0.5,
    );
  });

  test('a search app bar: the buttons go before its search has less than half the room', async () => {
    const box = await inBox(
      () =>
        h(
          AppBar,
          { variant: 'search', overflow: true },
          {
            leading: () => action('Menu', []),
            search: () => h(Search, { placeholder: 'Search mail' }),
            trailing: () => ['Voice', 'Share', 'Help', 'Account'].map((l) => action(l, [])),
          },
        ),
      412,
    );
    const bar = document.querySelector<HTMLElement>('.rio-app-bar')!;
    const search = () => bar.querySelector('.rio-search')!.getBoundingClientRect().width;
    await settle();
    // 340px of room past the leading button and the search's padding: the search keeps 170px.
    expect(shownIn(bar)).toEqual(['Menu', 'Voice', 'Share']);
    expect(search()).toBeGreaterThanOrEqual(170);
    expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth);
    // Wider, they all show, and the search keeps 312px.
    box.value = 1000;
    await vi.waitFor(() =>
      expect(shownIn(bar)).toEqual(['Menu', 'Voice', 'Share', 'Help', 'Account']),
    );
    expect(search()).toBeGreaterThanOrEqual(312);
  });

  test('an app bar with maxItems', async () => {
    await inBox(
      () =>
        h(
          AppBar,
          { headline: 'Inbox', overflow: true, maxItems: 2 },
          { trailing: () => ['Search', 'Share', 'Edit'].map((l) => action(l, [])) },
        ),
      600,
    );
    const bar = document.querySelector<HTMLElement>('.rio-app-bar')!;
    await settle();
    expect(shownIn(bar)).toEqual(['Search']);
    expect(more(bar).getClientRects().length).toBe(1);
  });
});

describe('what the “More options” button and its menu are called', () => {
  const BUTTONS = () => ['Alpha', 'Beta', 'Gamma'].map((label) => action(label, []));
  type Props = Record<string, unknown>;
  const HOSTS: [string, (props: Props) => VNode][] = [
    [
      'RioAppBar',
      (props) => h(AppBar, { headline: 'Inbox', maxItems: 2, ...props }, { trailing: BUTTONS }),
    ],
    ['RioToolbar', (props) => h(Toolbar, { maxItems: 2, ...props }, BUTTONS)],
    [
      'RioToolbar with a FAB',
      (props) =>
        h(
          Toolbar,
          { type: 'floating', maxItems: 2, ...props },
          { default: BUTTONS, fab: () => h(Fab, { label: 'Compose' }, () => '+') },
        ),
    ],
    ['RioButtonGroup', (props) => h(ButtonGroup, { maxItems: 2, ...props }, BUTTONS)],
  ];
  /** The names the button, its tooltip, and its menu have */
  const names = () => {
    const overflow = document.querySelector('.rio-overflow')!;
    return [
      more(document.body).getAttribute('aria-label'),
      overflow.querySelector('.rio-tooltip')!.textContent!.trim(),
      overflow.querySelector('.rio-menu')!.getAttribute('aria-label'),
    ];
  };

  test.each(HOSTS)(
    '%s: its own `messages`, then its `locale`, before what is around it',
    async (_, host) => {
      const props = ref<Props>({});
      await render(
        defineComponent(
          () => () =>
            h('div', { style: { ...theme, inlineSize: '600px' } }, [
              h(LocaleProvider, { locale: 'ko' }, () => host({ overflow: true, ...props.value })),
            ]),
        ),
        {
          global: {
            plugins: [
              createRio({
                theme: false,
                locale: 'de',
                messages: {
                  ko: { overflow: { more: '앱의 더보기' } },
                  en: { overflow: { more: 'More of the app' } },
                },
              }),
            ],
          },
        },
      );
      const isNamed = (name: string) =>
        vi.waitFor(() => expect(names()).toEqual([name, name, name]));
      await isNamed('앱의 더보기');
      props.value = { locale: 'en' };
      await isNamed('More of the app');
      props.value = { locale: 'en', messages: { more: 'Text options' } };
      await isNamed('Text options');
      props.value = { messages: { more: 'More for text' } };
      await isNamed('More for text');
      props.value = { messages: {} };
      await isNamed('앱의 더보기');
    },
  );

  test('the items in the menu keep the language around it, as in the row', async () => {
    const badge = () => h(MenuItem, { badge: 5 }, () => 'Mail');
    await inBox(
      () =>
        h(LocaleProvider, { locale: 'en' }, () =>
          h(Toolbar, { overflow: true, maxItems: 1, locale: 'ar-EG' }, () => [
            h(OverflowItem, null, { default: () => h(IconButton, { label: 'Mail' }), menu: badge }),
            action('Alpha', []),
          ]),
        ),
      600,
    );
    await settle();
    expect(document.querySelector('.rio-menu .rio-badge')!.textContent!.trim()).toBe('5');
  });
});
