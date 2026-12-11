import { describe, expect, test, vi } from 'vitest';
import { messagesFor } from '../locale/messages';
import {
  createNavigationRail,
  createNavigationRailItem,
  createNavigationRailSection,
  type NavigationRailContext,
  type NavigationRailItemProps,
  type NavigationRailProps,
} from './navigation-rail';

const messages = () => messagesFor('en').navigationRail;

const setup = (props: NavigationRailProps = {}, modalShown = false, fab = false) => {
  const onChange = vi.fn();
  const onExpandedChange = vi.fn();
  const rail = createNavigationRail({
    props: () => props,
    content: () => ({ fab }),
    modalShown: () => modalShown,
    messages,
    onChange,
    onExpandedChange,
  });
  return { rail, onChange, onExpandedChange };
};

describe('createNavigationRail', () => {
  test('collapsed by default, its destinations at the top', () => {
    const { rail } = setup();
    expect(rail.parts.root()).toEqual({
      class: 'rio-navigation-rail',
      'data-expanded': undefined,
      'data-hidden': undefined,
      'data-align': 'top',
      style: undefined,
    });
    expect(rail.parts.panel()).toEqual({
      class: 'rio-navigation-rail__panel',
      'aria-label': undefined,
      'data-expanded': undefined,
    });
    expect(rail.parts.items()).toEqual({ class: 'rio-navigation-rail__items', role: 'list' });
    expect([
      rail.expanded(),
      rail.showsModal(),
      rail.modalOpen(),
      rail.showsModalContent(),
      rail.expandedIn(),
    ]).toEqual([false, false, false, false, false]);
  });

  test('expanded beside the content: the rail takes its expanded room', () => {
    const { rail } = setup({ expanded: true, align: 'center', label: 'Main' });
    expect(rail.parts.root()['data-expanded']).toBe('');
    expect(rail.parts.root()['data-align']).toBe('center');
    expect(rail.parts.panel()).toMatchObject({ 'aria-label': 'Main', 'data-expanded': '' });
    expect([rail.modalOpen(), rail.showsModalContent(), rail.expandedIn()]).toEqual([
      false,
      false,
      true,
    ]);
  });

  test('expanded modal: the modal holds the content laid out expanded, and the rail stays collapsed', () => {
    const { rail } = setup({ expanded: true, modal: true, label: 'Main' });
    expect([rail.showsModal(), rail.modalOpen(), rail.showsModalContent()]).toEqual([
      true,
      true,
      true,
    ]);
    expect(rail.parts.root()['data-expanded']).toBeUndefined();
    expect(rail.parts.panel()['data-expanded']).toBeUndefined();
    expect(rail.parts.modalPanel()).toEqual({
      class: 'rio-navigation-rail__panel',
      'aria-label': 'Main',
      'data-expanded': '',
    });
    expect([rail.expandedIn(), rail.expandedIn(true)]).toEqual([false, true]);
  });

  test('a collapsing modal keeps its content until its closing motion ends', () => {
    expect(setup({ modal: true }, true).rail.showsModalContent()).toBe(true);
    expect(setup({ modal: true }, false).rail.showsModalContent()).toBe(false);
    // Not modal, it has no modal to hold it.
    expect(setup({}, true).rail.showsModalContent()).toBe(false);
  });

  test("the modal's name: the rail's label, or the message", () => {
    expect(setup({ modal: true }).rail.parts.modal()).toEqual({
      class: 'rio-navigation-rail__modal',
      'aria-label': 'Navigation',
      style: undefined,
    });
    expect(setup({ modal: true, label: 'Main' }).rail.parts.modal()['aria-label']).toBe('Main');
  });

  test('a rail beside the content that hides keeps its content expanded, as it never shows it collapsed', () => {
    expect(setup({ hideWhenCollapsed: true }).rail.parts.panel()['data-expanded']).toBe('');
    // A modal one's own content never shows, and the modal's is always expanded.
    const modal = setup({ hideWhenCollapsed: true, modal: true, expanded: true }).rail;
    expect(modal.parts.panel()['data-expanded']).toBeUndefined();
    expect(modal.parts.modalPanel()['data-expanded']).toBe('');
  });

  test('hidden while collapsed: no room unless it is expanded beside the content', () => {
    const hidden = (props: NavigationRailProps) =>
      setup({ hideWhenCollapsed: true, ...props }).rail.parts.root()['data-hidden'];
    expect(hidden({})).toBe('');
    expect(hidden({ expanded: true })).toBeUndefined();
    expect(hidden({ expanded: true, modal: true })).toBe('');
    expect(setup().rail.parts.root()['data-hidden']).toBeUndefined();
  });

  test('the header holds the menu button and the FAB, when there are any', () => {
    expect(setup().rail.showsHeader()).toBe(false);
    const menu = setup({ menu: true }).rail;
    expect([menu.showsHeader(), menu.showsMenu(), menu.showsFab()]).toEqual([true, true, false]);
    const fab = setup({}, false, true).rail;
    expect([fab.showsHeader(), fab.showsMenu(), fab.showsFab()]).toEqual([true, false, true]);
  });

  test('the menu button says whether the rail is expanded, and switches it', () => {
    const collapsed = setup({ menu: true });
    expect(collapsed.rail.menuButton()).toEqual({
      label: 'Navigation menu',
      variant: 'standard',
      icon: 'expand-rail',
      attrs: { 'aria-expanded': 'false' },
    });
    expect(collapsed.rail.menuIcon()).toBe('expand-rail');
    collapsed.rail.toggle();
    expect(collapsed.onExpandedChange).toHaveBeenCalledWith(true);
    const expanded = setup({ menu: true, expanded: true });
    expect(expanded.rail.menuButton()).toMatchObject({
      icon: 'collapse-rail',
      attrs: { 'aria-expanded': 'true' },
    });
    expect(expanded.rail.menuIcon()).toBe('collapse-rail');
    expanded.rail.toggle();
    expect(expanded.onExpandedChange).toHaveBeenCalledWith(false);
  });

  test("a modal rail's menu buttons: the rail's expands it, the modal's collapses it", () => {
    const { rail, onExpandedChange } = setup({ menu: true, modal: true, expanded: true });
    expect(rail.menuButton()).toMatchObject({
      icon: 'expand-rail',
      attrs: { 'aria-expanded': 'false' },
    });
    expect(rail.menuButton(true)).toMatchObject({
      icon: 'collapse-rail',
      attrs: { 'aria-expanded': 'true' },
    });
    expect([rail.menuIcon(), rail.menuIcon(true)]).toEqual(['expand-rail', 'collapse-rail']);
    rail.toggle();
    expect(onExpandedChange).toHaveBeenCalledWith(false);
  });

  test('a press on a destination asks for its value, unless it is active already', () => {
    const { rail, onChange, onExpandedChange } = setup({ active: 'inbox', expanded: true });
    expect([rail.isActive('inbox'), rail.isActive('sent'), rail.isActive(undefined)]).toEqual([
      true,
      false,
      false,
    ]);
    rail.choose('inbox');
    rail.choose(undefined);
    expect(onChange).not.toHaveBeenCalled();
    rail.choose('sent');
    expect(onChange).toHaveBeenCalledWith('sent');
    // A standard rail stays expanded.
    expect(onExpandedChange).not.toHaveBeenCalled();
  });

  test('a press on a destination collapses a modal rail, one without a value too', () => {
    const { rail, onExpandedChange } = setup({ expanded: true, modal: true });
    rail.choose(undefined);
    expect(onExpandedChange).toHaveBeenCalledWith(false);
  });

  test('its color, as the accent variables, on the modal too', () => {
    const { rail } = setup({ color: 'tertiary', modal: true });
    expect(rail.parts.root().style).toContain(
      '--rio-accent-container: var(--rio-color-tertiary-container)',
    );
    expect(rail.parts.modal().style).toBe(rail.parts.root().style);
  });
});

