import { afterEach, describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
  attachScrollFollow,
  type ScrollFollowHandle,
  type ScrollFollowOptions,
} from './scroll-follow';

// Without the theme's spring variables on the page, settling is instant.

const RANGE = 64;

let handle: ScrollFollowHandle | undefined;
let box: HTMLElement;
let spacer: HTMLElement;
let element: HTMLElement;
let outside: HTMLButtonElement;
/** Each offset `apply` got, in order */
let applied: number[];

/**
 * A 300px box whose 2000px of content scrolls (1700px of scrolling), the following element with a
 * button in it, and a button outside both.
 */
const setup = (options: Partial<ScrollFollowOptions> = {}) => {
  box = document.createElement('div');
  box.style.cssText = 'block-size: 300px; overflow: auto;';
  spacer = box.appendChild(document.createElement('div'));
  spacer.style.blockSize = '2000px';
  element = document.createElement('div');
  element.style.blockSize = `${RANGE}px`;
  element.appendChild(document.createElement('button')).textContent = 'Inside';
  outside = document.createElement('button');
  outside.textContent = 'Outside';
  document.body.append(outside, element, box);
  applied = [];
  handle = attachScrollFollow(element, {
    target: () => box,
    mode: () => 'hide',
    range: () => RANGE,
    apply: (offset) => applied.push(offset),
    ...options,
  });
  return handle;
};

/** Scrolls the box: `scrolled` as the follower has seen the scroll, `stopped` as it stops. */
const scrollTo = (top: number) => {
  const scrolled = new Promise((resolve) =>
    box.addEventListener('scroll', resolve, { once: true }),
  );
  const stopped = new Promise((resolve) =>
    box.addEventListener('scrollend', resolve, { once: true }),
  );
  box.scrollTo({ top, behavior: 'instant' });
  return { scrolled, stopped };
};

/**
 * Scrolls a collapsing element's content part way, and waits for the content to scroll on to
 * `end` and stop there, before anything else scrolls it.
 */
const settlesFrom = async (top: number, end: number) => {
  const { scrolled, stopped } = scrollTo(top);
  await scrolled;
  expect(handle!.offset).toBe(top);
  // The follower takes the stop first, and scrolls the content on.
  await stopped;
  const on = new Promise((resolve) => box.addEventListener('scrollend', resolve, { once: true }));
  await on;
  expect(box.scrollTop).toBe(end);
  expect(handle!.offset).toBe(end);
};

/** Scrolls the box, and resolves with the offset as the follower has seen the scroll. */
const offsetAt = async (top: number) => {
  await scrollTo(top).scrolled;
  return handle!.offset;
};

afterEach(() => {
  handle?.detach();
  handle = undefined;
  for (const node of [outside, element, box]) node?.remove();
});

