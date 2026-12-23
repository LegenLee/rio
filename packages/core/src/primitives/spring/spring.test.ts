import { describe, expect, onTestFinished, test, vi } from 'vitest';
import {
  createSpring,
  readSpringParams,
  solveSpring,
  type Spring,
  type SpringParams,
} from './spring';

const UNDERDAMPED: SpringParams = { dampingRatio: 0.6, stiffness: 800 }; // expressive fast spatial
const CRITICAL: SpringParams = { dampingRatio: 1, stiffness: 1600 }; // default effects
const OVERDAMPED: SpringParams = { dampingRatio: 1.5, stiffness: 800 };

const sample = (params: SpringParams, velocity = 0) =>
  Array.from({ length: 300 }, (_, i) => solveSpring(params, 0, 100, velocity, i / 200).value);

describe('solveSpring', () => {
  test.each([UNDERDAMPED, CRITICAL, OVERDAMPED])('starts where it was told (%o)', (params) => {
    const { value, velocity } = solveSpring(params, 0, 100, 25, 0);
    // Floating point leaves crumbs around 1e-15 in the overdamped case.
    expect(value).toBeCloseTo(0, 10);
    expect(velocity).toBeCloseTo(25, 10);
  });

  test.each([UNDERDAMPED, CRITICAL, OVERDAMPED])('settles on the target (%o)', (params) => {
    const { value, velocity } = solveSpring(params, 0, 100, 0, 5);
    expect(value).toBeCloseTo(100, 3);
    expect(velocity).toBeCloseTo(0, 3);
  });

  test('an underdamped spring overshoots', () => {
    expect(Math.max(...sample(UNDERDAMPED))).toBeGreaterThan(100);
  });

  test.each([CRITICAL, OVERDAMPED])('a spring with damping ≥ 1 never overshoots (%o)', (params) => {
    expect(Math.max(...sample(params))).toBeLessThanOrEqual(100);
  });

  test.each([UNDERDAMPED, CRITICAL, OVERDAMPED])(
    'velocity is the derivative of position (%o)',
    (params) => {
      const h = 1e-6;
      for (const t of [0.01, 0.05, 0.1, 0.3]) {
        const before = solveSpring(params, 0, 100, 40, t - h).value;
        const after = solveSpring(params, 0, 100, 40, t + h).value;
        const { velocity } = solveSpring(params, 0, 100, 40, t);
        expect(velocity).toBeCloseTo((after - before) / (2 * h), 1);
      }
    },
  );
});

