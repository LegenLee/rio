import { describe, expect, test, vi } from 'vitest';
import {
  createTab,
  createTabGroup,
  createTabPanel,
  createTabPanels,
  createTabs,
  type TabContent,
  type TabProps,
  type TabsProps,
  type TabValue,
} from './tabs';

const messages = () => ({ newNotification: 'New notification' });
const click = () => ({ preventDefault: () => {} }) as unknown as MouseEvent;

const tabsOf = (props: TabsProps = {}, values: TabValue[] = ['a', 'b', 'c']) => {
  const onChange = vi.fn();
  const tabs = createTabs({ props: () => props, onChange, values: () => values });
  return { tabs, onChange };
};

const tabOf = (
  props: Partial<TabProps> = {},
  tabsProps: TabsProps = {},
  content: TabContent = { icon: false },
) => {
  const { tabs, onChange } = tabsOf(tabsProps);
  const tab = createTab({
    props: () => ({ value: 'a', label: 'Flights', ...props }),
    tabs: () => tabs,
    content: () => content,
    messages,
  });
  return { tab, tabs, onChange };
};

/** The ids a group with the id `g` gives */
const idsOf = (value: TabValue) =>
  createTabGroup({ props: () => ({}), onChange: () => {}, id: 'g' }).ids(value);

describe('createTabGroup', () => {
  test('its ids for a value: no two values share one, and none holds a space', () => {
    const values: TabValue[] = ['a', 'a b', 'a_b', 'a_20_b', 1, '1', 'é', 'tab-1'];
    const ids = values.map(idsOf);
    expect(new Set(ids.map((id) => id.tab)).size).toBe(values.length);
    for (const { tab, label, panel } of ids) {
      expect(tab).not.toMatch(/\s/);
      expect(label).toBe(tab.replace('-tab-', '-label-'));
      expect(panel).toBe(tab.replace('-tab-', '-panel-'));
    }
    expect(idsOf('videos')).toEqual({
      tab: 'g-tab-svideos',
      label: 'g-label-svideos',
      panel: 'g-panel-svideos',
    });
  });
});

