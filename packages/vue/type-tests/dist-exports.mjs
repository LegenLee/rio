// The built declarations an app installs: each type of core's, tokens', or the adapter's own that
// they name, in a component's props, events, and slots or in what the index exports, the app can
// import from `@rio-m3e/vue` by that name. Props and attributes a component spreads into its own,
// as `ButtonGroupProps` and `ActionAttrs`, and the slots it takes, as `FilterChipSlots`, the app
// doesn't name: their members' types count in their place. Build first:
// `pnpm build && pnpm typecheck:dist`.
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const index = `${dist}index.d.ts`;

const program = ts.createProgram([index], {
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ES2022,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'],
  types: [],
  noEmit: true,
});
const checker = program.getTypeChecker();
const own = (symbol) =>
  symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
const exported = new Set(
  checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(index))).map(own),
);
/** Rio's built declarations, of the three packages */
const isRio = (file) => /[\\/]packages[\\/](core|tokens|vue)[\\/]dist[\\/]/.test(file.fileName);
const isSpread = (name, node) =>
  /(Props|Attrs|Slots)$/.test(name) || !!ts.findAncestor(node, ts.isHeritageClause);

/** The types an app can't import, by name, with where the declarations name them */
const missing = new Map();
const walked = new Set();

const symbolOf = (node) => {
  if (ts.isImportTypeNode(node)) {
    const type = checker.getTypeFromTypeNode(node);
    return type.aliasSymbol ?? type.getSymbol();
  }
  const name = ts.isTypeReferenceNode(node) ? node.typeName : node.expression;
  return checker.getSymbolAtLocation(ts.isQualifiedName(name) ? name.right : name);
};

const walk = (node, from) => {
  if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
  if (
    ts.isTypeReferenceNode(node) ||
    ts.isExpressionWithTypeArguments(node) ||
    ts.isImportTypeNode(node)
  ) {
    check(node, from);
  }
  ts.forEachChild(node, (child) => walk(child, from));
};

const check = (node, from) => {
  const found = symbolOf(node);
  if (!found) return;
  const symbol = own(found);
  const name = symbol.getName();
  const declarations = symbol.declarations ?? [];
  if (!declarations.length || !declarations.every((each) => isRio(each.getSourceFile()))) return;
  if (symbol.flags & ts.SymbolFlags.TypeParameter || name.startsWith('__VLS')) return;
  if (exported.has(symbol)) return;
  // A type the index exports under a name of its own, as `RioThemeOptions = ThemeOptions`
  const alias = node.parent;
  if (ts.isTypeAliasDeclaration(alias) && exported.has(checker.getSymbolAtLocation(alias.name)))
    return;
  if (isSpread(name, node)) {
    for (const declaration of declarations) {
      if (walked.has(declaration)) continue;
      walked.add(declaration);
      walk(declaration, `${from} > ${name}`);
    }
    return;
  }
  if (!missing.has(name)) missing.set(name, new Set());
  missing.get(name).add(from);
};

for (const file of program.getSourceFiles()) {
  if (file.fileName.startsWith(dist)) walk(file, file.fileName.slice(dist.length));
}

if (missing.size) {
  console.error('Types the built declarations name, which @rio-m3e/vue does not export:');
  for (const [name, from] of missing) {
    const places = [...from];
    const more = places.length > 3 ? `, and ${places.length - 3} more` : '';
    console.error(`  ${name}: ${places.slice(0, 3).join(', ')}${more}`);
  }
  process.exit(1);
}
console.log('Each type the built declarations name, @rio-m3e/vue exports.');
