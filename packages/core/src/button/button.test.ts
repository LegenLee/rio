import { describe, expect, test, vi } from 'vitest';
import type { ButtonGroupContext } from '../button-group/button-group';
import {
  BUTTON_LOADING_POSITIONS,
  BUTTON_SIZES,
  createButton,
  type ButtonContent,
  type ButtonIndicatorKind,
  type ButtonProps,
} from './button';

const setup = (props: ButtonProps = {}, content?: ButtonContent) => {
  const onClick = vi.fn();
  const onChange = vi.fn();
  const button = createButton({
    props: () => props,
    content: content && (() => content),
    onClick,
    onChange,
  });
  return { button, onClick, onChange };
};

const click = () => ({ preventDefault: vi.fn() }) as unknown as MouseEvent;

describe('parts', () => {
  test('the root defaults to a small, round, filled push button', () => {
    expect(setup().button.parts.root()).toEqual({
      class: 'rio-button rio-state-layer rio-focus-ring',
      type: 'button',
      disabled: undefined,
      'aria-disabled': undefined,
      'aria-pressed': undefined,
      'data-variant': 'filled',
      'data-size': 'small',
      'data-shape': 'round',
      'data-selected': undefined,
    });
  });

  test('ignores explicitly undefined props', () => {
    expect(setup({ variant: undefined }).button.parts.root()['data-variant']).toBe('filled');
  });

  test('a toggle button reports its state', () => {
    const attrs = setup({ toggle: true, selected: true }).button.parts.root();
    expect(attrs['aria-pressed']).toBe('true');
    expect(attrs['data-selected']).toBe('true');
  });

  test('text buttons never toggle', () => {
    const attrs = setup({ variant: 'text', toggle: true }).button.parts.root();
    expect(attrs['aria-pressed']).toBeUndefined();
    expect(attrs['data-selected']).toBeUndefined();
  });

  test('disabled is native, softDisabled is aria-disabled', () => {
    expect(setup({ disabled: true }).button.parts.root()).toMatchObject({
      disabled: '',
      'aria-disabled': undefined,
    });
    expect(setup({ softDisabled: true }).button.parts.root()).toMatchObject({
      disabled: undefined,
      'aria-disabled': 'true',
    });
  });

  test('the inner parts carry their classes, and only the label is read out', () => {
    const { parts } = setup().button;
    expect(parts.touch()).toEqual({
      class: 'rio-button__touch rio-touch-target',
      'aria-hidden': 'true',
    });
    expect(parts.icon()).toEqual({ class: 'rio-button__icon', 'aria-hidden': 'true' });
    expect(parts.label()).toEqual({ class: 'rio-button__label' });
  });

  test("a color sets the accent variables on the root, as a link's too", () => {
    for (const props of [{ color: 'error' }, { color: 'error', href: '/s' }]) {
      expect(setup(props).button.parts.root().style).toContain(
        '--rio-accent: var(--rio-color-error)',
      );
    }
    expect(setup().button.parts.root().style).toBeUndefined();
  });
});

