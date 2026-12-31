// The Vue adapter against core's markup contract: each component, rendered in a few
// configurations, has to match its skeleton and carry the attributes core gives each part. A new
// adapter writes the same test against the same skeletons.
import {
  appBarSkeleton,
  createOverflowItem,
  createOverflowMenu,
  overflowItemSkeleton,
  overflowMenuSkeleton,
  createAppBar,
  type AppBarContent,
  type AppBarProps,
  bottomSheetModalSkeleton,
  bottomSheetSkeleton,
  createBottomSheet,
  type BottomSheetDetent,
  type BottomSheetProps,
  createIcon,
  type IconSource,
  buttonGroupSkeleton,
  cardActionsSkeleton,
  cardContentSkeleton,
  cardHeaderSkeleton,
  cardMediaSkeleton,
  createCard,
  createCardActions,
  createCardContent,
  createCardHeader,
  createCardMedia,
  type CardSwipeContent,
  type CardHeaderContent,
  type HeadingLevel,
  type CardProps,
  createCarousel,
  createCarouselItem,
  carouselSkeleton,
  type CarouselItemProps,
  type CarouselProps,
  buttonLinkSkeleton,
  buttonSkeleton,
  calendarSkeleton,
  createList,
  createListItem,
  listItemActionSkeleton,
  listItemSkeleton,
  listSkeleton,
  type ListItemProps,
  type ListProps,
  createNavigationBar,
  createNavigationBarItem,
  navigationBarItemSkeleton,
  navigationBarSkeleton,
  type NavigationBarItemProps,
  type NavigationBarProps,
  createNavigationRail,
  createNavigationRailItem,
  createNavigationRailSection,
  navigationRailItemSkeleton,
  navigationRailSectionSkeleton,
  navigationRailSkeleton,
  type NavigationRailItemProps,
  type NavigationRailProps,
  createDateRangePickerDialog,
  createRangeCalendar,
  dateRangePickerDialogSkeleton,
  initialDateRangePickerState,
  rangeCalendarSkeleton,
  checkboxSkeleton,
  createCalendar,
  createDatePicker,
  createTimePicker,
  initialTimePickerState,
  timePickerDialogSkeleton,
  timePickerSkeleton,
  type PartAttrs,
  type PartNode,
  type TimePickerApi,
  type TimePickerProps,
  type TimePickerState,
  createDatePickerDialog,
  datePickerDialogSkeleton,
  datePickerSkeleton,
  initialDatePickerState,
  messagesFor,
  dialogSkeleton,
  createDivider,
  dividerSkeleton,
  type DividerProps,
  dialogFullScreenSkeleton,
  createButton,
  createButtonGroup,
  createCheckbox,
  createDialog,
  createFab,
  createFabMenu,
  createTab,
  createTabGroup,
  createTabPanel,
  createTabPanels,
  createTabs,
  tabPanelSkeleton,
  tabPanelsSkeleton,
  tabSkeleton,
  tabsSkeleton,
  type TabPanelsProps,
  type TabProps,
  type TabsProps,
  createFabMenuItem,
  fabMenuItemSkeleton,
  fabMenuSkeleton,
  type FabMenuProps,
  createIconButton,
  createMenu,
  createMenuDivider,
  createMenuGroup,
  createMenuItem,
  createRadio,
  createRadioGroup,
  createSearch,
  createSelect,
  createSelectOption,
  createSubMenu,
  createSwitch,
  circularProgressSkeleton,
  createCircularProgress,
  createLinearProgress,
  createLoadingIndicator,
  linearProgressSkeleton,
  loadingIndicatorSkeleton,
  type CircularProgressProps,
  type LinearProgressProps,
  type LoadingIndicatorProps,
  actionChipLinkSkeleton,
  actionChipSkeleton,
  chipSetSkeleton,
  createAssistChip,
  createChipSet,
  createFilterChip,
  createInputChip,
  createSuggestionChip,
  filterChipRemovableSkeleton,
  filterChipSkeleton,
  inputChipRemoveOnlySkeleton,
  inputChipSkeleton,
  type ActionChipContent,
  type AssistChipProps,
  type FilterChipContent,
  type FilterChipProps,
  type InputChipContent,
  type InputChipProps,
  createRangeSlider,
  createScrollField,
  createSlider,
  rangeSliderSkeleton,
  scrollFieldSkeleton,
  sliderSkeleton,
  type RangeSliderProps,
  type SliderContent,
  type ScrollFieldProps,
  type ScrollFieldValue,
  type SliderProps,
  createTextField,
  createToolbar,
  createTooltip,
  createSplitButton,
  fabLinkSkeleton,
  fabSkeleton,
  iconButtonLinkSkeleton,
  iconButtonSkeleton,
  menuDividerSkeleton,
  menuGroupSkeleton,
  menuItemSkeleton,
  menuSkeleton,
  radioGroupSkeleton,
  radioSkeleton,
  selectOptionSkeleton,
  searchSkeleton,
  createSideSheet,
  sideSheetModalSkeleton,
  sideSheetSkeleton,
  type SideSheetContent,
  type SideSheetProps,
  selectSkeleton,
  createSnackbar,
  createSnackbarHost,
  snackbarHostSkeleton,
  snackbarLiveSkeleton,
  snackbarSkeleton,
  type SnackbarHostProps,
  type SnackbarProps,
  splitButtonSkeleton,
  switchSkeleton,
  textFieldSkeleton,
  toolbarSkeleton,
  toolbarWithFabSkeleton,
  tooltipSkeleton,
  tooltipTriggerSkeleton,
  badgeAnchorSkeleton,
  badgeSkeleton,
  createBadge,
  type BadgeProps,
  type ButtonGroupProps,
  type ButtonProps,
  type CheckboxProps,
  type DialogContent,
  type DialogProps,
  type FabProps,
  type IconButtonProps,
  type MenuItemContent,
  type MenuItemProps,
  type MenuProps,
  type RadioProps,
  type SelectContent,
  type SelectOptionContent,
  type SelectOptionProps,
  type SearchProps,
  type SelectProps,
  type SelectSelected,
  type SplitButtonContent,
  type SplitButtonProps,
  type SubMenuProps,
  type SwipeMode,
  type SwipeWidths,
  type SwitchContent,
  type SwitchProps,
  type TextFieldContent,
  type TextFieldProps,
  type TooltipContent,
  type ToolbarProps,
  type TooltipProps,
  createThemeProvider,
  resolveLocale,
  SWIPE_SIDES,
  themeProviderSkeleton,
} from '@rio-m3e/core';
import { createThemeStyle, languageHeightOf } from '@rio-m3e/tokens';
import { expectSkeleton, findPart } from '@rio-m3e/testing';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { render } from 'vitest-browser-vue';
import { page, userEvent } from 'vitest/browser';
import { createApp, defineComponent, h, type Component, type VNode } from 'vue';
import ButtonGroup from './button-group/ButtonGroup.vue';
import Card from './card/Card.vue';
import CardActions from './card/CardActions.vue';
import CardContent from './card/CardContent.vue';
import CardHeader from './card/CardHeader.vue';
import CardMedia from './card/CardMedia.vue';
import Carousel from './carousel/Carousel.vue';
import CarouselItem from './carousel/CarouselItem.vue';
import Button from './button/Button.vue';
import Icon from './icon/Icon.vue';
import { createRio } from './rio/rio';
import Checkbox from './checkbox/Checkbox.vue';
import DatePicker from './date-picker/DatePicker.vue';
import DatePickerCalendar from './date-picker/DatePickerCalendar.vue';
import DatePickerDialog from './date-picker/DatePickerDialog.vue';
import DateRangeCalendar from './date-picker/DateRangeCalendar.vue';
import DateRangePickerDialog from './date-picker/DateRangePickerDialog.vue';
import BottomSheet from './bottom-sheet/BottomSheet.vue';
import Dialog from './dialog/Dialog.vue';
import ThemeProvider from './theme/ThemeProvider.vue';
import Divider from './divider/Divider.vue';
import Badge from './badge/Badge.vue';
import Fab from './fab/Fab.vue';
import FabMenu from './fab-menu/FabMenu.vue';
import FabMenuItem from './fab-menu/FabMenuItem.vue';
import IconButton from './icon-button/IconButton.vue';
import List from './list/List.vue';
import ListItem from './list/ListItem.vue';
import Menu from './menu/Menu.vue';
import NavigationBar from './navigation-bar/NavigationBar.vue';
import NavigationBarItem from './navigation-bar/NavigationBarItem.vue';
import NavigationRail from './navigation-rail/NavigationRail.vue';
import NavigationRailItem from './navigation-rail/NavigationRailItem.vue';
import NavigationRailSection from './navigation-rail/NavigationRailSection.vue';
import OverflowItem from './overflow/OverflowItem.vue';
import ScrollField from './scroll-field/ScrollField.vue';
import MenuDivider from './menu/MenuDivider.vue';
import MenuGroup from './menu/MenuGroup.vue';
import MenuItem from './menu/MenuItem.vue';
import SubMenu from './menu/SubMenu.vue';
import Radio from './radio/Radio.vue';
import RadioGroup from './radio/RadioGroup.vue';
import Search from './search/Search.vue';
import SideSheet from './side-sheet/SideSheet.vue';
import Select from './select/Select.vue';
import SelectOption from './select/SelectOption.vue';
import SplitButton from './split-button/SplitButton.vue';
import Switch from './switch/Switch.vue';
import CircularProgress from './progress/CircularProgress.vue';
import LinearProgress from './progress/LinearProgress.vue';
import LoadingIndicator from './loading-indicator/LoadingIndicator.vue';
import BaselineAssistChip from './chip/BaselineAssistChip.vue';
import BaselineFilterChip from './chip/BaselineFilterChip.vue';
import BaselineInputChip from './chip/BaselineInputChip.vue';
import BaselineSuggestionChip from './chip/BaselineSuggestionChip.vue';
import ChipSet from './chip/ChipSet.vue';
import FilterChip from './chip/FilterChip.vue';
import InputChip from './chip/InputChip.vue';
import RangeSlider from './slider/RangeSlider.vue';
import Slider from './slider/Slider.vue';
import BaselineTextField from './text-field/BaselineTextField.vue';
import TextField from './text-field/TextField.vue';
import TimeInput from './time-picker/TimeInput.vue';
import TimePickerDialog from './time-picker/TimePickerDialog.vue';
import TimeScroll from './time-picker/TimeScroll.vue';
import Tab from './tabs/Tab.vue';
import TabGroup from './tabs/TabGroup.vue';
import TabPanel from './tabs/TabPanel.vue';
import TabPanels from './tabs/TabPanels.vue';
import Tabs from './tabs/Tabs.vue';
import Toolbar from './toolbar/Toolbar.vue';
import AppBar from './app-bar/AppBar.vue';
import Tooltip from './tooltip/Tooltip.vue';
import Snackbar from './snackbar/Snackbar.vue';
import SnackbarHost from './snackbar/SnackbarHost.vue';
import { useSnackbar, type SnackbarController } from './snackbar/snackbar';

const noop = () => {};
const rootOf = (screen: { container: Element }) => screen.container.firstElementChild!;
/** Core's props as a toggle's Vue component takes them: `selected` through `v-model` */
const toggleProps = <P extends { selected?: boolean }>({ selected, ...rest }: P) => ({
  ...rest,
  modelValue: selected,
});
/** A length a DOM behavior measured, as a part renders it in a custom property, in px */
const rendered = (element: Element | null, name: string) => {
  const value = (element as HTMLElement | null)?.style.getPropertyValue(name);
  return value ? parseFloat(value) : undefined;
};

describe('RioButton', () => {
  test.each<[string, ButtonProps, boolean]>([
    ['a plain button', {}, false],
    ['with an icon', {}, true],
    ['a selected toggle', { toggle: true, selected: true }, false],
    ['an unselected toggle', { toggle: true, selected: false }, false],
    // Every non-boolean prop off its default, so a prop the adapter fails to pass on shows up.
    [
      'large, square, tonal, in error, and a submit button',
      { variant: 'tonal', size: 'large', shape: 'square', color: 'error', type: 'submit' },
      true,
    ],
    ['a link in a static color', { href: '/settings', color: 'success' }, false],
    ['a text button asked to toggle', { variant: 'text', toggle: true }, false],
    ['disabled, with an icon', { disabled: true }, true],
    ['soft-disabled', { softDisabled: true }, false],
    ['a link', { href: '/settings' }, true],
    ['a link asked to toggle', { href: '/settings', toggle: true, selected: true }, false],
    ['a disabled link', { href: '/settings', disabled: true }, false],
    ['a soft-disabled link', { href: '/settings', softDisabled: true }, false],
    ['loading, over its icon and its label', { loading: true }, true],
    ['loading, in its icon’s place', { loading: 'leading' }, true],
    ['loading and disabled, without an icon', { loading: 'center', disabled: true }, false],
    ['a loading link', { loading: 'leading', href: '/settings' }, false],
  ])('%s', async (_, props, icon) => {
    const screen = await render(Button, {
      props: toggleProps(props),
      slots: { default: () => 'Label', ...(icon ? { icon: () => '+' } : {}) },
    });
    const api = createButton({
      props: () => props,
      content: () => ({ icon }),
      onClick: noop,
      onChange: noop,
    });
    expect(api.skeleton()).toBe(api.isLink() ? buttonLinkSkeleton : buttonSkeleton);
    expectSkeleton(rootOf(screen), api.skeleton(), api);
  });
});

describe('RioIcon', () => {
  test.each<[string, IconSource]>([
    ['SVG paths', { type: 'svg', path: ['M0 0h24v12H0z', 'M0 12h24v12H0z'] }],
    [
      'SVG paths in their own view box',
      { type: 'svg', path: 'M0 0h48v48H0z', viewBox: '0 0 48 48' },
    ],
    ['a ligature', { type: 'ligature', name: 'home', className: 'material-symbols-outlined' }],
    ['a font’s class', { type: 'class', className: 'mdi mdi-home' }],
  ])('%s', async (_, icon) => {
    const screen = await render(Icon, { props: { icon } });
    const api = createIcon({ source: () => icon });
    expectSkeleton(rootOf(screen), api.skeleton()!, api);
  });

  test('a component, under the root part, as an alias pointing along the line', async () => {
    const Arrow = defineComponent(() => () => h('svg', { viewBox: '0 0 24 24' }));
    const screen = await render(Icon, {
      props: { alias: 'next' },
      global: { plugins: [createRio({ icons: { aliases: { next: Arrow } } })] },
    });
    const api = createIcon({ source: () => undefined, alias: () => 'next' });
    expect(api.skeleton()).toBeUndefined();
    const root = rootOf(screen);
    for (const [name, value] of Object.entries(api.parts.root())) {
      expect(root.getAttribute(name), name).toBe(value ?? null);
    }
  });
});

