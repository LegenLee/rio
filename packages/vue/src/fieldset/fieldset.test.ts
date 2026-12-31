// Every form control in a disabled `<fieldset>`: it looks as with `disabled`, takes nothing, and
// stays out of the form, as a native one, and it comes back as the `<fieldset>` is enabled.
import { mdiPlus } from '@mdi/js';
import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test } from 'vitest';
import { server, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import {
  createSSRApp,
  defineComponent,
  h,
  KeepAlive,
  nextTick,
  reactive,
  ref,
  type Component,
  type VNode,
} from 'vue';
import { renderToString } from 'vue/server-renderer';
import * as rio from '../index';
import { forceColors, systemColor } from '../test/forced-colors';
import { NO_SPRINGS, scrollSideways, swipe } from '../test/swipe';

const theme = createThemeVariables({ sourceColor: '#6750a4' });

type Props = Record<string, unknown>;
type Log = (event: string) => void;

const components = rio as unknown as Record<string, Component & { props?: Props }>;
const make = (name: string, props: Props, slots?: unknown) =>
  h(components[name]!, props, slots as never);
const icon = () => h('svg', { viewBox: '0 0 24 24' }, [h('path', { d: mdiPlus })]);
/** Listeners that log what the control asks for */
const logs = (log: Log, ...events: string[]) =>
  Object.fromEntries(
    ['update:modelValue', ...events].map((event) => [
      `on${event[0]!.toUpperCase()}${event.slice(1)}`,
      () => log(event),
    ]),
  );

interface Control {
  /** The components it stands for */
  of: string[];
  /** Renders it, with `disabled` among the props, or not */
  render: (props: Props, log: Log) => VNode;
  /** Whether a form gets its value, under the name `it` */
  submits?: boolean;
  /** What takes the focus in it. Defaults to its first control. */
  focus?: string;
}

const named = { name: 'it' };
const select = (props: Props, log: Log) =>
  make(
    'RioSelect',
    { label: 'Size', modelValue: 'a', ...named, ...logs(log, 'update:open'), ...props },
    () => ['a', 'b'].map((value) => make('RioSelectOption', { value, label: value })),
  );
const FIELD = '[role="combobox"]';
const TEXT = { label: 'Name', modelValue: 'Ada', ...named };
const LIST_BOX = '.rio-scroll-field';

const CONTROLS: Record<string, Control> = {
  'a checkbox': {
    of: ['RioCheckbox'],
    render: (props, log) =>
      make('RioCheckbox', {
        'aria-label': 'It',
        modelValue: true,
        ...named,
        ...logs(log),
        ...props,
      }),
    submits: true,
  },
  'a checkbox that is off, in error': {
    of: ['RioCheckbox'],
    render: (props, log) =>
      make('RioCheckbox', { 'aria-label': 'It', error: true, ...logs(log), ...props }),
  },
  'radio buttons': {
    of: ['RioRadio', 'RioRadioGroup'],
    render: (props, log) =>
      make(
        'RioRadioGroup',
        { label: 'It', modelValue: 'a', ...named, ...logs(log), ...props },
        () => ['a', 'b'].map((value) => make('RioRadio', { value, 'aria-label': value })),
      ),
    submits: true,
  },
  'a switch': {
    of: ['RioSwitch'],
    render: (props, log) =>
      make('RioSwitch', { 'aria-label': 'It', modelValue: true, ...named, ...logs(log), ...props }),
    submits: true,
  },
  'a switch that is off': {
    of: ['RioSwitch'],
    render: (props, log) => make('RioSwitch', { 'aria-label': 'It', ...logs(log), ...props }),
  },
  'a slider': {
    of: ['RioSlider'],
    render: (props, log) =>
      make('RioSlider', {
        'aria-label': 'It',
        modelValue: 30,
        style: 'inline-size: 200px',
        ...named,
        ...logs(log),
        ...props,
      }),
    submits: true,
  },
  'a range slider': {
    of: ['RioRangeSlider'],
    render: (props, log) =>
      make('RioRangeSlider', {
        'aria-label': 'It',
        modelValue: [20, 70],
        style: 'inline-size: 200px',
        ...named,
        ...logs(log),
        ...props,
      }),
    submits: true,
  },
  'filter chips': {
    of: ['RioFilterChip', 'RioChipSet'],
    render: (props, log) =>
      make(
        'RioChipSet',
        { label: 'It', selection: 'multiple', modelValue: ['a'], ...logs(log) },
        () => ['a', 'b'].map((value) => make('RioFilterChip', { value, ...props }, () => value)),
      ),
  },
  'a baseline filter chip to remove': {
    of: ['RioBaselineFilterChip'],
    render: (props, log) =>
      make(
        'RioBaselineFilterChip',
        { modelValue: true, removable: true, ...logs(log, 'remove'), ...props },
        () => 'It',
      ),
  },
  'an input chip': {
    of: ['RioInputChip'],
    render: (props, log) =>
      make('RioInputChip', { ...logs(log, 'click', 'remove'), ...props }, () => 'It'),
  },
  'a baseline input chip that only removes': {
    of: ['RioBaselineInputChip'],
    render: (props, log) =>
      make(
        'RioBaselineInputChip',
        { removeOnly: true, ...logs(log, 'remove'), ...props },
        () => 'It',
      ),
  },
  'a baseline assist chip': {
    of: ['RioBaselineAssistChip'],
    render: (props, log) =>
      make(
        'RioBaselineAssistChip',
        { onClick: () => log('click'), ...props },
        {
          default: () => 'It',
          icon,
        },
      ),
  },
  'an elevated baseline suggestion chip': {
    of: ['RioBaselineSuggestionChip'],
    render: (props, log) =>
      make(
        'RioBaselineSuggestionChip',
        { elevated: true, onClick: () => log('click'), ...props },
        () => 'It',
      ),
  },
  'a text field': {
    of: ['RioTextField'],
    render: (props, log) =>
      make(
        'RioTextField',
        { ...TEXT, supportingText: 'As written', ...logs(log), ...props },
        {
          'leading-icon': icon,
        },
      ),
    submits: true,
  },
  'an outlined text area in error': {
    of: ['RioTextField'],
    render: (props, log) =>
      make('RioTextField', {
        ...TEXT,
        variant: 'outlined',
        multiline: true,
        error: true,
        errorText: 'Too short',
        ...logs(log),
        ...props,
      }),
    submits: true,
  },
  'a baseline text field': {
    of: ['RioBaselineTextField'],
    render: (props, log) => make('RioBaselineTextField', { ...TEXT, ...logs(log), ...props }),
    submits: true,
  },
  'an outlined baseline text field in error': {
    of: ['RioBaselineTextField'],
    render: (props, log) =>
      make('RioBaselineTextField', {
        ...TEXT,
        variant: 'outlined',
        error: true,
        ...logs(log),
        ...props,
      }),
    submits: true,
  },
  'a select': { of: ['RioSelect'], render: select, submits: true, focus: FIELD },
  'an outlined baseline select in error': {
    of: ['RioSelect'],
    render: (props, log) =>
      select({ variant: 'outlined', baselineField: true, error: true, ...props }, log),
    submits: true,
    focus: FIELD,
  },
  'a search': {
    of: ['RioSearch'],
    render: (props, log) =>
      make(
        'RioSearch',
        { placeholder: 'Find', modelValue: 'Ada', ...logs(log, 'update:open'), ...props },
        { 'leading-icon': icon },
      ),
  },
  'a scroll field': {
    of: ['RioScrollField'],
    render: (props, log) =>
      make('RioScrollField', {
        label: 'It',
        modelValue: 5,
        max: 20,
        ...named,
        ...logs(log, 'update:editing'),
        ...props,
      }),
    submits: true,
    focus: LIST_BOX,
  },
  'a scroll field without a name, its value incorrect': {
    of: ['RioScrollField'],
    render: (props, log) =>
      make('RioScrollField', {
        label: 'It',
        modelValue: 5,
        max: 20,
        invalid: true,
        ...logs(log, 'update:editing'),
        ...props,
      }),
    focus: LIST_BOX,
  },
  'a date picker': {
    of: ['RioDatePicker'],
    render: (props, log) =>
      make('RioDatePicker', {
        label: 'It',
        locale: 'en-US',
        modelValue: '2026-11-27',
        ...named,
        ...logs(log, 'update:open'),
        ...props,
      }),
    submits: true,
  },
  tabs: {
    of: ['RioTabs', 'RioTab', 'RioTabGroup'],
    render: (props, log) =>
      make('RioTabs', { label: 'It', modelValue: 'a', ...logs(log) }, () =>
        ['a', 'b'].map((value) => make('RioTab', { value, label: value, ...props })),
      ),
  },
  'a list item that is a button': {
    of: ['RioListItem'],
    render: (props, log) =>
      make('RioList', { label: 'It' }, () =>
        make(
          'RioListItem',
          { onClick: () => log('click'), ...props },
          { default: () => 'It', supporting: () => 'Text', leading: icon, trailing: () => '3' },
        ),
      ),
  },
  'a button': {
    of: ['RioButton'],
    render: (props, log) =>
      make('RioButton', { onClick: () => log('click'), ...props }, () => 'It'),
  },
  'an icon button': {
    of: ['RioIconButton'],
    render: (props, log) =>
      make('RioIconButton', { label: 'It', onClick: () => log('click'), ...props }, icon),
  },
  'a split button': {
    of: ['RioSplitButton'],
    render: (props, log) =>
      make(
        'RioSplitButton',
        { menuLabel: 'More', onClick: () => log('click'), ...logs(log, 'update:open'), ...props },
        () => 'It',
      ),
  },
  'a button group': {
    of: ['RioButtonGroup'],
    render: (props, log) =>
      make(
        'RioButtonGroup',
        { label: 'It', selection: 'single', modelValue: 'a', ...logs(log), ...props },
        () => ['a', 'b'].map((value) => make('RioButton', { value }, () => value)),
      ),
  },
  'a time input': {
    of: ['RioTimeInput'],
    render: (props, log) =>
      make('RioTimeInput', { locale: 'en-US', modelValue: '10:20', ...logs(log), ...props }),
  },
  'a time scroll': {
    of: ['RioTimeScroll'],
    render: (props, log) =>
      make(
        'RioTimeScroll',
        { locale: 'en-US', modelValue: '10:20', ...logs(log), ...props },
        { 'keyboard-icon': icon },
      ),
    focus: LIST_BOX,
  },
};

/** What a `<fieldset>` leaves as it is, with the reason */
const LEFT: Record<string, string> = {
  RioCard: 'a link or a pressable <div>, which HTML leaves on',
  RioCarouselItem: 'as a card',
  RioList: 'options, each an <li>, which HTML leaves on; its buttons are RioListItem’s',
  RioNavigationBar: 'the app’s navigation, not in a form',
  RioNavigationBarItem: 'as the bar',
  RioNavigationRail: 'as the bar',
  RioNavigationRailItem: 'as the bar',
  RioFab: 'the spec gives it no disabled look',
  RioFabMenu: 'as the FAB',
  RioFabMenuItem: 'as the FAB',
  RioMenu: 'the button that opens it is disabled',
  RioMenuItem: 'the button that opens the menu is disabled',
  RioSubMenu: 'as a menu item',
  RioOverflowItem: 'the button that opens the menu is disabled',
  RioSelectOption: 'the select doesn’t open',
  RioDatePickerDialog:
    'the button that opens it is disabled, and one that is open stays, as a native <dialog>',
  RioDateRangePickerDialog: 'as the date picker’s dialog',
  RioTimePickerDialog: 'as the date picker’s dialog',
};

test('each component with a `disabled` or a value is here, or left as it is for a reason', () => {
  const asks = Object.entries(components)
    .filter(([name, { props }]) => name.startsWith('Rio') && !!props)
    .filter(([, { props }]) => 'disabled' in props! || 'modelValue' in props!)
    .map(([name]) => name);
  expect(asks.length).toBeGreaterThan(30);
  const covered = new Set(Object.values(CONTROLS).flatMap((control) => control.of));
  expect(asks.filter((name) => !covered.has(name) && !(name in LEFT))).toEqual([]);
  expect(Object.keys(LEFT).filter((name) => covered.has(name) || !components[name])).toEqual([]);
});

interface State {
  /** The `<fieldset>`'s */
  fieldset: boolean;
  /** The control's own */
  props: Props;
}

/** The control in a `<fieldset>` of a form, with what it asks for */
const setup = async (
  control: Pick<Control, 'render'>,
  { fieldset = false, props = {} }: Partial<State> = {},
) => {
  const state = reactive<State>({ fieldset, props });
  const asked: string[] = [];
  // Enter in a text field submits the form it is in.
  const onSubmit = (event: Event) => event.preventDefault();
  const screen = await render(
    defineComponent(
      () => () =>
        h('form', { style: { ...theme, padding: '24px' }, onSubmit }, [
          h('fieldset', { disabled: state.fieldset, style: 'border: 0; padding: 0; margin: 0' }, [
            control.render(state.props, (event) => asked.push(event)),
          ]),
        ]),
    ),
  );
  const form = screen.container.querySelector('form')!;
  const root = form.querySelector('fieldset')!.firstElementChild as HTMLElement;
  return { screen, state, asked, form, root };
};

const FOCUSABLE = 'input:not([type="hidden"]), textarea, button';
const focusableIn = (root: Element, control: Control) =>
  root.querySelector<HTMLElement>(control.focus ?? FOCUSABLE) ??
  // The root itself, as a chip's or a button's
  (root as HTMLElement);

/** No transition is under way as the colors are read. */
const withoutTransitions = () => {
  const style = document.createElement('style');
  style.textContent = '*, *::before, *::after { transition: none !important; }';
  document.head.append(style);
  onTestFinished(() => style.remove());
};

const LOOK = [
  'background-color',
  'border-block-end-color',
  'border-block-end-width',
  'border-block-start-color',
  'box-shadow',
  'caret-color',
  'color',
  'cursor',
  'fill',
  'font-weight',
  'height',
  'opacity',
  'outline-color',
  'overflow-y',
  'width',
];

/** A property as it is drawn: a border without a width has no color. */
const drawnWith = (style: CSSStyleDeclaration, name: string) =>
  name.startsWith('border') && style.getPropertyValue(name.replace('color', 'width')) === '0px'
    ? 'none'
    : style.getPropertyValue(name);

/** What each element that shows, and its `::before` and `::after`, are drawn with */
const lookOf = (root: Element) =>
  [root, ...root.querySelectorAll('*')].flatMap((element, i) => {
    // As what is in a closed list or a search's view
    if (!element.checkVisibility()) return [];
    return [undefined, '::before', '::after'].map((pseudo) => {
      const style = getComputedStyle(element, pseudo);
      const name = `${i} ${element.localName}.${element.classList[0]}${pseudo ?? ''}`;
      return `${name} ${LOOK.map((name) => `${name}: ${drawnWith(style, name)}`).join('; ')}`;
    });
  });

/** A closed overlay, inert at once, though it is still drawn until its closing motion ends */
const CLOSED = 'dialog:not([open]), [popover]:not(:popover-open)';

/** A press, a drag, a wheel, and keys on each thing in it that might take one */
const use = async (root: HTMLElement) => {
  const usable = `${FOCUSABLE}, ${FIELD}, ${LIST_BOX}`;
  const targets = [root, ...root.querySelectorAll<HTMLElement>(usable)].filter((element) =>
    element.matches(usable),
  );
  for (const target of targets.slice(0, 3)) {
    // Escape closed it after the target before, as a search's view. It has a size while it fades,
    // but no pointer or key reaches it, and it may be gone by the click.
    if (target.closest(CLOSED)) continue;
    const { left, top, width, height } = target.getBoundingClientRect();
    if (!width) continue;
    const at = { x: left + width * 0.8, y: top + height / 2 };
    // What a pointer reaches there, as a slider's root over its input
    const reached = document.elementFromPoint(at.x, at.y) ?? target;
    const pointer = (type: string, x: number) =>
      reached.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          isPrimary: true,
          pointerId: 5,
          pointerType: 'mouse',
          buttons: type === 'pointerup' ? 0 : 1,
          clientX: x,
          clientY: at.y,
        }),
      );
    pointer('pointerdown', at.x);
    pointer('pointermove', at.x - 40);
    pointer('pointerup', at.x - 40);
    reached.dispatchEvent(
      new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: 120 }),
    );
    await userEvent.click(target, { force: true, position: { x: width * 0.8, y: height / 2 } });
    target.focus();
    await userEvent.keyboard('{ArrowDown}x{Enter}{Escape}');
  }
};

