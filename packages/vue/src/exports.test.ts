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

test('none of what an adapter is built from', () => {
  const builtFrom = [
    ...Object.keys(core).filter(
      (name) =>
        /^attach[A-Z]|Skeleton$|Defaults$/.test(name) ||
        (/^create[A-Z]/.test(name) && name !== 'createMorph') ||
        name === 'mergePartAttrs',
    ),
    ...Object.keys(tokens).filter(
      (name) =>
        /^attach[A-Z]|^create\w*(Variables|Style)$/.test(name) || name === 'nestThemeOptions',
    ),
  ];
  expect(builtFrom.length).toBeGreaterThan(100);
  expect(builtFrom.filter((name) => names.includes(name))).toEqual([]);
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
  expect(Object.keys(docs).length).toBeGreaterThan(50);
  const others = Object.entries(docs)
    .filter(([, text]) => /from\s+['"]@rio-m3e\/(core|tokens)['"]/.test(text))
    .map(([file]) => file);
  expect(others).toEqual([]);
});
