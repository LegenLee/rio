// The app's own attributes on the element that takes them, next to the attributes from core's
// parts (`mergePartAttrs`): what core leaves out keeps the app's value, what core sets wins, and
// id lists add up, the app's ids first.
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, reactive, type VNode } from 'vue';
import Card from './card/Card.vue';
import Carousel from './carousel/Carousel.vue';
import CarouselItem from './carousel/CarouselItem.vue';
import Checkbox from './checkbox/Checkbox.vue';
import Fab from './fab/Fab.vue';
import BaselineFilterChip from './chip/BaselineFilterChip.vue';
import FilterChip from './chip/FilterChip.vue';
import IconButton from './icon-button/IconButton.vue';
import BaselineInputChip from './chip/BaselineInputChip.vue';
import InputChip from './chip/InputChip.vue';
import List from './list/List.vue';
import ListItem from './list/ListItem.vue';
import Menu from './menu/Menu.vue';
import MenuItem from './menu/MenuItem.vue';
import SubMenu from './menu/SubMenu.vue';
import NavigationBar from './navigation-bar/NavigationBar.vue';
import NavigationBarItem from './navigation-bar/NavigationBarItem.vue';
import NavigationRail from './navigation-rail/NavigationRail.vue';
import NavigationRailItem from './navigation-rail/NavigationRailItem.vue';
import Radio from './radio/Radio.vue';
import RadioGroup from './radio/RadioGroup.vue';
import Search from './search/Search.vue';
import Select from './select/Select.vue';
import SelectOption from './select/SelectOption.vue';
import Slider from './slider/Slider.vue';
import SnackbarHost from './snackbar/SnackbarHost.vue';
import Switch from './switch/Switch.vue';
import Tab from './tabs/Tab.vue';
import Tabs from './tabs/Tabs.vue';
import BaselineTextField from './text-field/BaselineTextField.vue';
import TextField from './text-field/TextField.vue';
import Toolbar from './toolbar/Toolbar.vue';

/**
 * What the app gives every component: an id list, a class, and `false` for the attribute core sets
 */
const app = (set: string) => ({ 'aria-describedby': 'hint', class: 'app', [set]: 'false' });

interface Case {
  /** The component with the app's attributes, and `error` (or `disabled`) from `state` */
  vnode: (state: { on: boolean }) => VNode;
  /** The element the attributes go to */
  target: string;
  /** The attribute core sets while `state.on`, and its value then */
  set: [string, string];
  /** With `state.on`, the id core adds to `aria-describedby`, if any */
  describedBy?: (target: Element) => string;
}

