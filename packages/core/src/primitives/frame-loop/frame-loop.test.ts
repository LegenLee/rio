import { afterEach, describe, expect, test, vi } from 'vitest';
import { attachFrameLoop, type FrameLoopHandle } from './frame-loop';

let root: HTMLElement;
afterEach(() => root?.remove());

const frames = (count: number) =>
  new Promise<void>((resolve) => {
    const next = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => next(left - 1));
    next(count);
  });

describe('attachFrameLoop', () => {
  test('draws each frame while it runs and the element shows, and stops once it doesn’t run', async () => {
    root = document.body.appendChild(document.createElement('div'));
    let running = true;
    const draw = vi.fn();
    const loop = attachFrameLoop(root, () => running, draw);
    loop.sync();
    await frames(3);
    expect(draw.mock.calls.length).toBeGreaterThanOrEqual(2);
    root.style.display = 'none';
    await frames(1);
    const hidden = draw.mock.calls.length;
    await frames(2);
    expect(draw).toHaveBeenCalledTimes(hidden);
    root.style.display = '';
    running = false;
    loop.sync();
    await frames(2);
    expect(draw).toHaveBeenCalledTimes(hidden);
    loop.detach();
  });

  test('detached from its own draw, it stops there', async () => {
    root = document.body.appendChild(document.createElement('div'));
    const draw = vi.fn(() => loop.detach());
    const loop: FrameLoopHandle = attachFrameLoop(root, () => true, draw);
    loop.sync();
    await frames(4);
    expect(draw).toHaveBeenCalledTimes(1);
  });

  test('synced from its own draw, it still draws once a frame, and detaching ends it', async () => {
    root = document.body.appendChild(document.createElement('div'));
    const times: number[] = [];
    const loop: FrameLoopHandle = attachFrameLoop(
      root,
      () => true,
      (time) => {
        times.push(time);
        // A loop that asks for a frame twice doubles each time: stop before it runs away.
        if (times.length < 20) loop.sync();
      },
    );
    loop.sync();
    await frames(5);
    loop.detach();
    const drawn = times.length;
    expect(drawn).toBeGreaterThan(2);
    expect(new Set(times).size).toBe(drawn);
    await frames(2);
    expect(times.length).toBe(drawn);
  });
});
