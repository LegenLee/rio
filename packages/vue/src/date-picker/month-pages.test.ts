import { attachMonthPages } from '@rio-m3e/core';
import { afterEach, expect, test, vi } from 'vitest';

// The turns no arrow of the modal calendar makes, past the months beside: an adapter whose arrows
// go a year turns its pages by twelve.

let pages: HTMLElement;
/** Three months side by side, the middle one shown, as the modal calendar's pages */
const mount = () => {
  pages = document.createElement('div');
  pages.style.cssText =
    'display: flex; inline-size: 300px; overflow-x: auto; scroll-snap-type: x mandatory';
  for (const current of [false, true, false]) {
    const page = document.createElement('div');
    page.style.cssText = 'flex: 0 0 100%; block-size: 10px; scroll-snap-align: start';
    if (current) page.setAttribute('data-current', '');
    pages.append(page);
  }
  document.body.append(pages);
  const onTurn = vi.fn();
  const dom = attachMonthPages(pages, { onInViewChange: () => {}, onTurn });
  return { dom, onTurn };
};

afterEach(() => pages?.remove());

test('a turn past the months beside goes at once', () => {
  const { dom, onTurn } = mount();
  dom.turn(12);
  expect(onTurn).toHaveBeenCalledExactlyOnceWith(12);
  dom.detach();
});

test('while a turn slides, one past the months beside goes at once, with it', () => {
  const { dom, onTurn } = mount();
  dom.turn(1);
  expect(onTurn).not.toHaveBeenCalled();
  dom.turn(-12);
  expect(onTurn).toHaveBeenCalledExactlyOnceWith(-11);
  dom.detach();
});