describe('RioIconButton', () => {
  test.each<[string, IconButtonProps, boolean]>([
    ['a plain icon button', { label: 'Go' }, false],
    ['a selected toggle with a selected icon', { label: 'Go', toggle: true, selected: true }, true],
    ['a selected toggle without one', { label: 'Go', toggle: true, selected: true }, false],
    ['an unselected toggle', { label: 'Go', toggle: true }, true],
    // Every non-boolean prop off its default, so a prop the adapter fails to pass on shows up.
    [
      'extra large, wide, square, outlined, tertiary, and a reset button',
      {
        label: 'Go',
        variant: 'outlined',
        size: 'xlarge',
        width: 'wide',
        shape: 'square',
        color: 'tertiary',
        type: 'reset',
        density: -2,
      },
      false,
    ],
    ['narrow and standard', { label: 'Go', width: 'narrow', variant: 'standard' }, false],
    ['disabled', { label: 'Go', disabled: true }, false],
    ['a link asked to toggle', { label: 'Go', href: '/go', toggle: true, selected: true }, true],
    ['a soft-disabled link', { label: 'Go', href: '/go', softDisabled: true }, false],
    ['loading', { label: 'Go', loading: true }, false],
    [
      'loading, a selected toggle',
      { label: 'Go', loading: true, toggle: true, selected: true },
      true,
    ],
  ])('%s', async (_, props, selectedIcon) => {
    const screen = await render(IconButton, {
      props: toggleProps(props),
      slots: { default: () => '♡', ...(selectedIcon ? { 'selected-icon': () => '♥' } : {}) },
    });
    const api = createIconButton({
      props: () => props,
      content: () => ({ selectedIcon }),
      onClick: noop,
      onChange: noop,
    });
    const skeleton = api.skeleton();
    expect(skeleton).toBe(api.isLink() ? iconButtonLinkSkeleton : iconButtonSkeleton);
    expectSkeleton(rootOf(screen), skeleton, api);
    // Which icon fills the icon part is core's call too.
    const icon = findPart(rootOf(screen), skeleton, 'icon', api);
    const shown = api.showsSelectedIcon() ? '♥' : '♡';
    expect(icon?.textContent).toBe(api.showsIcon() ? shown : undefined);
  });
});

describe('RioBadge', () => {
  test.each<[string, BadgeProps, boolean]>([
    ['a small badge on an icon', {}, true],
    // Every prop away from its default, on an icon
    [
      'a large badge with a count over max, in a color, tonal',
      { value: 120, max: 99, color: 'tertiary', variant: 'tonal' },
      true,
    ],
    ['a large badge on its own', { value: 'New' }, false],
  ])('%s', async (_, props, anchored) => {
    const screen = await render(Badge, {
      props,
      slots: anchored ? { default: () => h('span', null, '✉') } : {},
    });
    const api = createBadge({
      props: () => ({ locale: 'en', ...props }),
      content: () => ({ anchor: anchored }),
    });
    const outer = rootOf(screen);
    expect(api.skeleton()).toBe(anchored ? badgeAnchorSkeleton : badgeSkeleton);
    if (anchored) {
      expectSkeleton(outer, badgeAnchorSkeleton, api);
      expect(outer.firstElementChild?.textContent).toBe('✉');
      expectSkeleton(outer.lastElementChild as HTMLElement, badgeSkeleton, api);
      expect(outer.lastElementChild?.textContent).toBe(api.label() ?? '');
    } else {
      expectSkeleton(outer, badgeSkeleton, api);
      expect(outer.textContent).toBe(api.label());
    }
  });
});

describe('RioFab', () => {
  test.each<[string, FabProps, boolean]>([
    ['a FAB with its icon only', { label: 'Go' }, true],
    ['extended, with an icon', { label: 'Go', extended: true }, true],
    ['without an icon, its label showing', { label: 'Go' }, false],
    // Every non-boolean prop off its default, so a prop the adapter fails to pass on shows up.
    [
      'large, filled, tertiary, extended, and a reset button',
      {
        label: 'Go',
        size: 'large',
        variant: 'filled',
        color: 'tertiary',
        extended: true,
        type: 'reset',
      },
      true,
    ],
    ['a link', { label: 'Go', href: '/go' }, true],
  ])('%s', async (_, props, icon) => {
    const screen = await render(Fab, { props, slots: icon ? { default: () => '✎' } : {} });
    const api = createFab({ props: () => props, content: () => ({ icon }), onClick: noop });
    const skeleton = api.skeleton();
    expect(skeleton).toBe(api.isLink() ? fabLinkSkeleton : fabSkeleton);
    expectSkeleton(rootOf(screen), skeleton, api);
    // The text part holds the label.
    expect(findPart(rootOf(screen), skeleton, 'text', api)?.textContent).toBe('Go');
  });
});

describe('RioFabMenu', () => {
  test.each<[string, FabMenuProps]>([
    ['closed', { label: 'Share' }],
    // Every non-boolean prop off its default, so a prop the adapter fails to pass on shows up.
    [
      'open, large, filled, and tertiary',
      { label: 'Share', open: true, size: 'large', variant: 'filled', color: 'tertiary' },
    ],
  ])('%s', async (_, props) => {
    const screen = await render(FabMenu, {
      props,
      slots: { icon: () => '+', default: () => h(FabMenuItem, { label: 'Email' }) },
    });
    // The id comes from Vue's `useId`; the API is built with the one rendered.
    const items = rootOf(screen).querySelector('button')!.getAttribute('aria-controls')!;
    // So does the items' room, from `attachFabMenu`.
    const room = rendered(rootOf(screen).querySelector('#' + items), '--rio-fab-menu-room');
    const id = items.replace(/-items$/, '');
    const api = createFabMenu({ props: () => props, onOpenChange: noop, id, room: () => room });
    expectSkeleton(rootOf(screen), fabMenuSkeleton, api);
  });

  test.each<[string, boolean]>([
    ['an item', false],
    ['an item with an icon', true],
  ])('%s', async (_, icon) => {
    const screen = await render(FabMenuItem, {
      props: { label: 'Email' },
      slots: icon ? { icon: () => '✉' } : {},
    });
    const api = createFabMenuItem({
      props: () => ({ label: 'Email' }),
      content: () => ({ icon }),
      onClick: noop,
    });
    expectSkeleton(rootOf(screen), fabMenuItemSkeleton, api);
    // The label part holds the label.
    expect(findPart(rootOf(screen), fabMenuItemSkeleton, 'label', api)?.textContent).toBe('Email');
  });
});

describe('RioSwitch', () => {
  const none = { selectedIcon: false, unselectedIcon: false };
  const onlySelected = { selectedIcon: true, unselectedIcon: false };
  const onlyUnselected = { selectedIcon: false, unselectedIcon: true };
  const both = { selectedIcon: true, unselectedIcon: true };

  test.each<[string, SwitchProps, SwitchContent]>([
    ['off, without icons', {}, none],
    ['on, with the selected icon', { selected: true }, onlySelected],
    ['off, with only the selected icon', {}, onlySelected],
    ['on, with only the unselected icon', { selected: true }, onlyUnselected],
    ['off, with both icons', {}, both],
    ['disabled and on, with both icons', { disabled: true, selected: true }, both],
    ['soft-disabled', { softDisabled: true }, none],
    ['dense', { density: -2 }, none],
  ])('%s', async (_, props, content) => {
    const screen = await render(Switch, {
      props: toggleProps(props),
      slots: {
        ...(content.selectedIcon ? { 'selected-icon': () => '✓' } : {}),
        ...(content.unselectedIcon ? { 'unselected-icon': () => '✕' } : {}),
      },
    });
    const api = createSwitch({
      props: () => props,
      content: () => content,
      onChange: noop,
    });
    expectSkeleton(rootOf(screen), switchSkeleton, api);
    // When the icon part renders, which icon fills it is core's call too.
    const icon = findPart(rootOf(screen), switchSkeleton, 'icon', api);
    if (icon) expect(icon.textContent).toBe(api.showsSelectedIcon() ? '✓' : '✕');
  });
});

describe('RioSlider', () => {
  const none = { icon: false };
  const icon = { icon: true };

  test.each<[string, Omit<SliderProps, 'value'> & { modelValue?: number }, SliderContent]>([
    ['by default', {}, none],
    ['with stops', { modelValue: 30, stops: true, step: 10 }, none],
    ['centered', { modelValue: 20, centered: true, min: -50, max: 50 }, none],
    ['centered, with an icon it doesn’t show', { centered: true, size: 'large' }, icon],
    ['extra small, with an icon it doesn’t show', {}, icon],
    [
      'vertical and large, with the value indicator',
      { vertical: true, size: 'large', valueIndicator: true, modelValue: 70 },
      none,
    ],
    ['medium, with an inset icon', { size: 'medium', modelValue: 50 }, icon],
    ['disabled', { disabled: true, modelValue: 40 }, none],
    ['soft-disabled', { softDisabled: true }, none],
    // Every non-boolean prop away from its default
    [
      'with its own range, size, and format',
      {
        min: 10,
        max: 90,
        step: 5,
        size: 'small',
        modelValue: 40,
        format: (value: number) => `${value}%`,
      },
      none,
    ],
  ])('%s', async (_, { modelValue, ...props }, content) => {
    const screen = await render(Slider, {
      props: { modelValue, ...props },
      slots: content.icon ? { icon: () => '♪' } : {},
    });
    const api = createSlider({
      props: () => ({ ...props, value: modelValue }),
      content: () => content,
      onChange: noop,
    });
    expectSkeleton(rootOf(screen), sliderSkeleton, api);
    const indicator = findPart(rootOf(screen), sliderSkeleton, 'valueIndicator', api);
    if (indicator) expect(indicator.textContent).toBe(api.valueText());
  });
});

describe('RioRangeSlider', () => {
  const messages = () => messagesFor('en').slider;

  test.each<[string, Omit<RangeSliderProps, 'value'> & { modelValue?: [number, number] }]>([
    ['by default', {}],
    ['with stops and a name', { modelValue: [20, 60], stops: true, step: 10, name: 'price' }],
    [
      'vertical and extra large, with the value indicators',
      { vertical: true, size: 'xlarge', valueIndicator: true, modelValue: [5, 95] },
    ],
    ['disabled', { disabled: true }],
    ['soft-disabled', { softDisabled: true, modelValue: [30, 30] }],
    // Every non-boolean prop away from its default
    [
      'with its own range, size, and format',
      {
        min: -10,
        max: 10,
        step: 0.5,
        size: 'medium',
        modelValue: [-2.5, 4],
        format: (value: number) => `${value}°`,
      },
    ],
  ])('%s', async (_, { modelValue, ...props }) => {
    const screen = await render(RangeSlider, {
      props: { locale: 'en-US', modelValue, ...props },
    });
    const api = createRangeSlider({
      props: () => ({ locale: 'en-US', ...props, value: modelValue }),
      messages,
      onChange: noop,
    });
    expectSkeleton(rootOf(screen), rangeSliderSkeleton, api);
    const start = findPart(rootOf(screen), rangeSliderSkeleton, 'startValueIndicator', api);
    if (start) expect(start.textContent).toBe(api.valueText(0));
    const end = findPart(rootOf(screen), rangeSliderSkeleton, 'endValueIndicator', api);
    if (end) expect(end.textContent).toBe(api.valueText(1));
  });
});

describe.each([
  ['RioBaselineAssistChip', BaselineAssistChip, createAssistChip],
  ['RioBaselineSuggestionChip', BaselineSuggestionChip, createSuggestionChip],
] as const)('%s', (_, Chip, create) => {
  test.each<[string, AssistChipProps, ActionChipContent]>([
    ['plain', {}, { icon: false }],
    ['elevated, with an icon', { elevated: true }, { icon: true }],
    ['a link', { href: '#here' }, { icon: true }],
    ['a disabled link', { href: '#here', disabled: true }, { icon: false }],
    ['a soft-disabled link', { href: '#here', softDisabled: true }, { icon: false }],
    ['disabled', { disabled: true }, { icon: true }],
    ['soft-disabled', { softDisabled: true }, { icon: false }],
    ['dense', { density: -1 }, { icon: true }],
  ])('%s', async (_, props, content) => {
    const screen = await render(Chip, {
      props,
      slots: { default: () => 'Book', ...(content.icon ? { icon: () => h('svg') } : {}) },
    });
    const api = create({ key: 'k', props: () => props, content: () => content, onClick: noop });
    expect(api.skeleton()).toBe(api.isLink() ? actionChipLinkSkeleton : actionChipSkeleton);
    expectSkeleton(rootOf(screen), api.skeleton(), api);
  });
});

describe.each([
  ['RioFilterChip', FilterChip, false],
  ['RioBaselineFilterChip', BaselineFilterChip, true],
] as [string, Component, boolean][])('%s', (_, Chip, baseline) => {
  const all = { icon: true, selectedIcon: true, dropdownIcon: true };
  const none = { icon: false, selectedIcon: false, dropdownIcon: false };

  test.each<[string, FilterChipProps, FilterChipContent]>([
    ['unselected, with every icon', {}, all],
    ['selected, with every icon', { selected: true }, all],
    ['selected, without a selected icon', { selected: true }, { ...none, icon: true }],
    ['a menu chip, open', { menu: true, open: true, selected: true }, all],
    ['elevated and disabled', { elevated: true, disabled: true, selected: true }, none],
    ['soft-disabled, with a value', { softDisabled: true, value: 'a' }, all],
    ['dense', { density: -2 }, none],
  ])('%s', async (_, props, content) => {
    const screen = await render(Chip, {
      props: toggleProps(props),
      slots: {
        default: () => 'Wi-Fi',
        ...(content.icon ? { icon: () => 'i' } : {}),
        ...(content.selectedIcon ? { 'selected-icon': () => '✓' } : {}),
        ...(content.dropdownIcon ? { 'dropdown-icon': () => '▾' } : {}),
      },
    });
    const api = createFilterChip({
      key: 'k',
      props: () => props,
      content: () => content,
      onClick: noop,
      onChange: noop,
      onOpenChange: noop,
      baseline,
    });
    expectSkeleton(rootOf(screen), filterChipSkeleton, api);
    // Which icon fills the icon part is core's call too.
    const icon = findPart(rootOf(screen), filterChipSkeleton, 'icon', api);
    if (icon) expect(icon.textContent).toBe(api.showsSelectedIcon() ? '✓' : 'i');
  });

  test.each<[string, FilterChipProps, FilterChipContent]>([
    ['removable', { removable: true }, all],
    ['removable, selected, in Korean', { removable: true, selected: true }, all],
    ['removable and disabled', { removable: true, disabled: true }, none],
    ['removable, a menu chip, which keeps its arrow', { removable: true, menu: true }, all],
  ])('%s', async (name, props, content) => {
    const locale = name.includes('Korean') ? 'ko' : 'en';
    const screen = await render(Chip, {
      props: { ...toggleProps(props), locale },
      slots: {
        default: () => 'Wi-Fi',
        'remove-icon': () => h('svg'),
        ...(content.icon ? { icon: () => 'i' } : {}),
        ...(content.selectedIcon ? { 'selected-icon': () => '✓' } : {}),
        ...(content.dropdownIcon ? { 'dropdown-icon': () => '▾' } : {}),
      },
    });
    const root = rootOf(screen);
    // The ids come from Vue's `useId`; the API is built with the ones rendered.
    const id = root.querySelector('.rio-chip__label')!.id.replace(/-label$/, '') || undefined;
    const api = createFilterChip({
      key: 'k',
      props: () => props,
      content: () => content,
      onClick: noop,
      onChange: noop,
      onOpenChange: noop,
      messages: () => messagesFor(locale).chip,
      id,
      onRemove: noop,
      baseline,
    });
    expect(api.skeleton()).toBe(api.removable() ? filterChipRemovableSkeleton : filterChipSkeleton);
    expectSkeleton(root, api.skeleton(), api);
    if (api.removable()) {
      const before = findPart(root, filterChipRemovableSkeleton, 'removeBefore', api);
      if (before) expect(before.textContent).toBe(api.removeText().before);
      const after = findPart(root, filterChipRemovableSkeleton, 'removeAfter', api);
      if (after) expect(after.textContent).toBe(api.removeText().after);
    }
  });
});

