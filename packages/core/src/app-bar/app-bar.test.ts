import { describe, expect, test } from 'vitest';
import { appBarSkeleton, createAppBar, type AppBarContent, type AppBarProps } from './app-bar';

const all: AppBarContent = { leading: true, headline: true, subtitle: true, trailing: true };

describe('createAppBar', () => {
  test('small, at the start, an h1, not scrolled, by default', () => {
    const bar = createAppBar({ props: () => ({}) });
    expect(bar.parts.root()).toEqual({
      class: 'rio-app-bar',
      'data-variant': 'small',
      'data-align': 'start',
      'data-scrolled': undefined,
      'data-scroll-behavior': undefined,
    });
    expect(bar.headlineTag()).toBe('h1');
    expect(bar.scrollBehavior()).toBe('pinned');
  });

  test('scrolled: the prop wins over what the scroll target reports', () => {
    let reported = true;
    const props: AppBarProps = {};
    const bar = createAppBar({ props: () => props, scrolled: () => reported });
    expect(bar.scrolled()).toBe(true);
    expect(bar.parts.root()['data-scrolled']).toBe('');
    props.scrolled = false;
    expect(bar.scrolled()).toBe(false);
    props.scrolled = undefined;
    reported = false;
    expect(bar.scrolled()).toBe(false);
  });

  test('renders the parts the app fills; the text with a headline or a subtitle', () => {
    const content = { ...all };
    const bar = createAppBar({ props: () => ({}), content: () => content });
    expect([bar.showsLeading(), bar.showsText(), bar.showsTrailing()]).toEqual([true, true, true]);
    Object.assign(content, { headline: false, leading: false });
    expect([bar.showsLeading(), bar.showsText(), bar.showsHeadline(), bar.showsSubtitle()]).toEqual(
      [false, true, false, true],
    );
    content.subtitle = false;
    expect(bar.showsText()).toBe(false);
  });

  test('an overflow menu for the trailing buttons, only when asked', () => {
    const props: AppBarProps = {};
    const bar = createAppBar({ props: () => props });
    expect(bar.overflow()).toEqual({
      enabled: false,
      maxItems: undefined,
      indicatorVariant: 'standard',
    });
    Object.assign(props, { overflow: true, maxItems: 2 });
    expect(bar.overflow()).toMatchObject({ enabled: true, maxItems: 2 });
    expect(bar.parts.root()['data-overflow']).toBe('');
  });

  test('the headline is a heading at its level', () => {
    const bar = createAppBar({ props: () => ({ headingLevel: 2, variant: 'large-flexible' }) });
    expect(bar.headlineTag()).toBe('h2');
    expect(bar.parts.root()['data-variant']).toBe('large-flexible');
    const text = appBarSkeleton(2).children!.find((node) => node.part === 'text')!;
    const headline = text.children![0]!;
    expect([headline.part, headline.tag]).toEqual(['headline', 'h2']);
    expect(appBarSkeleton().tag).toBe('header');
  });

  test('search: its search in place of the text, which it never shows; it doesn’t collapse', () => {
    const bar = createAppBar({
      props: () => ({ variant: 'search', scrollBehavior: 'collapse' }),
      content: () => ({ ...all, search: true }),
    });
    expect(bar.parts.root()['data-variant']).toBe('search');
    // Centered unless told otherwise
    expect(bar.parts.root()['data-align']).toBe('center');
    expect(
      createAppBar({ props: () => ({ variant: 'search', align: 'start' }) }).parts.root()[
        'data-align'
      ],
    ).toBe('start');
    expect(bar.parts.search()).toEqual({ class: 'rio-app-bar__search' });
    expect([bar.showsSearch(), bar.showsText(), bar.showsCollapsedHeadline()]).toEqual([
      true,
      false,
      false,
    ]);
    expect(bar.scrollBehavior()).toBe('pinned');
    // Another variant shows no search, and a search app bar none without one.
    expect(
      createAppBar({ props: () => ({}), content: () => ({ ...all, search: true }) }).showsSearch(),
    ).toBe(false);
    expect(
      createAppBar({ props: () => ({ variant: 'search' }), content: () => all }).showsSearch(),
    ).toBe(false);
  });

  test('hiding any bar; collapsing a flexible one, its headline copied beside the buttons', () => {
    const props: AppBarProps = { scrollBehavior: 'hide' };
    const bar = createAppBar({ props: () => props, content: () => all });
    expect([bar.scrollBehavior(), bar.parts.root()['data-scroll-behavior']]).toEqual([
      'hide',
      'hide',
    ]);
    expect(bar.showsCollapsedHeadline()).toBe(false);
    // A small bar has nothing to collapse.
    props.scrollBehavior = 'collapse';
    expect([bar.scrollBehavior(), bar.parts.root()['data-scroll-behavior']]).toEqual([
      'pinned',
      undefined,
    ]);
    props.variant = 'medium-flexible';
    expect(bar.scrollBehavior()).toBe('collapse');
    expect(bar.showsCollapsedHeadline()).toBe(true);
    // The copy is hidden from assistive technology, which reads the headline itself.
    expect(bar.parts.collapsedHeadline()).toEqual({
      class: 'rio-app-bar__collapsed-headline',
      'aria-hidden': 'true',
      inert: '',
    });
    const withoutHeadline = createAppBar({
      props: () => props,
      content: () => ({ ...all, headline: false }),
    });
    expect(withoutHeadline.showsCollapsedHeadline()).toBe(false);
  });
});