describe.each(Object.entries(CONTROLS))('%s', (_, control) => {
  test('takes nothing, submits nothing, and has no focus, until the fieldset is enabled', async () => {
    const { state, asked, form, root } = await setup(control, { fieldset: true });
    const target = focusableIn(root, control);
    target.focus();
    expect(document.activeElement).not.toBe(target);
    await use(root);
    expect(asked).toEqual([]);
    expect(target.matches(':focus')).toBe(false);
    expect([...new FormData(form)]).toEqual([]);

    state.fieldset = false;
    await nextTick();
    target.focus();
    expect(document.activeElement).toBe(target);
    await nextTick();
    expect(document.activeElement).toBe(target);
    expect(new FormData(form).has('it')).toBe(!!control.submits);
    // The same use gets somewhere now, so it would have shown before.
    await use(root);
    expect(asked).not.toEqual([]);
  });

  test('is drawn at once, without a transition', async () => {
    const { root } = await setup(control, { fieldset: true });
    const running = root.getAnimations({ subtree: true });
    expect(running.filter((animation) => animation instanceof CSSTransition)).toEqual([]);
  });
});

describe('looks', () => {
  test.each(Object.entries(CONTROLS))('%s, as with `disabled`, and back', async (_, control) => {
    withoutTransitions();
    const { state, root } = await setup(control);
    const enabled = lookOf(root);
    state.props = { disabled: true };
    await nextTick();
    const disabled = lookOf(root);
    expect(disabled).not.toEqual(enabled);
    state.props = {};
    state.fieldset = true;
    await nextTick();
    expect(lookOf(root)).toEqual(disabled);
    // Once core knows of it too, nothing more changes.
    await nextTick();
    await nextTick();
    expect(lookOf(root)).toEqual(disabled);
    state.fieldset = false;
    await nextTick();
    expect(lookOf(root)).toEqual(enabled);
  });

  test.skipIf(server.browser !== 'chromium').each(Object.entries(CONTROLS))(
    '%s, in forced colors mode too, and unlike an enabled one',
    async (_, control) => {
      withoutTransitions();
      await forceColors();
      const { state, root } = await setup(control);
      const colors = () => lookOf(root).map((line) => line.replace(/ cursor: [^;]*;/g, ''));
      const enabled = colors();
      state.props = { disabled: true };
      await nextTick();
      const disabled = colors();
      expect(disabled).not.toEqual(enabled);
      state.props = {};
      state.fieldset = true;
      await nextTick();
      expect(colors()).toEqual(disabled);
    },
  );
});

