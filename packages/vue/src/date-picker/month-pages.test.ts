import { attachMonthPages } from '@rio-m3e/core';
import { afterEach, expect, onTestFinished, test, vi } from 'vitest';

// The modal calendar's pages, as the calendar's own tests don't reach them: the turns no arrow
// makes, past the months beside, as an adapter whose arrows go a year turns them by twelve; and a
// CSS zoom.

let pages: HTMLElement;
/** Three months side by side, the middle one shown, as the modal calendar's pages */
const mount = (parent: HTMLElement = document.body) => {
  pages = document.createElement('div');
  pages.style.cssText =
    'display: flex; inline-size: 300px; overflow-x: auto; scroll-snap-type: x mandatory';
  for (const current of [false, true, false]) {
    const page = document.createElement('div');
    page.style.cssText = 'flex: 0 0 100%; block-size: 10px; scroll-snap-align: start';
    if (current) page.setAttribute('data-current', '');
    pages.append(page);
  }
  parent.append(pages);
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

test('under a CSS zoom, the month shown comes into view', () => {
  const zoomed = document.body.appendChild(document.createElement('div'));
  zoomed.style.zoom = '2';
  onTestFinished(() => zoomed.remove());
  const { dom } = mount(zoomed);
  // A page is 300px of the months' own, 600px of the window's.
  expect(pages.scrollLeft).toBe(300);
  dom.detach();
});
