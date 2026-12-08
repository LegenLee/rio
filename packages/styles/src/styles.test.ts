import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
// TODO: Import `@rio-m3e/core` and `@rio-m3e/tokens` by name, as devDependencies, or move these
// checks to a root test
import { BREAKPOINT_WIDTHS } from '../../core/src/breakpoints/breakpoints';
import { COLOR_ROLES, colorVar } from '../../tokens/src/color/color';
import { ELEVATION_LEVELS, elevationVar } from '../../tokens/src/elevation/elevation';
import { SHAPE_CORNERS, shapeVar } from '../../tokens/src/shape/shape';
import { RIO_LAYER_ORDER, createThemeVariables } from '../../tokens/src/theme';
import {
  TYPE_STYLES,
  typefaceVar,
  typescaleVar,
  type TypescalePart,
} from '../../tokens/src/typography/typography';

const sheets = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sheets(path);
    return entry.name.endsWith('.css') ? [path] : [];
  });

const src = fileURLToPath(new URL('.', import.meta.url));

test('no `:dir()`, which a build for older browsers turns into `:lang()`, out of a page’s `dir`', () => {
  const uses = sheets(src).filter((file) =>
    readFileSync(file, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .includes(':dir('),
  );
  expect(uses).toEqual([]);
});

test('a stylesheet reading the direction names where it comes from', () => {
  const readers = sheets(src).filter((file) =>
    /var\(--rio-dir-sign/.test(readFileSync(file, 'utf8')),
  );
  expect(readers.length).toBeGreaterThan(0);
  for (const file of readers) {
    expect([file, readFileSync(file, 'utf8').includes('base/direction.css')]).toEqual([file, true]);
  }
});

/** The widths a media query compares the window's to, with their units, as `[file, width]` */
const mediaWidths = (css: string, file = '') =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/@media([^{]*)\{/g)].flatMap(([, query]) =>
    [
      ...query!.matchAll(
        /(?:\bwidth\s*[:<>=]+\s*([\d.]+[a-z]*)|([\d.]+[a-z]*)\s*[<>=]+\s*(?=width\b))/g,
      ),
    ].map((match) => [file, match[1] ?? match[2]] as const),
  );

test('a media query on the width reads it in every form', () => {
  const css = `@media (min-width: 600px) {} @media (width < 840px) {} /* @media (width < 1px) {} */
    @media (600px <= width < 1200px) {} @media (max-height: 559px) {} @media (min-width: 40em) {}`;
  expect(mediaWidths(css).map(([, width]) => width)).toEqual([
    '600px',
    '840px',
    '600px',
    '1200px',
    '40em',
  ]);
});

/** Widths a stylesheet compares the window's to that aren't breakpoints, by file */
const OTHER_WIDTHS: Record<string, string[]> = {
  // The bottom sheet's most width, past which the spec leaves less room above it
  'sheet.css': ['640px'],
};

test("a media query on the window's width compares it to a breakpoint's, in px", () => {
  const widths = Object.values(BREAKPOINT_WIDTHS).map((width) => `${width}px`);
  const off = sheets(src)
    .flatMap((file) => mediaWidths(readFileSync(file, 'utf8'), file))
    .filter(([, width]) => !widths.includes(width))
    .filter(([file, width]) => !OTHER_WIDTHS[basename(file)]?.includes(width));
  expect(off).toEqual([]);
});

/** Tailwind's theme from Rio's, which isn't one of Rio's stylesheets (below) */
const TAILWIND = join(src, 'tailwind.css');

/**
 * A stylesheet's top-level statements, without comments: an at-rule ending in `;`, as its text,
 * or a rule or at-rule with a block, as the text before the block
 */
function topLevel(css: string): { prelude: string; block: boolean }[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const statements: { prelude: string; block: boolean }[] = [];
  let depth = 0;
  let start = 0;
  let quote = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '{') {
      if (depth++ === 0) statements.push({ prelude: text.slice(start, i).trim(), block: true });
    } else if (ch === '}') {
      if (--depth === 0) start = i + 1;
    } else if (ch === ';' && depth === 0) {
      statements.push({ prelude: text.slice(start, i).trim(), block: false });
      start = i + 1;
    }
  }
  return statements;
}