describe('a control that opens something', () => {
  const KINDS = {
    'a select': CONTROLS['a select']!,
    'a docked date picker': CONTROLS['a date picker']!,
    'a modal date picker': {
      render: (props: Props, log: Log) =>
        CONTROLS['a date picker']!.render({ variant: 'modal', ...props }, log),
    },
  };
  const shown = (root: Element) =>
    !!root.querySelector(
      '.rio-select__listbox:popover-open, .rio-date-picker__menu:popover-open',
    ) || !!root.querySelector('dialog:modal');

  describe.each(Object.entries(KINDS))('%s', (_, control) => {
    /** Its field's edge, over the input, which the browser disables, but not what is around it */
    const pressEdge = async (root: Element) => {
      const field = root.querySelector('.rio-text-field__container')!;
      await userEvent.click(field, { force: true, position: { x: 3, y: 28 } });
    };

    test('a press on its edge opens it only while the fieldset is on', async () => {
      const { root, state } = await setup(control, { fieldset: true });
      await pressEdge(root);
      expect(shown(root)).toBe(false);
      state.fieldset = false;
      await nextTick();
      await pressEdge(root);
      await expect.poll(() => shown(root)).toBe(true);
    });

    test.each([
      ['the fieldset', { fieldset: true }],
      ['its own prop', { props: { disabled: true } }],
    ])('open, it closes as %s disables it, and stays closed', async (_, change) => {
      const { root, state, asked } = await setup(control);
      await pressEdge(root);
      await expect.poll(() => shown(root)).toBe(true);
      Object.assign(state, change);
      await expect.poll(() => shown(root)).toBe(false);
      expect(asked).toEqual(['update:open', 'update:open']);
      Object.assign(state, { fieldset: false, props: {} });
      await nextTick();
      await nextTick();
      expect(shown(root)).toBe(false);
    });

    test('the app can’t open it in a disabled fieldset, from the start or later', async () => {
      const open = ref(true);
      const told: boolean[] = [];
      const follow = (next: boolean) => {
        told.push(next);
        open.value = next;
      };
      const { root, state } = await setup(
        {
          render: (_, log) => control.render({ open: open.value, 'onUpdate:open': follow }, log),
        },
        { fieldset: true },
      );
      await expect.poll(() => told).toEqual([false]);
      open.value = true;
      await expect.poll(() => told).toEqual([false, false]);
      expect(shown(root)).toBe(false);
      state.fieldset = false;
      open.value = true;
      await expect.poll(() => shown(root)).toBe(true);
    });
  });

  // The buttons in it are on, unlike in a disabled `<fieldset>`, which disables each of them.
  test.each(['docked', 'modal'] as const)(
    'a %s date picker with `disabled` stays open as the app opens it, until a fieldset disables it',
    async (kind) => {
      const { root, state, asked } = await setup(KINDS[`a ${kind} date picker`], {
        props: { disabled: true },
      });
      state.props = { disabled: true, open: true };
      await expect.poll(() => shown(root)).toBe(true);
      await nextTick();
      expect(asked).toEqual([]);
      state.fieldset = true;
      await expect.poll(() => asked).toEqual(['update:open']);
    },
  );
});

