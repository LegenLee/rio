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
import { RIO_LAYER_ORDER, createPageCss, createThemeVariables } from '../../tokens/src/theme';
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

/** The stylesheets whose disabled look is `data-disabled` alone, with the reason */
const DISABLED_BY_PROPS: Record<string, string> = {
  'button.css': 'its root is the native button, which its rules match by `:disabled`',
  'card.css': 'a disabled `<fieldset>` leaves it on',
  'carousel.css': 'a disabled `<fieldset>` leaves it on',
};

test('a rule on `data-disabled` matches what a `<fieldset>` disables too', () => {
  const alone = sheets(src).flatMap((file) => {
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    return [...css.matchAll(/\[data-disabled\](?!\s*,\s*:where\()/g)].map(() => basename(file));
  });
  expect([...new Set(alone)].toSorted()).toEqual(Object.keys(DISABLED_BY_PROPS));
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

const LAYERS = join(src, 'base', 'layers.css');
/** The page's reset, in a layer of its own */
const RESET = join(src, 'reset.css');

test('layers.css declares the order of the layers, and nothing else', () => {
  expect(topLevel(readFileSync(LAYERS, 'utf8'))).toEqual([
    { prelude: RIO_LAYER_ORDER.slice(0, -1), block: false },
  ]);
});

test('each stylesheet imports the order first, then is in its layer, `@property` aside', () => {
  for (const file of sheets(src).filter((file) => file !== TAILWIND && file !== LAYERS)) {
    const base = file.includes(`${join('src', 'base')}/`);
    const layer = file === RESET ? 'rio.reset' : base ? 'rio.base' : 'rio.components';
    const [order, ...rest] = topLevel(readFileSync(file, 'utf8'));
    const path = base ? './layers.css' : './base/layers.css';
    expect([file, order]).toEqual([file, { prelude: `@import '${path}'`, block: false }]);
    // Anything else outside a block, as another `@import` or the order declared again, fails here.
    const outside = rest.filter(
      ({ prelude, block }) =>
        !block || (prelude !== `@layer ${layer}` && !prelude.startsWith('@property ')),
    );
    expect([file, outside]).toEqual([file, []]);
    // One layer block, or none in a file of `@property` alone, so the file reads as one piece
    expect(rest.filter(({ prelude }) => prelude.startsWith('@layer')).length, file).toBeLessThan(2);
  }
});

test('reset.css is the reset a page’s stylesheet holds with `reset`, rule for rule', () => {
  const plain = (css: string) =>
    css
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace("@import './base/layers.css';", RIO_LAYER_ORDER)
      .replace(/\s+/g, ' ')
      .trim();
  expect(plain(readFileSync(RESET, 'utf8'))).toBe(
    plain(createPageCss({ theme: false, reset: true })),
  );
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
  // Level 0 is Tailwind's `shadow-none`: `none` in its list of shadows would drop the ring too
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

/** A sheet's style rules, as their selectors, one each, and what is in their blocks, in order */
const styleRules = (css: string) =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{([^{}]*)\}/g)].map(
    ([, prelude, body]) => ({ selectors: selectorList(prelude!), body: body! }),
  );

/** A selector list's selectors, without what separates them inside `:is()` and the like */
function selectorList(prelude: string): string[] {
  const selectors: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < prelude.length; i++) {
    const ch = prelude[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === ',' && depth === 0) {
      selectors.push(prelude.slice(start, i));
      start = i + 1;
    }
  }
  selectors.push(prelude.slice(start));
  // As one line, however the formatter wrapped it
  return selectors.map((selector) =>
    selector.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim(),
  );
}

const SIZES = /(?:^|[;\s])(?:inline-size|block-size|width|height)\s*:/;
/** A box's class, or several in `:is()`, then the icon in it as `:is()` of elements and `:where` */
const ICON_SLOT =
  /^(\.[\w-]+|:is\((?:\.[\w-]+(?:, )?)+\))( > | )(:is\((?:(?:[a-z]+(?::where\([^()]*\))?|:where\([^()]*\))(?:, )?)+\))$/;

/** Each sheet's rules sizing an icon in a component's slot, as `[file, selector]` */
const iconSlots = () =>
  sheets(src)
    .filter((file) => basename(file) !== 'icon.css')
    .flatMap((file) =>
      styleRules(readFileSync(file, 'utf8')).flatMap(({ selectors, body }) =>
        SIZES.test(body)
          ? selectors
              .filter((selector) => /\.rio-icon(?![\w-])/.test(selector))
              .filter((selector) => !selector.includes('[data-sized]'))
              .map((selector) => [file, selector] as const)
          : [],
      ),
    );

test('a slot gives way to the size an icon has of its own, selecting it as `:where(.rio-icon)`', () => {
  const slots = iconSlots();
  expect(slots.length).toBeGreaterThan(10);
  // As specific as an element in a class (0,1,1), under `.rio-icon[data-sized]` (0,2,0)
  for (const [file, selector] of slots) {
    expect([basename(file), selector, ICON_SLOT.test(selector)]).toEqual([
      basename(file),
      selector,
      true,
    ]);
  }
});

test('a slot’s box with a size of its own fits an icon with a size of its own, after its sizes', () => {
  for (const [file, selector] of iconSlots()) {
    const [, box, combinator] = ICON_SLOT.exec(selector) ?? [];
    if (!box) continue;
    const rules = styleRules(readFileSync(file, 'utf8'));
    const fits = `:has(${combinator === ' > ' ? '> ' : ''}.rio-icon[data-sized])`;
    for (const name of box.match(/\.[\w-]+/g)!) {
      // The rules that size the box: their selectors end in it, or in `:is()` with it.
      const ends = new RegExp(`(?:\\${name}|:is\\([^()]*\\${name}(?:,[^()]*)?\\))$`);
      const sized = rules.flatMap(({ selectors, body }, index) =>
        SIZES.test(body) && selectors.some((each) => ends.test(each)) ? [index] : [],
      );
      if (!sized.length) continue;
      const fitting = rules.findIndex(
        ({ selectors, body }) =>
          selectors.some((each) => each.includes(name) && each.endsWith(fits)) &&
          /inline-size: auto;/.test(body) &&
          /block-size: auto;/.test(body),
      );
      expect([basename(file), name, fitting > Math.max(...sized)]).toEqual([
        basename(file),
        name,
        true,
      ]);
    }
  }
});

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
