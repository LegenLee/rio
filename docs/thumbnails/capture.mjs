// Captures the thumbnails of the components overview (components/overview.md): Rio draws each
// scene of scenes/, in light and in dark, and Chromium saves it as
// public/thumbnails/<component id>-<light|dark>.webp. Run it again when a component's look
// changes, for every scene or for the ids given:
//
//   pnpm --filter @rio-m3e/docs thumbnails [button switch ...]
//
// Needs Playwright's Chromium (`pnpm exec playwright install chromium`).
import vue from '@vitejs/plugin-vue';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer, defaultClientConditions } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = fileURLToPath(new URL('../public/thumbnails/', import.meta.url));
/** The images' size in pixels: a scene's width in CSS pixels scales to it. */
const IMAGE = { width: 640, height: 400 };
/** WebP's quality, from 0 to 1 */
const QUALITY = 0.9;
const SCHEMES = ['light', 'dark'];

const only = process.argv.slice(2);

const server = await createServer({
  root,
  configFile: false,
  logLevel: 'warn',
  plugins: [vue()],
  // Rio's packages from src, as on the docs site
  resolve: { conditions: ['@rio-m3e/source', ...defaultClientConditions] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch();

try {
  const list = await browser.newPage();
  await list.goto(url);
  const scenes = await list
    .waitForFunction(() => window.scenes)
    .then((handle) => handle.jsonValue());
  await list.close();
  const unknown = only.filter((id) => !scenes.some((scene) => scene.id === id));
  if (unknown.length) throw new Error(`No scene for ${unknown.join(', ')}`);

  await mkdir(out, { recursive: true });
  for (const { id, width, height } of scenes) {
    if (only.length && !only.includes(id)) continue;
    if (width % 8) throw new Error(`${id}: the width, ${width}, isn't a multiple of 8`);
    const scale = IMAGE.width / width;
    /** The frame the image shows, at the window's top */
    const frame = { x: 0, y: 0, width, height: IMAGE.height / scale };
    const context = await browser.newContext({
      viewport: { width, height: Math.max(height ?? 0, frame.height) },
      deviceScaleFactor: scale,
      // Springs jump to where they go, so nothing is caught on its way.
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    page.on('console', (message) => {
      if (['warning', 'error'].includes(message.type())) console.warn(`${id}: ${message.text()}`);
    });
    page.on('pageerror', (error) => console.error(`${id}: ${error.message}`));
    for (const scheme of SCHEMES) {
      await page.goto(`${url}?scene=${id}&scheme=${scheme}`);
      await page.waitForFunction(() => window.ready);
      await page.evaluate(settle);
      // What a scene's element asks for, with the mouse, as a user would: `data-capture="click"`
      // presses it, as a button that opens a menu, and `"hover"` rests the pointer on it, as on
      // one with a tooltip. A focus moved by a press shows no focus ring.
      for (const element of await page.locator('[data-capture="click"]').all()) {
        await element.click();
        await page.mouse.move(0, 0);
      }
      for (const element of await page.locator('[data-capture="hover"]').all()) {
        await element.hover();
      }
      await page.evaluate(settle);
      const webp = await page.evaluate(toWebp, {
        png: (await page.screenshot({ clip: frame })).toString('base64'),
        quality: QUALITY,
      });
      await writeFile(`${out}${id}-${scheme}.webp`, Buffer.from(webp, 'base64'));
      console.log(`${id}-${scheme}.webp`);
    }
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}

/** In the page: waits for its transitions and other finite animations to end. */
async function settle() {
  // An animation that ends may start another, as a menu's items after the menu.
  for (let round = 0; round < 10; round++) {
    const running = document
      .getAnimations()
      .filter(
        (animation) =>
          animation.playState === 'running' &&
          animation.effect?.getComputedTiming().endTime !== Infinity,
      );
    if (!running.length) break;
    await Promise.all(running.map((animation) => animation.finished.catch(() => {})));
  }
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

/** In the page: a PNG screenshot, in base64, as a WebP, in base64 */
async function toWebp({ png, quality }) {
  const blob = await (await fetch(`data:image/png;base64,${png}`)).blob();
  const bitmap = await createImageBitmap(blob);
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  canvas.getContext('2d').drawImage(bitmap, 0, 0);
  const webp = await canvas.convertToBlob({ type: 'image/webp', quality });
  const bytes = new Uint8Array(await webp.arrayBuffer());
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