describe('createNavigationRailItem', () => {
  const item = (
    props: Partial<NavigationRailItemProps> = {},
    rail: Partial<NavigationRailContext> = {},
    activeIcon = false,
    onClick?: (event: MouseEvent) => void,
  ) =>
    createNavigationRailItem({
      props: () => ({ label: 'Inbox', value: 'inbox', ...props }),
      rail: () => ({ isActive: () => false, choose: () => {}, ...rail }),
      content: () => ({ activeIcon }),
      messages,
      onClick,
    });

  test('a button, by default, as wide as the rail', () => {
    const { parts, isLink } = item();
    expect(isLink()).toBe(false);
    expect(parts.root()).toEqual({ class: 'rio-navigation-rail__item', style: undefined });
    expect(parts.action()).toEqual({
      class: 'rio-navigation-rail__action',
      type: 'button',
      'aria-label': undefined,
      'aria-current': undefined,
      'data-active': undefined,
    });
    expect(parts.state()).toEqual({
      class: 'rio-navigation-rail__state rio-focus-ring-target',
      'data-focus-ring': 'inner',
    });
    expect(parts.icon()).toEqual({ class: 'rio-navigation-rail__icon', 'aria-hidden': 'true' });
  });

  test('the label beside the icon is read out; the one under it, a copy, is not', () => {
    const { parts } = item();
    expect(parts.label()).toEqual({ class: 'rio-navigation-rail__label' });
    expect(parts.underLabel()).toEqual({
      class: 'rio-navigation-rail__under-label',
      'aria-hidden': 'true',
    });
  });

  test('a link, with `href`', () => {
    const { parts, isLink, skeleton } = item({ href: '/inbox' });
    expect(isLink()).toBe(true);
    expect(skeleton()).toBe(skeleton());
    expect(skeleton().children?.[0]).toMatchObject({ part: 'action', tag: 'a' });
    expect(item({}).skeleton().children?.[0]).toMatchObject({ part: 'action', tag: 'button' });
    expect(parts.action()).toMatchObject({ href: '/inbox' });
    expect(parts.action()).not.toHaveProperty('type');
  });

  test('the active destination: the current page, with its own icon when there is one', () => {
    const active = item({}, { isActive: (value) => value === 'inbox' }, true);
    expect(active.active()).toBe(true);
    expect(active.parts.action()).toMatchObject({ 'aria-current': 'page', 'data-active': '' });
    expect(active.showsActiveIcon()).toBe(true);
    expect(item({}, { isActive: () => true }, false).showsActiveIcon()).toBe(false);
    expect(item({}, {}, true).showsActiveIcon()).toBe(false);
  });

  test("a badge's text is read after the destination's name", () => {
    const name = (badge: NavigationRailItemProps['badge'], locale?: string) =>
      item({ badge, locale }).parts.action()['aria-label'];
    expect(name(true)).toBe('Inbox, New notification');
    expect(name(3)).toBe('Inbox, 3');
    expect(name(1200)).toBe('Inbox, 999+');
    expect(name('New')).toBe('Inbox, New');
    expect(name(12, 'ar-EG')).toBe('Inbox, ١٢');
    expect([name(false), name(undefined), name('')]).toEqual([undefined, undefined, undefined]);
  });

  test('the badge: a small one for `true`, a large one with a count or a label', () => {
    const badge = (value: NavigationRailItemProps['badge']) => {
      const api = item({ badge: value });
      return [api.showsBadge(), api.badgeProps()];
    };
    expect(badge(true)).toEqual([true, {}]);
    expect(badge(3)).toEqual([true, { value: 3 }]);
    expect(badge('New')).toEqual([true, { value: 'New' }]);
    expect(badge({ value: 3, color: 'tertiary' })).toEqual([true, { value: 3, color: 'tertiary' }]);
    expect(badge(false)).toEqual([false, undefined]);
  });

  test('a click chooses the destination, then reports the click to the app', () => {
    const choose = vi.fn();
    const onClick = vi.fn(() => expect(choose).toHaveBeenCalledWith('inbox'));
    const event = { preventDefault() {} } as unknown as MouseEvent;
    item({}, { choose }, false, onClick).handleClick(event);
    expect(onClick).toHaveBeenCalledWith(event);
  });

  test('its color, as the accent variables', () => {
    expect(item({ color: 'error' }).parts.root().style).toContain(
      '--rio-accent: var(--rio-color-error)',
    );
  });
});

describe('createNavigationRailSection', () => {
  test('its header names its list', () => {
    const section = createNavigationRailSection({
      props: () => ({ label: 'Labels' }),
      id: 'section',
    });
    expect(section.showsLabel()).toBe(true);
    expect(section.parts.label()).toEqual({
      class: 'rio-navigation-rail__section-label',
      id: 'section-label',
    });
    expect(section.parts.items()).toEqual({
      class: 'rio-navigation-rail__section-items',
      role: 'list',
      'aria-labelledby': 'section-label',
    });
  });

  test('without a header, an unnamed list', () => {
    const section = createNavigationRailSection({ props: () => ({}), id: 'x' });
    expect(section.showsLabel()).toBe(false);
    expect(section.parts.items()['aria-labelledby']).toBeUndefined();
  });
});

test('an item outside a rail is never active, and its click chooses nothing', () => {
  const onClick = vi.fn();
  const item = createNavigationRailItem({
    props: () => ({ label: 'Inbox', value: 'inbox' }),
    messages,
    onClick,
  });
  expect(item.active()).toBe(false);
  item.handleClick({ preventDefault: () => {} } as unknown as MouseEvent);
  expect(onClick).toHaveBeenCalledOnce();
});
