import { describe, expect, test, vi } from 'vitest';
import { createButtonGroup, type ButtonGroupProps } from './button-group';

const setup = (props: ButtonGroupProps = {}) => {
  const onChange = vi.fn();
  const group = createButtonGroup({ props: () => props, onChange });
  return { group, onChange };
};

describe('createButtonGroup', () => {
  test('an overflow menu, only when asked, with the most buttons that show', () => {
    const props: ButtonGroupProps = {};
    const group = createButtonGroup({ props: () => props, onChange: () => {} });
    expect(group.overflow()).toEqual({
      enabled: false,
      maxItems: undefined,
      indicatorVariant: 'filled',
    });
    expect(group.parts.root()['data-overflow']).toBeUndefined();
    Object.assign(props, { overflow: true, maxItems: 2 });
    expect(group.overflow()).toMatchObject({ enabled: true, maxItems: 2 });
    expect(group.parts.root()['data-overflow']).toBe('');
  });
  test('is a group, small, round, and standard by default', () => {
    expect(setup().group.parts.root()).toEqual({
      class: 'rio-button-group',
      role: 'group',
      'data-variant': 'standard',
      'data-size': 'small',
      'data-shape': 'round',
    });
  });

  test('a color sets the accent variables on the root, which its buttons inherit', () => {
    expect(setup({ color: 'error' }).group.parts.root().style).toContain(
      '--rio-accent-container: var(--rio-color-error-container)',
    );
    expect(setup().group.parts.root().style).toBeUndefined();
  });

  test('hands its buttons a size, a shape, and a selection mode, defaults filled in', () => {
    const { group } = setup();
    expect([group.size(), group.shape(), group.selection()]).toEqual(['small', 'round', 'none']);
    const set = setup({ size: 'large', shape: 'square', selection: 'single' }).group;
    expect([set.size(), set.shape(), set.selection()]).toEqual(['large', 'square', 'single']);
    expect([group.disabled(), setup({ disabled: true }).group.disabled()]).toEqual([false, true]);
    expect(setup({ disabled: undefined }).group.disabled()).toBe(false);
  });

  test('keeps no selection unless asked to', () => {
    const { group, onChange } = setup({ selected: 'a' });
    expect(group.isSelected('a')).toBe(false);
    group.select('b', true);
    expect(onChange).not.toHaveBeenCalled();
  });

  describe('single', () => {
    test('selecting a button replaces the previous one', () => {
      const { group, onChange } = setup({ selection: 'single', selected: 'a' });
      expect(group.isSelected('a')).toBe(true);
      group.select('b', true);
      expect(onChange).toHaveBeenCalledWith('b');
    });

    test('the selected button can be turned off', () => {
      const { group, onChange } = setup({ selection: 'single', selected: 'a' });
      group.select('a', false);
      expect(onChange).toHaveBeenCalledWith(undefined);
    });

    test('required keeps it on', () => {
      const { group, onChange } = setup({
        selection: 'single',
        required: true,
        selected: 'a',
      });
      group.select('a', false);
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('multiple', () => {
    test('adds and removes values', () => {
      const { group, onChange } = setup({ selection: 'multiple', selected: ['a'] });
      group.select('b', true);
      expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);
      group.select('a', false);
      expect(onChange).toHaveBeenLastCalledWith([]);
    });

    test('required keeps the last one on', () => {
      const { group, onChange } = setup({
        selection: 'multiple',
        required: true,
        selected: [1, 2],
      });
      group.select(1, false);
      expect(onChange).toHaveBeenLastCalledWith([2]);
      onChange.mockClear();
      const last = setup({ selection: 'multiple', required: true, selected: [2] });
      last.group.select(2, false);
      expect(last.onChange).not.toHaveBeenCalled();
    });

    test('treats a missing model as nothing selected', () => {
      const { group, onChange } = setup({ selection: 'multiple' });
      expect(group.isSelected('a')).toBe(false);
      group.select('a', true);
      expect(onChange).toHaveBeenCalledWith(['a']);
    });
  });

  test('ignores requests that change nothing', () => {
    const { group, onChange } = setup({ selection: 'multiple', selected: ['a'] });
    group.select('a', true);
    group.select('b', false);
    expect(onChange).not.toHaveBeenCalled();
  });
});
