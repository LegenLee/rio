// The types `@rio-m3e/vue` passes on from core and tokens, which `exports.test.ts` can't see: an
// app's, and none of what an adapter is built from. TypeScript reads the three indexes, the
// sources as the workspace resolves them; it can't read a `.vue` file, so of Vue's index only the
// names count.
import ts from 'typescript';
import { expect, test } from 'vitest';

const fileOf = (relative: string) =>
  decodeURIComponent(new URL(relative, import.meta.url).pathname);
const CORE = fileOf('../../core/src/index.ts');
const TOKENS = fileOf('../../tokens/src/index.ts');
const VUE = fileOf('./index.ts');

/** What an adapter is built from, by its name: `create*` and `attach*`, parts, and handles */
const ADAPTER_SUFFIXES = [
  'Skeleton',
  'Parts',
  'Api',
  'Options',
  'Handle',
  'DomElements',
  'Context',
  'Content',
  'Defaults',
  'Props',
  'Listeners',
];
const ADAPTER_NAME = new RegExp(`^(create|attach)[A-Z]|(${ADAPTER_SUFFIXES.join('|')})$`);
/**
 * Named as an adapter's, but an app's: the options it gives messages, shapes, colors, and springs,
 * the handle of a spring it attaches, and the badge's props it gives a destination, a tab, or a
 * menu item
 */
const APP_TYPES = [
  'CirclePolygonOptions',
  'ColorSchemeOptions',
  'ItemBadgeProps',
  'MessageOptions',
  'PillPolygonOptions',
  'PillStarPolygonOptions',
  'RectanglePolygonOptions',
  'RegularPolygonOptions',
  'SourceColorOptions',
  'SpringOptions',
  'SpringPropertyHandle',
  'SpringPropertyOptions',
  'StarPolygonOptions',
  'TypeStyleOptions',
  'VerticesPolygonOptions',
];
/** An app's, passed on under the adapter's own name */
const RENAMED: Record<string, string> = { ThemeOptions: 'RioThemeOptions' };
/** Named as an app's, but an adapter's: what its components keep and measure inside */
const ADAPTER_TYPES = [
  'AnchorPoint',
  'AnchoredPlacement',
  'BottomSheetLayout',
  'ButtonIndicatorKind',
  'CalendarArrow',
  'CalendarArrowButton',
  'CalendarView',
  'CancelableEvent',
  'CardKind',
  'CarouselItemKind',
  'CarouselLayoutInfo',
  'CircularWave',
  'CornerFeature',
  'DateFormat',
  'DateInputResult',
  'DateInputRules',
  'DatePart',
  'DatePickerState',
  'DateRangePickerState',
  'DialItem',
  'DialogDateField',
  'DialogOverflow',
  'DragInfo',
  'EdgeFeature',
  'FabInherited',
  'FormControl',
  'InnerButton',
  'InputChipKeyEvent',
  'KeyEvent',
  'LinearWave',
  'ListItemKind',
  'LoadingIndicatorDrawing',
  'NavigationRailMenuIcon',
  'OverflowMenuItem',
  'OverflowSettings',
  'OverlayCloseReason',
  'OverlayMode',
  'PartAttrs',
  'PartNode',
  'RangeCalendarSelection',
  'ScrollFieldKeyEvent',
  'SearchPart',
  'SearchPlace',
  'SearchWhen',
  'SelectOptionInfo',
  'SliderRange',
  'SnackbarClearance',
  'SnackbarPlacement',
  'SnackbarQueue',
  'SpringState',
  'SwipeWidths',
  'TabIds',
  'TabLayout',
  'TabsBetween',
  'TextFieldFit',
  'TextFieldGrowth',
  'TextFieldValidation',
  'Time',
  'TimePickerState',
  'TimeSelection',
  'ToolbarFab',
  'ToolbarLengths',
  'TooltipPlacement',
];

test('of core’s and tokens’ types, an app’s and none of an adapter’s', { timeout: 30_000 }, () => {
  const program = ts.createProgram([CORE, TOKENS, VUE], {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'],
    types: [],
    customConditions: ['@rio-m3e/source'],
    noEmit: true,
  });
  const checker = program.getTypeChecker();
  const exportsOf = (file: string) =>
    checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(file)!)!);
  const isType = (symbol: ts.Symbol) => {
    const own = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    return !!(own.flags & ts.SymbolFlags.Type) && !(own.flags & ts.SymbolFlags.Value);
  };
  const types = [...exportsOf(CORE), ...exportsOf(TOKENS)]
    .filter(isType)
    .map((symbol) => symbol.getName());
  const names = new Set(exportsOf(VUE).map((symbol) => symbol.getName()));

  expect(types.length).toBeGreaterThan(500);
  const passed = types.filter((name) => names.has(name));
  const kept = types.filter((name) => !names.has(name));
  // Of the types it passes on, those named as an adapter's are an app's, by a choice made here.
  expect(passed.filter((name) => ADAPTER_NAME.test(name) && !APP_TYPES.includes(name))).toEqual([]);
  expect(APP_TYPES.filter((name) => !passed.includes(name))).toEqual([]);
  // Each of the others is passed on or kept, by a choice made here too.
  expect(
    kept.filter(
      (name) => !ADAPTER_NAME.test(name) && !ADAPTER_TYPES.includes(name) && !(name in RENAMED),
    ),
  ).toEqual([]);
  expect(ADAPTER_TYPES.filter((name) => !kept.includes(name) || ADAPTER_NAME.test(name))).toEqual(
    [],
  );
  for (const [name, own] of Object.entries(RENAMED)) {
    expect(names, name).not.toContain(name);
    expect(names, own).toContain(own);
  }
});