describe('loading', () => {
  const root = (props: ButtonProps) => setup(props).button.parts.root();

  test('is off by default, `true` is the center, and it goes where it says', () => {
    const position = (props: ButtonProps) => {
      const { button } = setup(props);
      return button.showsLoading() ? button.parts.loading()['data-position'] : undefined;
    };
    expect(position({})).toBeUndefined();
    expect(position({ loading: false })).toBeUndefined();
    expect(position({ loading: undefined })).toBeUndefined();
    expect(position({ loading: true })).toBe('center');
    for (const loading of BUTTON_LOADING_POSITIONS) expect(position({ loading })).toBe(loading);
    expect(setup({ loading: true }).button.parts.loading()).toEqual({
      class: 'rio-button__loading',
      'aria-hidden': 'true',
      'data-position': 'center',
    });
  });

  test('leading, it takes the icon’s place; in the center, the icon stays under it', () => {
    const shown = (loading: ButtonProps['loading'], icon: boolean) =>
      setup({ loading }, { icon }).button.showsIcon();
    expect([shown(false, true), shown('center', true), shown(true, true)]).toEqual([
      true,
      true,
      true,
    ]);
    expect([shown('leading', true), shown('leading', false), shown(true, false)]).toEqual([
      false,
      false,
      false,
    ]);
  });

  test('stops the button as soft-disabled does, but isn’t disabled', () => {
    expect(root({ loading: true })).toMatchObject({
      disabled: undefined,
      'aria-disabled': 'true',
      'data-disabled': undefined,
      'data-loading': '',
    });
    expect(root({ loading: true, href: '/s' })).toMatchObject({
      href: undefined,
      role: 'link',
      'aria-disabled': 'true',
      tabindex: '0',
      'data-disabled': undefined,
      'data-loading': '',
    });
  });

  test.each([{}, { href: '/s' }])('disabled or soft-disabled too, it says so: %o', (link) => {
    for (const off of [{ disabled: true }, { softDisabled: true }]) {
      const { 'data-loading': loading, ...loadingToo } = root({ ...link, ...off, loading: true });
      const { 'data-loading': none, ...alone } = root({ ...link, ...off });
      expect([loading, none]).toEqual(['', undefined]);
      expect(loadingToo).toEqual(alone);
      expect(alone['data-disabled']).toBe('');
    }
    expect(root(link)['data-disabled']).toBeUndefined();
  });

  test('blocks clicks, a toggle’s change, and a link’s and a form’s own action', () => {
    for (const props of [{ toggle: true }, { href: '/s' }, { type: 'submit' }] as const) {
      const { button, onClick, onChange } = setup({ ...props, loading: 'leading' });
      const event = click();
      button.handleClick(event);
      expect(event.preventDefault).toHaveBeenCalledOnce();
      expect(onClick).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
      expect(button.blocked()).toBe(true);
    }
  });

  test('the indicator’s props, by the button’s size and by which it is', () => {
    const sizes = (kind: ButtonIndicatorKind) =>
      BUTTON_SIZES.map((size) => setup({ size }).button.indicator(kind));
    expect(sizes('circular')).toEqual([
      { size: 20, thickness: 3 },
      { size: 20, thickness: 3 },
      { size: 24, thickness: 3 },
      { size: 32, thickness: 4 },
      { size: 40, thickness: 4 },
    ]);
    expect(sizes('morphing')).toEqual([
      { size: 25 },
      { size: 25 },
      { size: 30 },
      { size: 40 },
      { size: 51 },
    ]);
    expect(setup().button.indicator('circular')).toEqual({ size: 20, thickness: 3 });
  });
});

describe('toggleState and blocked', () => {
  test('a toggle’s state, and none for a push button, a text button, or a link', () => {
    const state = (props: ButtonProps) => setup(props).button.toggleState();
    expect([state({ toggle: true }), state({ toggle: true, selected: true })]).toEqual([
      false,
      true,
    ]);
    expect(state({})).toBeUndefined();
    expect(state({ toggle: true, variant: 'text', selected: true })).toBeUndefined();
    expect(state({ toggle: true, href: '#a', selected: true })).toBeUndefined();
  });

  test('blocked when disabled or soft-disabled', () => {
    const blocked = (props: ButtonProps) => setup(props).button.blocked();
    expect([blocked({}), blocked({ disabled: true }), blocked({ softDisabled: true })]).toEqual([
      false,
      true,
      true,
    ]);
  });
});

describe('showsIcon', () => {
  test('follows the content the adapter reports', () => {
    expect(setup({}, { icon: true }).button.showsIcon()).toBe(true);
    expect(setup({}, { icon: false }).button.showsIcon()).toBe(false);
  });

  test('is off without any content', () => {
    expect(setup().button.showsIcon()).toBe(false);
  });
});

