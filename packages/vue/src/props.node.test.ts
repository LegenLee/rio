// Each component's props as Vue's compiler reads their types. Of a prop whose type it can't tell in
// full, as one that takes a boolean or something else, the build keeps the part it can tell, and an
// app under development gets a warning for the rest: a string in a prop built as a boolean. The
// sources, which the other tests render, carry a mark that keeps Vue from checking the prop, and
// the build doesn't, so this looks for the mark.
import { expect, test } from 'vitest';
import { compileScript, parse } from 'vue/compiler-sfc';

const components = import.meta.glob<string>('./**/*.vue', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** A component's script as Vue's compiler writes it from the sources */
const compile = (source: string, file: string) => {
  // The compiler follows the component's imports from here.
  const filename = decodeURIComponent(new URL(file, import.meta.url).pathname);
  const { descriptor } = parse(source, { filename });
  return descriptor.scriptSetup ? compileScript(descriptor, { id: filename }).content : '';
};

const namesOf = (script: string, prop: RegExp) =>
  [...script.matchAll(prop)].map(([, name]) => name);
/** The props whose types Vue's compiler can't tell in full */
const untold = (script: string) =>
  namesOf(script, /["']?([\w:-]+)["']?: \{[^{}]*\bskipCheck: true/g);
/** The props that written alone, as `loading`, would be an empty string, not `true` */
const stringFirst = (script: string) =>
  namesOf(script, /["']?([\w:-]+)["']?: \{ type: \[[^\]]*\bString\b[^\]]*\bBoolean\b/g);

const inComponents = (find: (script: string) => string[]) =>
  Object.entries(components).flatMap(([file, source]) =>
    find(compile(source, file)).map((prop) => `${file}: ${prop}`),
  );

test('finds the props the compiler cannot tell in full, and those with a string first', () => {
  const script = compile(
    `<script setup lang="ts">
const SIDES = ['start', 'end'] as const;
defineProps<{
  told?: boolean | Extract<(typeof SIDES)[number], string>;
  untold?: boolean | (typeof SIDES)[number];
  stringFirst?: Extract<(typeof SIDES)[number], string> | boolean;
}>();
</script>`,
    './Example.vue',
  );
  expect(untold(script)).toEqual(['untold']);
  expect(stringFirst(script)).toEqual(['stringFirst']);
});

test('every prop of every component has its whole type in the build', () => {
  expect(components).toHaveProperty(['./button/Button.vue']);
  expect(inComponents(untold)).toEqual([]);
});

test('a prop that takes a boolean or a string is true when written alone', () => {
  expect(inComponents(stringFirst)).toEqual([]);
});