describe.each([
  ['RioInputChip', InputChip, false],
  ['RioBaselineInputChip', BaselineInputChip, true],
] as [string, Component, boolean][])('%s', (_, Chip, baseline) => {
  test.each<[string, InputChipProps & { locale?: string }, InputChipContent]>([
    ['plain', {}, { icon: false, avatar: false }],
    ['with an avatar over its icon', {}, { icon: true, avatar: true }],
    ['with an icon, in Korean', { locale: 'ko' }, { icon: true, avatar: false }],
    ['remove-only', { removeOnly: true }, { icon: false, avatar: false }],
    ['disabled', { disabled: true }, { icon: false, avatar: true }],
    ['soft-disabled', { softDisabled: true }, { icon: true, avatar: false }],
    ['dense', { density: -2 }, { icon: false, avatar: false }],
    ['a toggle, off', { toggle: true }, { icon: false, avatar: true, selectedIcon: true }],
    [
      'selected, with an avatar',
      { toggle: true, selected: true },
      { icon: true, avatar: true, selectedIcon: true },
    ],
    [
      'selected, with an icon',
      { toggle: true, selected: true },
      { icon: true, avatar: false, selectedIcon: true },
    ],
    [
      'selected and disabled, without a selected icon',
      { toggle: true, selected: true, disabled: true },
      { icon: false, avatar: true },
    ],
    [
      'remove-only, which is never selected',
      { toggle: true, selected: true, removeOnly: true },
      { icon: false, avatar: true, selectedIcon: true },
    ],
  ])('%s', async (_, { locale = 'en', ...props }, content) => {
    const screen = await render(Chip, {
      props: { ...toggleProps(props), locale },
      slots: {
        default: () => 'Ada',
        'remove-icon': () => h('svg'),
        ...(content.icon ? { icon: () => h('svg') } : {}),
        ...(content.avatar ? { avatar: () => h('img') } : {}),
        ...(content.selectedIcon ? { 'selected-icon': () => h('svg') } : {}),
      },
    });
    const root = rootOf(screen);
    // The ids come from Vue's `useId`; the API is built with the ones rendered.
    const id = root.querySelector('.rio-chip__label')!.id.replace(/-label$/, '');
    const api = createInputChip({
      key: 'k',
      props: () => props,
      content: () => content,
      messages: () => messagesFor(locale).chip,
      id,
      onClick: noop,
      onRemove: noop,
      baseline,
    });
    expect(api.skeleton()).toBe(api.isAction() ? inputChipSkeleton : inputChipRemoveOnlySkeleton);
    expectSkeleton(root, api.skeleton(), api);
    const before = findPart(root, inputChipSkeleton, 'removeBefore', api);
    if (before) expect(before.textContent).toBe(api.removeText().before);
    const after = findPart(root, inputChipSkeleton, 'removeAfter', api);
    if (after) expect(after.textContent).toBe(api.removeText().after);
  });
});

describe('RioChipSet', () => {
  test.each([
    ['plain', {}],
    [
      'scrolling, with a selection',
      { scroll: true, selection: 'multiple' as const, modelValue: ['a'] },
    ],
    ['dense', { density: -2 as const }],
  ])('%s', async (_, props) => {
    const screen = await render(ChipSet, {
      props,
      slots: { default: () => h(BaselineAssistChip, null, () => 'One') },
    });
    const { modelValue, ...rest } = props as { modelValue?: string[] };
    const api = createChipSet({
      props: () => ({ ...rest, selected: modelValue }),
      tabStop: () => undefined,
      onChange: noop,
    });
    expectSkeleton(rootOf(screen), chipSetSkeleton, api);
  });
});

describe('RioLinearProgress', () => {
  test.each<[string, LinearProgressProps]>([
    ['determinate', { value: 0.4 }],
    ['indeterminate', {}],
    ['empty', { value: 0 }],
    ['wavy and full', { value: 1, wavy: true }],
    // Every non-boolean prop away from its default
    ['with its own range and thickness, wavy', { value: 30, max: 120, thickness: 8, wavy: true }],
  ])('%s', async (_, props) => {
    const screen = await render(LinearProgress, { props });
    const api = createLinearProgress({ props: () => props });
    expectSkeleton(rootOf(screen), linearProgressSkeleton, api);
  });
});

describe('RioLoadingIndicator', () => {
  test.each<[string, LoadingIndicatorProps]>([
    ['indeterminate', {}],
    ['determinate and contained', { value: 0.5, contained: true }],
    // Every non-boolean prop away from its default
    [
      'with its own range, size, and shapes',
      { value: 1, max: 4, size: 96, shapes: ['heart', 'sunny'] },
    ],
  ])('%s', async (_, props) => {
    const screen = await render(LoadingIndicator, { props });
    const api = createLoadingIndicator({ props: () => props });
    expectSkeleton(rootOf(screen), loadingIndicatorSkeleton, api);
  });
});

describe('RioCircularProgress', () => {
  test.each<[string, CircularProgressProps]>([
    ['determinate', { value: 0.4 }],
    ['indeterminate', {}],
    ['wavy', { value: 0.6, wavy: true }],
    // Every non-boolean prop away from its default
    ['with its own range, thickness, and size', { value: 3, max: 4, thickness: 8, size: 96 }],
  ])('%s', async (_, props) => {
    const screen = await render(CircularProgress, { props });
    const api = createCircularProgress({ props: () => props });
    expectSkeleton(rootOf(screen), circularProgressSkeleton, api);
  });
});

describe('RioScrollField', () => {
  test.each<[string, Omit<ScrollFieldProps, 'value'> & { modelValue?: ScrollFieldValue }]>([
    ['by default', {}],
    ['looping, with options', { options: ['g', 'kg', 'lb'], modelValue: 'kg', loop: true }],
    ['editing, invalid', { editing: true, invalid: true, modelValue: 7, min: 0, max: 59 }],
    ['disabled', { disabled: true }],
    ['soft-disabled, submitting with a form', { softDisabled: true, name: 'minutes' }],
    // Every non-boolean prop away from its default
    [
      'with its own range, size, label, language, and format',
      {
        min: 10,
        max: 90,
        step: 5,
        size: 'large',
        label: 'Weight',
        locale: 'ar-EG',
        modelValue: 40,
        format: (value: ScrollFieldValue) => `${value} kg`,
      },
    ],
  ])('%s', async (_, { modelValue, ...props }) => {
    const screen = await render(ScrollField, { props: { modelValue, ...props } });
    const root = rootOf(screen);
    // The ids come from Vue's `useId`; the API is built with the ones rendered.
    const id = root.querySelector('[role="option"]')!.id.replace(/-option-\d+$/, '');
    const api = createScrollField({
      props: () => ({ ...props, value: modelValue }),
      id,
      // As `attachScrollField` reports the first placement: the value's item, at once
      centerAtOnce: () => true,
      onChange: noop,
      onEditingChange: noop,
    });
    expectSkeleton(root, scrollFieldSkeleton, api);
    // The items carry the attributes core gives each, and their text.
    const items = root.querySelectorAll('.rio-scroll-field__item');
    expect(items).toHaveLength(api.items().length);
    for (const index of [0, api.targetIndex(), api.items().length - 1]) {
      for (const [name, value] of Object.entries(api.parts.item(index))) {
        expect(items[index]!.getAttribute(name), `${index} ${name}`).toBe(value ?? null);
      }
      expect(items[index]!.textContent?.trim()).toBe(api.itemText(index));
    }
  });
});

/**
 * The widths of the actions behind an item's sides, measured as `attachSwipe` measures them, for
 * where it rests: none when a swipe only takes it away
 */
const swipeWidthsIn = (root: Element, mode: SwipeMode = 'reveal') => {
  const widths: SwipeWidths = {};
  if (mode === 'dismiss') return widths;
  for (const side of SWIPE_SIDES) {
    const actions = root.querySelector<HTMLElement>(`[data-swipe-actions="${side}"]`);
    if (!actions) continue;
    actions.style.inlineSize = 'max-content';
    widths[side] = actions.offsetWidth;
    actions.style.inlineSize = '';
  }
  return widths;
};
describe('RioCarousel', () => {
  test.each<[string, CarouselProps]>([
    ['multi-browse', {}],
    // Every prop away from its default
    [
      'uncontained, its items 150px, named',
      { layout: 'uncontained', itemWidth: 150, label: 'Places' },
    ],
  ])('%s', async (_, props) => {
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: { inlineSize: '412px' } }, [
            h(Carousel, props, () => [
              h(CarouselItem, null, () => 'A'),
              h(CarouselItem, null, () => 'B'),
            ]),
          ]),
      ),
    );
    const root = screen.container.querySelector<HTMLElement>('.rio-carousel')!;
    // The large item's width and the snaps, as `attachCarousel` measured them, read back
    const size = parseFloat(root.style.getPropertyValue('--rio-carousel-item-size'));
    const items = [...root.querySelectorAll<HTMLElement>('.rio-carousel__item')];
    const snaps = items.map((item) =>
      parseFloat(item.style.getPropertyValue('--rio-carousel-snap')),
    );
    const api = createCarousel({ props: () => props, layout: () => ({ itemSize: size, snaps }) });
    expectSkeleton(root, carouselSkeleton, api);
  });

  test.each<[string, CarouselItemProps, boolean]>([
    ['a static item', {}, false],
    ['a button', {}, true],
    ['a button, disabled', { disabled: true }, true],
    ['a link', { href: '#place' }, false],
    ['a link, disabled', { href: '#place', disabled: true }, false],
  ])('%s', async (_, props, action) => {
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: { inlineSize: '412px' } }, [
            h(Carousel, null, () =>
              h(CarouselItem, { ...props, ...(action ? { onClick: noop } : {}) }, () => 'A'),
            ),
          ]),
      ),
    );
    const root = screen.container.querySelector<HTMLElement>('.rio-carousel__item')!;
    const snap = parseFloat(root.style.getPropertyValue('--rio-carousel-snap'));
    const api = createCarouselItem({
      props: () => props,
      listeners: () => ({ action }),
      carousel: () => ({ snapOf: () => (Number.isNaN(snap) ? undefined : snap) }),
      index: () => 0,
    });
    expectSkeleton(root, api.skeleton(), api);
  });
});

describe('RioCard', () => {
  test.each<[string, CardProps, boolean]>([
    ['a filled container', {}, false],
    ['an elevated button', { variant: 'elevated' }, true],
    // Every prop away from its default
    ['an outlined link, disabled', { variant: 'outlined', href: '#trip', disabled: true }, false],
  ])('%s', async (_, props, action) => {
    const screen = await render(Card, {
      props: { ...props, ...(action ? { onClick: noop } : {}) },
      slots: { default: () => 'Paris' },
    });
    const api = createCard({ props: () => props, listeners: () => ({ action }) });
    expect(rootOf(screen).localName).toBe(api.tag());
    expectSkeleton(rootOf(screen), api.skeleton(), api);
  });

  test.each<[string, CardProps, CardSwipeContent]>([
    ['with an action behind its start', {}, { swipeStart: true, swipeEnd: false }],
    [
      'a link swiped away, with what that does behind both sides',
      { href: '#trip', swipe: 'dismiss', revealed: 'end' },
      { swipeStart: true, swipeEnd: true },
    ],
    [
      'a button with its end’s action open',
      { swipe: 'reveal-dismiss', revealed: 'end' },
      { swipeStart: false, swipeEnd: true },
    ],
  ])('%s', async (_, props, content) => {
    const action = props.href === undefined && props.swipe === 'reveal-dismiss';
    const screen = await render(Card, {
      props: { ...props, ...(action ? { onClick: noop } : {}) },
      slots: {
        default: () => 'Paris',
        ...(content.swipeStart ? { 'swipe-start': () => h('button', null, 'Save') } : {}),
        ...(content.swipeEnd ? { 'swipe-end': () => h('button', null, 'Share') } : {}),
      },
    });
    const widths = swipeWidthsIn(rootOf(screen), props.swipe);
    const api = createCard({
      props: () => props,
      listeners: () => ({ action }),
      content: () => content,
      swipeWidths: () => widths,
    });
    expectSkeleton(rootOf(screen), api.skeleton(), api);
    expect(findPart(rootOf(screen), api.skeleton(), 'root', api)!.localName).toBe(api.tag());
  });

  test.each<[string, CardHeaderContent, HeadingLevel | undefined]>([
    [
      'a header with its headline only',
      { leading: false, subhead: false, trailing: false },
      undefined,
    ],
    [
      'a header with every part, its headline a heading',
      { leading: true, subhead: true, trailing: true },
      3,
    ],
  ])('%s', async (_, content, headingLevel) => {
    const screen = await render(CardHeader, {
      props: { headline: 'Paris', subhead: content.subhead ? 'France' : undefined, headingLevel },
      slots: {
        ...(content.leading ? { leading: () => 'P' } : {}),
        ...(content.trailing ? { trailing: () => h('button', null, 'More') } : {}),
      },
    });
    const api = createCardHeader({ props: () => ({ headingLevel }), content: () => content });
    expect(api.skeleton()).toEqual(cardHeaderSkeleton(headingLevel));
    expectSkeleton(rootOf(screen), api.skeleton(), api);
    const headline = findPart(rootOf(screen), api.skeleton(), 'headline', api)!;
    expect(headline.localName).toBe(api.headlineTag());
    expect(headline.textContent).toBe('Paris');
  });

  test.each<[string, Component, PartNode<'root'>, () => { parts: { root: () => PartAttrs } }]>([
    ['media', CardMedia, cardMediaSkeleton, createCardMedia],
    ['content', CardContent, cardContentSkeleton, createCardContent],
    ['actions', CardActions, cardActionsSkeleton, createCardActions],
  ])('its %s', async (_, component, skeleton, create) => {
    const screen = await render(component, { slots: { default: () => 'Block' } });
    expectSkeleton(rootOf(screen), skeleton, create());
  });
});

describe('RioDivider', () => {
  test.each<[string, DividerProps]>([
    ['horizontal and full width', {}],
    ['vertical and inset at both ends', { orientation: 'vertical', inset: 'middle' }],
  ])('%s', async (_, props) => {
    const screen = await render(Divider, { props });
    expectSkeleton(rootOf(screen), dividerSkeleton, createDivider({ props: () => props }));
  });
});

describe('RioThemeProvider', () => {
  test('a theme of its own, with a color-scheme', async () => {
    const theme = { sourceColor: '#006a6a', colorScheme: 'dark' as const };
    const screen = await render(ThemeProvider, {
      props: { theme },
      slots: { default: () => 'Content' },
    });
    const api = createThemeProvider({
      style: () =>
        createThemeStyle({ ...theme, languageHeight: languageHeightOf(resolveLocale(undefined)) }),
    });
    expectSkeleton(rootOf(screen), themeProviderSkeleton, api);
  });
});

