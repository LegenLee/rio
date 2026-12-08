import { describe, expect, test } from 'vitest';
import { createCheckbox, type CheckboxProps } from '../checkbox/checkbox';
import { messagesFor } from '../locale/messages';
import { createSelect } from '../select/select';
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

  test('a text field writes it on its root', () => {
    const field = createTextField({
      props: () => ({ density: -2 }),
      ids: { input: 'i', prefix: 'p', suffix: 's', supportingText: 't', counter: 'c' },
      messages: () => messagesFor('en').textField,
    });
    expect(field.parts.root().style).toBe('--rio-density: -2');
  });

  test('a select and a tab list write it on their roots; a tab keeps a 48px touch part', () => {
    const select = createSelect({
      props: () => ({ density: -3 }),
      options: () => [],
      ids: { field: 'f', label: 'l', listbox: 'lb', supportingText: 'st' },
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