const CASES: [string, Case][] = [
  ...(
    [
      ['RioTextField', TextField],
      ['RioBaselineTextField', BaselineTextField],
    ] as const
  ).map(([name, Field]): [string, Case] => [
    name,
    {
      vnode: ({ on }) =>
        h(Field, {
          ...app('aria-invalid'),
          error: on,
          supportingText: on ? 'Hint' : undefined,
        }),
      target: 'input',
      set: ['aria-invalid', 'true'],
      describedBy: (input) =>
        input.closest('.rio-text-field')!.querySelector('.rio-text-field__supporting-text')!.id,
    },
  ]),
  [
    'RioSelect',
    {
      vnode: ({ on }) =>
        h(
          Select,
          {
            ...app('aria-invalid'),
            label: 'Size',
            error: on,
            supportingText: on ? 'Hint' : undefined,
          },
          () => h(SelectOption, { value: 's' }, () => 'Small'),
        ),
      target: '[role="combobox"]',
      set: ['aria-invalid', 'true'],
      describedBy: (field) =>
        field.closest('.rio-select')!.querySelector('.rio-text-field__supporting-text')!.id,
    },
  ],
  [
    'RioSelect, soft-disabled',
    {
      vnode: ({ on }) =>
        h(Select, { ...app('aria-disabled'), label: 'Size', softDisabled: on }, () =>
          h(SelectOption, { value: 's' }, () => 'Small'),
        ),
      target: '[role="combobox"]',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioCheckbox',
    {
      vnode: ({ on }) => h(Checkbox, { ...app('aria-invalid'), error: on }),
      target: 'input',
      set: ['aria-invalid', 'true'],
    },
  ],
  [
    'RioInputChip',
    {
      vnode: ({ on }) => h(InputChip, { ...app('aria-disabled'), softDisabled: on }, () => 'Ada'),
      target: '.rio-chip__action',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioFilterChip',
    {
      vnode: ({ on }) =>
        h(FilterChip, { ...app('aria-disabled'), softDisabled: on }, () => 'Vegan'),
      target: '.rio-chip',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioFilterChip, removable',
    {
      vnode: ({ on }) =>
        h(
          FilterChip,
          { ...app('aria-disabled'), removable: true, softDisabled: on },
          () => 'Vegan',
        ),
      target: '.rio-chip__action',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioBaselineInputChip',
    {
      vnode: ({ on }) =>
        h(BaselineInputChip, { ...app('aria-disabled'), softDisabled: on }, () => 'Ada'),
      target: '.rio-chip__action',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioBaselineFilterChip',
    {
      vnode: ({ on }) =>
        h(BaselineFilterChip, { ...app('aria-disabled'), softDisabled: on }, () => 'Vegan'),
      target: '.rio-chip',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioBaselineFilterChip, removable',
    {
      vnode: ({ on }) =>
        h(
          BaselineFilterChip,
          { ...app('aria-disabled'), removable: true, softDisabled: on },
          () => 'Vegan',
        ),
      target: '.rio-chip__action',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioRadio',
    {
      vnode: ({ on }) =>
        h(RadioGroup, { label: 'Size' }, () =>
          h(Radio, { ...app('aria-disabled'), value: 's', softDisabled: on }),
        ),
      target: 'input',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioSlider',
    {
      vnode: ({ on }) => h(Slider, { ...app('aria-disabled'), softDisabled: on }),
      target: 'input',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioSwitch',
    {
      vnode: ({ on }) => h(Switch, { ...app('aria-disabled'), softDisabled: on }),
      target: 'input',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioSubMenu',
    {
      vnode: ({ on }) =>
        h(Menu, { label: 'Edit' }, () =>
          h(SubMenu, { ...app('aria-disabled'), label: 'Share', disabled: on }, () =>
            h(MenuItem, () => 'Email'),
          ),
        ),
      target: '[aria-haspopup="menu"]',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioTabs',
    {
      vnode: ({ on }) =>
        h(Tabs, { ...app('aria-label'), label: on ? 'Travel' : undefined }, () =>
          h(Tab, { value: 'a', label: 'Flights' }),
        ),
      target: '[role="tablist"]',
      set: ['aria-label', 'Travel'],
    },
  ],
  [
    'RioCarouselItem',
    {
      vnode: ({ on }) =>
        h(Carousel, null, () =>
          h(CarouselItem, { ...app('aria-disabled'), onClick: () => {}, disabled: on }, () => 'A'),
        ),
      target: '.rio-carousel-item',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioListItem',
    {
      vnode: ({ on }) =>
        h(List, null, () =>
          h(ListItem, { ...app('aria-disabled'), onClick: () => {}, disabled: on }, () => 'Inbox'),
        ),
      target: '.rio-list-item__action',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioCard, swiping',
    {
      vnode: ({ on }) =>
        h(
          Card,
          { ...app('aria-disabled'), onClick: () => {}, disabled: on },
          { default: () => 'Trip', 'swipe-end': () => 'Delete' },
        ),
      target: '.rio-card',
      set: ['aria-disabled', 'true'],
    },
  ],
  [
    'RioNavigationBarItem',
    {
      vnode: ({ on }) =>
        h(NavigationBar, { modelValue: on ? 'a' : 'b' }, () => [
          h(NavigationBarItem, { ...app('aria-current'), value: 'a', label: 'Home' }, () => 'H'),
          h(NavigationBarItem, { value: 'b', label: 'Saved' }, () => 'S'),
        ]),
      target: '.rio-navigation-bar__action',
      set: ['aria-current', 'page'],
    },
  ],
  [
    'RioNavigationRailItem',
    {
      vnode: ({ on }) =>
        h(NavigationRail, { modelValue: on ? 'a' : 'b' }, () => [
          h(NavigationRailItem, { ...app('aria-current'), value: 'a', label: 'Home' }, () => 'H'),
          h(NavigationRailItem, { value: 'b', label: 'Saved' }, () => 'S'),
        ]),
      target: '.rio-navigation-rail__action',
      set: ['aria-current', 'page'],
    },
  ],
  [
    'RioToolbar, with a FAB',
    {
      vnode: ({ on }) =>
        h(
          Toolbar,
          {
            ...app('aria-orientation'),
            type: 'floating',
            orientation: on ? 'vertical' : 'horizontal',
          },
          {
            default: () => h(IconButton, { label: 'Bold' }, () => 'B'),
            fab: () => h(Fab, { label: 'Add' }, () => '+'),
          },
        ),
      target: '[role="toolbar"]',
      set: ['aria-orientation', 'vertical'],
    },
  ],
  [
    'RioTab',
    {
      vnode: ({ on }) =>
        h(Tabs, { label: 'Travel' }, () =>
          h(Tab, { ...app('aria-disabled'), value: 'a', label: 'Flights', softDisabled: on }),
        ),
      target: '[role="tab"]',
      set: ['aria-disabled', 'true'],
    },
  ],
];

describe.each(CASES)('%s', (_, { vnode, target, set, describedBy }) => {
  const setup = async () => {
    const state = reactive({ on: false });
    const screen = await render(defineComponent(() => () => vnode(state)));
    const element = () => (screen.container as HTMLElement).querySelector(target)!;
    return { state, element };
  };

  test('keeps the app’s attributes where core sets none, and its class', async () => {
    const { element } = await setup();
    expect(element().getAttribute('aria-describedby')).toBe('hint');
    expect(element().getAttribute(set[0])).toBe('false');
    if (['[aria-haspopup="menu"]', '[role="tab"]', '.rio-chip'].includes(target)) {
      expect(element().classList.contains('app')).toBe(true);
    }
  });

  test('core’s own value wins while it has one, and gives the app’s back after', async () => {
    const { state, element } = await setup();
    state.on = true;
    await expect.poll(() => element().getAttribute(set[0])).toBe(set[1]);
    state.on = false;
    await expect.poll(() => element().getAttribute(set[0])).toBe('false');
  });

  if (describedBy) {
    test('aria-describedby lists the app’s ids, then core’s', async () => {
      const { state, element } = await setup();
      state.on = true;
      await vi.waitFor(() =>
        expect(element().getAttribute('aria-describedby')).toBe(`hint ${describedBy(element())}`),
      );
    });
  }
});

// Parts whose attributes no prop turns on and off: the app's own stay beside them, and theirs win.
describe('RioSearch and RioSnackbarHost', () => {
  test('the search’s input keeps the app’s attributes, under its own type', async () => {
    const screen = await render(() =>
      h(Search, { placeholder: 'Find', 'aria-describedby': 'hint', type: 'text' }),
    );
    const input = (screen.container as HTMLElement).querySelector('.rio-search__input')!;
    expect(input.getAttribute('aria-describedby')).toBe('hint');
    expect(input.getAttribute('type')).toBe('search');
  });

  test('the snackbar host keeps the app’s attributes, under its own popover', async () => {
    const screen = await render(() =>
      h(SnackbarHost, { 'aria-describedby': 'hint', popover: 'auto' }),
    );
    const root = document.querySelector('.rio-snackbar-host')!;
    expect(root.getAttribute('aria-describedby')).toBe('hint');
    expect(root.getAttribute('popover')).toBe('manual');
    screen.unmount();
  });
});