describe('handleClick', () => {
  test('passes an enabled click through', () => {
    const { button, onClick, onChange } = setup();
    const event = click();
    button.handleClick(event);
    expect(onClick).toHaveBeenCalledWith(event);
    expect(onChange).not.toHaveBeenCalled();
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  test('flips a toggle button', () => {
    const { button, onChange } = setup({ toggle: true, selected: false });
    button.handleClick(click());
    expect(onChange).toHaveBeenCalledWith(true);
  });

  test("takes a framework's own event, such as React's, and hands the same one back", () => {
    interface SyntheticClick {
      preventDefault(): void;
      nativeEvent: string;
    }
    const onClick = vi.fn<(event: SyntheticClick) => void>();
    const blocked = { softDisabled: false };
    const button = createButton<SyntheticClick>({
      props: () => blocked,
      onClick,
      onChange: () => {},
    });
    const event = { preventDefault: vi.fn(), nativeEvent: 'click' };
    button.handleClick(event);
    expect(onClick).toHaveBeenCalledWith(event);

    blocked.softDisabled = true;
    button.handleClick(event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
  });

  test.each<ButtonProps>([{ disabled: true }, { softDisabled: true }])(
    'blocks the click and its default action when %o',
    (props) => {
      const { button, onClick, onChange } = setup({ ...props, toggle: true });
      const event = click();
      button.handleClick(event);
      expect(onClick).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
      expect(event.preventDefault).toHaveBeenCalled();
    },
  );
});

describe('as a link', () => {
  test('an <a> with the href, and no type', () => {
    const { button } = setup({ href: '/settings' });
    expect(button.isLink()).toBe(true);
    expect(button.parts.root()).toEqual({
      class: 'rio-button rio-state-layer rio-focus-ring',
      href: '/settings',
      role: undefined,
      'aria-disabled': undefined,
      tabindex: undefined,
      'data-variant': 'filled',
      'data-size': 'small',
      'data-shape': 'round',
    });
    expect(setup().button.isLink()).toBe(false);
  });

  test('disabled, it loses the href and takes the link role back', () => {
    expect(setup({ href: '/s', disabled: true }).button.parts.root()).toMatchObject({
      href: undefined,
      role: 'link',
      'aria-disabled': 'true',
      tabindex: undefined,
    });
  });

  test('soft-disabled, it loses the href too but stays focusable', () => {
    expect(setup({ href: '/s', softDisabled: true }).button.parts.root()).toMatchObject({
      href: undefined,
      role: 'link',
      'aria-disabled': 'true',
      tabindex: '0',
    });
    // Both at once is plain disabled.
    expect(
      setup({ href: '/s', disabled: true, softDisabled: true }).button.parts.root().tabindex,
    ).toBeUndefined();
  });

  test('can’t toggle', () => {
    const { button, onClick, onChange } = setup({ href: '/s', toggle: true, selected: true });
    expect(button.parts.root()['aria-pressed']).toBeUndefined();
    expect(button.parts.root()['data-selected']).toBeUndefined();
    const event = click();
    button.handleClick(event);
    expect(onClick).toHaveBeenCalledWith(event);
    expect(onChange).not.toHaveBeenCalled();
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  test('a soft-disabled link’s click is canceled and not reported', () => {
    const { button, onClick } = setup({ href: '/s', softDisabled: true });
    const event = click();
    button.handleClick(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('in a button group', () => {
  /** A group of medium square buttons, with a single selection holding 'b' */
  const group = (over: Partial<ButtonGroupContext> = {}): ButtonGroupContext => ({
    size: () => 'medium',
    shape: () => 'square',
    selection: () => 'single',
    disabled: () => false,
    isSelected: (value) => value === 'b',
    select: vi.fn(),
    ...over,
  });
  const grouped = (props: ButtonProps, context = group()) => {
    const onChange = vi.fn();
    const button = createButton({
      props: () => props,
      group: () => context,
      onClick: () => {},
      onChange,
    });
    return { button, onChange, context };
  };

  test('the group’s size and shape under the button’s own', () => {
    expect(grouped({}).button.parts.root()).toMatchObject({
      'data-size': 'medium',
      'data-shape': 'square',
    });
    expect(grouped({ size: 'large' }).button.parts.root()).toMatchObject({
      'data-size': 'large',
      'data-shape': 'square',
    });
    // The group's size is the indicator's too.
    expect(grouped({}).button.indicator('circular').size).toBe(24);
  });

  test('the group’s disabled over the button’s own', () => {
    const { button } = grouped({}, group({ disabled: () => true }));
    expect(button.parts.root().disabled).toBe('');
    expect(button.parts.root()['data-disabled']).toBe('');
    expect(button.blocked()).toBe(true);
  });

  test('a button with a value is a toggle whose state the group keeps', () => {
    const { button, onChange, context } = grouped({ value: 'a' });
    expect(button.parts.root()['aria-pressed']).toBe('false');
    expect(grouped({ value: 'b' }).button.parts.root()['aria-pressed']).toBe('true');
    button.handleClick(click());
    expect(context.select).toHaveBeenCalledWith('a', true);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('without a value, or in a group without a selection, the button keeps its own state', () => {
    const own = grouped({ toggle: true, selected: false });
    own.button.handleClick(click());
    expect(own.onChange).toHaveBeenCalledWith(true);
    const none = grouped({ value: 'a' }, group({ selection: () => 'none' }));
    expect(none.button.parts.root()['aria-pressed']).toBeUndefined();
  });
});