describe('a control whose focus core gives', () => {
  const KINDS = [
    ['a select', CONTROLS['a select']!],
    ['a scroll field', CONTROLS['a scroll field']!],
  ] as const;

  describe.each(KINDS)('%s', (_, control) => {
    test('soft-disabled, it takes no focus in a disabled fieldset either', async () => {
      const { root, state } = await setup(control, { props: { softDisabled: true } });
      const target = focusableIn(root, control);
      target.focus();
      expect(document.activeElement).toBe(target);
      target.blur();
      state.fieldset = true;
      await nextTick();
      target.focus();
      expect(document.activeElement).not.toBe(target);
    });

    test('with `disabled` too, enabling the fieldset alone gives it no focus', async () => {
      const { root, state } = await setup(control, { fieldset: true, props: { disabled: true } });
      const target = focusableIn(root, control);
      state.fieldset = false;
      await nextTick();
      expect(target.hasAttribute('tabindex')).toBe(false);
      await nextTick();
      expect(target.hasAttribute('tabindex')).toBe(false);
    });

    test('the app’s own `tabindex` stays as the fieldset comes and goes', async () => {
      const { root, state } = await setup(control, { props: { tabindex: '-1' } });
      const target = focusableIn(root, control);
      const before = target.getAttribute('tabindex');
      for (const fieldset of [true, false]) {
        state.fieldset = fieldset;
        await nextTick();
        await nextTick();
      }
      expect(target.getAttribute('tabindex')).toBe(before);
    });

    test('in the first legend of the disabled fieldset, it stays on, as a native control', async () => {
      const inLegend: Pick<Control, 'render'> = {
        render: (props, log) =>
          h('div', [
            h('fieldset', { disabled: props.off }, [
              h('legend', [control.render({}, log)]),
              control.render({ class: 'below' }, log),
            ]),
          ]),
      };
      const { root, state } = await setup(inLegend, { props: { off: true } });
      const [above, below] = [...root.querySelectorAll<HTMLElement>(control.focus!)];
      above!.focus();
      expect(document.activeElement).toBe(above);
      below!.focus();
      expect(document.activeElement).not.toBe(below);
      state.props = { off: false };
      await nextTick();
      below!.focus();
      expect(document.activeElement).toBe(below);
    });
  });

  test('a scroll field that is being edited gets no `tabindex` back', async () => {
    const { root, state } = await setup(CONTROLS['a scroll field']!, { props: { editing: true } });
    expect(root.querySelector('.rio-scroll-field__input')).not.toBeNull();
    for (const fieldset of [true, false]) {
      state.fieldset = fieldset;
      await nextTick();
      expect(root.hasAttribute('tabindex')).toBe(false);
    }
  });
});

