import { describe, expect, expectTypeOf, test, vi } from 'vitest';
import {
  selectDefaults,
  createSelect,
  createSelectOption,
  type SelectContent,
  type SelectOptionInfo,
  type SelectProps,
} from './select';

const OPTIONS: SelectOptionInfo[] = [
  { value: 's', label: 'Small' },
  { value: 'm', label: 'Medium' },
  { value: 2, label: 'Large' },
];
const id = 's';

const setup = (props: SelectProps = {}, content?: SelectContent, fieldsetDisabled = false) => {
  const onChange = vi.fn();
  const onOpenChange = vi.fn();
  const select = createSelect({
    props: () => ({ label: 'Size', ...props }),
    options: () => OPTIONS,
    content: content && (() => content),
    id,
    fieldsetDisabled: () => fieldsetDisabled,
    onChange,
    onOpenChange,
  });
  return { select, onChange, onOpenChange };
};

describe('createSelect', () => {
  test('a filled text field root, with its own class, that is empty and closed at first', () => {
    expect(setup().select.parts.root()).toEqual({
      class: 'rio-text-field rio-select',
      'data-variant': 'filled',
      'data-baseline': undefined,
      'data-populated': undefined,
      'data-label': '',
      'data-leading-icon': undefined,
      'data-trailing-icon': '',
      'data-focused': undefined,
      'data-open': undefined,
      'data-error': undefined,
      'data-disabled': undefined,
    });
  });

  test('baselineField: marked on the root, and outlined, it has the outline’s pieces', () => {
    const outlined = setup({ variant: 'outlined', baselineField: true }).select;
    expect(outlined.parts.root()['data-baseline']).toBe('');
    expect(outlined.showsOutline()).toBe(true);
    expect(setup({ baselineField: true }).select.showsOutline()).toBe(false);
    expect(setup({ variant: 'outlined' }).select.showsOutline()).toBe(false);
  });

  test('while open, the field looks focused', () => {
    const root = setup({ open: true }).select.parts.root();
    expect(root['data-open']).toBe('');
    expect(root['data-focused']).toBe('');
  });

  test('the field is a combobox named by the label, which controls the listbox', () => {
    const { parts } = setup({ open: true, required: true, error: true }).select;
    expect(parts.field()).toEqual({
      class: 'rio-text-field__input rio-select__field',
      id: 's-field',
      role: 'combobox',
      tabindex: '0',
      'aria-labelledby': 's-label',
      'aria-haspopup': 'listbox',
      'aria-expanded': 'true',
      'aria-controls': 's-listbox',
      'aria-required': 'true',
      'aria-invalid': 'true',
      'aria-disabled': undefined,
      'aria-describedby': undefined,
    });
    expect(parts.label()).toMatchObject({ id: 's-label' });
    expect(parts.listbox()).toMatchObject({
      id: 's-listbox',
      role: 'listbox',
      'aria-labelledby': 's-label',
    });
  });

  test('without a label, the list takes the name the app gave the field', () => {
    const select = (appName: { label?: string; labelledBy?: string }) =>
      createSelect({
        props: () => ({}),
        options: () => OPTIONS,
        id,
        appName: () => appName,
        onChange: () => {},
        onOpenChange: () => {},
      });
    expect(select({ label: 'Size' }).parts.listbox()).toMatchObject({
      'aria-label': 'Size',
      'aria-labelledby': undefined,
    });
    expect(select({ labelledBy: 'heading' }).parts.listbox()).toMatchObject({
      'aria-label': undefined,
      'aria-labelledby': 'heading',
    });
    // The field keeps the app's own, which `mergePartAttrs` leaves in place.
    expect(select({ labelledBy: 'heading' }).parts.field()['aria-labelledby']).toBeUndefined();
    // With a label, the label names both.
    expect(setup().select.parts.listbox()['aria-label']).toBeUndefined();
  });

  test('disabled: out of the tab order and the form, and it doesn’t open', () => {
    const { select, onOpenChange } = setup({ disabled: true });
    expect(select.blocked()).toBe(true);
    expect(select.parts.root()['data-disabled']).toBe('');
    expect(select.parts.field().tabindex).toBeUndefined();
    expect(select.parts.field()['aria-disabled']).toBe('true');
    expect(select.parts.native().disabled).toBe('');
    select.setOpen(true);
    expect(onOpenChange).not.toHaveBeenCalled();
    select.setOpen(false);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  test('by a fieldset: as disabled, soft-disabled or not, but for what the browser does', () => {
    for (const props of [{}, { softDisabled: true }]) {
      const { select, onOpenChange } = setup(props, undefined, true);
      expect(select.blocked()).toBe(true);
      expect(select.parts.field()).toMatchObject({ tabindex: undefined, 'aria-disabled': 'true' });
      expect(select.parts.native().disabled).toBeUndefined();
      select.setOpen(true);
      expect(onOpenChange).not.toHaveBeenCalled();
    }
    // The stylesheet reads the fieldset by itself, also where this is late.
    expect(setup({}, undefined, true).select.parts.root()['data-disabled']).toBeUndefined();
  });

  test('soft-disabled: doesn’t open, but stays in the tab order and the form', () => {
    const { select, onOpenChange } = setup({ softDisabled: true });
    expect(select.blocked()).toBe(true);
    expect(select.parts.root()['data-disabled']).toBe('');
    expect(select.parts.field().tabindex).toBe('0');
    expect(select.parts.field()['aria-disabled']).toBe('true');
    expect(select.parts.native().disabled).toBeUndefined();
    select.setOpen(true);
    expect(onOpenChange).not.toHaveBeenCalled();
    select.setOpen(false);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    // Disabled as well, it is disabled.
    expect(setup({ disabled: true, softDisabled: true }).select.parts.field().tabindex).toBe(
      undefined,
    );
  });

  test('the container carries the focus ring, which only a soft-disabled select shows', () => {
    expect(setup().select.parts.container().class).toBe(
      'rio-text-field__container rio-focus-ring-target',
    );
  });

  test('shows the selected option’s label', () => {
    const { select } = setup({ selected: 2 });
    expect(select.valueText()).toBe('Large');
    expect(select.parts.root()['data-populated']).toBe('');
  });

  test('multiple: the selected labels in the options’ order, separated by commas', () => {
    const { select } = setup({ multiple: true, selected: [2, 's', 'm'] });
    expect(select.valueText()).toBe('Small, Medium, Large');
    expect(select.selectedLabels()).toEqual(['Small', 'Medium', 'Large']);
    expect(select.parts.listbox()['aria-multiselectable']).toBe('true');
  });

  test('a selected value without an option shows nothing', () => {
    const { select } = setup({ selected: 'x' });
    expect(select.valueText()).toBe('');
    expect(select.parts.root()['data-populated']).toBeUndefined();
    expect(setup({ multiple: true, selected: ['x', 'm'] }).select.valueText()).toBe('Medium');
  });

  test('before its options are known, as in a server render, a selected value moves the label up', () => {
    const before = (selected: SelectProps['selected']) =>
      createSelect({
        props: () => ({ label: 'Size', selected }),
        options: () => [],
        id,
        onChange: vi.fn(),
        onOpenChange: vi.fn(),
      }).parts.root()['data-populated'];
    expect(before('m')).toBe('');
    expect(before(['s'])).toBe('');
    // `''` stands for none, as nothing does.
    for (const none of [undefined, '', null as unknown as string, [], ['']]) {
      expect(before(none)).toBeUndefined();
    }
  });

  test('the field makes room for the label and every option', () => {
    expect(setup().select.sizerTexts()).toEqual(['Size', 'Small', 'Medium', 'Large']);
  });

  test('choosing selects and asks to close; choosing the selected one only closes', () => {
    const { select, onChange, onOpenChange } = setup({ selected: 's' });
    select.choose('m');
    expect(onChange).toHaveBeenCalledWith('m');
    expect(onOpenChange).toHaveBeenCalledWith(false);
    onChange.mockClear();
    select.choose('s');
    expect(onChange).not.toHaveBeenCalled();
  });

  test('multiple: choosing adds or takes out, and the list stays open', () => {
    const { select, onChange, onOpenChange } = setup({ multiple: true, selected: ['s'] });
    select.choose('m');
    expect(onChange).toHaveBeenLastCalledWith(['s', 'm']);
    select.choose('s');
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  test('the native select’s values map back to the options’ own', () => {
    const single = setup({ selected: 's' });
    single.select.nativeChanged(['2']);
    expect(single.onChange).toHaveBeenCalledWith(2);
    single.onChange.mockClear();
    // No option: nothing to report
    single.select.nativeChanged(['']);
    expect(single.onChange).not.toHaveBeenCalled();

    const multiple = setup({ multiple: true });
    multiple.select.nativeChanged(['m', '2']);
    expect(multiple.onChange).toHaveBeenCalledWith(['m', 2]);
  });

  test('the native select carries the form attributes', () => {
    const { select } = setup({ name: 'size', autocomplete: 'off', required: true, multiple: true });
    expect(select.parts.native()).toEqual({
      class: 'rio-select__native',
      'aria-hidden': 'true',
      tabindex: '-1',
      name: 'size',
      autocomplete: 'off',
      multiple: '',
      required: '',
      disabled: undefined,
    });
    expect(select.nativeValue(2)).toBe('2');
  });

  test('the label ends with an asterisk when required', () => {
    expect(setup({ required: true }).select.labelText()).toBe('Size*');
  });

  test('error text replaces the supporting text, as an alert', () => {
    const { select } = setup({ supportingText: 'Pick one', error: true, errorText: 'Required' });
    expect(select.supportingTextNow()).toBe('Required');
    expect(select.showsErrorText()).toBe(true);
    expect(select.parts.supportingText().role).toBe('alert');
    expect(select.parts.field()['aria-describedby']).toBe('s-supporting');
  });

  test('reserveSpace keeps the line below while it is empty, describing nothing', () => {
    const bare = setup({}).select;
    expect([bare.showsSupporting(), bare.showsSupportingText()]).toEqual([false, false]);
    const kept = setup({ reserveSpace: true }).select;
    expect([kept.showsSupporting(), kept.showsSupportingText()]).toEqual([true, false]);
    expect(kept.parts.field()['aria-describedby']).toBeUndefined();
  });

  test('the list takes the menu’s color style and motion', () => {
    expect(setup({ menuVariant: 'vibrant', instant: true }).select.parts.listbox()).toMatchObject({
      class: 'rio-menu rio-select__listbox',
      'data-variant': 'vibrant',
      'data-instant': '',
    });
  });
});

describe('createSelectOption', () => {
  const optionOf = (value: string, disabled = false, selected: string[] = []) => {
    const choose = vi.fn();
    const onClick = vi.fn();
    const option = createSelectOption({
      props: () => ({ value, disabled }),
      select: () => ({ isSelected: (v) => selected.includes(v as string), choose }),
      onClick,
    });
    return { option, choose, onClick };
  };

  test('a menu item’s look, with the option role', () => {
    expect(optionOf('s', false, ['s']).option.parts.root()).toEqual({
      class: 'rio-menu-item rio-state-layer rio-focus-ring rio-select-option',
      type: 'button',
      role: 'option',
      tabindex: '-1',
      'aria-selected': 'true',
      'aria-disabled': undefined,
      'data-selected': 'true',
      'data-focus-ring': 'inner',
    });
  });

  test('its text: the label, or else none', () => {
    const option = (label: string | undefined) =>
      createSelectOption({ props: () => ({ value: 'us', label }), select: () => undefined });
    expect(option('US').labelText()).toBe('US');
    expect(option(undefined).labelText()).toBe('');
  });

  test('a click chooses it', () => {
    const { option, choose, onClick } = optionOf('m');
    const event = { preventDefault: vi.fn() } as unknown as MouseEvent;
    option.handleClick(event);
    expect(onClick).toHaveBeenCalledWith(event);
    expect(choose).toHaveBeenCalledWith('m');
  });

  test('disabled: still focusable, but a click chooses nothing', () => {
    const { option, choose } = optionOf('m', true);
    expect(option.parts.root()['aria-disabled']).toBe('true');
    const event = { preventDefault: vi.fn() } as unknown as MouseEvent;
    option.handleClick(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(choose).not.toHaveBeenCalled();
  });
});

test('the defaults are of the props’ own types, as `variant`', () => {
  expectTypeOf(selectDefaults).toMatchTypeOf<Partial<SelectProps>>();
});
