import { Hct, argbFromHex, sourceColorFromImageBytes } from '@material/material-color-utilities';
import { describe, expect, test } from 'vitest';
import { readSize, sourceColorsFromPixels } from './image';

/** RGBA bytes of `count` pixels of one color */
const fill = (count: number, [r, g, b, a = 255]: number[]) =>
  Uint8ClampedArray.from({ length: count * 4 }, (_, i) => [r, g, b, a][i % 4]!);

const join = (...parts: Uint8ClampedArray[]) => {
  const all = new Uint8ClampedArray(parts.reduce((n, part) => n + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
};

/** A picture of hues and shades across 64 × 64 pixels */
const picture = () =>
  Uint8ClampedArray.from({ length: 64 * 64 * 4 }, (_, i) => {
    const pixel = Math.floor(i / 4);
    const [x, y] = [pixel % 64, Math.floor(pixel / 64)];
    return [x * 4, y * 4, ((x + y) * 2) % 256, 255][i % 4]!;
  });

describe('sourceColorsFromPixels', () => {
  test('one color: that color', () => {
    expect(sourceColorsFromPixels(fill(100, [0x67, 0x50, 0xa4]))).toEqual(['#6750a4']);
  });

  test('its best color is the one material-color-utilities picks from the same bytes', () => {
    const bytes = picture();
    const colors = sourceColorsFromPixels(bytes);
    // Its quantizer starts from a random grouping: the two can be a shade apart.
    const hue = (argb: number) => Hct.fromInt(argb).hue;
    const apart = Math.abs(hue(argbFromHex(colors[0]!)) - hue(sourceColorFromImageBytes(bytes)));
    expect(Math.min(apart, 360 - apart)).toBeLessThan(5);
    expect(colors.length).toBeGreaterThan(1);
    expect(colors.length).toBeLessThanOrEqual(4);
    // Fewer can pick others after the first, further apart in hue.
    expect(sourceColorsFromPixels(bytes, { count: 2 }).length).toBeLessThanOrEqual(2);
  });

  test('pixels that aren’t fully opaque are left out', () => {
    const bytes = join(fill(300, [0xff, 0, 0, 254]), fill(100, [0, 0x60, 0xff]));
    expect(sourceColorsFromPixels(bytes)).toEqual(['#0060ff']);
  });

  test('without a color that suits a theme, the fallback', () => {
    expect(sourceColorsFromPixels(fill(100, [0x80, 0x80, 0x80]))).toEqual(['#4285f4']);
    expect(sourceColorsFromPixels(fill(100, [0, 0, 0, 0]), { fallback: '#386a20' })).toEqual([
      '#386a20',
    ]);
  });
});

describe('readSize', () => {
  test('an image larger than 112 × 112 px in area is read smaller, in proportion', () => {
    expect(readSize(1000, 1000)).toEqual({ width: 112, height: 112 });
    expect(readSize(4000, 3000)).toEqual({ width: 129, height: 96 });
  });

  test('one no larger is read as it is; a side never goes below 1px', () => {
    expect(readSize(100, 100)).toEqual({ width: 100, height: 100 });
    expect(readSize(1000, 10)).toEqual({ width: 1000, height: 10 });
    expect(readSize(100000, 1)).toEqual({ width: 35417, height: 1 });
    expect(readSize(1, 1_000_000)).toEqual({ width: 1, height: 112000 });
  });
});
