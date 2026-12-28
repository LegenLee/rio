// What `@rio-m3e/vue` passes on from core and tokens: their own values, what an app uses beside
// the components, and none of what an adapter is built from. The docs' examples import Rio from it
// alone, as an app that installs it alone can.
import * as core from '@rio-m3e/core';
import * as tokens from '@rio-m3e/tokens';
import { expect, test } from 'vitest';
import * as vue from './index';

const names = Object.keys(vue);

test('what it passes on from core and tokens is their own', () => {
  const passed = names.filter((name) => name in core || name in tokens);
  expect(passed.length).toBeGreaterThan(80);
  for (const name of passed) {
    const own =
      name in core ? core[name as keyof typeof core] : tokens[name as keyof typeof tokens];
    expect(vue[name as keyof typeof vue], name).toBe(own);
  }
});

/** The functions an app uses, of core's and tokens': each one named here, as it is in the index */
const APP_FUNCTIONS = [
  // Breakpoints
  'breakpointQuery',
  // The shape library
  'circlePolygon',
  'createMorph',
  'cubicsPath',
  'cubicsShape',
  'featuresFromSvgPath',
  'materialShape',
  'normalizePolygon',
  'parseFeatures',
  'pillPolygon',
  'pillStarPolygon',
  'polygonBounds',
  'polygonFromFeatures',
  'polygonMaxBounds',
  'rectanglePolygon',
  'roundedPolygon',
  'serializeFeatures',
  'starPolygon',
  'transformPolygon',
  // Springs and reduced motion, for components of the app's own
  'attachSpringProperty',
  'createSpring',
  'prefersReducedMotion',
  'readSpringParams',
  // The theme's variables, values, and colors
  'colorVar',
  'createColorScheme',
  'createStaticColors',
  'createThemeCss',
  'elevationVar',
  'focusIndicatorVar',
  'getMotionCurve',
  'getMotionSpring',
  'getTypeStyle',
  'languageHeightOf',
  'motionVar',
  'shapeVar',
  'sourceColorsFromImage',
  'sourceColorsFromPixels',
  'standardSpringVar',
  'stateLayerOpacityVar',
  'staticColorVars',
  'typefaceVar',
  'typescaleVar',
];

/** Core's and tokens' constants that aren't lists: the values of a few props, by name */
const APP_RECORDS = ['BREAKPOINT_WIDTHS', 'SNACKBAR_DURATIONS'];
/** Core's and tokens' constants an adapter keeps to itself */
const ADAPTER_CONSTANTS = [
  'CALENDAR_ICON',
  'CAROUSEL_ITEM_WIDTH',
  'CHIP_ICON',
  'DEFAULT_SOURCE_COLOR',
  'FAB_MENU_ICON',
  'LIST_ITEM_ICON',
  'OVERLAY_PRESS_EVENTS',
  'RANGE_CALENDAR_SELECTIONS',
  'RIO_LAYER_ORDER',
  'SEARCH_ICON',
  'SELECT_ICON',
  'SPLIT_BUTTON_ICON',
  'SUB_MENU_ICON',
  'TOKEN_PREFIX',
];
const isConstant = (name: string) => /^[A-Z][A-Z0-9_]*$/.test(name);
const valueOf = (name: string) =>
  name in core ? core[name as keyof typeof core] : tokens[name as keyof typeof tokens];

test('of core’s and tokens’ values, only lists of values and the functions an app uses', () => {
  const passed = names.filter((name) => name in core || name in tokens);
  const others = passed.filter((name) =>
    isConstant(name)
      ? !Array.isArray(valueOf(name)) && !APP_RECORDS.includes(name)
      : !APP_FUNCTIONS.includes(name),
  );
  expect(others).toEqual([]);
  // And each one named here is passed on.
  expect([...APP_FUNCTIONS, ...APP_RECORDS].filter((name) => !names.includes(name))).toEqual([]);
  // Each of their constants is passed on or kept, by a choice made here.
  const constants = [...Object.keys(core), ...Object.keys(tokens)].filter(isConstant);
  const undecided = constants.filter(
    (name) => !names.includes(name) && !ADAPTER_CONSTANTS.includes(name),
  );
  expect(undecided).toEqual([]);
  expect(ADAPTER_CONSTANTS.filter((name) => names.includes(name))).toEqual([]);
  // What an adapter is built from stays out, as these do.
  for (const name of ['attachMenu', 'createButton', 'buttonSkeleton', 'mergePartAttrs'])
    expect(names, name).not.toContain(name);
  for (const name of [
    'attachTheme',
    'attachThemeSheet',
    'createPageCss',
    'createPageThemeCss',
    'createThemeVariables',
    'nestThemeOptions',
    'outerThemeOptions',
  ])
    expect(names, name).not.toContain(name);
});

const indexes = import.meta.glob<string>(
  ['../../core/src/index.ts', '../../tokens/src/index.ts', './index.ts'],
  { query: '?raw', import: 'default', eager: true },
);

// A module exports what its neighbors in the package use too; only what an index names is public.
test('each index names its exports', () => {
  expect(Object.keys(indexes)).toHaveLength(3);
  for (const [file, text] of Object.entries(indexes)) expect(text, file).not.toMatch(/^export \*/m);
});

const docs = import.meta.glob<string>(
  [
    '../../../docs/**/*.md',
    '../../../docs/**/*.vue',
    '!../../../docs/node_modules/**',
    '!../../../docs/.vitepress/**',
  ],
  { query: '?raw', import: 'default', eager: true },
);

test('the docs’ examples import Rio from @rio-m3e/vue alone', () => {
  expect(Object.keys(docs).length).toBeGreaterThan(0);
  const others = Object.entries(docs)
    .filter(([, text]) => /(?:from\s+|import\s*\(?\s*)['"]@rio-m3e\/(core|tokens)['"]/.test(text))
    .map(([file]) => file);
  expect(others).toEqual([]);
});

const own = import.meta.glob<string>(['../*.css', '../css.d.ts', '../package.json'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

test('it passes on Rio’s theme for Tailwind and its reset, in the files it ships and exports', () => {
  const pkg = JSON.parse(own['../package.json']!) as {
    files: string[];
    sideEffects: string[];
    exports: Record<string, unknown>;
  };
  const passedOn = Object.keys(own).filter((file) => file.endsWith('.css'));
  expect(passedOn).toEqual(['../reset.css', '../tailwind.css']);
  for (const file of passedOn.map((path) => path.slice(3))) {
    // An import of styles' own, which an app that installs @rio-m3e/vue alone reaches through it
    expect(own[`../${file}`]!.replace(/\/\*[\s\S]*?\*\//g, '').trim()).toBe(
      `@import '@rio-m3e/styles/${file}';`,
    );
    expect(pkg.files).toContain(file);
  }
  expect(pkg.exports['./tailwind.css']).toBe('./tailwind.css');
  // An app imports the reset from JavaScript: TypeScript finds a declaration for it, and webpack,
  // which drops an import without side effects, keeps it. No JavaScript is on that list.
  expect(pkg.exports['./reset.css']).toEqual({ types: './css.d.ts', default: './reset.css' });
  expect(own['../css.d.ts']).toMatch(/^export \{\};$/m);
  expect(pkg.files).toContain('css.d.ts');
  expect(pkg.sideEffects).toEqual(['**/*.css']);
});