describe('the overflow menu', () => {
  test('a button group’s, with its More options button', async () => {
    const screen = await render(ButtonGroup, {
      props: { overflow: true, maxItems: 2 },
      slots: { default: () => ['A', 'B', 'C'].map((label) => h(Button, null, () => label)) },
    });
    const root = await vi.waitFor(() => {
      const found = rootOf(screen).querySelector<HTMLElement>('.rio-overflow');
      expect(found).not.toBeNull();
      return found!;
    });
    const api = createOverflowMenu({
      overflowed: () => [],
      variant: () => 'standard',
      open: () => false,
      messages: () => messagesFor('en').overflow,
      onOpenChange: noop,
      onChoose: noop,
    });
    expectSkeleton(root, overflowMenuSkeleton, api);
    const button = root.querySelector('.rio-icon-button')!;
    for (const [name, value] of Object.entries(api.moreButton().attrs!)) {
      expect(button.getAttribute(name), name).toBe(value);
    }
    expect(button.getAttribute('aria-label')).toBe(api.moreButton().label);
  });
});

describe('RioOverflowItem', () => {
  test('the app’s own item, in a row with an overflow menu', async () => {
    const screen = await render(ButtonGroup, {
      props: { overflow: true },
      slots: { default: () => [h(OverflowItem, null, () => 'Item'), h(Button, null, () => 'A')] },
    });
    const root = rootOf(screen).querySelector<HTMLElement>('.rio-overflow-item')!;
    expectSkeleton(root, overflowItemSkeleton, createOverflowItem());
  });
});

describe('RioButtonGroup', () => {
  test.each<[string, Omit<ButtonGroupProps, 'selected'>, ButtonGroupProps['selected']]>([
    ['a standard group', {}, undefined],
    [
      'a connected, square, single-select group',
      { variant: 'connected', shape: 'square', selection: 'single' },
      'A',
    ],
    [
      'a large, multi-select group in error',
      { size: 'large', color: 'error', selection: 'multiple' },
      ['A'],
    ],
    // The menu's button and its menu are content, after the buttons.
    ['a group with an overflow menu', { overflow: true, maxItems: 1 }, undefined],
  ])('%s', async (_, props, selected) => {
    const screen = await render(ButtonGroup, {
      props: { ...props, modelValue: selected },
      slots: { default: () => [h(Button, { value: 'A' }, () => 'A'), h(Button, () => 'B')] },
    });
    const api = createButtonGroup({ props: () => ({ ...props, selected }), onChange: noop });
    expectSkeleton(rootOf(screen), buttonGroupSkeleton, api);
  });
});

describe('RioAppBar', () => {
  const all: AppBarContent = { leading: true, headline: true, subtitle: true, trailing: true };
  test.each<[string, AppBarProps, AppBarContent]>([
    ['every part', {}, all],
    [
      'a medium flexible bar with a headline only',
      { variant: 'medium-flexible' },
      { ...all, leading: false, subtitle: false, trailing: false },
    ],
    [
      'an h3, centered, without a headline',
      { headingLevel: 3, align: 'center' },
      { ...all, headline: false },
    ],
    // The headline's copy beside the buttons
    [
      'a large flexible bar collapsing on scroll',
      { variant: 'large-flexible', scrollBehavior: 'collapse' },
      all,
    ],
    ['a small bar hiding on scroll', { scrollBehavior: 'hide' }, all],
    ['a search app bar', { variant: 'search' }, { ...all, search: true }],
    ['a bar whose trailing buttons overflow into a menu', { overflow: true, maxItems: 1 }, all],
  ])('%s', async (_, props, content) => {
    const slots: Record<string, () => VNode> = {};
    if (content.search) slots.search = () => h(Search);
    if (content.leading) slots.leading = () => h(Button, () => 'Back');
    if (content.trailing) slots.trailing = () => h(Button, () => 'Save');
    const screen = await render(AppBar, {
      props: {
        ...props,
        headline: content.headline ? 'Inbox' : undefined,
        subtitle: content.subtitle ? '12 unread' : undefined,
      },
      slots,
    });
    const api = createAppBar({ props: () => props, content: () => content });
    expect(api.skeleton()).toEqual(appBarSkeleton(props.headingLevel));
    expectSkeleton(rootOf(screen), api.skeleton(), api);
  });
});

describe('RioToolbar', () => {
  test.each<[string, ToolbarProps, boolean?]>([
    ['a docked toolbar', {}],
    ['a vibrant floating toolbar', { type: 'floating', variant: 'vibrant' }],
    [
      'a vertical, flat floating toolbar',
      { type: 'floating', orientation: 'vertical', flat: true },
    ],
    ['a docked toolbar with an overflow menu', { overflow: true, maxItems: 1 }],
    ['a floating toolbar with a FAB', { type: 'floating' }, true],
    [
      'a vertical one collapsed into its FAB',
      { type: 'floating', orientation: 'vertical', expanded: false },
      true,
    ],
  ])('%s', async (_, props, fab = false) => {
    const screen = await render(Toolbar, {
      props,
      slots: {
        default: () => [h(Button, () => 'A'), h(Button, () => 'B')],
        ...(fab ? { fab: () => h(Fab, { label: 'Compose' }) } : {}),
      },
    });
    // The lengths a collapsed toolbar holds come from `attachToolbar`; the API is built with the
    // ones rendered.
    const toolbar = rendered(rootOf(screen).querySelector('.rio-toolbar'), '--rio-toolbar-length');
    const group = rendered(rootOf(screen), '--rio-toolbar-group-length');
    const api = createToolbar({
      props: () => props,
      content: () => ({ fab }),
      lengths: () =>
        toolbar === undefined || group === undefined ? undefined : { toolbar, group },
    });
    expect(api.skeleton()).toBe(fab ? toolbarWithFabSkeleton : toolbarSkeleton);
    expectSkeleton(rootOf(screen), api.skeleton(), api);
  });
});

describe('RioSnackbar', () => {
  test.each<[string, SnackbarProps]>([
    ['the message alone', {}],
    ['a close button alone', { dismissible: true }],
    // Every prop away from its default
    [
      'an action under the message, and a close button',
      { action: 'Undo', dismissible: true, actionOnNewLine: true },
    ],
  ])('%s', async (_, props) => {
    const screen = await render(Snackbar, { props: { ...props, message: 'Archived' } });
    const api = createSnackbar({ props: () => props, messages: () => messagesFor('en').snackbar });
    expectSkeleton(rootOf(screen), snackbarSkeleton, api);
    expect(findPart(rootOf(screen), snackbarSkeleton, 'supportingText', api)?.textContent).toBe(
      'Archived',
    );
  });
});

describe('RioSnackbarHost', () => {
  test.each<[string, SnackbarHostProps]>([
    ['by default', {}],
    // Every prop away from its default
    [
      'at the start, above an offset, with a shortcut',
      { align: 'start', offset: 80, shortcut: 'Alt+G' },
    ],
  ])('%s', async (_, props) => {
    const screen = await render(SnackbarHost, {
      props,
      slots: { default: () => h('p', null, 'Content') },
    });
    const api = createSnackbarHost({ props: () => props });
    // The app's content, then the status region, then the snackbar's holder
    const [content, live, root] = [...screen.container.children];
    expect(content!.textContent).toBe('Content');
    expectSkeleton(live!, snackbarLiveSkeleton, api);
    expectSkeleton(root!, snackbarHostSkeleton, api);
  });

  test('the snackbar it shows is the request’s', async () => {
    let snackbar!: SnackbarController;
    const Content = defineComponent(() => {
      snackbar = useSnackbar();
      return () => null;
    });
    const screen = await render(SnackbarHost, { slots: { default: () => h(Content) } });
    const request = { action: 'Undo', dismissible: true, actionOnNewLine: true };
    void snackbar.show({ message: 'Archived', ...request });
    const root = screen.container.querySelector('.rio-snackbar-host')!;
    await vi.waitFor(() => expect(root.firstElementChild).not.toBeNull());
    expectSkeleton(
      root.firstElementChild!,
      snackbarSkeleton,
      createSnackbar({ props: () => request, messages: () => messagesFor('en').snackbar }),
    );
  });
});

describe('RioSplitButton', () => {
  const labelOnly = { icon: false, label: true };
  const iconOnly = { icon: true, label: false };
  const both = { icon: true, label: true };

  test.each<[string, SplitButtonProps, SplitButtonContent]>([
    ['a label', { menuLabel: 'More' }, labelOnly],
    ['an icon and a label', { menuLabel: 'More' }, both],
    ['only an icon, named by label', { menuLabel: 'More', label: 'Go' }, iconOnly],
    ['open', { menuLabel: 'More', open: true }, labelOnly],
    // Every non-boolean prop off its default, so a prop the adapter fails to pass on shows up.
    [
      'extra large, tonal, in error, opening a dialog, and a submit button',
      {
        menuLabel: 'More',
        variant: 'tonal',
        size: 'xlarge',
        color: 'error',
        popup: 'dialog',
        type: 'submit',
      },
      both,
    ],
    ['disabled', { menuLabel: 'More', disabled: true }, labelOnly],
    ['soft-disabled and open', { menuLabel: 'More', softDisabled: true, open: true }, labelOnly],
    ['loading, over an icon and a label', { menuLabel: 'More', loading: true }, both],
    ['loading, in the icon’s place', { menuLabel: 'More', loading: 'leading' }, both],
  ])('%s', async (_, props, content) => {
    const screen = await render(SplitButton, {
      props,
      slots: {
        ...(content.label ? { default: () => 'Label' } : {}),
        ...(content.icon ? { icon: () => '+' } : {}),
        'menu-icon': () => '▾',
      },
    });
    const api = createSplitButton({
      props: () => props,
      content: () => content,
      onClick: noop,
      onChange: noop,
    });
    expectSkeleton(rootOf(screen), splitButtonSkeleton, api);
    expect(findPart(rootOf(screen), splitButtonSkeleton, 'menuIcon', api)?.textContent).toBe('▾');
  });
});

describe('RioMenu', () => {
  test.each<[string, Omit<MenuProps, 'open' | 'selected'>]>([
    ['a standard menu', {}],
    // Every non-boolean prop off its default, so a prop the adapter fails to pass on shows up.
    [
      'vibrant, selecting, named, and placed elsewhere',
      {
        variant: 'vibrant',
        selection: 'multiple',
        label: 'Edit',
        side: 'top',
        align: 'end',
        offset: 4,
        layout: 'grouped',
        density: -2,
      },
    ],
    ['instant', { instant: true }],
  ])('%s', async (_, props) => {
    const screen = await render(Menu, { props, slots: { default: () => h(MenuItem, () => 'A') } });
    // The id comes from Vue's `useId`; the API is built with the one rendered.
    const id = rootOf(screen).id.replace(/-menu$/, '');
    const api = createMenu({ props: () => props, onChange: noop, onOpenChange: noop, id });
    expectSkeleton(rootOf(screen), menuSkeleton, api);
  });
});

describe('RioMenuItem', () => {
  const none = { icon: false, supportingText: false, trailingText: false, trailingIcon: false };
  const all = { icon: true, supportingText: true, trailingText: true, trailingIcon: true };

  test.each<[string, MenuItemProps, MenuProps | undefined, MenuItemContent]>([
    ['a label', {}, undefined, none],
    ['with every slot', {}, undefined, all],
    ['only an icon and trailing text', {}, undefined, { ...none, icon: true, trailingText: true }],
    ['disabled', { disabled: true }, undefined, none],
    [
      'selected, in a single-select menu',
      { value: 'a' },
      { selection: 'single', selected: 'a' },
      all,
    ],
    [
      'unselected, in a multi-select menu',
      { value: 'b' },
      { selection: 'multiple', selected: ['a'] },
      none,
    ],
    ['without a value, in a selecting menu', {}, { selection: 'single' }, none],
    ['a large badge, with every slot', { badge: 3 }, undefined, all],
    [
      'a small badge, disabled, with trailing text',
      { badge: true, disabled: true },
      undefined,
      { ...none, trailingText: true },
    ],
    [
      'a badge of its own props, selected',
      { value: 'a', badge: { value: 'New', color: 'primary', variant: 'tonal' } },
      { selection: 'single', selected: 'a' },
      none,
    ],
  ])('%s', async (_, props, menuProps, content) => {
    const slots = {
      default: () => 'Label',
      ...(content.icon ? { icon: () => '+' } : {}),
      ...(content.supportingText ? { 'supporting-text': () => 'More' } : {}),
      ...(content.trailingText ? { 'trailing-text': () => 'Ctrl+C' } : {}),
      ...(content.trailingIcon ? { 'trailing-icon': () => '>' } : {}),
    };
    const item = () => h(MenuItem, props, slots);
    const screen = menuProps
      ? await render(Menu, {
          props: { ...menuProps, modelValue: menuProps.selected },
          slots: { default: item },
        })
      : await render(item);
    const element = menuProps ? rootOf(screen).firstElementChild! : rootOf(screen);
    const menu = menuProps
      ? createMenu({ props: () => menuProps, onChange: noop, onOpenChange: noop })
      : undefined;
    // The id comes from Vue's `useId`, rendered on the text while the item has a badge.
    const id = element.querySelector('.rio-menu-item__text')!.id.replace(/-text$/, '');
    expect(!!id).toBe(props.badge !== undefined);
    const api = createMenuItem({
      props: () => props,
      content: () => content,
      menu: () => menu,
      onClick: noop,
      messages: () => messagesFor('en').menu,
      id: id || undefined,
    });
    expectSkeleton(element, menuItemSkeleton, api);
  });
});

describe('RioSubMenu', () => {
  const none = { icon: false, supportingText: false, trailingText: false, trailingIcon: false };
  const all = { icon: true, supportingText: true, trailingText: true, trailingIcon: true };

  test.each<[string, SubMenuProps, MenuProps, MenuItemContent]>([
    ['a label', { label: 'Share' }, {}, none],
    // Every prop away from its default, with every slot, in a menu whose style carries over
    [
      'disabled, selecting, grouped, with every slot and a badge, in a vibrant instant dense menu',
      {
        label: 'Sort by',
        disabled: true,
        badge: 3,
        selection: 'single',
        selected: 'name',
        layout: 'grouped',
      },
      { variant: 'vibrant', instant: true, density: -1 },
      all,
    ],
  ])('%s', async (_, props, menuProps, content) => {
    const slots = {
      default: () => h(MenuItem, { value: 'name' }, () => 'Name'),
      ...(content.icon ? { icon: () => '+' } : {}),
      ...(content.supportingText ? { 'supporting-text': () => 'More' } : {}),
      ...(content.trailingText ? { 'trailing-text': () => '3' } : {}),
      ...(content.trailingIcon ? { 'trailing-icon': () => '>' } : {}),
    };
    const { selected, ...rest } = props;
    const screen = await render(Menu, {
      props: { ...menuProps },
      slots: { default: () => h(SubMenu, { ...rest, modelValue: selected }, slots) },
    });
    const parent = createMenu({ props: () => menuProps, onChange: noop, onOpenChange: noop });
    // The item, then the submenu after it
    const [item, menu] = rootOf(screen).children;
    const api = createSubMenu({
      props: () => props,
      content: () => content,
      menu: () => parent,
      open: () => false,
      onChange: noop,
      onOpenChange: noop,
      id: menu!.id.replace(/-menu$/, ''),
      messages: () => messagesFor('en').menu,
    });
    expect(menu!.id).not.toBe('');
    expectSkeleton(item!, menuItemSkeleton, api.item);
    expectSkeleton(menu!, menuSkeleton, api.menu);
  });
});

