import { describe, expect, test } from 'vitest';
import { createButton } from '../button/button';
import { createButtonGroup } from '../button-group/button-group';
import { createCheckbox, type CheckboxProps } from '../checkbox/checkbox';
import { createList } from '../list/list';
import { messagesFor } from '../locale/messages';
import { createIconButton } from '../icon-button/icon-button';
import { createSelect } from '../select/select';
import { createSplitButton } from '../split-button/split-button';
import { createTab, createTabs } from '../tabs/tabs';
import { createTextField } from '../text-field/text-field';
import { DENSITIES, densityVars } from './density';

describe('density', () => {
  test('the scale: 0, then -1 to -3', () => {
    expect(DENSITIES).toEqual([0, -1, -2, -3]);
  });

  test('the variable, or none, so the component takes the density around it', () => {
    expect(densityVars(-2)).toEqual({ '--rio-density': '-2' });
    expect(densityVars(0)).toEqual({ '--rio-density': '0' });
    expect(densityVars(undefined)).toEqual({});
  });

  test('a root part writes it after the accent variables', () => {
    const checkbox = (props: CheckboxProps) =>
      createCheckbox({ props: () => props, onChange: () => {} }).parts.root().style;
    expect(checkbox({ density: -1 })).toBe('--rio-density: -1');
    expect(checkbox({ color: 'error', density: -3 })).toMatch(
      /^--rio-accent: var\(--rio-color-error\);.*; --rio-density: -3$/,
    );
    expect(checkbox({})).toBeUndefined();
  });

  test('the buttons write it on their roots, a link too, and a group and a split button on theirs', () => {
    const on = { onClick: () => {}, onChange: () => {} };
    const style = '--rio-density: -2';
    for (const href of [undefined, '/']) {
      const button = createButton({ props: () => ({ density: -2, href }), ...on });
      expect(button.parts.root().style).toBe(style);
      const iconButton = createIconButton({
        props: () => ({ density: -2, label: 'Like', href }),
        ...on,
      });
      expect(iconButton.parts.root().style).toBe(style);
    }
    const group = createButtonGroup({
      props: () => ({ color: 'error', density: -2 }),
      onChange: () => {},
    });
    expect(group.parts.root().style).toMatch(
      /^--rio-accent: var\(--rio-color-error\);.*; --rio-density: -2$/,
    );
    const split = createSplitButton({ props: () => ({ density: -2, menuLabel: 'More' }), ...on });
    expect(split.parts.root().style).toBe(style);
    // Its two buttons inherit it.
    expect(split.parts.leading().style).toBeUndefined();
    expect(split.parts.trailing().style).toBeUndefined();
  });

  test('a button in a group takes the group’s by inheritance: it writes only its own', () => {
    const group = createButtonGroup({ props: () => ({ density: -2 }), onChange: () => {} });
    const button = (density?: -1) =>
      createButton({
        props: () => ({ density }),
        group: () => group,
        onClick: () => {},
        onChange: () => {},
      }).parts.root().style;
    expect(button()).toBeUndefined();
    expect(button(-1)).toBe('--rio-density: -1');
  });

  test('a text field writes it on its root', () => {
    const field = createTextField({
      props: () => ({ density: -2 }),
      id: 'f',
      messages: () => messagesFor('en').textField,
    });
    expect(field.parts.root().style).toBe('--rio-density: -2');
  });

  test('a list writes it on its root, beside its color', () => {
    const list = createList({
      props: () => ({ color: 'error', density: -2 }),
      tabStop: () => undefined,
      onChange: () => {},
    });
    expect(list.parts.root().style).toMatch(
      /^--rio-accent: var\(--rio-color-error\);.*; --rio-density: -2$/,
    );
  });

  test('a select and a tab list write it on their roots; a tab has a touch part', () => {
    const select = createSelect({
      props: () => ({ density: -3 }),
      options: () => [],
      id: 's',
      onChange: () => {},
      onOpenChange: () => {},
    });
    expect(select.parts.root().style).toBe('--rio-density: -3');
    const tabs = createTabs({ props: () => ({ density: -1 }), onChange: () => {} });
    expect(tabs.parts.root().style).toBe('--rio-density: -1');
    const tab = createTab({
      props: () => ({ value: 'a', label: 'Flights' }),
      tabs: () => tabs,
      messages: () => messagesFor('en').tabs,
    });
    expect(tab.parts.touch()).toEqual({
      class: 'rio-tab__touch rio-touch-target',
      'aria-hidden': 'true',
    });
  });
});
