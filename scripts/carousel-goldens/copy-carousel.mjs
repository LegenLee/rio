// Copies Compose Material3's carousel keyline code into the generator: Arrangement.kt,
// KeylineList.kt, Keylines.kt, Strategy.kt, and KeylineSnapPosition.kt as they are but for their
// Compose imports, and from Carousel.kt only what places an item, into CarouselItem.kt.
// ComposeCompat.kt stands in for the Compose types they use. Run it on the carousel directory of an
// androidx checkout, compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/
// carousel:
//
//   node copy-carousel.mjs <androidx checkout>/compose/material3/.../material3/carousel

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [source] = process.argv.slice(2);
if (!source) throw new Error('Usage: node copy-carousel.mjs <path to the carousel directory>');

const out = join(dirname(fileURLToPath(import.meta.url)), 'src/main/kotlin');
const pkg = 'package androidx.compose.material3.carousel';

/** The license header, and the rest from the package line on */
function read(file) {
  const text = readFileSync(join(source, file), 'utf8');
  const at = text.indexOf(pkg);
  if (at < 0) throw new Error(`${file} changed shape`);
  return { header: text.slice(0, at), body: text.slice(at) };
}

// Imports of the Compose types that ComposeCompat.kt replaces. androidx.collection is a dependency.
const dropped = ['androidx.compose.', 'androidx.annotation.'];
const isDropped = (line) =>
  line.startsWith('import ') && dropped.some((p) => line.slice(7).startsWith(p));
const dropImports = (body) =>
  body
    .split('\n')
    .filter((line) => !isDropped(line))
    .join('\n');
// Calls qualified with a Compose package, which ComposeCompat.kt's package stands in for
const qualified = 'androidx.compose.ui.util.';
const unqualify = (body) => body.replaceAll(qualified, '');

const note = (file, changed) => `/*
 * Copied from androidx 079e2e3, compose/material3/material3/src/commonMain/kotlin/androidx/
 * compose/material3/carousel/${file}, by copy-carousel.mjs.
 * Changed: ${changed}
 */

`;

function write(file, header, changed, body) {
  writeFileSync(join(out, file), header + note(file, changed) + body);
}

const composeImports =
  'the Compose imports are removed; ComposeCompat.kt stands in for what they imported.';

write('Arrangement.kt', read('Arrangement.kt').header, 'nothing.', read('Arrangement.kt').body);
for (const file of ['Keylines.kt', 'Strategy.kt']) {
  const { header, body } = read(file);
  write(file, header, composeImports, dropImports(body));
}
{
  const { header, body } = read('KeylineList.kt');
  if (!body.includes(qualified)) throw new Error('KeylineList.kt changed shape');
  write(
    'KeylineList.kt',
    header,
    `the Compose imports are removed, and so is the package of its calls to
 * ${qualified}lerp; ComposeCompat.kt stands in for both.`,
    unqualify(dropImports(body)),
  );
}

/**
 * The top-level (or member) declaration whose first line holds `signature`, with the KDoc and
 * annotations above it: up to its closing brace at the same indent, or its one line.
 */
function declaration(text, signature) {
  const at = text.indexOf(signature);
  if (at < 0 || text.indexOf(signature, at + 1) >= 0) {
    throw new Error(`Carousel.kt changed shape: ${signature}`);
  }
  const lineStart = (i) => text.lastIndexOf('\n', i - 1) + 1;
  let start = lineStart(at);
  const indent = text.slice(start, at);
  for (;;) {
    const prev = lineStart(start - 1);
    const line = text.slice(prev, start - 1).trim();
    if (line.startsWith('@')) start = prev;
    else if (line.endsWith('*/')) start = lineStart(text.lastIndexOf('/**', start - 1));
    else break;
  }
  const lineEnd = text.indexOf('\n', at) + 1;
  // A body, or parameters over several lines, ends at a closing brace at the same indent
  const end = /[{(]$/.test(text.slice(at, lineEnd).trimEnd())
    ? text.indexOf(`\n${indent}}\n`, at) + indent.length + 3
    : lineEnd;
  return text.slice(start, end);
}

{
  const { header, body } = read('Carousel.kt');
  const decls = [
    'internal value class CarouselAlignment',
    'internal fun Modifier.carouselItem(',
    'internal fun calculateCurrentScrollOffset(',
    'internal fun calculateMaxScrollOffset(',
    'private fun getProgress(',
  ].map((s) => declaration(body, s));
  // Of CarouselDefaults, only the sizes the keyline functions use
  const defaults = declaration(body, 'public object CarouselDefaults {');
  const members = [
    'public val MinSmallItemSize',
    'public val MaxSmallItemSize',
    'internal val AnchorSize',
    'internal const val MediumLargeItemDiffThreshold',
  ].map((s) => declaration(defaults, s));
  const objectStart = defaults.slice(0, defaults.indexOf('{\n') + 2);
  decls.push(`${objectStart}\n${members.join('\n')}}\n`);
  const code = decls.join('\n');

  // The imports the copied declarations use, but for Compose's
  const imports = body
    .split('\n')
    .filter((line) => line.startsWith('import ') && !isDropped(line))
    .filter((line) => new RegExp(`\\b${line.split('.').at(-1)}\\b`).test(code));

  writeFileSync(
    join(out, 'CarouselItem.kt'),
    header +
      note(
        'Carousel.kt',
        `only what places an item is copied, as it is: CarouselAlignment,
 * Modifier.carouselItem, calculateCurrentScrollOffset, calculateMaxScrollOffset, getProgress, and
 * of CarouselDefaults, the sizes Keylines.kt uses. The composables, CarouselPageSize,
 * drawDebugLines, and the fling behaviors are left out, and so are the Compose imports;
 * ComposeCompat.kt stands in for what they imported, and for CarouselState and
 * CarouselItemDrawInfoImpl.`,
      ) +
      `${pkg}\n\n${imports.join('\n')}\n\n${code}`,
  );
}

{
  // KeylineSnapPosition, which wraps getSnapPositionOffset in Compose's SnapPosition for Pager
  const { header, body } = read('KeylineSnapPosition.kt');
  const start = body.indexOf('internal fun KeylineSnapPosition(');
  if (start < 0) throw new Error('KeylineSnapPosition.kt changed shape');
  write(
    'KeylineSnapPosition.kt',
    header,
    `KeylineSnapPosition, which wraps getSnapPositionOffset in Compose's SnapPosition for
 * Pager, is removed, with its import.`,
    `${dropImports(body.slice(0, start)).trimEnd()}\n`,
  );
}