describe('RioMenuGroup and RioMenuDivider', () => {
  test.each([
    ['a group with a label', 'Share'],
    ['a group without one', undefined],
  ])('%s', async (_, label) => {
    const screen = await render(MenuGroup, {
      props: { label },
      slots: { default: () => h(MenuItem, () => 'A') },
    });
    const api = createMenuGroup({ props: () => ({ label }) });
    expectSkeleton(rootOf(screen), menuGroupSkeleton, api);
  });

  test('a divider', async () => {
    const screen = await render(MenuDivider);
    expectSkeleton(rootOf(screen), menuDividerSkeleton, createMenuDivider());
  });
});

describe('RioTooltip', () => {
  test.each<[string, TooltipProps & { subhead?: string }, TooltipContent]>([
    ['plain', {}, { subhead: false, actions: false }],
    // Every non-boolean prop away from its default, with every slot: a dialog
    [
      'rich and persistent, with a subhead and actions, placed elsewhere',
      {
        variant: 'rich',
        persistent: true,
        subhead: 'Albums',
        side: 'end',
        align: 'center',
        offset: 8,
      },
      { subhead: true, actions: true },
    ],
    ['rich, with its text only', { variant: 'rich' }, { subhead: false, actions: false }],
  ])('%s', async (_, props, content) => {
    const screen = await render(Tooltip, {
      props: { ...props, text: 'Text' },
      slots: {
        default: () => h('button', null, 'Target'),
        ...(content.actions ? { actions: () => h('button', null, 'Action') } : {}),
      },
    });
    const trigger = rootOf(screen);
    const root = trigger.querySelector<HTMLElement>('.rio-tooltip')!;
    // The ids come from Vue's `useId`; the API is built with the ones rendered.
    const api = createTooltip({
      props: () => props,
      content: () => content,
      id: root.id.replace(/-tooltip$/, ''),
    });
    expectSkeleton(trigger, tooltipTriggerSkeleton, api);
    // The app's element, then the tooltip
    expect(trigger.firstElementChild?.textContent).toBe('Target');
    expect(trigger.lastElementChild).toBe(root);
    expectSkeleton(root, tooltipSkeleton, api);
  });
});

describe('RioBottomSheet', () => {
  interface Case {
    props: BottomSheetProps & { headline?: string };
    /** The content's height, in px */
    height: number;
    /** The app's own row, in the `bar` slot */
    bar?: boolean;
    /** Presses the drag handle once open */
    expand?: boolean;
    /** The height it comes to */
    at: BottomSheetDetent;
  }
  test.each<[string, Case]>([
    ['standard, closed', { props: { label: 'Share' }, height: 100, at: 'expanded' }],
    // Every prop away from its default
    [
      'standard, at its preview, with a headline',
      { props: { open: true, headline: 'Share', previewHeight: 80 }, height: 1000, at: 'preview' },
    ],
    [
      'standard, expanded to its full height, with a headline',
      { props: { open: true, headline: 'Share' }, height: 1000, expand: true, at: 'expanded' },
    ],
    [
      'standard, with the app’s own row',
      { props: { open: true }, height: 1000, bar: true, at: 'preview' },
    ],
    [
      'standard, without the drag handle',
      { props: { open: true, dragHandle: false }, height: 100, at: 'expanded' },
    ],
    ['modal, closed', { props: { modal: true }, height: 100, at: 'expanded' }],
    [
      'modal, short, expanded, with a headline',
      { props: { open: true, modal: true, headline: 'Share' }, height: 100, at: 'expanded' },
    ],
    [
      'modal, tall, partly expanded',
      { props: { open: true, modal: true }, height: 1000, at: 'partial' },
    ],
  ])('%s', async (_, { props, height, bar, expand, at }) => {
    // Rendered closed, and opened after: the test renderer moves what it renders into place,
    // which would close a modal sheet. The standard sheet rises to the top of a 400px column.
    const screen = await render(BottomSheet, {
      props: { ...props, open: false },
      slots: {
        default: () => h('div', { style: { blockSize: `${height}px` } }),
        ...(bar ? { bar: () => h('button', null, 'Close') } : {}),
      },
    });
    const container = screen.container as HTMLElement;
    container.style.blockSize = '400px';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.justifyContent = 'end';
    const root = rootOf(screen) as HTMLElement;
    if (props.modal) expect(root.children).toHaveLength(0);
    await screen.rerender(props);
    if (props.open) {
      await expect.poll(() => root.querySelector('.rio-bottom-sheet__content')).not.toBeNull();
      if (props.modal) await expect.poll(() => root.matches(':modal')).toBe(true);
      else
        await expect
          .poll(() => root.style.getPropertyValue('--rio-bottom-sheet-room'))
          .toBeTruthy();
    }
    if (expand) {
      root.querySelector<HTMLElement>('.rio-bottom-sheet__handle')!.click();
      await expect.poll(() => root.dataset.full).toBe('');
    }
    await expect.poll(() => root.dataset.detent).toBe(at);
    // The id comes from Vue's `useId`, and the height and what it measured from
    // `attachBottomSheet`; the API is built with the ones rendered.
    const id = root.querySelector('h2')?.id.replace(/-headline$/, '') ?? 'none';
    const detent = root.dataset.detent as BottomSheetDetent;
    const offset = rendered(root, '--rio-bottom-sheet-offset');
    const room = rendered(root, '--rio-bottom-sheet-room');
    const full = root.dataset.full === '';
    const api = createBottomSheet({
      props: () => ({ ...props, detent }),
      content: () => ({ headline: !!props.headline, bar: !!bar }),
      messages: () => messagesFor('en').sheet,
      id,
      layout: () => ({ offset, room, full }),
      onDetentChange: noop,
      onOpenChange: noop,
    });
    expect(api.skeleton()).toBe(props.modal ? bottomSheetModalSkeleton : bottomSheetSkeleton);
    expectSkeleton(root, api.skeleton(), api);
  });
});

describe('RioSideSheet', () => {
  test.each<[string, SideSheetProps & { headline?: string }, SideSheetContent]>([
    ['standard, closed, its content only', {}, { headline: false, actions: false }],
    // Every prop away from its default, with every slot
    [
      'standard, open, at the start, with a back button, a headline, and actions',
      { open: true, side: 'start', backButton: true, headline: 'Filters' },
      { headline: true, actions: true },
    ],
    [
      'modal, open, with a headline',
      { open: true, modal: true, headline: 'Filters' },
      { headline: true, actions: false },
    ],
  ])('%s', async (_, props, content) => {
    // Rendered closed, and opened after: the test renderer moves what it renders into place,
    // which would close a modal sheet.
    const screen = await render(SideSheet, {
      props: { ...props, open: false },
      slots: {
        default: () => 'Price',
        ...(content.actions ? { actions: () => h('button', null, 'Save') } : {}),
      },
    });
    await screen.rerender(props);
    const root = rootOf(screen) as HTMLElement;
    if (props.modal) await expect.poll(() => root.matches(':modal')).toBe(true);
    // The id comes from Vue's `useId`; the API is built with the one rendered.
    const id = root.querySelector('h2')?.id.replace(/-headline$/, '') ?? 'none';
    const api = createSideSheet({
      props: () => props,
      content: () => content,
      messages: () => messagesFor('en').sheet,
      id,
      onOpenChange: noop,
    });
    expect(api.skeleton()).toBe(props.modal ? sideSheetModalSkeleton : sideSheetSkeleton);
    expectSkeleton(root, api.skeleton(), api);
  });
});

describe('RioDialog', () => {
  test.each<[string, DialogProps & { headline?: string }, DialogContent, compact?: boolean]>([
    ['with its content only', {}, { icon: false, headline: false, actions: false }],
    // Every prop away from its default, with every slot
    [
      'a dialog with an icon, a headline, and actions',
      { role: 'dialog', headline: 'Phone ringtone' },
      { icon: true, headline: true, actions: true },
    ],
    [
      'an alert dialog with a headline and actions',
      { headline: 'Discard draft?' },
      { icon: false, headline: true, actions: true },
    ],
    [
      'a full-screen dialog with a headline and the confirming button',
      { variant: 'full-screen', headline: 'New event' },
      { icon: false, headline: true, actions: true },
    ],
    [
      'a full-screen dialog with its content only',
      { variant: 'full-screen' },
      { icon: false, headline: false, actions: false },
    ],
    [
      'an adaptive dialog in a wider window, with its Cancel button only',
      { variant: 'adaptive', headline: 'New event' },
      { icon: false, headline: true, actions: false },
    ],
    [
      'an adaptive dialog in a compact window',
      { variant: 'adaptive', headline: 'New event' },
      { icon: true, headline: true, actions: true },
      true,
    ],
  ])('%s', async (_, props, content, compact = false) => {
    if (compact) {
      await page.viewport(412, 720);
      onTestFinished(() => page.viewport(1280, 720));
    }
    const screen = await render(Dialog, {
      props,
      slots: {
        default: () => 'Text',
        ...(content.icon ? { icon: () => h('svg') } : {}),
        ...(content.actions ? { actions: () => h('button', null, 'OK') } : {}),
      },
    });
    const root = rootOf(screen);
    // The ids come from Vue's `useId`; the API is built with the ones rendered.
    const apiOf = (open: boolean, id = '') =>
      createDialog({
        props: () => ({ ...props, open }),
        messages: () => messagesFor('en').dialog,
        content: () => content,
        id,
        compact: () => compact,
      });
    // A closed dialog renders none of its parts. It opens after the render: the test renderer
    // moves what it renders into place, which would close it.
    expectSkeleton(root, apiOf(false).skeleton(), apiOf(false));
    expect(root.children).toHaveLength(0);
    await screen.rerender({ ...props, open: true });
    await expect.poll(() => root.matches(':modal')).toBe(true);
    const api = apiOf(
      true,
      root.querySelector('.rio-dialog__content')!.id.replace(/-content$/, ''),
    );
    expect(api.skeleton()).toBe(api.fullScreen() ? dialogFullScreenSkeleton : dialogSkeleton);
    expectSkeleton(root, api.skeleton(), api);
    if (content.headline) {
      expect(findPart(root, api.skeleton(), 'headline', api)?.textContent).toBe(props.headline);
    }
  });
});

describe('RioCheckbox', () => {
  test.each<[string, CheckboxProps]>([
    ['unchecked', {}],
    // Every prop away from its default
    [
      'checked, indeterminate, in error, and disabled',
      { selected: true, indeterminate: true, error: true, disabled: true },
    ],
    ['checked and soft-disabled', { selected: true, softDisabled: true }],
    ['dense', { density: -3 }],
  ])('%s', async (_, props) => {
    const screen = await render(Checkbox, { props: toggleProps(props) });
    expectSkeleton(
      rootOf(screen),
      checkboxSkeleton,
      createCheckbox({ props: () => props, onChange: () => {} }),
    );
  });
});

describe('RioRadioGroup and RioRadio', () => {
  test('a dense group', async () => {
    const screen = await render(RadioGroup, {
      props: { label: 'Ringtone', density: -2 },
      slots: { default: () => h(Radio, { value: 'luna' }) },
    });
    expectSkeleton(
      rootOf(screen),
      radioGroupSkeleton,
      createRadioGroup({
        props: () => ({ label: 'Ringtone', density: -2 }),
        id: 'g',
        onChange: noop,
      }),
    );
  });

  test.each<[string, RadioProps]>([
    ['unselected', {}],
    // Every prop away from its default
    ['selected and disabled', { selected: true, disabled: true }],
    ['soft-disabled', { softDisabled: true }],
    ['dense', { density: -1 }],
  ])('%s', async (_, props) => {
    const screen = await render(RadioGroup, {
      props: { label: 'Ringtone', modelValue: props.selected ? 'luna' : undefined },
      slots: {
        default: () =>
          h(Radio, {
            value: 'luna',
            disabled: props.disabled,
            softDisabled: props.softDisabled,
            density: props.density,
          }),
      },
    });
    const group = rootOf(screen);
    expectSkeleton(
      group,
      radioGroupSkeleton,
      createRadioGroup({ props: () => ({ label: 'Ringtone' }), id: 'g', onChange: noop }),
    );
    const root = group.firstElementChild!;
    const name = root.querySelector('input')!.name;
    const api = createRadio({
      props: () => ({ ...props, value: 'luna' }),
      group: () => ({
        name: () => name,
        disabled: () => false,
        isSelected: () => !!props.selected,
        choose: noop,
      }),
    });
    expectSkeleton(root, radioSkeleton, api);
  });
});

describe.each([
  ['RioTextField', TextField, false],
  ['RioBaselineTextField', BaselineTextField, true],
] as [string, Component, boolean][])('%s', (_, Field, baseline) => {
  test.each<[string, Omit<TextFieldProps, 'value'> & { modelValue?: string }, TextFieldContent]>([
    ['filled, with its label only', { label: 'Name' }, { leadingIcon: false, trailingIcon: false }],
    // Every prop away from its default, with every slot
    [
      'an outlined text area with everything',
      {
        variant: 'outlined',
        label: 'Notes',
        modelValue: 'Hello',
        multiline: true,
        rows: 5,
        prefix: '$',
        suffix: 'USD',
        supportingText: 'Hint',
        error: true,
        errorText: 'Wrong',
        maxlength: 20,
        required: true,
        disabled: true,
        readonly: true,
        density: -2,
      },
      { leadingIcon: true, trailingIcon: true },
    ],
    [
      'without a label, with supporting text',
      { supportingText: 'Hint' },
      { leadingIcon: false, trailingIcon: false },
    ],
    [
      'with the line below kept while empty',
      { label: 'Name', reserveSpace: true },
      { leadingIcon: false, trailingIcon: false },
    ],
  ])('%s', async (_, props, content) => {
    const screen = await render(Field, {
      props,
      slots: {
        ...(content.leadingIcon ? { 'leading-icon': () => h('svg') } : {}),
        ...(content.trailingIcon ? { 'trailing-icon': () => h('button', null, 'Clear') } : {}),
      },
    });
    const root = rootOf(screen);
    // The ids come from Vue's `useId`; the API is built with the ones rendered.
    const id = root.querySelector('.rio-text-field__input')!.id.replace(/-input$/, '');
    const { modelValue, ...rest } = props;
    const api = createTextField({
      props: () => ({ ...rest, value: modelValue }),
      content: () => content,
      id,
      messages: () => messagesFor('en').textField,
      baseline: () => baseline,
    });
    expectSkeleton(root, textFieldSkeleton, api);
    if (props.label) {
      expect(findPart(root, textFieldSkeleton, 'label', api)?.textContent).toBe(api.labelText());
    }
  });
});

