import { afterEach, describe, expect, test } from 'vitest';
import { createScrollTarget, type ScrollTargetHandle } from './scroll-target';

const root = document.documentElement;
const body = document.body;

let handle: ScrollTargetHandle | undefined;
/** Each scroll the handle reported, by whether what scrolls switched */
let scrolls: boolean[];
let added: HTMLElement[] = [];
let restore: (() => void)[] = [];

/** Sets an element's style for the test, and puts it back after. */
const styled = (element: HTMLElement, text: string) => {
  const before = element.getAttribute('style');
  element.setAttribute('style', text);
  restore.push(() =>
    before === null ? element.removeAttribute('style') : element.setAttribute('style', before),
  );
};

/** Content 3000px high in `parent`, the body unless given */
const content = (parent: HTMLElement = body) => {
  const element = parent.appendChild(document.createElement('div'));
  element.style.blockSize = '3000px';
  added.push(element);
  return element;
};

/** Resolves at the handle's next scroll */
let seen: (() => void) | undefined;

const setup = () => {
  scrolls = [];
  handle = createScrollTarget(window, {
    onScroll: (switched) => {
      scrolls.push(switched);
      seen?.();
    },
  });
  return handle;
};

// The handle's report, not the element's own event: Chrome may send a body's scroll events to the
// document.
/** Scrolls `on`, and resolves once the handle has seen the scroll. */
const scrollOn = (on: HTMLElement | Window, top: number) =>
  new Promise<void>((resolve) => {
    seen = () => {
      seen = undefined;
      resolve();
    };
    on.scrollTo({ top, behavior: 'instant' });
  });

/** Scrolls `on` while the handle follows nothing, and resolves once `on` has scrolled. */
const scrollUnfollowed = (on: Window, top: number) =>
  new Promise<void>((resolve) => {
    on.addEventListener('scroll', () => resolve(), { once: true });
    on.scrollTo({ top, behavior: 'instant' });
  });

afterEach(() => {
  seen = undefined;
  handle?.stop();
  handle = undefined;
  for (const element of added) element.remove();
  added = [];
  window.scrollTo({ top: 0, behavior: 'instant' });
  body.scrollTo({ top: 0, behavior: 'instant' });
  for (const undo of restore.reverse()) undo();
  restore = [];
});

describe('createScrollTarget', () => {
  test('an element: its own scrolling', async () => {
    const box = body.appendChild(document.createElement('div'));
    added.push(box);
    box.style.cssText = 'block-size: 300px; overflow: auto;';
    content(box);
    const target = setup();
    expect(target.follow(box)).toBe(true);
    expect(target.follow(box)).toBe(false);
    expect(target.scroller).toBe(box);
    expect(target.box()).toBe(box);
    await scrollOn(box, 100);
    expect(scrolls).toEqual([false]);
    expect(target.top()).toBe(100);
  });

  test('the document, the root, or the body: the window, with the root’s overflow visible', async () => {
    // The body's own overflow goes to the window then.
    styled(body, 'margin: 0; block-size: 100vh; overflow: auto;');
    content();
    const target = setup();
    expect(target.follow(undefined)).toBe(true);
    expect(target.scroller).toBe(window);
    // The root and the body stand for the document: nothing changes.
    expect(target.follow(root)).toBe(false);
    expect(target.follow(body)).toBe(false);
    await scrollOn(window, 100);
    expect(scrolls).toEqual([false]);
    expect(target.top()).toBe(100);
    expect(target.box()).toBe(document.scrollingElement);
  });

  test('the body, where it scrolls itself', async () => {
    styled(root, 'overflow: hidden;');
    styled(body, 'margin: 0; block-size: 100vh; overflow: auto;');
    content();
    const target = setup();
    target.follow(undefined);
    // Before anything scrolls: its content overflows it.
    expect(target.scroller).toBe(body);
    await scrollOn(body, 100);
    expect(scrolls).toEqual([false]);
    expect(target.top()).toBe(100);
    expect(target.box()).toBe(body);
  });

  test('not a body that only clips, as with overflow-x: hidden on the root and the body', async () => {
    styled(root, 'overflow-x: hidden;');
    styled(body, 'margin: 0; overflow-x: hidden;');
    content();
    const target = setup();
    target.follow(body);
    expect(target.scroller).toBe(window);
    await scrollOn(window, 100);
    expect(target.top()).toBe(100);
  });

  test('whichever last scrolled, as the body once its content overflows it', async () => {
    styled(root, 'overflow: hidden;');
    styled(body, 'margin: 0; block-size: 100vh; overflow: auto;');
    const target = setup();
    target.follow(undefined);
    // Nothing overflows the body yet.
    expect(target.scroller).toBe(window);
    content();
    await scrollOn(body, 100);
    expect(scrolls).toEqual([true]);
    expect(target.scroller).toBe(body);
    expect(target.top()).toBe(100);
  });

  test('stop: it listens no more, and follows nothing', async () => {
    content();
    const target = setup();
    target.follow(undefined);
    target.stop();
    expect(target.scroller).toBeUndefined();
    expect(target.top()).toBe(0);
    await scrollUnfollowed(window, 100);
    expect(scrolls).toEqual([]);
    // Following again listens again.
    expect(target.follow(undefined)).toBe(true);
    await scrollOn(window, 200);
    expect(scrolls).toEqual([false]);
  });
});
