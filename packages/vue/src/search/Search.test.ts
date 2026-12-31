import type { SearchProps } from '@rio-m3e/core';
import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, reactive, type VNode } from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import List from '../list/List.vue';
import ListItem from '../list/ListItem.vue';
import { stopClock } from '../test/clock';
import Search from './Search.vue';

const theme = createThemeVariables({ sourceColor: '#6750a4' });
const FRUITS = ['Apple', 'Apricot', 'Banana', 'Blueberry', 'Cherry'];

interface Setup extends Omit<SearchProps, 'open' | 'value'> {
  value?: string;
  open?: boolean;
  /** Suggestions: the fruits the query starts, none for an empty query, or always these */
  suggestions?: 'filtered' | 'none' | string[];
  trailing?: boolean;
  /** In place of the suggestions */
  content?: () => VNode;
  /** Room above and below the search, in px, for the page to scroll */
  spacer?: number;
  locale?: string;
  attrs?: Record<string, unknown>;
  /** A CSS zoom around the search */
  zoom?: number;
}

/**
 * A search in a page, as an app would write it: suggestions filtered by the query, which a choice
 * takes and closes the view with.
 */
const setup = async ({
  value = '',
  open = false,
  suggestions = 'filtered',
  trailing,
  content,
  spacer = 0,
  attrs = {},
  zoom,
  ...props
}: Setup = {}) => {
  const state = reactive({ value, open, searched: [] as string[], chosen: [] as string[] });
  const shown = () => {
    if (suggestions === 'none') return [];
    if (Array.isArray(suggestions)) return suggestions;
    const query = state.value.toLowerCase();
    return query ? FRUITS.filter((fruit) => fruit.toLowerCase().startsWith(query)) : [];
  };
  const screen = await render(
    defineComponent(
      () => () =>
        h('div', { style: { ...theme, padding: `${24 + spacer}px 40px`, zoom } }, [
          h(
            Search,
            {
              ...props,
              ...attrs,
              modelValue: state.value,
              'onUpdate:modelValue': (next: string) => (state.value = next),
              open: state.open,
              'onUpdate:open': (next: boolean) => (state.open = next),
              onSearch: (query: string) => state.searched.push(query),
            },
            {
              default: () =>
                content
                  ? content()
                  : shown().length
                    ? h(List, null, () =>
                        shown().map((fruit) =>
                          h(
                            ListItem,
                            {
                              key: fruit,
                              onClick: () => {
                                state.chosen.push(fruit);
                                state.value = fruit;
                                state.open = false;
                              },
                            },
                            () => fruit,
                          ),
                        ),
                      )
                    : null,
              ...(trailing
                ? {
                    trailing: ({ open }: { open: boolean }) =>
                      h(
                        IconButton,
                        { label: open ? 'Voice in view' : 'Voice', variant: 'standard' },
                        () => h('span', 'm'),
                      ),
                  }
                : {}),
            },
          ),
          h('button', null, 'After'),
        ]),
    ),
  );
  const root = screen.container.querySelector<HTMLElement>('.rio-search')!;
  const part = (name: string) => root.querySelector<HTMLElement>(`.rio-search__${name}`)!;
  const field = part('field');
  const view = part('view') as HTMLDialogElement;
  const input = part('input') as HTMLInputElement;
  const opened = async () => {
    await userEvent.click(field);
    await vi.waitFor(() => expect(view.open).toBe(true));
  };
  return { screen, state, root, part, field, view, input, opened };
};

const rect = (element: Element) => element.getBoundingClientRect();