describe('RioSearch', () => {
  test.each<[string, Omit<SearchProps, 'open'>, { trailing: boolean }]>([
    ['a search', {}, { trailing: false }],
    // Every prop away from its default, but `open`: the test renderer moves what it renders into
    // place, which would close the view.
    [
      'with a query, a hint, trailing elements, full-screen, and disabled',
      { value: 'kiwi', placeholder: 'Search fruit', layout: 'full-screen', disabled: true },
      { trailing: true },
    ],
  ])('%s', async (_, { value, ...props }, content) => {
    const screen = await render(Search, {
      props: { ...props, modelValue: value },
      slots: {
        default: () => h('ul'),
        ...(content.trailing ? { trailing: () => h('button', null, 'Voice') } : {}),
      },
    });
    const root = rootOf(screen);
    // The ids come from Vue's `useId`; the API is built with the ones rendered.
    const id = root.querySelector('.rio-search__text')!.id.replace(/-text$/, '');
    const api = createSearch({
      props: () => ({ ...props, value }),
      content: () => content,
      messages: () => messagesFor('en').search,
      id,
      compact: () => false,
      results: () => false,
      announcing: () => false,
      onOpenChange: noop,
      onChange: noop,
      onSearch: noop,
    });
    expectSkeleton(root, searchSkeleton, api);
  });
});

describe('RioSelect', () => {
  const OPTIONS = [
    { value: 's', label: 'Small' },
    { value: 2, label: 'Large' },
  ];
  const plain = { leadingIcon: false };

  // The last item says whether the app shows the selection itself, in the `value` slot.
  test.each<
    [
      string,
      Omit<SelectProps, 'open' | 'selected'> & { modelValue?: SelectSelected },
      SelectContent,
      boolean,
    ]
  >([
    ['filled, with its label only', { label: 'Size' }, plain, false],
    [
      'soft-disabled, one selected',
      { label: 'Size', modelValue: 's', softDisabled: true },
      plain,
      false,
    ],
    ['outlined', { label: 'Size', variant: 'outlined' }, plain, false],
    // Every prop away from its default, with every slot
    [
      'an outlined multi-select with everything',
      {
        variant: 'outlined',
        baselineField: true,
        label: 'Sizes',
        multiple: true,
        modelValue: ['s', 2],
        supportingText: 'Hint',
        error: true,
        errorText: 'Wrong',
        required: true,
        disabled: true,
        name: 'size',
        autocomplete: 'off',
        menuVariant: 'vibrant',
        instant: true,
        density: -1,
      },
      { leadingIcon: true },
      false,
    ],
    [
      'without a label, one selected, shown the app’s way',
      { modelValue: 2, supportingText: 'Hint' },
      plain,
      true,
    ],
    [
      'with the line below kept while empty',
      { label: 'Size', modelValue: 's', reserveSpace: true },
      plain,
      false,
    ],
  ])('%s', async (_, props, content, custom) => {
    const screen = await render(Select, {
      props,
      slots: {
        default: () =>
          OPTIONS.map((option) => h(SelectOption, { value: option.value }, () => option.label)),
        ...(content.leadingIcon ? { 'leading-icon': () => h('svg') } : {}),
        ...(custom ? { value: () => 'Custom' } : {}),
      },
    });
    // The options' labels reach the field after they render.
    await new Promise((resolve) => setTimeout(resolve));
    const root = rootOf(screen);
    // The ids come from Vue's `useId`; the API is built with the ones rendered.
    const id = root.querySelector('[role="combobox"]')!.id.replace(/-field$/, '');
    const { modelValue, ...rest } = props;
    const api = createSelect({
      props: () => ({ ...rest, selected: modelValue }),
      options: () => OPTIONS,
      content: () => content,
      id,
      onChange: noop,
      onOpenChange: noop,
    });
    expectSkeleton(root, selectSkeleton, api);
    // What fills the content parts is core's call too.
    const value = findPart(root, selectSkeleton, 'value', api)!.textContent!.trim();
    expect(value).toBe(custom ? 'Custom' : api.valueText());
    const sizer = findPart(root, selectSkeleton, 'sizer', api)!;
    expect([...sizer.children].map((each) => each.textContent)).toEqual(api.sizerTexts());
    const native = findPart(root, selectSkeleton, 'native', api) as HTMLSelectElement;
    expect([...native.options].map((option) => option.value)).toEqual([
      ...(api.multiple() ? [] : ['']),
      ...OPTIONS.map((option) => api.nativeValue(option.value)),
    ]);
  });
});

describe('RioSelectOption', () => {
  const none = { icon: false, supportingText: false, trailingText: false, trailingIcon: false };
  const all = { icon: true, supportingText: true, trailingText: true, trailingIcon: true };

  test.each<[string, SelectOptionProps, SelectProps, SelectOptionContent]>([
    ['a label', { value: 'a' }, {}, none],
    ['selected, with every slot', { value: 'a' }, { selected: 'a' }, all],
    [
      'disabled, in a multi-select',
      { value: 'b', disabled: true },
      { multiple: true, selected: ['a'] },
      none,
    ],
  ])('%s', async (_, props, selectProps, content) => {
    const slots = {
      default: () => 'Label',
      ...(content.icon ? { icon: () => '+' } : {}),
      ...(content.supportingText ? { 'supporting-text': () => 'More' } : {}),
      ...(content.trailingText ? { 'trailing-text': () => 'S' } : {}),
      ...(content.trailingIcon ? { 'trailing-icon': () => '>' } : {}),
    };
    const screen = await render(Select, {
      props: { ...selectProps, modelValue: selectProps.selected },
      slots: { default: () => h(SelectOption, props, slots) },
    });
    const element = rootOf(screen).querySelector('[role="listbox"]')!.firstElementChild!;
    const select = createSelect({
      props: () => selectProps,
      options: () => [],
      id: 'select',
      onChange: noop,
      onOpenChange: noop,
    });
    const api = createSelectOption({
      props: () => props,
      content: () => content,
      select: () => select,
    });
    expectSkeleton(element, selectOptionSkeleton, api);
  });
});

describe('RioDatePicker', () => {
  const messages = () => messagesFor('en').datePicker;

  test.each([
    ['docked, submitting with a form', { name: 'when', modelValue: '2026-11-27' }],
    ['modal', { variant: 'modal' as const }],
  ])('%s', async (_, props) => {
    const screen = await render(DatePicker, { props: { locale: 'en-US', ...props } });
    const value = 'modelValue' in props ? props.modelValue : undefined;
    const api = createDatePicker({
      props: () => ({
        variant: 'variant' in props ? props.variant : undefined,
        name: 'name' in props ? props.name : undefined,
        value,
        locale: 'en-US',
      }),
      messages,
      state: () => initialDatePickerState(value, 'en-US'),
      onChange: noop,
      onOpenChange: noop,
      onStateChange: noop,
    });
    expectSkeleton(rootOf(screen), datePickerSkeleton, api);
  });
});

describe('the date pickers’ calendar', () => {
  test.each([
    ['docked, the days', 'docked' as const, 'days' as const],
    ['docked, the months', 'docked' as const, 'months' as const],
    ['modal, the days, the months around it side by side', 'modal' as const, 'days' as const],
    ['modal, the years', 'modal' as const, 'years' as const],
  ])('%s', async (_, variant, view) => {
    const props = {
      variant,
      selected: '2026-11-27',
      month: '2026-11',
      focused: '2026-11-27',
      view,
      locale: 'en-US',
      min: '2026-11-05',
    };
    const screen = await render(DatePickerCalendar, {
      props: { ...props, messages: messagesFor('en').datePicker },
    });
    const api = createCalendar({
      props: () => props,
      messages: () => messagesFor('en').datePicker,
      onSelect: noop,
      onMonthChange: noop,
      onFocusedChange: noop,
      onViewChange: noop,
    });
    const root = rootOf(screen);
    expectSkeleton(root, calendarSkeleton, api);
    // Modal, a grid for each month side by side, with the attributes core gives it
    const grids = [...root.querySelectorAll<HTMLElement>('[role="grid"]')];
    if (variant === 'modal' && view === 'days') {
      expect(api.pages()).toEqual(['2026-11', '2026-12']);
      expect(grids.map((grid) => grid.getAttribute('aria-label'))).toEqual([
        'November 2026',
        'December 2026',
      ]);
      for (const [i, page] of api.pages().entries()) {
        for (const [name, value] of Object.entries(api.parts.grid(page))) {
          expect(grids[i]!.getAttribute(name), `${page} ${name}`).toBe(value ?? null);
        }
      }
    }
    // The days carry the attributes core gives each, in their month's grid.
    if (view === 'days') {
      for (const date of ['2026-11-27', '2026-11-01', '2026-12-01']) {
        const day = root.querySelector(`[data-date="${date}"]`)!;
        const month = variant === 'modal' ? date.slice(0, 7) : undefined;
        for (const [name, value] of Object.entries(api.parts.day(date, month))) {
          if (name === 'class') continue;
          expect(day.getAttribute(name), `${date} ${name}`).toBe(value ?? null);
        }
      }
    }
    // Docked, the month's button holds its text in the label, and no other text.
    if (variant === 'docked') {
      const label = root.querySelector('.rio-date-picker__month-label')!;
      expectPart(label, 'span', api.parts.monthLabel());
      expect(label.textContent).toBe(api.monthText());
      expect(label.parentElement!.textContent.trim()).toBe(api.monthText());
    }
    // The menu buttons, the days, and the years each hold the press target first.
    const targets = root.querySelectorAll(
      '.rio-date-picker__menu-button, .rio-date-picker__day, [data-year]',
    );
    expect(targets.length).toBeGreaterThan(1);
    for (const target of targets) {
      expectPart(target.firstElementChild, 'span', api.parts.touch());
    }
  });
});

describe('RioDatePickerDialog', () => {
  test('closed, it renders nothing inside', async () => {
    const screen = await render(DatePickerDialog, { props: { locale: 'en-US' } });
    const root = rootOf(screen);
    const api = createDatePickerDialog({
      props: () => ({ locale: 'en-US', open: false }),
      messages: () => messagesFor('en').datePicker,
      state: () => initialDatePickerState(undefined, 'en-US'),
      id: 'x',
      onChange: noop,
      onOpenChange: noop,
      onStateChange: noop,
    });
    expectSkeleton(root, datePickerDialogSkeleton, {
      ...api,
      parts: { ...api.parts, root: () => ({ class: api.parts.root().class }) },
    });
  });

  // Mounted with `createApp`: vitest-browser-vue moves what it renders into place afterwards,
  // which closes a dialog that is open by then.
  test.each(['calendar', 'input'] as const)('open, in the %s', async (mode) => {
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp(() =>
      h(DatePickerDialog, { locale: 'en-US', open: true, initialMode: mode }),
    );
    app.mount(host);
    onTestFinished(() => {
      app.unmount();
      host.remove();
    });
    const root = host.querySelector('dialog')!;
    await vi.waitFor(() => expect(root.open).toBe(true));
    const title = root.querySelector('.rio-date-picker-dialog__title')!.id;
    const api = createDatePickerDialog({
      props: () => ({ locale: 'en-US', open: true }),
      messages: () => messagesFor('en').datePicker,
      state: () => ({ ...initialDatePickerState(undefined, 'en-US'), mode }),
      id: title.replace(/-title$/, ''),
      onChange: noop,
      onOpenChange: noop,
      onStateChange: noop,
    });
    expectSkeleton(root, datePickerDialogSkeleton, api);
  });

  test('open, full-screen: the bar, then the rest, with the months one under another', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp(() =>
      h(DatePickerDialog, {
        locale: 'en-US',
        open: true,
        variant: 'full-screen',
        modelValue: '2026-08-17',
      }),
    );
    app.mount(host);
    onTestFinished(() => {
      app.unmount();
      host.remove();
    });
    const root = host.querySelector('dialog')!;
    await vi.waitFor(() => expect(root.open).toBe(true));
    const title = root.querySelector('.rio-date-picker-dialog__title')!.id;
    const state = initialDatePickerState('2026-08-17', 'en-US');
    const api = createDatePickerDialog({
      props: () => ({ locale: 'en-US', open: true, variant: 'full-screen' }),
      messages: () => messagesFor('en').datePicker,
      state: () => state,
      id: title.replace(/-title$/, ''),
      onChange: noop,
      onOpenChange: noop,
      onStateChange: noop,
    });
    expectSkeleton(root, datePickerDialogSkeleton, api);
    const [close, save] = root.querySelector('.rio-date-picker-dialog__bar')!.children;
    expect(close!.getAttribute('aria-label')).toBe('Close');
    expect(save!.textContent?.trim()).toBe('Save');
    const calendar = createRangeCalendar({
      props: () => ({ ...state, start: state.draft, selection: 'single', locale: 'en-US' }),
      onSelect: noop,
      onFocusedChange: noop,
      onMonthsChange: noop,
    });
    const calendarRoot = root.querySelector('.rio-date-picker__calendar')!;
    expectSkeleton(calendarRoot, rangeCalendarSkeleton, calendar);
    const months = calendarRoot.querySelectorAll('[data-month]');
    expect(months).toHaveLength(calendar.months().length);
    // Each month's grid, or its placeholder far from those in view
    calendar.months().forEach((month, i) => {
      const body = months[i]!.children[1];
      if (body?.tagName === 'TABLE') expectPart(body, 'table', calendar.parts.grid(month));
      else expectPart(body, 'div', calendar.parts.placeholder(month));
    });
    // The month with the focus renders its days; a year on, far from those in view, doesn't.
    expect(calendarRoot.querySelector('[data-month="2026-08"] > table')).not.toBeNull();
    expect(calendarRoot.querySelector('[data-month="2027-08"] > div + div')).not.toBeNull();
    expect(calendarRoot.querySelector('[data-month="2027-08"] > table')).toBeNull();
  });
});

describe('RioList', () => {
  test.each<[string, ListProps]>([
    ['static, standard', {}],
    [
      'one at a time, segmented, named',
      { selection: 'single', variant: 'segmented', label: 'Size' },
    ],
    ['any number', { selection: 'multiple', selected: ['a'] }],
    ['reorderable', { reorderable: true }],
  ])('%s', async (_, { selected, ...props }) => {
    const screen = await render(List, {
      props: { ...props, modelValue: selected },
      slots: { default: () => [h(ListItem, { value: 'a' }, () => 'A')] },
    });
    const root = rootOf(screen);
    // The tab stop is the item `attachList` reports, read back from the rendered item.
    const stop = root.querySelector<HTMLElement>('[tabindex="0"]')?.dataset.listFocus;
    const api = createList({
      props: () => ({ ...props, selected }),
      tabStop: () => stop,
      onChange: noop,
    });
    expectSkeleton(root, listSkeleton, api);
  });
});