test('top-level statements, without comments or what is in their blocks', () => {
  const css = `/* a { } */ @layer x, y; @property --a { syntax: '*'; } @layer x { .b { c: '}'; } }`;
  expect(topLevel(css)).toEqual([
    { prelude: '@layer x, y', block: false },
    { prelude: '@property --a', block: true },
    { prelude: '@layer x', block: true },
  ]);
});

test('each stylesheet declares the order, then is in its layer, `@property` aside', () => {
  for (const file of sheets(src).filter((file) => file !== TAILWIND)) {
    const layer = file.includes(`${join('src', 'base')}/`) ? 'rio.base' : 'rio.components';
    const [order, ...rest] = topLevel(readFileSync(file, 'utf8'));
    expect([file, order]).toEqual([file, { prelude: RIO_LAYER_ORDER.slice(0, -1), block: false }]);
    const outside = rest.filter(
      ({ prelude, block }) =>
        !block || (prelude !== `@layer ${layer}` && !prelude.startsWith('@property ')),
    );
    expect([file, outside]).toEqual([file, []]);
    // One layer block, or none in a file of `@property` alone, so the file reads as one piece
    expect(rest.filter(({ prelude }) => prelude.startsWith('@layer')).length, file).toBeLessThan(2);
  }
});

/** Tailwind's theme variable for each of Rio's variables, as tailwind.css has to have them */
function tailwindTheme(): [string, string][] {
  const entries: [string, string][] = [];
  const add = (name: string, rio: string) => entries.push([name, `var(${rio})`]);
  for (const role of COLOR_ROLES)
    add(colorVar(role).replace('--rio-color-', '--color-'), colorVar(role));
  for (const corner of SHAPE_CORNERS.filter((corner) => corner !== 'none' && corner !== 'full')) {
    add(`--radius-${corner}`, shapeVar(corner));
  }
  // Level 0 is `none`, which in Tailwind's list of shadows would drop the ring with it: `shadow-none`
  for (const level of ELEVATION_LEVELS.filter((level) => level !== 0)) {
    add(`--shadow-level${level}`, elevationVar(level));
  }
  for (const typeface of ['brand', 'plain'] as const)
    add(`--font-${typeface}`, typefaceVar(typeface));
  for (const emphasized of [false, true]) {
    for (const style of TYPE_STYLES) {
      const name = typescaleVar(style, { emphasized }).replace('--rio-typescale-', '--text-');
      const part = (part: TypescalePart) => typescaleVar(style, { emphasized, part });
      add(name, part('size'));
      add(`${name}--line-height`, part('line-height'));
      add(`${name}--letter-spacing`, part('tracking'));
      add(`${name}--font-weight`, part('weight'));
    }
  }
  // In rem, as Tailwind's, which it sorts by their values
  for (const [name, width] of Object.entries(BREAKPOINT_WIDTHS)) {
    if (width) entries.push([`--breakpoint-${name}`, `${width / 16}rem`]);
  }
  return entries;
}

test('tailwind.css: the order of the layers, then a Tailwind variable for each of Rio’s', () => {
  const css = readFileSync(TAILWIND, 'utf8');
  expect(topLevel(css)).toEqual([
    { prelude: '@layer theme, base, rio, components, utilities', block: false },
    { prelude: '@theme inline', block: true },
  ]);
  const declared = [
    ...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g),
  ].map(([, name, value]) => [name!, value!.replace(/\s+/g, '')]); // Wrapped where long
  expect(declared).toEqual(tailwindTheme());
  // Each is a variable the theme writes.
  const written = Object.keys(createThemeVariables({}));
  const read = declared.flatMap(([, value]) => value!.match(/--rio-[\w-]+/g) ?? []);
  expect(read.filter((name) => !written.includes(name))).toEqual([]);
});
