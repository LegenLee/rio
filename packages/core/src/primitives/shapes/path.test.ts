import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { interpolateCubic, straightCubic } from './cubic';
import { materialShape } from './material-shapes';
import { createMorph } from './morph';
import { cubicsPath, cubicsShape } from './path';
import { roundedPolygon } from './polygon';

describe('cubicsPath', () => {
  test('moves to the first anchor, curves to each end, and closes', () => {
    expect(
      cubicsPath([
        [0, 0, 1, 2, 3, 4, 5, 6],
        [5, 6, 7, 8, 9, 10, 0, 0],
      ]),
    ).toBe('M0 0C1 2 3 4 5 6C7 8 9 10 0 0Z');
  });

  test('draws a polygon from its cubics', () => {
    const square = roundedPolygon({ vertices: [0, 0, 1, 0, 1, 1, 0, 1] });
    expect(cubicsPath(square.cubics)).toMatch(/^M\S+ \S+(C(\S+ ){5}\S+){4}Z$/);
  });

  test('is empty for no cubics', () => {
    expect(cubicsPath([])).toBe('');
  });

  test('reads back in the browser as the same outline', () => {
    const d = cubicsPath([straightCubic(0, 0, 10, 0), straightCubic(10, 0, 0, 0)]);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    expect(path.getTotalLength()).toBeCloseTo(20);
  });
});

describe('cubicsShape', () => {
  test('starts at the first anchor, curves to each end in percentages, and closes', () => {
    expect(
      cubicsShape([
        [0, 0, 1, 2, 3, 4, 5, 6],
        [5, 6, 7, 8, 9, 10, 0, 0],
      ]),
    ).toBe(
      'shape(from 0% 0%, curve to 500% 600% with 100% 200% / 300% 400%, ' +
        'curve to 0% 0% with 700% 800% / 900% 1000%, close)',
    );
  });

  test('is empty for no cubics', () => {
    expect(cubicsShape([])).toBe('');
  });

  test('is a shape CSS reads, also where a number is written with an exponent', () => {
    expect(CSS.supports('clip-path', cubicsShape(materialShape('cookie-9-sided').cubics))).toBe(
      true,
    );
    const tiny = cubicsShape([
      straightCubic(1e-9, 0, 1, 0),
      straightCubic(1, 0, 1, 1),
      straightCubic(1, 1, 1e-9, 0),
    ]);
    expect(tiny).toContain('1e-7%');
    expect(CSS.supports('clip-path', tiny)).toBe(true);
  });

  describe('in CSS', () => {
    const morph = createMorph(materialShape('circle'), materialShape('flower'));
    const start = cubicsShape(morph.cubics(0));
    const end = cubicsShape(morph.cubics(1));
    let element: HTMLElement;

    beforeEach(() => {
      element = document.createElement('div');
      element.style.inlineSize = '100px';
      element.style.blockSize = '100px';
      document.body.append(element);
    });

    afterEach(() => {
      element.remove();
    });

    /** The numbers in a shape, as CSS writes it back */
    const numbers = (shape: string) => shape.match(/-?[\d.]+(?:e-?\d+)?/g)!.map(Number);

    /** That CSS draws the shape within a thousandth of a percent */
    const expectShape = (actual: string, expected: string) => {
      const drawn = numbers(actual);
      const wanted = numbers(expected);
      expect(drawn).toHaveLength(wanted.length);
      for (const [i, n] of drawn.entries()) expect(n).toBeCloseTo(wanted[i]!, 3);
    };

    /** Starts a transition on the element from one shape to another */
    const transition = (from: string, to: string) => {
      element.style.transition = 'clip-path 1s linear';
      element.style.clipPath = from;
      // Reads the style, so the next one changes from it
      void getComputedStyle(element).clipPath;
      element.style.clipPath = to;
    };

    test('draws the shape a morph gives at each progress between its ends', () => {
      const animation = element.animate([{ clipPath: start }, { clipPath: end }], {
        duration: 1000,
        fill: 'both',
      });
      animation.pause();
      for (const progress of [0.25, 0.5, 0.75]) {
        animation.currentTime = progress * 1000;
        expectShape(getComputedStyle(element).clipPath, cubicsShape(morph.cubics(progress)));
      }
    });

    test('and past the end, where an easing overshoots', () => {
      const animation = element.animate([{ clipPath: start }, { clipPath: end }], {
        duration: 1000,
        // The expressive fast-spatial token's curve
        easing: 'cubic-bezier(0.42, 1.67, 0.21, 0.9)',
        fill: 'both',
      });
      animation.pause();
      animation.currentTime = 400;
      const progress = animation.effect!.getComputedTiming().progress!;
      expect(progress).toBeGreaterThan(1);
      expectShape(getComputedStyle(element).clipPath, cubicsShape(morph.cubics(progress)));
    });

    test('transitions between a morph’s ends', () => {
      transition(start, end);
      expect(element.getAnimations()).toHaveLength(1);
    });

    test('changes at once between shapes of different numbers of cubics', () => {
      const circle = materialShape('circle').cubics;
      const flower = materialShape('flower').cubics;
      expect(circle.length).not.toBe(flower.length);
      transition(cubicsShape(circle), cubicsShape(flower));
      expect(element.getAnimations()).toHaveLength(0);
    });

    test('pairs the cubics of two shapes of the same number in order, unlike a morph', () => {
      const circle = materialShape('circle').cubics;
      const pentagon = materialShape('pentagon').cubics;
      expect(circle.length).toBe(pentagon.length);
      transition(cubicsShape(circle), cubicsShape(pentagon));
      const [animation] = element.getAnimations();
      animation!.pause();
      animation!.currentTime = 500;
      const halfway = cubicsShape(circle.map((c, i) => interpolateCubic(c, pentagon[i]!, 0.5)));
      expectShape(getComputedStyle(element).clipPath, halfway);
      // The morph's halfway shape is another.
      const morphed = numbers(
        cubicsShape(createMorph(materialShape('circle'), materialShape('pentagon')).cubics(0.5)),
      );
      const drawn = numbers(halfway);
      expect(
        morphed.length !== drawn.length || morphed.some((n, i) => Math.abs(n - drawn[i]!) > 1),
      ).toBe(true);
    });
  });
});