describe('RioListItem', () => {
  const content = {
    leading: true,
    overline: true,
    supporting: true,
    trailing: true,
    swipeStart: false,
    swipeEnd: false,
    handle: false,
  };
  const slots = {
    default: () => 'Label',
    leading: () => 'L',
    overline: () => 'O',
    supporting: () => 'S',
    trailing: () => 'T',
  };
  test.each<[string, ListItemProps, ListProps]>([
    ['static', {}, {}],
    ['a link, with a divider', { href: '/inbox', divider: 'inset' }, {}],
    ['an active link', { href: '/inbox', active: true }, {}],
    ['a button, disabled', { action: true, disabled: true }, {}],
    ['an active button', { action: true, active: true }, {}],
    ['an option, selected', { value: 'a' }, { selection: 'single', selected: 'a' }],
  ])('%s, with every part', async (_, props, listProps) => {
    const screen = await render(
      defineComponent(
        () => () =>
          h(List, { ...listProps, modelValue: listProps.selected }, () =>
            h(
              ListItem,
              {
                value: props.value,
                href: props.href,
                active: props.active,
                disabled: props.disabled,
                divider: props.divider,
                onClick: props.action ? noop : undefined,
              },
              slots,
            ),
          ),
      ),
    );
    const root = rootOf(screen).querySelector<HTMLElement>('.rio-list-item')!;
    const key =
      root.querySelector<HTMLElement>('[data-list-focus]')?.dataset.listFocus ??
      root.dataset.listFocus ??
      'static';
    const list = createList({ props: () => listProps, tabStop: () => key, onChange: noop });
    const api = createListItem({
      props: () => props,
      list: () => list,
      key,
      content: () => content,
    });
    expect(api.skeleton()).toEqual(
      api.kind() === 'link'
        ? listItemActionSkeleton('a')
        : api.kind() === 'button'
          ? listItemActionSkeleton('button')
          : listItemSkeleton,
    );
    expectSkeleton(root, api.skeleton(), api);
    expect(root.querySelector('.rio-list-item__label')!.textContent).toBe('Label');
  });

  test.each<[string, ListItemProps, ListProps]>([
    ['a link, with actions behind both sides', { href: '/inbox' }, {}],
    [
      'static, swiped away for its end’s action, open, with a divider from the text',
      { swipe: 'reveal-dismiss', revealed: 'end', divider: 'text' },
      {},
    ],
    // An option holds no controls, so it doesn't swipe.
    ['an option', { value: 'a' }, { selection: 'single' }],
  ])('%s', async (_, props, listProps) => {
    const screen = await render(
      defineComponent(
        () => () =>
          h(List, { ...listProps }, () =>
            h(
              ListItem,
              {
                value: props.value,
                href: props.href,
                divider: props.divider,
                swipe: props.swipe,
                revealed: props.revealed,
              },
              {
                default: () => 'Label',
                'swipe-start': () => h('button', null, 'Pin'),
                'swipe-end': () => h('button', null, 'Archive'),
              },
            ),
          ),
      ),
    );
    const root = rootOf(screen).querySelector<HTMLElement>('.rio-list-item')!;
    const key =
      root.querySelector<HTMLElement>('[data-list-focus]')?.dataset.listFocus ??
      root.dataset.listFocus ??
      'static';
    const list = createList({ props: () => listProps, tabStop: () => key, onChange: noop });
    const api = createListItem({
      props: () => props,
      list: () => list,
      key,
      content: () => ({
        leading: false,
        overline: false,
        supporting: false,
        trailing: false,
        swipeStart: true,
        swipeEnd: true,
        handle: false,
      }),
      // A divider from the text on an item that swipes ends by where the text starts, as measured.
      textStart: () =>
        parseFloat(root.style.getPropertyValue('--rio-list-item-text-start')) || undefined,
      swipeWidths: () => swipeWidthsIn(root, props.swipe),
    });
    expect(api.skeleton()).toEqual(
      api.kind() === 'link'
        ? listItemActionSkeleton('a')
        : api.kind() === 'button'
          ? listItemActionSkeleton('button')
          : listItemSkeleton,
    );
    expectSkeleton(root, api.skeleton(), api);
  });

  test.each<[string, ListItemProps, boolean]>([
    ['in a reorderable list, its handle the registered icon', { handle: true }, false],
    ['in a reorderable list, a link, its handle the app’s', { href: '/inbox' }, true],
  ])('%s', async (_, props, own) => {
    const screen = await render(
      defineComponent(
        () => () =>
          h(List, { reorderable: true }, () =>
            h(
              ListItem,
              { href: props.href, handle: props.handle },
              { default: () => 'Label', ...(own ? { handle: () => h('svg') } : {}) },
            ),
          ),
      ),
    );
    const root = rootOf(screen).querySelector<HTMLElement>('.rio-list-item')!;
    const key = root.querySelector<HTMLElement>('[data-list-focus]')?.dataset.listFocus ?? 'static';
    const list = createList({
      props: () => ({ reorderable: true }),
      tabStop: () => key,
      onChange: noop,
    });
    const api = createListItem({
      props: () => props,
      list: () => list,
      key,
      content: () => ({
        leading: false,
        overline: false,
        supporting: false,
        trailing: false,
        swipeStart: false,
        swipeEnd: false,
        handle: own,
      }),
    });
    expect(api.showsHandle()).toBe(true);
    expect(api.skeleton()).toEqual(
      api.kind() === 'link' ? listItemActionSkeleton('a') : listItemSkeleton,
    );
    expectSkeleton(root, api.skeleton(), api);
  });
});

describe('RioNavigationBar', () => {
  test.each<[string, NavigationBarProps]>([
    ['laid out by the window', {}],
    ['vertical', { layout: 'vertical' }],
    // Every prop away from its default
    [
      'horizontal, named, in a color',
      { active: 'a', layout: 'horizontal', label: 'Main', color: 'error' },
    ],
  ])('%s', async (_, props) => {
    const screen = await render(NavigationBar, {
      props: { ...props, modelValue: props.active },
      slots: { default: () => [h(NavigationBarItem, { value: 'a', label: 'A' }, () => h('svg'))] },
    });
    const api = createNavigationBar({ props: () => props, onChange: noop });
    expectSkeleton(rootOf(screen), navigationBarSkeleton, api);
  });
});

describe('RioNavigationBarItem', () => {
  const messages = () => messagesFor('en').navigationBar;
  test.each<[string, NavigationBarItemProps, boolean]>([
    ['a button', { value: 'b', label: 'Browse' }, false],
    ['a link, active, with its active icon', { value: 'a', label: 'Home', href: '/home' }, true],
    ['with a badge, in a color', { value: 'b', label: 'Browse', badge: 3, color: 'error' }, true],
    ['with a small badge', { value: 'b', label: 'Browse', badge: true }, false],
  ])('%s', async (_, props, activeIcon) => {
    const screen = await render(
      defineComponent(
        () => () =>
          h(NavigationBar, { modelValue: 'a' }, () =>
            h(
              NavigationBarItem,
              { ...props },
              {
                default: () => h('svg', { class: 'outlined' }),
                ...(activeIcon ? { 'active-icon': () => h('svg', { class: 'filled' }) } : {}),
              },
            ),
          ),
      ),
    );
    const root = rootOf(screen).querySelector<HTMLElement>('.rio-navigation-bar__item')!;
    const api = createNavigationBarItem({
      props: () => ({ ...props, locale: 'en-US' }),
      bar: () => ({ isActive: (value) => value === 'a', choose: noop }),
      content: () => ({ activeIcon }),
      messages,
    });
    const skeleton = api.skeleton();
    expect(skeleton).toEqual(navigationBarItemSkeleton(api.isLink() ? 'a' : 'button'));
    expectSkeleton(root, skeleton, api);
    const icon = findPart(root, skeleton, 'icon', api)!;
    expect(icon.querySelector(api.showsActiveIcon() ? '.filled' : '.outlined')).not.toBeNull();
    expect(!!icon.querySelector('.rio-badge')).toBe(api.showsBadge());
    expect(findPart(root, skeleton, 'label', api)!.textContent).toBe(props.label);
  });
});

describe('RioTabs', () => {
  test.each<[string, TabsProps]>([
    ['fixed primary tabs', {}],
    // Every prop away from its default
    [
      'scrollable secondary tabs, icons alone without tooltips, named, colored',
      {
        selected: 'a',
        variant: 'secondary',
        scrollable: true,
        iconOnly: true,
        tooltips: false,
        label: 'Media',
        color: 'tertiary',
        density: -1,
      },
    ],
    ['centered', { align: 'center' }],
  ])('%s', async (_, props) => {
    const screen = await render(Tabs, {
      props: { ...props, modelValue: props.selected },
      slots: { default: () => h(Tab, { value: 'a', label: 'A' }) },
    });
    const api = createTabs({ props: () => props, onChange: noop, values: () => ['a'] });
    expectSkeleton(rootOf(screen), tabsSkeleton, api);
  });
});

describe('RioTab', () => {
  const messages = () => messagesFor('en').tabs;
  test.each<[string, TabProps, TabsProps, boolean]>([
    ['a label, selected', { value: 'a', label: 'Flights' }, {}, false],
    ['a label and a badge', { value: 'b', label: 'Trips', badge: 3 }, {}, false],
    [
      'an icon over its label, with a badge on it',
      { value: 'a', label: 'Flights', badge: true },
      {},
      true,
    ],
    [
      'an icon beside its label, and a badge',
      { value: 'a', label: 'Flights', badge: 3 },
      { variant: 'secondary' },
      true,
    ],
    ['an icon alone', { value: 'b', label: 'Trips' }, { iconOnly: true }, true],
    ['disabled', { value: 'b', label: 'Trips', disabled: true }, {}, false],
    ['soft-disabled, selected', { value: 'a', label: 'Flights', softDisabled: true }, {}, false],
  ])('%s', async (_, props, tabsProps, icon) => {
    const screen = await render(
      defineComponent(
        () => () =>
          h(Tabs, { ...tabsProps, modelValue: 'a' }, () =>
            h(Tab, { ...props }, icon ? { default: () => h('svg') } : undefined),
          ),
      ),
    );
    const root = rootOf(screen).querySelector<HTMLElement>('[role="tab"]')!;
    const tabs = createTabs({
      props: () => ({ ...tabsProps, selected: 'a' }),
      onChange: noop,
      values: () => [props.value],
      disabled: () => !!props.disabled,
    });
    const api = createTab({
      props: () => ({ ...props, locale: 'en-US' }),
      tabs: () => tabs,
      content: () => ({ icon }),
      messages,
    });
    expectSkeleton(root, tabSkeleton, api);
    expect(findPart(root, tabSkeleton, 'label', api)!.textContent).toBe(props.label);
    if (api.showsIcon()) {
      const holder = findPart(root, tabSkeleton, 'icon', api)!;
      expect(!!holder.querySelector('.rio-badge')).toBe(api.badgeOnIcon());
    }
  });

  test('in a group, its ids tie it to its panel', async () => {
    const screen = await render(TabGroup, {
      props: { modelValue: 'a' },
      slots: {
        default: () => [
          h(Tabs, null, () => h(Tab, { value: 'a', label: 'A' })),
          h(TabPanel, { value: 'a' }, () => 'Content'),
          h(TabPanel, { value: 'b' }, () => 'Other'),
        ],
      },
    });
    const tab = screen.container.querySelector<HTMLElement>('[role="tab"]')!;
    const group = tab.id.slice(0, tab.id.indexOf('-tab-'));
    const ids = createTabGroup({ props: () => ({ selected: 'a' }), onChange: noop, id: group });
    const panels = screen.container.querySelectorAll<HTMLElement>('[role="tabpanel"]');
    for (const [i, value] of ['a', 'b'].entries()) {
      const api = createTabPanel({ props: () => ({ value }), group: () => ids });
      expectSkeleton(panels[i]!, tabPanelSkeleton, api);
    }
  });

  test.each<[string, TabPanelsProps]>([
    ['the panels in their box, side by side', {}],
    // Every prop away from its default
    ['the panels in a box that takes no swipes', { swipeable: false }],
  ])('%s', async (_, props) => {
    const screen = await render(TabGroup, {
      props: { modelValue: 'b' },
      slots: {
        default: () => [
          h(Tabs, null, () => [
            h(Tab, { value: 'a', label: 'A' }),
            h(Tab, { value: 'b', label: 'B' }),
          ]),
          h(TabPanels, props, () => [
            h(TabPanel, { value: 'a' }, () => 'Content'),
            h(TabPanel, { value: 'b' }, () => 'Other'),
          ]),
        ],
      },
    });
    const box = screen.container.querySelector<HTMLElement>('.rio-tab-panels')!;
    const height = parseFloat(box.style.getPropertyValue('--rio-tab-panels-height'));
    expect(height).toBeGreaterThan(0);
    const api = createTabPanels({ props: () => props, height: () => height });
    expectSkeleton(box, tabPanelsSkeleton, api);
    const tab = screen.container.querySelector<HTMLElement>('[role="tab"]')!;
    const group = tab.id.slice(0, tab.id.indexOf('-tab-'));
    const ids = createTabGroup({ props: () => ({ selected: 'b' }), onChange: noop, id: group });
    for (const [i, value] of ['a', 'b'].entries()) {
      const panel = createTabPanel({
        props: () => ({ value }),
        group: () => ids,
        inBox: () => true,
      });
      expectSkeleton(box.children[i]!, tabPanelSkeleton, panel);
    }
  });
});

describe('RioNavigationRail', () => {
  const messages = () => messagesFor('en').navigationRail;
  const api = (props: NavigationRailProps, fab: boolean, modalShown: boolean) =>
    createNavigationRail({
      props: () => props,
      content: () => ({ fab }),
      modalShown: () => modalShown,
      messages,
      onChange: noop,
      onExpandedChange: noop,
    });
  const slots = (fab: boolean) => ({
    default: () => [h(NavigationRailItem, { value: 'a', label: 'A' }, () => h('svg'))],
    ...(fab ? { fab: () => h('button', null, 'Compose') } : {}),
  });

  test.each<[string, NavigationRailProps, boolean]>([
    ['collapsed, with its destinations only', {}, false],
    // Every prop away from its default, with every slot
    [
      'expanded, centered, with the menu button and a FAB, named, in a color',
      {
        active: 'a',
        expanded: true,
        hideWhenCollapsed: true,
        align: 'center',
        menu: true,
        label: 'Main',
        color: 'tertiary',
      },
      true,
    ],
    ['modal, collapsed: its modal empty', { modal: true, menu: true }, false],
  ])('%s', async (_, { active, expanded, ...props }, fab) => {
    const screen = await render(NavigationRail, {
      props: { ...props, modelValue: active, expanded },
      slots: slots(fab),
    });
    expectSkeleton(
      rootOf(screen),
      navigationRailSkeleton,
      api({ active, expanded, ...props }, fab, false),
    );
  });

  test('modal, expanded: its own content in its modal, before the rail’s', async () => {
    const props: Pick<NavigationRailProps, 'modal' | 'menu' | 'expanded'> = {
      modal: true,
      menu: true,
    };
    const screen = await render(NavigationRail, { props, slots: slots(true) });
    const root = rootOf(screen);
    // It expands after the render: the test renderer moves what it renders into place, which
    // would close the modal.
    await screen.rerender({ ...props, expanded: true });
    await expect
      .poll(() => root.querySelector('.rio-navigation-rail__modal')?.matches(':modal'))
      .toBe(true);
    const rail = api({ ...props, expanded: true }, true, true);
    expect(rail.showsModalContent()).toBe(true);
    expectSkeleton(root, navigationRailSkeleton, rail);
  });
});

describe('RioNavigationRailItem', () => {
  const messages = () => messagesFor('en').navigationRail;
  test.each<[string, NavigationRailItemProps, boolean]>([
    ['a button', { value: 'b', label: 'Sent' }, false],
    ['a link, active, with its active icon', { value: 'a', label: 'Inbox', href: '/inbox' }, true],
    ['with a badge, in a color', { value: 'b', label: 'Sent', badge: 3, color: 'error' }, true],
  ])('%s', async (_, props, activeIcon) => {
    const screen = await render(
      defineComponent(
        () => () =>
          h(NavigationRail, { modelValue: 'a' }, () =>
            h(
              NavigationRailItem,
              { ...props },
              {
                default: () => h('svg', { class: 'outlined' }),
                ...(activeIcon ? { 'active-icon': () => h('svg', { class: 'filled' }) } : {}),
              },
            ),
          ),
      ),
    );
    const root = rootOf(screen).querySelector<HTMLElement>('.rio-navigation-rail__item')!;
    const api = createNavigationRailItem({
      props: () => ({ ...props, locale: 'en-US' }),
      rail: () => ({ isActive: (value) => value === 'a', choose: noop }),
      content: () => ({ activeIcon }),
      messages,
    });
    const skeleton = api.skeleton();
    expect(skeleton).toEqual(navigationRailItemSkeleton(api.isLink() ? 'a' : 'button'));
    expectSkeleton(root, skeleton, api);
    const icon = findPart(root, skeleton, 'icon', api)!;
    expect(icon.querySelector(api.showsActiveIcon() ? '.filled' : '.outlined')).not.toBeNull();
    expect(!!icon.querySelector('.rio-badge')).toBe(api.showsBadge());
    expect(findPart(root, skeleton, 'label', api)!.textContent).toBe(props.label);
  });
});

