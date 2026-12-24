// The attribute types a component adds to its props with `/* @vue-ignore */` stay out of its
// runtime props, so the attributes still fall through to its element: a runtime prop would take
// them in, and they would reach no element.
import { describe, expect, test } from 'vitest';
import type { Component } from 'vue';
import Button from '../button/Button.vue';
import Card from '../card/Card.vue';
import Checkbox from '../checkbox/Checkbox.vue';
import BaselineAssistChip from '../chip/BaselineAssistChip.vue';
import BaselineFilterChip from '../chip/BaselineFilterChip.vue';
import BaselineInputChip from '../chip/BaselineInputChip.vue';
import BaselineSuggestionChip from '../chip/BaselineSuggestionChip.vue';
import FilterChip from '../chip/FilterChip.vue';
import InputChip from '../chip/InputChip.vue';
import DatePicker from '../date-picker/DatePicker.vue';
import Fab from '../fab/Fab.vue';
import IconButton from '../icon-button/IconButton.vue';
import Icon from '../icon/Icon.vue';
import ListItem from '../list/ListItem.vue';
import SubMenu from '../menu/SubMenu.vue';
import NavigationBarItem from '../navigation-bar/NavigationBarItem.vue';
import NavigationRailItem from '../navigation-rail/NavigationRailItem.vue';
import Radio from '../radio/Radio.vue';
import Search from '../search/Search.vue';
import Select from '../select/Select.vue';
import SideSheet from '../side-sheet/SideSheet.vue';
import Slider from '../slider/Slider.vue';
import SnackbarHost from '../snackbar/SnackbarHost.vue';
import Switch from '../switch/Switch.vue';
import Tab from '../tabs/Tab.vue';
import Tabs from '../tabs/Tabs.vue';
import BaselineTextField from '../text-field/BaselineTextField.vue';
import TextField from '../text-field/TextField.vue';
import Toolbar from '../toolbar/Toolbar.vue';

const COMPONENTS = {
  Button,
  Card,
  Checkbox,
  BaselineAssistChip,
  BaselineFilterChip,
  BaselineInputChip,
  BaselineSuggestionChip,
  BaselineTextField,
  DatePicker,
  Fab,
  FilterChip,
  IconButton,
  Icon,
  InputChip,
  ListItem,
  SubMenu,
  NavigationBarItem,
  NavigationRailItem,
  Radio,
  Search,
  Select,
  SideSheet,
  Slider,
  SnackbarHost,
  Switch,
  Tab,
  Tabs,
  TextField,
  Toolbar,
} as Record<string, Component>;

/** Attributes and listeners from the attribute types that no component declares as its own prop */
const ATTRIBUTES = [
  'id',
  'role',
  'title',
  'tabindex',
  'hidden',
  'aria-label',
  'ariaLabel',
  'onFocus',
  'onBlur',
  'onKeydown',
];

describe.each(Object.entries(COMPONENTS))('Rio%s', (_, component) => {
  test('declares none of the attributes it passes on as a runtime prop', () => {
    const props = (component as { props?: Record<string, unknown> }).props ?? {};
    expect(Object.keys(props).filter((name) => ATTRIBUTES.includes(name))).toEqual([]);
    // It does declare its own, so the check reads real props.
    expect(Object.keys(props).length).toBeGreaterThan(0);
  });
});
