import { describe, expect, test, vi } from 'vitest';
import {
  createRadio,
  createRadioGroup,
  type RadioGroupContext,
  type RadioGroupProps,
  type RadioProps,
} from './radio';

const groupOf = (props: RadioGroupProps = {}) => {
  const onChange = vi.fn();
  return { group: createRadioGroup({ props: () => props, id: 'g', onChange }), onChange };
};

/** A group named `tone`, holding `luna` */
const context = (over: Partial<RadioGroupContext> = {}): RadioGroupContext => ({
  name: () => 'tone',
  disabled: () => false,
  isSelected: (value) => value === 'luna',
  choose: vi.fn(),
  ...over,
});

const setup = (props: RadioProps = {}, group: RadioGroupContext | undefined = context()) =>
  createRadio({ props: () => ({ value: 'luna', ...props }), group: () => group });

describe('createRadioGroup', () => {
  test('a radio group, named by its label', () => {
    expect(groupOf({ label: 'Ringtone' }).group.parts.root()).toEqual({
      class: 'rio-radio-group',
      role: 'radiogroup',
      'aria-label': 'Ringtone',
    });
  });

  test('disables its radio buttons only when asked to', () => {
    expect([groupOf().group.disabled(), groupOf({ disabled: true }).group.disabled()]).toEqual([
      false,
      true,
    ]);
  });

  test('its name: the prop’s, or else one made from its id', () => {
    expect(groupOf().group.name()).toBe('g-radio');
    expect(groupOf({ name: 'tone' }).group.name()).toBe('tone');
  });

  test('choosing another radio button asks to select it; the selected one asks nothing', () => {
    const { group, onChange } = groupOf({ selected: 'luna' });
    expect(group.isSelected('luna')).toBe(true);
    expect(group.selected()).toBe('luna');
    group.choose('luna');
    expect(onChange).not.toHaveBeenCalled();
    group.choose('io');
    expect(onChange).toHaveBeenCalledWith('io');
  });
});

describe('createRadio', () => {
  test('outside a group, no name, so an adapter keeps the app’s, and its own selected', () => {
    const radio = createRadio({ props: () => ({ value: 'luna', selected: true }) });
    expect(radio.parts.input().name).toBeUndefined();
    expect(radio.selected()).toBe(true);
  });

  test('a native radio button with the group’s name and its value', () => {
    const radio = setup();
    expect(radio.parts.root()).toEqual({
      class: 'rio-radio',
      'data-selected': '',
      'data-disabled': undefined,
    });
    expect(radio.parts.input()).toEqual({
      class: 'rio-radio__input',
      type: 'radio',
      name: 'tone',
      value: 'luna',
      disabled: undefined,
      'aria-disabled': undefined,
    });
    expect(radio.parts.icon()).toEqual({ class: 'rio-radio__icon', 'aria-hidden': 'true' });
    expect(radio.blocked()).toBe(false);
  });

  test('in a group, selected as the group says, whatever its own selected', () => {
    expect(setup({ selected: false }).selected()).toBe(true);
    expect(setup({ value: 'io', selected: true }).selected()).toBe(false);
  });

  test('the group’s disabled over its own', () => {
    const radio = setup({}, context({ disabled: () => true }));
    expect(radio.parts.input().disabled).toBe('');
    expect(radio.blocked()).toBe(true);
  });

  test('checked by the person, it is chosen in its group; unchecked, nothing', () => {
    const group = context();
    const radio = setup({ value: 'io' }, group);
    radio.handleChange(false);
    expect(group.choose).not.toHaveBeenCalled();
    radio.handleChange(true);
    expect(group.choose).toHaveBeenCalledWith('io');
  });

  test('in a group, a radio button without a value is an error', () => {
    expect(() => createRadio({ props: () => ({}), group: () => context() })).toThrow(
      'needs a value',
    );
  });

  test('disabled is native; soft-disabled is aria-disabled; both block', () => {
    const disabled = setup({ disabled: true });
    expect(disabled.parts.input()).toMatchObject({ disabled: '', 'aria-disabled': undefined });
    expect(disabled.blocked()).toBe(true);
    const soft = setup({ softDisabled: true });
    expect(soft.parts.input()).toMatchObject({ disabled: undefined, 'aria-disabled': 'true' });
    expect(soft.blocked()).toBe(true);
  });
});