describe('createTabs', () => {
  test('defaults to fixed primary tabs that fill the row, a named tab list inside it', () => {
    const { tabs } = tabsOf({ label: 'Media' });
    expect(tabs.parts.root()).toEqual({
      class: 'rio-tabs',
      'data-variant': 'primary',
      'data-scrollable': undefined,
      'data-align': 'fill',
      style: undefined,
    });
    expect(tabs.tooltips()).toBe(true);
    expect(tabsOf({ tooltips: false }).tabs.tooltips()).toBe(false);
    expect(tabsOf({ color: 'tertiary' }).tabs.parts.root().style).toContain('--rio-accent:');
    expect(tabs.parts.list()).toEqual({
      class: 'rio-tabs__list',
      role: 'tablist',
      'aria-label': 'Media',
    });
  });

  test('scrollable tabs have no alignment: each is as wide as its label', () => {
    const { tabs } = tabsOf({ scrollable: true, align: 'center', variant: 'secondary' });
    expect(tabs.parts.root()).toMatchObject({
      'data-variant': 'secondary',
      'data-scrollable': '',
      'data-align': undefined,
    });
  });

  test('a choice asks for the value, unless it is selected already', () => {
    const { tabs, onChange } = tabsOf({ selected: 'b' });
    tabs.choose('b');
    expect(onChange).not.toHaveBeenCalled();
    tabs.choose('c');
    expect(onChange).toHaveBeenCalledWith('c');
  });

  test('the Tab key stops at the selected tab, or with none selected, at the first', () => {
    expect(['a', 'b', 'c'].map((v) => tabsOf({ selected: 'b' }).tabs.tabStop(v))).toEqual([
      false,
      true,
      false,
    ]);
    expect(['a', 'b', 'c'].map((v) => tabsOf({}).tabs.tabStop(v))).toEqual([true, false, false]);
    // A selection no tab has counts as none.
    expect(['a', 'b', 'c'].map((v) => tabsOf({ selected: 'z' }).tabs.tabStop(v))).toEqual([
      true,
      false,
      false,
    ]);
  });

  test('while the tabs register, a selection none has yet takes the stop as its tab comes', () => {
    const stops = (values: TabValue[], registering: boolean) => {
      const tabs = createTabs({
        props: () => ({ selected: 'b' }),
        onChange: () => {},
        values: () => values,
        registering: () => registering,
      });
      return values.map((v) => tabs.tabStop(v));
    };
    // As on a server, where the first tab renders before the second registers
    expect(stops(['a'], true)).toEqual([false]);
    expect(stops(['a', 'b'], true)).toEqual([false, true]);
    // Once they have all registered, a selection none has counts as none.
    expect(stops(['a'], false)).toEqual([true]);
  });

  test('the Tab key passes over a disabled tab, selected or first', () => {
    const stops = (selected: TabValue | undefined, disabled: TabValue[]) => {
      const tabs = createTabs({
        props: () => ({ selected }),
        onChange: () => {},
        values: () => ['a', 'b', 'c'],
        disabled: (value) => disabled.includes(value),
      });
      return ['a', 'b', 'c'].map((v) => tabs.tabStop(v));
    };
    expect(stops(undefined, ['a'])).toEqual([false, true, false]);
    expect(stops('b', ['b'])).toEqual([true, false, false]);
    expect(stops('b', ['a', 'b'])).toEqual([false, false, true]);
    expect(stops(undefined, ['a', 'b', 'c'])).toEqual([false, false, false]);
  });

  test('in a group, the group holds the selection and gives the ids', () => {
    const onGroupChange = vi.fn();
    const group = createTabGroup({
      props: () => ({ selected: 'b' }),
      onChange: onGroupChange,
      id: 'g',
    });
    const onChange = vi.fn();
    const tabs = createTabs({
      props: () => ({ selected: 'a' }),
      onChange,
      group: () => group,
      values: () => ['a', 'b'],
    });
    expect(tabs.selected()).toBe('b');
    expect(tabs.isSelected('a')).toBe(false);
    tabs.choose('a');
    expect(onGroupChange).toHaveBeenCalledWith('a');
    expect(onChange).not.toHaveBeenCalled();
    expect(tabs.ids('a')).toEqual(idsOf('a'));
    // On its own, a tab list ties its tabs to nothing.
    expect(tabsOf().tabs.ids('a')).toBeUndefined();
  });
});