describe('attachScrollFollow', () => {
  test('hide: the offset follows each scroll, either way, up to the range, and is 0 at the top', async () => {
    setup();
    expect(applied).toEqual([0]);
    expect(await offsetAt(30)).toBe(30);
    expect(await offsetAt(500)).toBe(RANGE);
    expect(await offsetAt(480)).toBe(RANGE - 20);
    // Up again anywhere: it comes back as far as the content scrolls.
    expect(await offsetAt(1000)).toBe(RANGE);
    expect(await offsetAt(0)).toBe(0);
    expect(applied.at(-1)).toBe(0);
  });

  test('stopping part way, it goes to the nearer end', async () => {
    setup();
    await scrollTo(500).stopped;
    expect(handle!.offset).toBe(RANGE);
    // 20px up: more than half of it still out, it goes all the way.
    const up = scrollTo(480);
    await up.scrolled;
    expect(handle!.offset).toBe(RANGE - 20);
    await up.stopped;
    expect(handle!.offset).toBe(RANGE);
    // 40px up: less than half out, it comes back.
    const further = scrollTo(440);
    await further.scrolled;
    expect(handle!.offset).toBe(RANGE - 40);
    await further.stopped;
    expect(handle!.offset).toBe(0);
  });

  test('settles: false leaves it where the scrolling stopped', async () => {
    setup({ settles: false });
    await scrollTo(500).stopped;
    await scrollTo(480).stopped;
    expect(handle!.offset).toBe(RANGE - 20);
    await scrollTo(440).stopped;
    expect(handle!.offset).toBe(RANGE - 60);
  });

  test('collapse: the offset is how far the content is from its top, and part way the content scrolls on', async () => {
    setup({ mode: () => 'collapse' });
    await scrollTo(500).stopped;
    expect(handle!.offset).toBe(RANGE);
    // Up again, it stays collapsed until the content nears its top.
    await scrollTo(300).stopped;
    expect(handle!.offset).toBe(RANGE);
    // Stopping past half the range, the content scrolls on to it, and stops there.
    await settlesFrom(40, RANGE);
    // Short of half, back to the top
    await settlesFrom(20, 0);
  });

  test('none: it doesn’t follow, and the element is in place, until the mode changes', async () => {
    let mode: ScrollFollowOptions['mode'] = () => 'none';
    setup({ mode: () => mode() });
    expect(applied).toEqual([0]);
    await scrollTo(500).stopped;
    expect(handle!.offset).toBe(0);
    expect(applied).toEqual([0]);
    mode = () => 'hide';
    handle!.update();
    expect(await offsetAt(530)).toBe(30);
  });

  test('endsInPlace: it hides only as far as the content can still scroll with it in place', async () => {
    setup({ endsInPlace: true });
    expect(await offsetAt(1000)).toBe(RANGE);
    // 40px from the end, 40px out
    expect(await offsetAt(1660)).toBe(40);
    // At the end, in place
    expect(await offsetAt(1700)).toBe(0);
  });

  test('endsInPlace, giving its room to the content: half as far, and the content never pulled back', async () => {
    // The content scrolls as much less as the element is out, as a bar in a column's last row.
    setup({
      endsInPlace: true,
      givesRoom: () => true,
      settles: false,
      apply: (offset) => {
        applied.push(offset);
        spacer.style.blockSize = `${2000 - offset}px`;
      },
    });
    expect(await offsetAt(1000)).toBe(RANGE);
    // 100px from the end: half of it, where without giving room it would be all of the range
    expect(await offsetAt(1600)).toBe(50);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    expect(box.scrollTop).toBe(1600);
    // On to the end the content has now: room is left to scroll on, and the element comes back.
    const end = box.scrollHeight - box.clientHeight;
    expect(end).toBe(1650);
    expect(await offsetAt(end)).toBe(25);
    expect(box.scrollTop).toBe(end);
  });

  test('the keyboard’s focus in it, or a key pressed in it, brings it back; a click’s focus doesn’t', async () => {
    setup();
    const inside = element.querySelector('button')!;
    expect(await offsetAt(500)).toBe(RANGE);
    await userEvent.click(inside);
    expect(document.activeElement).toBe(inside);
    expect(handle!.offset).toBe(RANGE);
    await userEvent.keyboard('{Shift}');
    expect(handle!.offset).toBe(0);
    // While the focus stays in it, it stays in place.
    expect(await offsetAt(800)).toBe(0);

    // The focus leaving, it follows again.
    outside.focus();
    expect(await offsetAt(900)).toBe(RANGE);
    // Tab from outside: keyboard focus
    await userEvent.tab();
    expect(document.activeElement).toBe(inside);
    expect(handle!.offset).toBe(0);
  });

  test('update follows a new target, and applies the offset again', async () => {
    let target = () => box;
    setup({ target: () => target() });
    expect(await offsetAt(500)).toBe(RANGE);
    const other = document.createElement('div');
    other.style.cssText = 'block-size: 300px; overflow: auto;';
    other.appendChild(document.createElement('div')).style.blockSize = '2000px';
    document.body.append(other);
    try {
      target = () => other;
      const calls = applied.length;
      handle!.update();
      // Applied again, once, as after a render that wrote over it: the new box is at its top, so
      // in place.
      expect(applied.slice(calls)).toEqual([0]);
      // The new box moves it; the old one no longer does.
      const scrolled = new Promise((resolve) =>
        other.addEventListener('scroll', resolve, { once: true }),
      );
      other.scrollTo({ top: 500, behavior: 'instant' });
      await scrolled;
      expect(handle!.offset).toBe(RANGE);
      await scrollTo(0).stopped;
      expect(handle!.offset).toBe(RANGE);
      // Back at the new box's top, it is in place.
      other.scrollTo({ top: 0, behavior: 'instant' });
      await vi.waitFor(() => expect(handle!.offset).toBe(0));
    } finally {
      other.remove();
    }
  });

  test('detach puts the element back in place and stops following', async () => {
    setup();
    expect(await offsetAt(500)).toBe(RANGE);
    handle!.detach();
    expect(applied.at(-1)).toBe(0);
    expect(handle!.offset).toBe(0);
    const calls = applied.length;
    await scrollTo(900).stopped;
    expect(applied).toHaveLength(calls);
    handle = undefined;
  });
});
