// Source colors from an image, for a theme made from what the app shows, such as an album cover:
// its pixels quantized to at most 128 colors (`QuantizerCelebi`), and those ranked by how well
// they suit a theme (`Score`), best first, both from material-color-utilities.
//
// - `sourceColorsFromPixels` reads RGBA bytes, as `ImageData.data` holds them, anywhere, a server
//   or a worker too. A pixel that isn't fully opaque is left out.
// - `sourceColorsFromImage` reads what the browser can draw: an `<img>`, waiting for it to load,
//   which for one that loads lazily is when it nears the viewport, or never for one not in the
//   page; a `<canvas>`; a `<video>`'s frame; an `ImageBitmap`; or a `Blob` of an image file. An
//   image larger than 112 × 112 px in area is read scaled down, in proportion, by the factor that
//   brings its area to that, a side never below 1px, each pixel one of the image's own rather than
//   a blend. It leaves the element as it is. The browser throws for an image from another origin
//   without CORS, and for an SVG without a size of its own, a `width` and a `height`.
// - An image without a color that suits a theme, as one all gray, gives the fallback, #4285f4
//   unless another is given.
// - The quantizer starts from a random grouping, so an image of many colors can give colors a
//   shade apart from one call to the next. One of a few colors gives them exactly.

import {
  QuantizerCelebi,
  Score,
  argbFromHex,
  argbFromRgb,
  hexFromArgb,
} from '@material/material-color-utilities';

export interface SourceColorOptions {
  /**
   * How many colors at most, best first, as far apart in hue as the image allows: a smaller count
   * can pick others after the first. Defaults to 4.
   */
  count?: number;
  /** The color for an image with none that suits a theme, as one all gray. Defaults to #4285f4. */
  fallback?: string;
}

/** The most colors the pixels are quantized to */
const MAX_COLORS = 128;
/** The largest area an image is read at, in px */
const MAX_AREA = 112 * 112;

/** The size an image is read at: scaled down, in proportion, by the factor that fits `MAX_AREA` */
export function readSize(width: number, height: number): { width: number; height: number } {
  const area = width * height;
  const scale = area > MAX_AREA ? Math.sqrt(MAX_AREA / area) : 1;
  return {
    width: Math.max(1, Math.trunc(width * scale)),
    height: Math.max(1, Math.trunc(height * scale)),
  };
}

/** The source colors of an image's RGBA bytes, as hex, best first */
export function sourceColorsFromPixels(
  pixels: ArrayLike<number>,
  options: SourceColorOptions = {},
): string[] {
  const argb: number[] = [];
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (pixels[i + 3]! < 255) continue;
    argb.push(argbFromRgb(pixels[i]!, pixels[i + 1]!, pixels[i + 2]!));
  }
  const ranked = Score.score(QuantizerCelebi.quantize(argb, MAX_COLORS), {
    desired: options.count ?? 4,
    ...(options.fallback === undefined ? {} : { fallbackColorARGB: argbFromHex(options.fallback) }),
  });
  return ranked.map(hexFromArgb);
}

/** A 2D context to read pixels from: an `OffscreenCanvas`'s where there is one, as in a worker */
const readingContext = (width: number, height: number) => {
  const canvas =
    typeof OffscreenCanvas === 'function'
      ? new OffscreenCanvas(width, height)
      : Object.assign(document.createElement('canvas'), { width, height });
  const context = canvas.getContext('2d', { willReadFrequently: true }) as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  if (!context) throw new Error('[rio] no 2D canvas to read the image with');
  return context;
};

/** The source colors of an image, as hex, best first */
export async function sourceColorsFromImage(
  image: ImageBitmapSource,
  options: SourceColorOptions = {},
): Promise<string[]> {
  // An `<img>` still loading is waited for.
  if ('decode' in image && typeof image.decode === 'function') await image.decode();
  const bitmap = await createImageBitmap(image);
  try {
    const { width, height } = readSize(bitmap.width, bitmap.height);
    const context = readingContext(width, height);
    context.imageSmoothingEnabled = false;
    context.drawImage(bitmap, 0, 0, width, height);
    return sourceColorsFromPixels(context.getImageData(0, 0, width, height).data, options);
  } finally {
    bitmap.close();
  }
}