describe('moved into a disabled fieldset after it mounted', () => {
  /** The control, moved by hand, as a `<Teleport>` moves it */
  const moved = async (control: Control) => {
    const { root, asked } = await setup(control);
    const off = document.createElement('fieldset');
    off.disabled = true;
    const place = root.parentElement!;
    place.after(off);
    off.append(root);
    onTestFinished(() => {
      place.append(root);
      off.remove();
    });
    return { root, asked, target: focusableIn(root, control) };
  };
  const click = (element: Element) =>
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }));
  const press = (element: Element, key: string) =>
    element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

  test('a select doesn’t open by a key, nor by a click without a press', async () => {
    for (const act of [click, (element: Element) => press(element, 'ArrowDown')]) {
      const { asked, target } = await moved(CONTROLS['a select']!);
      act(target);
      expect(asked).toEqual([]);
    }
  });

  test('a scroll field stays by a key, a wheel, and a click without a press', async () => {
    const wheel = (element: Element) =>
      element.dispatchEvent(
        new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: 120 }),
      );
    for (const act of [
      (root: Element) => press(root, 'ArrowDown'),
      (root: Element) => wheel(root.querySelector('.rio-scroll-field__viewport')!),
      (root: Element) => click(root.querySelectorAll('.rio-scroll-field__item')[8]!),
    ]) {
      const { root, asked } = await moved(CONTROLS['a scroll field']!);
      act(root);
      expect(asked).toEqual([]);
    }
  });

  test('a date picker doesn’t open by a press on its edge', async () => {
    const { root, asked } = await moved(CONTROLS['a date picker']!);
    const field = root.querySelector('.rio-text-field__container')!;
    await userEvent.click(field, { force: true, position: { x: 3, y: 28 } });
    expect(asked).toEqual([]);
  });
});