describe('createTab', () => {
  test('a tab: selected, in the Tab key’s order, named by its text', () => {
    const { tab } = tabOf({}, { selected: 'a' });
    expect(tab.parts.root()).toEqual({
      class: 'rio-tab rio-state-layer rio-focus-ring',
      type: 'button',
      role: 'tab',
      id: undefined,
      'aria-selected': 'true',
      'aria-controls': undefined,
      'aria-label': undefined,
      tabindex: '0',
      'data-layout': 'text',
      'data-selected': '',
      'data-focus-ring': 'inner',
    });
    expect([tab.showsIcon(), tab.showsInlineBadge()]).toEqual([false, false]);
    expect(tab.parts.label().hidden).toBeUndefined();
  });

  test('not selected, out of the Tab key’s order: the arrow keys reach it', () => {
    const { tab } = tabOf({}, { selected: 'b' });
    expect(tab.parts.root()).toMatchObject({
      'aria-selected': 'false',
      tabindex: '-1',
      'data-selected': undefined,
    });
  });

  test('an icon over the label in primary tabs, beside it in secondary ones, or alone', () => {
    const icon = { icon: true };
    expect(tabOf({}, {}, icon).tab.layout()).toBe('stacked');
    expect(tabOf({}, { variant: 'secondary' }, icon).tab.layout()).toBe('inline');
    const alone = tabOf({}, { iconOnly: true }, icon).tab;
    expect(alone.layout()).toBe('icon');
    expect(alone.showsIcon()).toBe(true);
    // Alone, the icon leaves the label to name the tab, and the label, hidden, to name the panel.
    expect(alone.parts.label().hidden).toBe('');
    expect(alone.parts.root()['aria-label']).toBe('Flights');
    // Without an icon, `iconOnly` leaves the label.
    expect(tabOf({}, { iconOnly: true }).tab.layout()).toBe('text');
  });

  test('a badge: after the label, or on an icon over the label or alone, read after the name', () => {
    const large = tabOf({ badge: 3 });
    expect([large.tab.showsInlineBadge(), large.tab.badgeOnIcon()]).toEqual([true, false]);
    expect(large.tab.badgeProps()).toEqual({ value: 3 });
    expect(large.tab.parts.root()['aria-label']).toBe('Flights, 3');
    const small = tabOf({ badge: true }, {}, { icon: true });
    expect([small.tab.showsInlineBadge(), small.tab.badgeOnIcon()]).toEqual([false, true]);
    expect(small.tab.badgeProps()).toEqual({});
    expect(small.tab.parts.root()['aria-label']).toBe('Flights, New notification');
    // Beside a secondary tab's icon, it follows the label.
    expect(tabOf({ badge: 3 }, { variant: 'secondary' }, { icon: true }).tab.badgeOnIcon()).toBe(
      false,
    );
    // Over 999, as the badge writes it
    expect(tabOf({ badge: 1200 }).tab.parts.root()['aria-label']).toBe('Flights, 999+');
    // The badge's own props: its `max` too
    expect(tabOf({ badge: { value: 120, max: 99 } }).tab.parts.root()['aria-label']).toBe(
      'Flights, 99+',
    );
    expect(tabOf({ badge: false }).tab.showsBadge()).toBe(false);
  });

  test('a press selects it, and reports the click, unless it is blocked', () => {
    const { tabs, onChange } = tabsOf({ selected: 'a' });
    const onClick = vi.fn();
    const tabWith = (props: Partial<TabProps>) =>
      createTab({
        props: () => ({ value: 'c', label: 'Explore', ...props }),
        tabs: () => tabs,
        messages,
        onClick,
      });
    const event = click();
    tabWith({}).handleClick(event);
    expect(onChange).toHaveBeenCalledWith('c');
    expect(onClick).toHaveBeenCalledWith(event);
    tabWith({ softDisabled: true }).handleClick(click());
    tabWith({ disabled: true }).handleClick(click());
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('disabled natively, or soft-disabled and focusable: a press selects neither', () => {
    const disabled = tabOf({ value: 'c', disabled: true }, { selected: 'a' });
    expect(disabled.tab.parts.root()).toMatchObject({
      disabled: '',
      'aria-disabled': undefined,
      'data-disabled': '',
    });
    disabled.tab.handleClick(click());
    expect(disabled.onChange).not.toHaveBeenCalled();
    const soft = tabOf({ value: 'c', softDisabled: true }, { selected: 'a' });
    expect(soft.tab.parts.root()).toMatchObject({
      disabled: undefined,
      'aria-disabled': 'true',
      'data-disabled': '',
    });
    soft.tab.handleClick(click());
    expect(soft.onChange).not.toHaveBeenCalled();
    expect([disabled.tab.blocked(), soft.tab.blocked(), tabOf().tab.blocked()]).toEqual([
      true,
      true,
      false,
    ]);
  });

  test('a tab with its icon alone shows its label in a tooltip, while the list has tooltips', () => {
    const icon = { icon: true };
    expect(tabOf({}, { iconOnly: true }, icon).tab.showsTooltip()).toBe(true);
    expect(tabOf({}, { iconOnly: true, tooltips: false }, icon).tab.showsTooltip()).toBe(false);
    expect(tabOf({}, {}, icon).tab.showsTooltip()).toBe(false);
  });

  test('in a group, tied to its panel', () => {
    const group = createTabGroup({ props: () => ({ selected: 'a' }), onChange: () => {}, id: 'g' });
    const tabs = createTabs({ props: () => ({}), onChange: () => {}, group: () => group });
    const tab = createTab({
      props: () => ({ value: 'a', label: 'Flights' }),
      tabs: () => tabs,
      messages,
    });
    expect(tab.parts.root()).toMatchObject({
      id: 'g-tab-sa',
      'aria-controls': 'g-panel-sa',
    });
    expect(tab.parts.label().id).toBe('g-label-sa');
  });
});

describe('createTabPanel', () => {
  const group = createTabGroup({ props: () => ({ selected: 'a' }), onChange: () => {}, id: 'g' });

  test('the selected tab’s panel shows, named by its tab’s label, and takes the Tab key', () => {
    const panel = createTabPanel({ props: () => ({ value: 'a' }), group: () => group });
    expect(panel.parts.root()).toEqual({
      class: 'rio-tab-panel rio-focus-ring',
      role: 'tabpanel',
      id: 'g-panel-sa',
      'aria-labelledby': 'g-label-sa',
      tabindex: '0',
      hidden: undefined,
      'data-focus-ring': 'inner',
    });
    expect(panel.selected()).toBe(true);
  });

  test('another’s is hidden', () => {
    const panel = createTabPanel({ props: () => ({ value: 'b' }), group: () => group });
    expect(panel.parts.root().hidden).toBe('');
    expect(panel.selected()).toBe(false);
  });
});

describe('createTabPanels', () => {
  test('the box: swipeable by default, as tall as the selected panel once measured', () => {
    const box = (props = {}, height?: number) =>
      createTabPanels({ props: () => props, height: () => height });
    expect(box().parts.root()).toEqual({
      class: 'rio-tab-panels',
      'data-swipeable': '',
      style: undefined,
    });
    expect(box().swipeable()).toBe(true);
    expect(box({ swipeable: false }, 120).parts.root()).toEqual({
      class: 'rio-tab-panels',
      'data-swipeable': undefined,
      style: '--rio-tab-panels-height: 120px',
    });
  });

  test('in the box, a panel whose tab isn’t selected shows as they slide, out of reach', () => {
    const group = createTabGroup({ props: () => ({ selected: 'a' }), onChange: () => {}, id: 'g' });
    const panel = (value: TabValue) =>
      createTabPanel({ props: () => ({ value }), group: () => group, inBox: () => true });
    expect(panel('a').parts.root()).toMatchObject({ hidden: undefined, inert: undefined });
    expect(panel('b').parts.root()).toMatchObject({ hidden: undefined, inert: '' });
  });

  test('while a swipe moves them, the tab of the panel most in view shows as selected', () => {
    const group = createTabGroup({
      props: () => ({ selected: 'a', inView: 'b' }),
      onChange: () => {},
      id: 'g',
    });
    expect([group.isSelected('a'), group.shows('a'), group.shows('b')]).toEqual([
      true,
      false,
      true,
    ]);
    const tabs = createTabs({ props: () => ({}), onChange: () => {}, group: () => group });
    const tab = (value: TabValue) =>
      createTab({ props: () => ({ value, label: String(value) }), tabs: () => tabs, messages });
    // It looks selected; assistive technology still hears the selection.
    expect(tab('b').parts.root()).toMatchObject({ 'aria-selected': 'false', 'data-selected': '' });
    expect(tab('a').parts.root()).toMatchObject({
      'aria-selected': 'true',
      'data-selected': undefined,
    });
    // On its own, a tab list shows its selection.
    expect(tabsOf({ selected: 'a' }).tabs.shows('a')).toBe(true);
  });
});
