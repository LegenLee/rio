import { describe, expect, test } from 'vitest';
import { createToolbar, type ToolbarLengths, type ToolbarProps } from './toolbar';

const root = (props: ToolbarProps) => createToolbar({ props: () => props }).parts.root();

describe('createToolbar', () => {
  test('a docked, standard toolbar by default, named a toolbar', () => {
    expect(root({})).toEqual({
      class: 'rio-toolbar',
      role: 'toolbar',
      'aria-orientation': undefined,
      'data-type': 'docked',
      'data-variant': 'standard',
      'data-orientation': 'horizontal',
      'data-flat': undefined,
    });
  });

  test('a vertical floating toolbar says so, and a docked one stays horizontal', () => {
    const floating = root({ type: 'floating', orientation: 'vertical' });
    expect([floating['aria-orientation'], floating['data-orientation']]).toEqual([
      'vertical',
      'vertical',
    ]);
    const docked = root({ type: 'docked', orientation: 'vertical' });
    expect([docked['aria-orientation'], docked['data-orientation']]).toEqual([
      undefined,
      'horizontal',
    ]);
  });

  test('vibrant, and a flat floating toolbar; a docked one has no shadow to take off', () => {
    expect(root({ variant: 'vibrant' })['data-variant']).toBe('vibrant');
    expect(root({ type: 'floating', flat: true })['data-flat']).toBe('');
    expect(root({ type: 'docked', flat: true })['data-flat']).toBeUndefined();
  });

  test('reads the props on every call', () => {
    const props: ToolbarProps = { type: 'floating' };
    const toolbar = createToolbar({ props: () => props });
    expect(toolbar.orientation()).toBe('horizontal');
    props.orientation = 'vertical';
    expect(toolbar.orientation()).toBe('vertical');
  });

  test('an overflow menu, only when asked, with the most buttons that show', () => {
    const props: ToolbarProps = {};
    const toolbar = createToolbar({ props: () => props });
    expect(toolbar.overflow()).toEqual({
      enabled: false,
      maxItems: undefined,
      indicatorVariant: 'standard',
      held: false,
    });
    expect(toolbar.parts.root()['data-overflow']).toBeUndefined();
    Object.assign(props, { overflow: true, maxItems: 3 });
    expect(toolbar.overflow()).toMatchObject({ enabled: true, maxItems: 3 });
    expect(toolbar.parts.root()['data-overflow']).toBe('');
  });

  test('hiding on scroll: a docked or horizontal one down, a vertical one toward the end', () => {
    const props: ToolbarProps = {};
    const toolbar = createToolbar({ props: () => props });
    expect(toolbar.hidesToward()).toBeUndefined();
    props.hideOnScroll = true;
    expect(toolbar.hidesToward()).toBe('bottom');
    Object.assign(props, { type: 'floating', orientation: 'vertical' });
    expect(toolbar.hidesToward()).toBe('end');
    // A docked toolbar is horizontal whatever its orientation says.
    props.type = 'docked';
    expect(toolbar.hidesToward()).toBe('bottom');
  });
  test('a FAB beside a floating toolbar only, taking its size and its color', () => {
    const toolbar = (props: ToolbarProps, fab = true, collapsedByScroll = false) =>
      createToolbar({
        props: () => props,
        content: () => ({ fab }),
        collapsedByScroll: () => collapsedByScroll,
      });
    expect(toolbar({}).showsFab()).toBe(false);
    expect(toolbar({ type: 'floating' }, false).showsFab()).toBe(false);
    const floating = toolbar({ type: 'floating' });
    expect([floating.showsFab(), floating.collapsed()]).toEqual([true, false]);
    expect(floating.fab()).toEqual({ size: 'small', variant: 'tonal', color: 'secondary' });
    expect(floating.parts.group()).toEqual({
      class: 'rio-toolbar-group',
      'data-orientation': 'horizontal',
      'data-overflow': undefined,
      'data-collapsed': undefined,
    });
    // With an overflow menu, the group as a whole keeps within what holds it.
    expect(toolbar({ type: 'floating', overflow: true }).parts.group()['data-overflow']).toBe('');
    expect(toolbar({ type: 'floating', variant: 'vibrant' }).fab().color).toBe('tertiary');
  });

  test('collapsed by the app, out of reach; by the scroll, only with collapseOnScroll', () => {
    const toolbar = (props: ToolbarProps, collapsedByScroll = false) =>
      createToolbar({
        props: () => ({ type: 'floating', ...props }),
        content: () => ({ fab: true }),
        collapsedByScroll: () => collapsedByScroll,
      });
    const closed = toolbar({ expanded: false });
    expect([closed.collapsed(), closed.fab().size]).toEqual([true, 'medium']);
    expect(closed.parts.root().inert).toBe('');
    expect(closed.parts.group()['data-collapsed']).toBe('');
    expect(toolbar({}, true).collapsed()).toBe(false);
    const scrolled = toolbar({ collapseOnScroll: true }, true);
    expect([scrolled.collapsed(), scrolled.parts.root().inert]).toEqual([true, undefined]);
    // It collapses rather than also hiding.
    expect(toolbar({ collapseOnScroll: true, hideOnScroll: true }).hidesToward()).toBeUndefined();
    expect(toolbar({ hideOnScroll: true }).hidesToward()).toBe('bottom');
  });

  test('renders the lengths it holds as it collapses or expands, the overflow menu waiting', () => {
    let lengths: ToolbarLengths | undefined;
    const toolbar = createToolbar({
      props: () => ({ type: 'floating', overflow: true }),
      content: () => ({ fab: true }),
      lengths: () => lengths,
      overflowing: () => true,
    });
    expect(toolbar.parts.root()['data-overflowing']).toBe('');
    expect([toolbar.parts.root().style, toolbar.parts.group().style]).toEqual([
      undefined,
      undefined,
    ]);
    expect(toolbar.overflow().held).toBe(false);
    lengths = { toolbar: 0, group: 312.5 };
    expect(toolbar.parts.root().style).toBe('--rio-toolbar-length: 0px');
    expect(toolbar.parts.group().style).toBe('--rio-toolbar-group-length: 312.5px');
    expect(toolbar.overflow().held).toBe(true);
  });
});