describe('put away by a `<KeepAlive>`, as another tab shows', () => {
  test.each([
    ['a select', FIELD],
    ['a scroll field', LIST_BOX],
  ])('%s comes back as its fieldset is by then', async (name, focus) => {
    const Kept = defineComponent(() => () => CONTROLS[name]!.render({}, () => {}));
    const { form, state } = await setup({
      render: ({ away }) => h(KeepAlive, () => (away ? h('p', 'Another') : h(Kept))),
    });
    const control = form.querySelector<HTMLElement>(focus)!;
    for (const fieldset of [true, false]) {
      state.props = { away: true };
      await nextTick();
      expect(control.isConnected).toBe(false);
      state.fieldset = fieldset;
      await nextTick();
      state.props = {};
      await nextTick();
      expect(form.querySelector(focus)).toBe(control);
      control.focus();
      expect(document.activeElement === control).toBe(!fieldset);
      expect(control.getAttribute('aria-disabled')).toBe(fieldset ? 'true' : null);
    }
  });
});

describe('list items', () => {
  test.each(['reveal', 'reveal-dismiss'])(
    'a button item with `swipe="%s"` swipes only while the fieldset is on',
    async (mode) => {
      const { root, state, asked } = await setup({
        render: (_, log) =>
          make('RioList', { label: 'It', style: { inlineSize: '300px', ...NO_SPRINGS } }, () =>
            make(
              'RioListItem',
              { swipe: mode, onClick: () => {}, ...logs(log, 'update:revealed', 'dismiss') },
              { default: () => 'It', 'swipe-end': () => make('RioButton', {}, () => 'Delete') },
            ),
          ),
      });
      const item = root.querySelector('.rio-list-item')!;
      state.fieldset = true;
      await nextTick();
      await swipe(item, -120);
      await scrollSideways(item, 120);
      expect(asked).toEqual([]);
      state.fieldset = false;
      await nextTick();
      await swipe(item, -120);
      await expect.poll(() => asked).toEqual(['update:revealed']);
    },
  );

  test.each(['checkbox', 'switch', 'radio'])(
    'an option stays on, as HTML has it, and the %s it draws looks so',
    async (control) => {
      withoutTransitions();
      const { root, state, asked } = await setup({
        render: (_, log) =>
          make(
            'RioList',
            {
              label: 'It',
              selection: control === 'radio' ? 'single' : 'multiple',
              control,
              modelValue: control === 'radio' ? 'a' : ['a'],
              ...logs(log),
            },
            () => ['a', 'b'].map((value) => make('RioListItem', { value }, () => value)),
          ),
      });
      // Not its native input, which is invisible, and which the browser disables all the same
      const drawn = () => lookOf(root).filter((line) => !line.includes(' input.'));
      const enabled = drawn();
      state.fieldset = true;
      await nextTick();
      expect(root.querySelector('input:disabled')).not.toBeNull();
      expect(drawn()).toEqual(enabled);
      await userEvent.click(root.querySelectorAll('[role="option"]')[1]!);
      expect(asked).toEqual(['update:modelValue']);
    },
  );
});