describe('createSpring', () => {
  test('animates to the target and comes to rest there', async () => {
    const onUpdate = vi.fn();
    const onRest = vi.fn();
    const spring = createSpring({ value: 0, onUpdate, onRest });
    spring.to(100, UNDERDAMPED);
    expect(spring.moving).toBe(true);
    await vi.waitFor(() => expect(onRest).toHaveBeenCalled(), { timeout: 2000 });
    expect(spring.moving).toBe(false);
    expect(onUpdate).toHaveBeenLastCalledWith(100);
    expect(onUpdate.mock.calls.length).toBeGreaterThan(2);
  });

  test('a new target takes over from the current position and velocity', async () => {
    const spring = createSpring({ value: 0, onUpdate: () => {} });
    spring.to(100, UNDERDAMPED);
    await new Promise((r) => setTimeout(r, 60));
    // Freeze the clock, so "before" and "after" are the same instant.
    const frozen = vi.spyOn(performance, 'now').mockReturnValue(performance.now());
    const before = { value: spring.value, velocity: spring.velocity };
    expect(before.velocity).toBeGreaterThan(0);

    spring.to(0, UNDERDAMPED);
    // Nothing jumps: the spring is still moving toward 100 for now, at the same speed.
    expect(spring.value).toBeCloseTo(before.value, 6);
    expect(spring.velocity).toBeCloseTo(before.velocity, 6);
    frozen.mockRestore();
    spring.stop();
  });

  test('an explicit velocity replaces the current one', () => {
    const frozen = vi.spyOn(performance, 'now').mockReturnValue(1000);
    const spring = createSpring({ value: 0, onUpdate: () => {} });
    spring.to(100, UNDERDAMPED, -250);
    expect(spring.velocity).toBe(-250);
    frozen.mockRestore();
    spring.stop();
  });

  test('jump moves at once', () => {
    const onUpdate = vi.fn();
    const spring = createSpring({ value: 0, onUpdate });
    spring.jump(42);
    expect(onUpdate).toHaveBeenCalledWith(42);
    expect(spring.value).toBe(42);
    expect(spring.moving).toBe(false);
  });

  test('an onUpdate that throws leaves it able to move again', () => {
    // Frames run by hand, so the error comes to the test and not to the page.
    let next: FrameRequestCallback | undefined;
    const request = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((callback) => ((next = callback), 1));
    onTestFinished(() => request.mockRestore());
    const frame = () => {
      const callback = next;
      next = undefined;
      callback?.(0);
    };
    let broken = true;
    const onUpdate = vi.fn(() => {
      if (broken) throw new Error('broken');
    });
    const spring = createSpring({ value: 0, onUpdate });
    spring.to(100, UNDERDAMPED);
    expect(frame).toThrow('broken');
    broken = false;
    spring.to(50, UNDERDAMPED);
    frame();
    expect(onUpdate).toHaveBeenCalledTimes(2);
  });

  describe('turned from its own onUpdate', () => {
    /** Heads to 100, calls `turn` once past 30, and records the updates and rests since. */
    const turned = async (turn: (spring: Spring) => void) => {
      const updates: { value: number; frame: CSSNumberish | null }[] = [];
      const onRest = vi.fn();
      let past = false;
      const spring: Spring = createSpring({
        value: 0,
        onUpdate: (value) => {
          if (past) updates.push({ value, frame: document.timeline.currentTime });
          else if (value > 30) {
            past = true;
            turn(spring);
          }
        },
        onRest,
      });
      spring.to(100, UNDERDAMPED);
      await vi.waitFor(() => expect(past).toBe(true));
      for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame);
      const { moving } = spring;
      spring.stop();
      return { updates, onRest, moving };
    };

    test('stop ends it there', async () => {
      const { updates, onRest, moving } = await turned((spring) => spring.stop());
      expect(updates).toEqual([]);
      expect(onRest).not.toHaveBeenCalled();
      expect(moving).toBe(false);
    });

    test('jump comes to rest once', async () => {
      const { updates, onRest, moving } = await turned((spring) => spring.jump(50));
      expect(updates.map(({ value }) => value)).toEqual([50]);
      expect(onRest).toHaveBeenCalledTimes(1);
      expect(moving).toBe(false);
    });

    test('stop, then a new target, updates once a frame', async () => {
      const { updates, moving } = await turned((spring) => {
        spring.stop();
        spring.to(0, UNDERDAMPED);
      });
      expect(moving).toBe(true);
      expect(updates.length).toBeGreaterThan(2);
      expect(new Set(updates.map(({ frame }) => frame)).size).toBe(updates.length);
    });

    test.each([
      ['stop', [], (spring: Spring) => spring.stop()],
      ['a jump', [50], (spring: Spring) => spring.jump(50)],
      ['a jump to where it is', [100], (spring: Spring) => spring.jump(100)],
      ['a new target', [0], (spring: Spring) => spring.to(0, CRITICAL)],
      ['a push', [100], (spring: Spring) => spring.to(100, CRITICAL, 800)],
    ])('%s as it arrives rests only where that ends: %o', async (_, ends, turn) => {
      const rests: number[] = [];
      let arrived = false;
      const spring: Spring = createSpring({
        value: 0,
        onUpdate: (value) => {
          if (arrived || value !== 100) return;
          arrived = true;
          turn(spring);
        },
        onRest: () => rests.push(spring.value),
      });
      spring.to(100, CRITICAL);
      await vi.waitFor(() => expect(arrived && !spring.moving).toBe(true), { timeout: 2000 });
      expect(rests).toEqual(ends);
    });
  });
});

describe('readSpringParams', () => {
  test('reads a token from CSS variables, or returns undefined', () => {
    const el = document.createElement('div');
    document.body.append(el);
    expect(readSpringParams(el, 'fast-spatial')).toBeUndefined();
    el.style.setProperty('--rio-motion-fast-spatial-damping', '0.6');
    el.style.setProperty('--rio-motion-fast-spatial-stiffness', '800');
    expect(readSpringParams(el, 'fast-spatial')).toEqual(UNDERDAMPED);
    el.remove();
  });
});
