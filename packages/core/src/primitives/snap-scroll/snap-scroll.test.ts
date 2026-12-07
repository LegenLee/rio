import { afterEach, describe, expect, test, vi } from 'vitest';
import { attachSnapScroll, type SnapScrollHandle, type SnapScrollOptions } from './snap-scroll';

const ITEM = 100;

let handle: SnapScrollHandle | undefined;
let scroller: HTMLElement;
/** Each item `onIndexChange` reported, with whether the person moved it there and at once */
let reported: [number, boolean, boolean][];
let settled: number;

/** A scroller one item long, of five items 100px long, down a column or along a row */
const setup = (axis: 'x' | 'y' = 'y', dir = 'ltr', options: Partial<SnapScrollOptions> = {}) => {
  scroller = document.createElement('div');
  scroller.dir = dir;
  scroller.style.cssText = `
    display: flex; flex-direction: ${axis === 'y' ? 'column' : 'row'};
    inline-size: ${ITEM}px; block-size: ${ITEM}px; overflow: auto;
  `;
  for (let i = 0; i < 5; i++) {
    const item = scroller.appendChild(document.createElement('div'));
    item.style.cssText = `flex: none; inline-size: ${ITEM}px; block-size: ${ITEM}px;`;
  }
  document.body.append(scroller);
  reported = [];
  settled = 0;
  handle = attachSnapScroll(scroller, {
    axis,
    onIndexChange: (...args) => reported.push(args),
    onSettle: () => settled++,
    ...options,
  });
  return handle;
};

/** Resolves once the scroller has scrolled, and the snap scroll has seen it. */
const scrolled = () =>
  new Promise((resolve) => scroller.addEventListener('scroll', resolve, { once: true }));
const ended = () =>
  new Promise((resolve) => scroller.addEventListener('scrollend', resolve, { once: true }));

afterEach(() => {
  handle?.detach();
  handle = undefined;
  scroller?.remove();
});

describe('attachSnapScroll', () => {
  test('a scroll at once to an item reports it, as Rio’s, at once', () => {
    const snap = setup();
    snap.scrollTo(2, false);
    expect(scroller.scrollTop).toBe(200);
    expect(reported).toEqual([[2, false, true]]);
    expect(snap.index).toBe(2);
    expect(snap.driver).toBeUndefined();
  });

  test('a smooth scroll heads for its item, reports the items on the way, and comes to rest', async () => {
    const snap = setup();
    const end = ended();
    snap.scrollTo(3, true);
    expect([snap.driver, snap.heading]).toEqual(['rio', 3]);
    await end;
    expect(scroller.scrollTop).toBe(300);
    expect(reported.at(-1)).toEqual([3, false, false]);
    expect(settled).toBe(1);
    expect([snap.driver, snap.heading, snap.moving]).toEqual([undefined, undefined, false]);
  });

  test('a scroll after a finger or a pen goes down is the person’s; a mouse’s isn’t', async () => {
    setup();
    scroller.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse' }));
    let scroll = scrolled();
    const end = ended();
    scroller.scrollTop = 100;
    await scroll;
    expect(reported.at(-1)).toEqual([1, false, false]);
    // At rest before the next one, which a late rest would take for Rio's
    await end;
    scroller.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }));
    scroll = scrolled();
    scroller.scrollTop = 200;
    await scroll;
    expect(reported.at(-1)).toEqual([2, true, false]);
  });

  test('the component says when a wheel’s scroll is the person’s', async () => {
    const snap = setup();
    snap.personScrolls();
    const scroll = scrolled();
    scroller.scrollTop = 100;
    await scroll;
    expect(reported.at(-1)).toEqual([1, true, false]);
  });

  test('already there, a smooth scroll on its way stops', async () => {
    const snap = setup();
    snap.scrollTo(1, false);
    snap.scrollTo(4, true);
    expect(snap.driver).toBe('rio');
    snap.scrollTo(1, true);
    expect([snap.driver, snap.heading]).toEqual([undefined, undefined]);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    expect(scroller.scrollTop).toBe(100);
  });

  test('a jump moves by whole items at once', () => {
    const snap = setup();
    snap.scrollTo(1, false);
    snap.jump(2);
    expect(scroller.scrollTop).toBe(300);
    expect(reported.at(-1)).toEqual([3, false, true]);
  });

  test('with a finger on it, it isn’t at rest', async () => {
    setup();
    scroller.dispatchEvent(new TouchEvent('touchstart'));
    scroller.dispatchEvent(new Event('scrollend'));
    expect(settled).toBe(0);
    scroller.dispatchEvent(new TouchEvent('touchend'));
    scroller.dispatchEvent(new Event('scrollend'));
    expect(settled).toBe(1);
  });

  test('a smooth scroll cut short of where it heads isn’t at rest', () => {
    const snap = setup();
    snap.scrollTo(4, true);
    // A stop on the way, far from item 4
    scroller.dispatchEvent(new Event('scrollend'));
    expect(settled).toBe(0);
    expect(snap.driver).toBe('rio');
  });

  test('along a row right to left, the first item is at the right', async () => {
    const snap = setup('x', 'rtl');
    snap.scrollTo(2, false);
    expect(scroller.scrollLeft).toBe(-200);
    expect(snap.index).toBe(2);
    const scroll = scrolled();
    scroller.scrollLeft = -100;
    await scroll;
    expect(reported.at(-1)).toEqual([1, false, false]);
  });

  test('a change of size is reported', async () => {
    const onResize = vi.fn();
    setup('y', 'ltr', { onResize });
    await vi.waitFor(() => expect(onResize).toHaveBeenCalled());
    onResize.mockClear();
    scroller.style.blockSize = '150px';
    await vi.waitFor(() => expect(onResize).toHaveBeenCalled());
  });

  test('detach stops following', async () => {
    setup();
    handle!.detach();
    handle = undefined;
    scroller.scrollTop = 200;
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(reported).toEqual([]);
  });
});