describe('the time inputs, disabled', () => {
  const FADED = 'color(srgb 0.203922 0.192157 0.227451 / 0.38)';

  test('the text input, AM, and PM fade, in error or not', async () => {
    withoutTransitions();
    const { root, state } = await setup(CONTROLS['a time input']!);
    const color = (selector: string, property = 'color') =>
      getComputedStyle(root.querySelector(selector)!).getPropertyValue(property);
    const hour = root.querySelector('input')!;
    await userEvent.fill(hour, '99');
    hour.blur();
    await expect.element(hour).toHaveAttribute('aria-invalid', 'true');
    const error = color('input', 'border-top-color');
    expect(error).toBe(color('.rio-time-picker__error'));
    state.fieldset = true;
    await nextTick();
    for (const part of ['input', 'separator', 'label', 'error', 'period-button']) {
      const selector = part === 'input' ? 'input' : `.rio-time-picker__${part}`;
      expect(color(selector), part).toBe(FADED);
    }
    expect(color('input', 'border-top-color')).toBe(FADED);
    expect(color('.rio-time-picker__unit:last-child input', 'border-top-color')).toBe(
      'rgba(0, 0, 0, 0)',
    );
    expect(color('input', 'cursor')).toBe('default');
    // The selected one's container, as a disabled button's
    expect(color('.rio-time-picker__period-button[data-selected]', 'background-color')).toBe(
      'color(srgb 0.203922 0.192157 0.227451 / 0.1)',
    );
    state.fieldset = false;
    await nextTick();
    expect(color('input', 'border-top-color')).toBe(error);
  });

  test('on a 24-hour clock, the scroll fields fade with their separator', async () => {
    withoutTransitions();
    const { root } = await setup(
      { render: () => make('RioTimeScroll', { modelValue: '10:20', hourCycle: 24 }) },
      { fieldset: true },
    );
    expect(getComputedStyle(root.querySelector('.rio-time-picker__separator')!).color).toBe(FADED);
    expect(getComputedStyle(root.querySelector('.rio-scroll-field__item')!).opacity).toBe('0.38');
  });
});

