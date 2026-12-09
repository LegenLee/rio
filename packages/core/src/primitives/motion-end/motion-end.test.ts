import { afterEach, describe, expect, test, vi } from 'vitest';
import { createMotionEnd } from './motion-end';

let root: HTMLElement;
/** An element in the page, with a child */
const mount = () => {
  root = document.createElement('div');
  root.append(document.createElement('span'));
  document.body.append(root);
  return root;
};
/** A short animation on an element, as a closing motion */
const move = (element: Element, options: KeyframeAnimationOptions = { duration: 40 }) =>
  element.animate([{ opacity: 1 }, { opacity: 0 }], options);
/** Resolves after `ms` */
const after = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

afterEach(() => root?.remove());

describe('createMotionEnd', () => {
  test('reports once the motion running now has ended, and stops waiting', async () => {
    const element = mount();
    const animation = move(element);
    const ends = createMotionEnd(element);
    const then = vi.fn();
    ends.wait(then);
    expect(ends.waiting()).toBe(true);
    await animation.finished;
    await vi.waitFor(() => expect(then).toHaveBeenCalledOnce());
    expect(ends.waiting()).toBe(false);
  });

  test('only the last wait reports', async () => {
    const element = mount();
    move(element);
    const ends = createMotionEnd(element);
    const first = vi.fn();
    const last = vi.fn();
    ends.wait(first);
    ends.wait(last);
    await vi.waitFor(() => expect(last).toHaveBeenCalledOnce());
    await after(20);
    expect(first).not.toHaveBeenCalled();
  });

  test('a cancelled wait reports nothing', async () => {
    const element = mount();
    const animation = move(element);
    const ends = createMotionEnd(element);
    const then = vi.fn();
    ends.wait(then);
    ends.cancel();
    expect(ends.waiting()).toBe(false);
    await animation.finished;
    await after(20);
    expect(then).not.toHaveBeenCalled();
  });

  test('what it holds moves too, with `subtree`', async () => {
    const element = mount();
    const animation = move(element.firstElementChild!, { duration: 80 });
    const ends = createMotionEnd(element, { subtree: true });
    const then = vi.fn();
    ends.wait(then);
    await after(20);
    expect(then).not.toHaveBeenCalled();
    await animation.finished;
    await vi.waitFor(() => expect(then).toHaveBeenCalledOnce());
  });

  test('an animation that never ends isn’t waited for', async () => {
    const element = mount();
    move(element.firstElementChild!, { duration: 40, iterations: Infinity });
    const ends = createMotionEnd(element, { subtree: true });
    const then = vi.fn();
    ends.wait(then);
    await vi.waitFor(() => expect(then).toHaveBeenCalledOnce());
  });

  test('then what `settle` waits for; a cancel while it settles reports nothing', async () => {
    const element = mount();
    const animation = move(element);
    const ends = createMotionEnd(element);
    let settled!: () => void;
    const settle = vi.fn(() => new Promise<void>((resolve) => (settled = resolve)));
    const then = vi.fn();
    ends.wait(then, settle);
    await animation.finished;
    await vi.waitFor(() => expect(settle).toHaveBeenCalledOnce());
    expect(then).not.toHaveBeenCalled();
    settled();
    await vi.waitFor(() => expect(then).toHaveBeenCalledOnce());

    move(element);
    ends.wait(then, settle);
    await vi.waitFor(() => expect(settle).toHaveBeenCalledTimes(2));
    ends.cancel();
    settled();
    await after(20);
    expect(then).toHaveBeenCalledOnce();
  });
});
