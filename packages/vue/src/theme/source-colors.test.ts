// Source colors read from an image in the browser (`sourceColorsFromImage` from tokens, which
// `@rio-m3e/vue` passes on): from a canvas, an image file, or an `<img>` still loading, read small.
import { afterEach, expect, test, vi } from 'vitest';
import { sourceColorsFromImage } from '../index';

/** A canvas of `width` × `height` px, its left half red and its right half blue */
const halves = (width = 200, height = 100) => {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#ff0000';
  context.fillRect(0, 0, width / 2, height);
  context.fillStyle = '#0000ff';
  context.fillRect(width / 2, 0, width / 2, height);
  return canvas;
};

const asBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve) => canvas.toBlob((blob) => resolve(blob!), 'image/png'));

afterEach(() => {
  vi.restoreAllMocks();
});

test('a canvas, an image file, and an <img> still loading give its colors', async () => {
  const canvas = halves();
  const colors = await sourceColorsFromImage(canvas);
  expect([...colors].sort()).toEqual(['#0000ff', '#ff0000']);

  const blob = await asBlob(canvas);
  expect(await sourceColorsFromImage(blob)).toEqual(colors);

  const image = new Image();
  const onload = () => {};
  image.onload = onload;
  const url = URL.createObjectURL(blob);
  image.src = url;
  expect(await sourceColorsFromImage(image)).toEqual(colors);
  // The app's element is left as it was.
  expect(image.onload).toBe(onload);
  URL.revokeObjectURL(url);
});

test('a large image is read at 112 × 112 px, each pixel one of its own', async () => {
  const read = vi.spyOn(OffscreenCanvasRenderingContext2D.prototype, 'getImageData');
  // A checkerboard of red and blue pixels, which a blend would turn purple
  const canvas = Object.assign(document.createElement('canvas'), { width: 1000, height: 1000 });
  const context = canvas.getContext('2d')!;
  const pixels = context.createImageData(1000, 1000);
  for (let i = 0; i < 1000 * 1000; i++) {
    const red = (i % 1000) % 2 === Math.floor(i / 1000) % 2;
    pixels.data.set(red ? [255, 0, 0, 255] : [0, 0, 255, 255], i * 4);
  }
  context.putImageData(pixels, 0, 0);
  const colors = await sourceColorsFromImage(canvas);
  expect(read).toHaveBeenCalledWith(0, 0, 112, 112);
  expect(colors.every((color) => color === '#ff0000' || color === '#0000ff')).toBe(true);
});

test('an SVG is read with a size of its own, and is an error without one', async () => {
  const svg = (size: string) => {
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 2" ${size}>` +
        '<rect width="2" height="2" fill="#f00"/>' +
        '<rect x="2" width="2" height="2" fill="#00f"/></svg>',
    )}`;
    return image;
  };
  const colors = await sourceColorsFromImage(svg('width="40" height="20"'));
  expect([...colors].sort()).toEqual(['#0000ff', '#ff0000']);
  await expect(sourceColorsFromImage(svg(''))).rejects.toThrow();
});

test('an image that can’t load is an error', async () => {
  const image = new Image();
  image.src = 'data:image/png;base64,bm90IGFuIGltYWdl';
  await expect(sourceColorsFromImage(image)).rejects.toThrow();
});