describe('RioSearch', () => {
  test('the bar: a button named by the hinted text, which opens the view', async () => {
    const { field, part, view, input, state, opened } = await setup({
      placeholder: 'Search fruit',
    });
    expect(field.getAttribute('aria-label')).toBe('Search fruit');
    expect(field.getAttribute('aria-haspopup')).toBe('dialog');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(field.getAttribute('aria-controls')).toBe(view.id);
    expect(part('text').textContent).toBe('Search fruit');
    // A 48px place for the leading icon, which draws the registered `search` one by default
    expect(rect(part('leading')).width).toBe(48);
    expect(rect(part('bar')).height).toBe(56);
    await opened();
    expect(state.open).toBe(true);
    expect(field.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(input);
    expect(input.getAttribute('placeholder')).toBe('Search fruit');
    expect(input.type).toBe('search');
    expect(part('form').getAttribute('role')).toBe('search');
  });

  test('typing is the query; the bar shows it once the view closes', async () => {
    const { input, part, state, field, opened } = await setup();
    await opened();
    await userEvent.keyboard('ban');
    expect(state.value).toBe('ban');
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(state.open).toBe(false));
    expect(document.activeElement).toBe(field);
    expect(part('text').textContent).toBe('ban');
    expect(field.getAttribute('aria-describedby')).toBe(part('text').id);
    expect(input.value).toBe('ban');
  });

  test('Enter searches for the query and leaves the view to the app', async () => {
    const { state, opened } = await setup({ suggestions: 'none' });
    await opened();
    await userEvent.keyboard('kiwi{Enter}');
    expect(state.searched).toEqual(['kiwi']);
    expect(state.open).toBe(true);
  });

  test('searching keeps the query in the input, the focus going to the results', async () => {
    const { input, part, opened } = await setup({ suggestions: FRUITS });
    await opened();
    await userEvent.keyboard('berry{Enter}');
    expect(input.value).toBe('berry');
    expect(document.activeElement).toBe(part('results'));
    // A region, named, its ring showing for the keyboard
    expect(part('results').getAttribute('role')).toBe('region');
    expect(part('results').getAttribute('aria-label')).toBe('Search results');
    expect(getComputedStyle(part('results')).outlineStyle).toBe('solid');
    // Down to the first of them, and Up back to the input
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent?.trim()).toBe('Apple');
    await userEvent.keyboard('{Enter}');
  });

  test('searching with nothing to show, the focus goes to the view', async () => {
    const { input, view, opened } = await setup({ suggestions: 'none' });
    await opened();
    await userEvent.keyboard('kiwi{Enter}');
    expect(document.activeElement).toBe(view);
    expect(getComputedStyle(view).outlineStyle).toBe('solid');
    // Tab goes round from there, inside the view.
    await userEvent.tab();
    expect(view.contains(document.activeElement)).toBe(true);
    await userEvent.click(input);
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(view.open).toBe(false));
  });

  test('Up on the results, focused after a search, goes back to the input', async () => {
    const { input, part, opened } = await setup({ suggestions: FRUITS });
    await opened();
    await userEvent.keyboard('{Enter}');
    expect(document.activeElement).toBe(part('results'));
    await userEvent.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(input);
  });

  test('the clear button empties the query and gives the focus back to the input', async () => {
    const { state, input, view, opened } = await setup({ value: 'app' });
    await opened();
    const clear = view.querySelector<HTMLElement>('.rio-search__clear .rio-icon-button')!;
    expect(clear.getAttribute('aria-label')).toBe('Clear');
    await userEvent.click(clear);
    expect(state.value).toBe('');
    expect(document.activeElement).toBe(input);
    await vi.waitFor(() => expect(view.querySelector('.rio-search__clear')).toBeNull());
  });

  test('the back button closes the view', async () => {
    const { state, view, field, opened } = await setup();
    await opened();
    const back = view.querySelector<HTMLElement>('.rio-search__back .rio-icon-button')!;
    expect(back.getAttribute('aria-label')).toBe('Back');
    await userEvent.click(back);
    await vi.waitFor(() => expect(view.open).toBe(false));
    expect(state.open).toBe(false);
    expect(document.activeElement).toBe(field);
  });

  test('Down moves to the first suggestion, and Up there back to the input', async () => {
    const { state, input, opened } = await setup();
    await opened();
    await userEvent.keyboard('a');
    await vi.waitFor(() => expect(document.querySelectorAll('.rio-list-item')).toHaveLength(2));
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent?.trim()).toBe('Apple');
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent?.trim()).toBe('Apricot');
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(document.activeElement).toBe(input);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(state.chosen).toEqual(['Apricot']);
    await vi.waitFor(() => expect(state.open).toBe(false));
  });

  test('docked: the view’s bar over the page’s, the suggestions 2px below it, a scrim behind', async () => {
    const { part, view, state, opened } = await setup({ suggestions: FRUITS });
    const bar = rect(part('bar'));
    await opened();
    expect(view.dataset.layout).toBe('docked');
    const header = rect(part('header'));
    expect([header.top, header.left, header.width]).toEqual([bar.top, bar.left, bar.width]);
    const results = part('results');
    await vi.waitFor(() => expect(results.getAnimations()).toHaveLength(0));
    expect(rect(results).top).toBe(header.bottom + 2);
    expect(rect(results).height).toBeGreaterThanOrEqual(240);
    expect(rect(results).height).toBeLessThanOrEqual((window.innerHeight * 2) / 3);
    // A click on the scrim closes it.
    await userEvent.click(document.body, { position: { x: 5, y: window.innerHeight - 5 } });
    await vi.waitFor(() => expect(state.open).toBe(false));
  });

  test('docked, under a CSS zoom: the view’s bar over the page’s, the suggestions below it', async () => {
    const { part, opened } = await setup({ suggestions: FRUITS, zoom: 2 });
    const bar = rect(part('bar'));
    await opened();
    const header = rect(part('header'));
    expect([header.top, header.left, header.width]).toEqual([bar.top, bar.left, bar.width]);
    const results = part('results');
    await vi.waitFor(() => expect(results.getAnimations()).toHaveLength(0));
    // 2 of the view's px
    expect(rect(results).top).toBe(header.bottom + 4);
    expect(rect(results).bottom).toBeLessThanOrEqual(window.innerHeight - 32);
    expect(rect(results).bottom - header.top).toBeLessThanOrEqual((window.innerHeight * 2) / 3);
  });

  test('docked, under a CSS zoom, low in the window: the suggestions keep 16px from its bottom', async () => {
    // The page scrolls too little to give the suggestions 240px below the bar.
    const { part, opened } = await setup({ suggestions: FRUITS, zoom: 2, spacer: 150 });
    await opened();
    const results = part('results');
    await vi.waitFor(() => expect(results.getAnimations()).toHaveLength(0));
    expect(results.scrollHeight).toBeGreaterThan(results.clientHeight);
    expect(rect(results).bottom).toBeCloseTo(window.innerHeight - 32, 0);
  });

  test('docked: the view follows the bar as it changes size while open', async () => {
    const { root, part, opened } = await setup({ suggestions: FRUITS });
    await opened();
    const around = root.parentElement!;
    around.style.inlineSize = '500px';
    around.style.boxSizing = 'border-box';
    await vi.waitFor(() => {
      const bar = rect(part('bar'));
      const header = rect(part('header'));
      expect([header.left, header.width]).toEqual([bar.left, bar.width]);
    });
    expect(rect(part('bar')).width).toBeLessThanOrEqual(420);
  });

  test('Down goes to the first of the suggestions in their order, as a chip before a list', async () => {
    const { opened } = await setup({
      content: () =>
        h('div', null, [
          h('button', { type: 'button' }, 'Recent'),
          h(List, null, () => h(ListItem, { onClick: () => {} }, () => 'Apple')),
        ]),
    });
    await opened();
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent?.trim()).toBe('Recent');
  });

  describe('docked, near the window’s edges', () => {
    const scrollBarTo = (bar: HTMLElement, top: number) => {
      window.scrollTo(0, window.scrollY + rect(bar).top - top);
      expect(rect(bar).top).toBeCloseTo(top, 0);
    };

    test('a bar partly above the window comes into view as it opens', async () => {
      const { part, field, view, input } = await setup({ suggestions: FRUITS, spacer: 2000 });
      onTestFinished(() => window.scrollTo(0, 0));
      scrollBarTo(part('bar'), -30);
      field.click();
      await vi.waitFor(() => expect(view.open).toBe(true));
      expect(rect(part('header')).top).toBeGreaterThanOrEqual(0);
      expect(rect(part('header')).top).toBe(rect(part('bar')).top);
      expect(document.activeElement).toBe(input);
    });

    test('a bar low in the window comes up, with room for the suggestions below it', async () => {
      const { part, field, view } = await setup({ suggestions: FRUITS, spacer: 2000 });
      onTestFinished(() => window.scrollTo(0, 0));
      scrollBarTo(part('bar'), window.innerHeight - 75);
      field.click();
      await vi.waitFor(() => expect(view.open).toBe(true));
      const results = part('results');
      await vi.waitFor(() => expect(results.getAnimations()).toHaveLength(0));
      expect(rect(results).height).toBeGreaterThanOrEqual(240);
      expect(rect(results).bottom).toBeLessThanOrEqual(window.innerHeight - 16 + 0.5);
    });
  });

  test('results without text, as an image, count as results', async () => {
    const { view, opened } = await setup({
      content: () => h('img', { alt: 'A red apple', width: 48, height: 48 }),
    });
    await opened();
    expect(view.hasAttribute('data-results')).toBe(true);
  });

  test('Down on the bar opens the view', async () => {
    const { field, view, input } = await setup();
    field.focus();
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(view.open).toBe(true));
    expect(document.activeElement).toBe(input);
  });

  test('opened by the app with nothing focused, it gives the focus to the bar as it closes', async () => {
    const { state, view, field } = await setup();
    (document.activeElement as HTMLElement | null)?.blur();
    expect(document.activeElement).toBe(document.body);
    state.open = true;
    await vi.waitFor(() => expect(view.open).toBe(true));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(view.open).toBe(false));
    expect(document.activeElement).toBe(field);
  });

  test('docked, with nothing to show, the bar alone', async () => {
    const { part, opened } = await setup({ suggestions: 'none' });
    await opened();
    expect(getComputedStyle(part('results')).display).toBe('none');
  });

  test('full-screen: over the whole window, its bar 12px from the sides', async () => {
    const { part, view, opened } = await setup({ layout: 'full-screen', suggestions: FRUITS });
    await opened();
    expect(view.dataset.layout).toBe('full-screen');
    expect([rect(view).width, rect(view).height]).toEqual([window.innerWidth, window.innerHeight]);
    const header = rect(part('header'));
    expect([header.left, window.innerWidth - header.right]).toEqual([12, 12]);
    expect(rect(part('results')).top).toBeGreaterThanOrEqual(header.bottom);
  });

  test('adaptive: full-screen in a compact window', async () => {
    await page.viewport(400, 700);
    try {
      const { view, opened } = await setup();
      await opened();
      expect(view.dataset.layout).toBe('full-screen');
    } finally {
      await page.viewport(1280, 720);
    }
  });

  test('the status announces suggestions as they show', async () => {
    const { part, opened } = await setup();
    const status = part('status');
    expect(status.getAttribute('role')).toBe('status');
    await opened();
    expect(status.textContent).toBe('');
    await userEvent.keyboard('b');
    await vi.waitFor(() => expect(status.textContent).toBe('Suggestions below'));
    await userEvent.keyboard('x');
    await vi.waitFor(() => expect(status.textContent).toBe(''));
  });

  test('opening with suggestions announces them a moment after', async () => {
    const { part, field, view } = await setup({ suggestions: FRUITS });
    const pass = stopClock();
    field.click();
    await nextTick();
    expect(view.open).toBe(true);
    await pass(99);
    expect(part('status').textContent).toBe('');
    await pass(1);
    expect(part('status').textContent).toBe('Suggestions below');
  });

  test('trailing elements show in the bar and in the view, which `open` tells apart', async () => {
    const { screen, opened } = await setup({ trailing: true });
    await expect.element(screen.getByRole('button', { name: 'Voice', exact: true })).toBeVisible();
    await opened();
    await expect.element(screen.getByRole('button', { name: 'Voice in view' })).toBeVisible();
  });

  test('disabled, the bar opens nothing', async () => {
    const { field, view, state } = await setup({ disabled: true });
    expect(field.hasAttribute('disabled')).toBe(true);
    field.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect([view.open, state.open]).toEqual([false, false]);
  });

  test('class and style dress the search; other attributes go to the input', async () => {
    const { root, input } = await setup({
      attrs: { class: 'mine', style: { inlineSize: '400px' }, name: 'q', autocomplete: 'off' },
    });
    expect(root.classList.contains('mine')).toBe(true);
    expect(rect(root).width).toBe(400);
    expect([input.name, input.getAttribute('autocomplete')]).toEqual(['q', 'off']);
  });

  test('while an IME composes, Down is its own', async () => {
    const { input, opened } = await setup({ suggestions: FRUITS });
    await opened();
    const down = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
      isComposing: true,
    });
    input.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(input);
  });

  test('while an IME composes, the query follows the composing text', async () => {
    const { state, input, opened } = await setup({ suggestions: 'none' });
    await opened();
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    for (const step of ['ㅅ', '사', '사ㄱ']) {
      input.value = step;
      input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    }
    expect(state.value).toBe('사ㄱ');
    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
  });

  test('past a maxlength of the app’s, the query keeps to what stays as an IME composes', async () => {
    const { state, input, opened } = await setup({
      value: 'ab',
      suggestions: 'none',
      attrs: { maxlength: 2 },
    });
    await opened();
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    input.value = 'abㅅ';
    input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    expect(state.value).toBe('ab');
  });

  test('a maxlength the browser ignores, empty or negative, limits nothing as an IME composes', async () => {
    for (const maxlength of ['', -1]) {
      const { state, input, opened, screen } = await setup({
        value: 'ab',
        suggestions: 'none',
        attrs: { maxlength },
      });
      await opened();
      input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      input.value = 'abㅅ';
      input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
      expect(state.value, String(maxlength)).toBe('abㅅ');
      input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
      screen.unmount();
    }
  });

  test('in another language, its own words', async () => {
    const { field, view, opened } = await setup({ locale: 'ko' });
    expect(field.getAttribute('aria-label')).toBe('검색');
    await opened();
    expect(
      view.querySelector('.rio-search__back .rio-icon-button')!.getAttribute('aria-label'),
    ).toBe('뒤로');
  });
});