test.skipIf(server.browser !== 'chromium')(
  'in forced colors mode, a time input’s texts and edges are GrayText, and the chosen half’s fill',
  async () => {
    withoutTransitions();
    await forceColors();
    const { root } = await setup(CONTROLS['a time input']!, { fieldset: true });
    const gray = systemColor('GrayText');
    const parts = ['field', 'separator', 'label', 'period-button:not([data-selected])'];
    for (const part of parts) {
      const style = getComputedStyle(root.querySelector(`.rio-time-picker__${part}`)!);
      expect(style.color, part).toBe(gray);
      if (part === 'field') expect(style.borderTopColor).toBe(gray);
    }
    const chosen = root.querySelector('.rio-time-picker__period-button[data-selected]')!;
    expect(getComputedStyle(chosen).backgroundColor).toBe(gray);
  },
);

test('a server’s page is drawn disabled before it hydrates, and hydrates as it is', async () => {
  withoutTransitions();
  const app = (props: Props, fieldset: boolean) =>
    defineComponent(
      () => () =>
        // Not in a form: the search has one of its own, and a page's HTML can't nest them.
        h('div', { style: theme }, [
          h(
            'fieldset',
            { disabled: fieldset },
            Object.values(CONTROLS).map((control) => control.render(props, () => {})),
          ),
        ]),
    );
  const serve = async (props: Props, fieldset: boolean) => {
    const place = document.createElement('div');
    place.innerHTML = await renderToString(createSSRApp(app(props, fieldset)));
    document.body.append(place);
    onTestFinished(() => place.remove());
    return place;
  };
  const colors = (place: Element) =>
    [...place.querySelectorAll('fieldset *')]
      .filter((element) => element.checkVisibility())
      .map((element) => {
        const { color, backgroundColor, opacity } = getComputedStyle(element);
        return `${element.className} ${color} ${backgroundColor} ${opacity}`;
      });
  const byProp = await serve({ disabled: true }, false);
  const byFieldset = await serve({}, true);
  expect(colors(byFieldset)).toEqual(colors(byProp));
  // Which `<fieldset>` is around it, core only learns in the page.
  expect(byFieldset.querySelector('[role="combobox"]')!.hasAttribute('tabindex')).toBe(true);
  // A mismatch warns, which fails the test (`test/setup.ts`).
  const hydrated = createSSRApp(app({}, true));
  hydrated.mount(byFieldset);
  onTestFinished(() => hydrated.unmount());
  await nextTick();
  for (const selector of [FIELD, LIST_BOX]) {
    const element = byFieldset.querySelector(selector)!;
    expect(element.hasAttribute('tabindex'), selector).toBe(false);
    expect(element.getAttribute('aria-disabled'), selector).toBe('true');
  }
});