describe('RioNavigationRailSection', () => {
  test.each<[string, string | undefined]>([
    ['with its header', 'Labels'],
    ['without one', undefined],
  ])('%s', async (_, label) => {
    const screen = await render(
      defineComponent(
        () => () =>
          h(NavigationRail, { expanded: true }, () =>
            h(NavigationRailSection, { label }, () =>
              h(NavigationRailItem, { value: 'a', label: 'A' }, () => h('svg')),
            ),
          ),
      ),
    );
    const root = rootOf(screen).querySelector<HTMLElement>('.rio-navigation-rail__section')!;
    const id = root.querySelector('.rio-navigation-rail__section-label')?.id ?? 'none-label';
    const api = createNavigationRailSection({
      props: () => ({ label }),
      id: id.replace(/-label$/, ''),
    });
    expectSkeleton(root, navigationRailSectionSkeleton, api);
  });
});

describe('the range picker’s calendar', () => {
  test('the weekdays, and the months with their days', async () => {
    const props = {
      start: '2026-08-17',
      end: '2026-09-02',
      focused: '2026-08-17',
      firstMonth: '2026-07',
      lastMonth: '2026-09',
      locale: 'en-US',
      min: '2026-07-10',
    };
    const screen = await render(DateRangeCalendar, { props });
    const api = createRangeCalendar({
      props: () => props,
      onSelect: noop,
      onFocusedChange: noop,
      onMonthsChange: noop,
    });
    const root = rootOf(screen);
    expectSkeleton(root, rangeCalendarSkeleton, api);
    const weekdays = root.querySelector('.rio-date-picker__weekdays')!.children;
    expect(weekdays).toHaveLength(7);
    api.weekdays().forEach((day, i) => {
      expectPart(weekdays[i], 'span', api.parts.weekday(day));
      expect(weekdays[i]!.textContent?.trim()).toBe(api.weekdayText(day));
    });
    const months = root.querySelector('.rio-date-picker__months')!.children;
    expect(months).toHaveLength(api.months().length);
    api.months().forEach((month, i) => {
      const element = months[i]!;
      expectPart(element, 'div', api.parts.month(month));
      const [subhead, grid] = element.children;
      expectPart(subhead, 'div', api.parts.subhead(month));
      expect(subhead!.textContent?.trim()).toBe(api.monthText(month));
      expectPart(grid, 'table', api.parts.grid(month));
      const rows = grid!.querySelectorAll(':scope > tbody > tr');
      expect(rows).toHaveLength(api.weeks(month).length);
      api.weeks(month).forEach((week, w) =>
        week.forEach((date, d) => {
          const cell = rows[w]!.children[d]!;
          expectPart(cell, 'td', api.parts.cell(date, month));
          const day = cell.querySelector('button');
          if (!api.showsDay(date, month)) {
            expect(day, date).toBeNull();
            return;
          }
          expectPart(day, 'button', api.parts.day(date));
          expectPart(day!.firstElementChild, 'span', api.parts.touch());
          expect(day!.textContent?.trim()).toBe(api.dayText(date));
        }),
      );
    });
  });
});

describe('RioDateRangePickerDialog', () => {
  const dialogApi = (
    state: Parameters<typeof createDateRangePickerDialog>[0]['state'],
    id = 'x',
    open = true,
  ) =>
    createDateRangePickerDialog({
      props: () => ({ locale: 'en-US', open }),
      messages: () => messagesFor('en').datePicker,
      state,
      id,
      onChange: noop,
      onOpenChange: noop,
      onStateChange: noop,
    });

  test('closed, it renders nothing inside', async () => {
    const screen = await render(DateRangePickerDialog, { props: { locale: 'en-US' } });
    const api = dialogApi(
      () => initialDateRangePickerState(undefined, undefined, 'en-US'),
      undefined,
      false,
    );
    expectSkeleton(rootOf(screen), dateRangePickerDialogSkeleton, {
      ...api,
      parts: { ...api.parts, root: () => ({ class: api.parts.root().class }) },
    });
  });

  // Mounted with `createApp`, as the date picker's dialog is
  test.each(['calendar', 'input'] as const)('open, in the %s', async (mode) => {
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp(() =>
      h(DateRangePickerDialog, {
        locale: 'en-US',
        open: true,
        start: '2026-08-17',
        end: '2026-08-23',
        initialMode: mode,
      }),
    );
    app.mount(host);
    onTestFinished(() => {
      app.unmount();
      host.remove();
    });
    const root = host.querySelector('dialog')!;
    await vi.waitFor(() => expect(root.open).toBe(true));
    const title = root.querySelector('.rio-date-picker-dialog__title')!.id;
    const api = dialogApi(
      () => ({ ...initialDateRangePickerState('2026-08-17', '2026-08-23', 'en-US'), mode }),
      title.replace(/-title$/, ''),
    );
    expectSkeleton(root, dateRangePickerDialogSkeleton, api);
    // The header: the title, the headline, and the mode button
    const header = root.querySelector('.rio-date-picker-dialog__header')!.children;
    expect(header).toHaveLength(3);
    const [titleElement, headline, modeButton] = header;
    expectPart(titleElement, 'span', api.parts.title());
    expectPart(headline, 'span', api.parts.headline());
    expect(headline!.textContent?.trim()).toBe(api.headline());
    expect(modeButton!.getAttribute('aria-label')).toBe(api.modeButtonLabel());
  });

  test('open, full-screen: the bar, then the rest', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp(() =>
      h(DateRangePickerDialog, {
        locale: 'en-US',
        open: true,
        variant: 'full-screen',
        start: '2026-08-17',
        end: '2026-08-23',
      }),
    );
    app.mount(host);
    onTestFinished(() => {
      app.unmount();
      host.remove();
    });
    const root = host.querySelector('dialog')!;
    await vi.waitFor(() => expect(root.open).toBe(true));
    const title = root.querySelector('.rio-date-picker-dialog__title')!.id;
    const api = createDateRangePickerDialog({
      props: () => ({ locale: 'en-US', open: true, variant: 'full-screen' }),
      messages: () => messagesFor('en').datePicker,
      state: () => initialDateRangePickerState('2026-08-17', '2026-08-23', 'en-US'),
      id: title.replace(/-title$/, ''),
      onChange: noop,
      onOpenChange: noop,
      onStateChange: noop,
    });
    expectSkeleton(root, dateRangePickerDialogSkeleton, api);
    // The bar: the close icon button, then Save
    const [close, save] = root.querySelector('.rio-date-picker-dialog__bar')!.children;
    expect(close!.getAttribute('aria-label')).toBe('Close');
    expect(save!.textContent?.trim()).toBe('Save');
  });
});

/** An element inside a part that holds content, against the attributes core gives it */
const expectPart = (
  element: Element | null | undefined,
  tag: keyof HTMLElementTagNameMap,
  attrs: PartAttrs,
) => {
  expect(element, `${tag}.${attrs.class}`).toBeTruthy();
  expectSkeleton<'part', never>(
    element!,
    { part: 'part', tag, content: true },
    { parts: { part: () => attrs } },
  );
};

/**
 * What the time pickers' scroll fields, mode button, AM and PM, and dial hold, inside the parts the
 * skeleton leaves to content
 */
const expectTimePickerContent = (root: Element, api: TimePickerApi) => {
  const fields = root.querySelector('.rio-time-picker__fields')!;
  if (api.showsScroll()) {
    const [hour, separator, minute] = fields.children;
    expectPart(separator, 'span', api.parts.separator());
    expect(fields.children).toHaveLength(3);
    // Scroll fields, each with the props core gives it
    for (const [element, field] of [
      [hour, 'hour'],
      [minute, 'minute'],
    ] as const) {
      expectPart(
        element,
        'div',
        field === 'hour' ? api.parts.hourField() : api.parts.minuteField(),
      );
      const id = element!.querySelector('[role="option"]')!.id.replace(/-option-\d+$/, '');
      const scroll = createScrollField({
        props: () => api.scrollField(field),
        id,
        onChange: noop,
        onEditingChange: noop,
      });
      expectSkeleton(element!, scrollFieldSkeleton, scroll);
    }
  }
  const toggle = root.querySelector('.rio-time-picker__toggle');
  if (api.showsToggle()) {
    // The mode button, named for the mode it switches to
    const props = { variant: 'standard', label: api.modeButtonLabel() } as const;
    const button = createIconButton({
      props: () => props,
      content: () => ({ selectedIcon: false }),
      onClick: noop,
      onChange: noop,
    });
    expect(toggle!.children).toHaveLength(1);
    expectSkeleton(toggle!.children[0]!, iconButtonSkeleton, button);
  }
  const period = root.querySelector('.rio-time-picker__period');
  if (api.showsPeriod()) {
    for (const button of period!.children) {
      expectPart(button.querySelector(':scope > span'), 'span', api.parts.periodTouch());
    }
  }
  const dial = root.querySelector('.rio-time-picker__dial');
  if (api.showsDial()) {
    const [track, handle, center, ...numbers] = dial!.children;
    expectPart(track, 'span', api.parts.dialTrack());
    expectPart(handle, 'span', api.parts.dialHandle());
    expectPart(center, 'span', api.parts.dialCenter());
    const items = api.dialItems();
    expect(numbers).toHaveLength(items.length);
    items.forEach((item, i) => expectPart(numbers[i], 'button', api.parts.dialItem(item)));
  }
};

const timePicker = (
  variant: 'inline' | 'scroll' | 'dialog',
  props: TimePickerProps,
  state: TimePickerState,
  id = 'time',
) =>
  createTimePicker({
    variant,
    props: () => props,
    messages: () => messagesFor('en').timePicker,
    state: () => state,
    id,
    onChange: noop,
    onOpenChange: noop,
    onStateChange: noop,
  });

describe('RioTimeInput', () => {
  test.each([
    ['12 hours, with AM and PM', 'en-US'],
    ['24 hours', 'de-DE'],
  ])('%s', async (_, locale) => {
    const screen = await render(TimeInput, { props: { locale, modelValue: '19:05' } });
    const twelve = locale === 'en-US';
    const api = timePicker(
      'inline',
      { locale, value: '19:05' },
      {
        ...initialTimePickerState('19:05'),
        mode: 'input',
        hourText: twelve ? '07' : '19',
        minuteText: '05',
      },
    );
    expectSkeleton(rootOf(screen), timePickerSkeleton, api);
    expectTimePickerContent(rootOf(screen), api);
  });

  test('with an error', async () => {
    const screen = await render(TimeInput, { props: { locale: 'en-US', modelValue: '19:05' } });
    await userEvent.fill(screen.getByRole('textbox', { name: 'Hour' }), '13');
    await userEvent.keyboard('{Enter}');
    const alert = await vi.waitFor(() => rootOf(screen).querySelector('[role="alert"]')!);
    const api = timePicker(
      'inline',
      { locale: 'en-US', value: '19:05' },
      {
        ...initialTimePickerState('19:05'),
        mode: 'input',
        hourText: '13',
        minuteText: '05',
        invalid: 'hour',
      },
      alert.id.replace(/-error$/, ''),
    );
    expectSkeleton(rootOf(screen), timePickerSkeleton, api);
    expectTimePickerContent(rootOf(screen), api);
  });
});

describe('RioTimeScroll', () => {
  test.each<[string, string, string | undefined]>([
    ['12 hours, with AM and PM', 'en-US', '19:05'],
    ['24 hours', 'de-DE', '19:05'],
    ['without a time', 'en-US', undefined],
  ])('%s', async (_, locale, value) => {
    const screen = await render(TimeScroll, { props: { locale, modelValue: value } });
    const api = timePicker('scroll', { locale, value }, initialTimePickerState(value));
    expectSkeleton(rootOf(screen), timePickerSkeleton, api);
    expectTimePickerContent(rootOf(screen), api);
  });

  test('switched to the text input', async () => {
    const screen = await render(TimeScroll, { props: { locale: 'en-US', modelValue: '19:05' } });
    await userEvent.click(screen.getByRole('button', { name: 'Toggle input picker' }));
    await vi.waitFor(() => rootOf(screen).querySelector('input')!);
    const api = timePicker(
      'scroll',
      { locale: 'en-US', value: '19:05' },
      { ...initialTimePickerState('19:05'), mode: 'input', hourText: '07', minuteText: '05' },
    );
    expectSkeleton(rootOf(screen), timePickerSkeleton, api);
    expectTimePickerContent(rootOf(screen), api);
  });
});

describe('RioTimePickerDialog', () => {
  test('closed, it renders nothing inside', async () => {
    const screen = await render(TimePickerDialog, { props: { locale: 'en-US' } });
    const api = timePicker(
      'dialog',
      { locale: 'en-US', open: false },
      initialTimePickerState(undefined),
    );
    expectSkeleton(rootOf(screen), timePickerDialogSkeleton, api);
  });

  // Mounted with `createApp`: vitest-browser-vue moves what it renders into place afterwards,
  // which closes a dialog that is open by then.
  test.each<[string, Partial<TimePickerProps>, Partial<TimePickerState>]>([
    ['the dial, on the hours', {}, {}],
    ['the dial, on the minutes', {}, { selection: 'minute' }],
    [
      'the text input, 24 hours, horizontal',
      { hourCycle: 24, layout: 'horizontal', initialMode: 'input' },
      { mode: 'input', hourText: '07', minuteText: '30' },
    ],
    ['the dial, 24 hours', { hourCycle: 24 }, {}],
    ['the scroll fields', { picker: 'scroll' }, {}],
    [
      'the text input, from the scroll fields',
      { picker: 'scroll', initialMode: 'input' },
      { mode: 'input', hourText: '07', minuteText: '30' },
    ],
  ])('open: %s', async (_, props, state) => {
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp(() =>
      h(TimePickerDialog, { locale: 'en-US', modelValue: '07:30', open: true, ...props }),
    );
    app.mount(host);
    onTestFinished(() => {
      app.unmount();
      host.remove();
    });
    const root = host.querySelector('dialog')!;
    await vi.waitFor(() => expect(root.open).toBe(true));
    if (state.selection === 'minute') {
      await userEvent.click(root.querySelector('.rio-time-picker__field[data-field="minute"]')!);
    }
    const api = timePicker(
      'dialog',
      { locale: 'en-US', value: '07:30', open: true, ...props },
      { ...initialTimePickerState('07:30'), hourText: '07', minuteText: '30', ...state },
    );
    expectSkeleton(root, timePickerDialogSkeleton, api);
    expectTimePickerContent(root, api);
  });
});
