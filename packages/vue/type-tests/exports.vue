<!--
  What an app uses beside the components comes from `@rio-m3e/vue`: of each kind, a value and a
  type, typed as core and tokens type them. `tsconfig.json` checks it against the sources, and
  `tsconfig.dist.json` against the built declarations an app installs.
-->
<script setup lang="ts">
import {
  BUTTON_LOADING_POSITIONS,
  COLOR_ROLES,
  FAB_VARIANTS,
  breakpointQuery,
  colorVar,
  createSpring,
  createThemeCss,
  cubicsPath,
  getMotionCurve,
  getMotionSpring,
  materialShape,
  sourceColorsFromImage,
  sourceColorsFromPixels,
  starPolygon,
  type ButtonLoading,
  type ColorRole,
  type DialogCancelEvent,
  type FabVariant,
  type IconAlias,
  type MessageOptions,
  type ModelModifiers,
  type RoundedPolygon,
  type SchemeVariant,
  type SelectSelected,
  type SelectionChange,
  type SnackbarRequest,
  type SourceColorOptions,
  type Spring,
  type SpringParams,
  type TypeStyle,
} from '@rio-m3e/vue';
// TypeScript needs a declaration to import a stylesheet
import '@rio-m3e/vue/reset.css';

// A prop's values, and their type
const variant: FabVariant = FAB_VARIANTS[0];
const loading: ButtonLoading = BUTTON_LOADING_POSITIONS[0];
// The values the components take and report
const selected: SelectSelected = ['a'];
const cleared: SelectionChange<string, false> = undefined;
const modifiers: ModelModifiers = { trim: true };
const onCancel = (event: DialogCancelEvent) => event.preventDefault();
const request: SnackbarRequest = { message: 'Saved' };
const alias: IconAlias = 'close';
const messages: MessageOptions = { fallbackLocale: 'en' };
// Breakpoints and shapes
const compact: string = breakpointQuery('compact');
const heart: RoundedPolygon = materialShape('heart');
const star: RoundedPolygon = starPolygon({ numVerticesPerRadius: 5 });
const path: string = cubicsPath(heart.cubics);
// Springs, which take a motion token's values
const spring: Spring = createSpring({ value: 0, onUpdate: () => {} });
const params: SpringParams = getMotionSpring('expressive', 'fast-spatial');
spring.to(100, params);
// The theme's
const role: ColorRole = COLOR_ROLES[0];
const color: string = colorVar('primary');
const style: TypeStyle = 'body-large';
const variantOfScheme: SchemeVariant = 'tonal-spot';
const css: string = createThemeCss({ sourceColor: '#6750a4' });
const curve: string = getMotionCurve('expressive', 'fast-spatial').easing;
const options: SourceColorOptions = { count: 2 };
const fromPixels: string[] = sourceColorsFromPixels(new Uint8ClampedArray(4), options);
const fromImage: Promise<string[]> = sourceColorsFromImage(new Blob());
// @ts-expect-error A value outside a prop's list
const wrong: FabVariant = 'square';

defineExpose({
  variant,
  loading,
  selected,
  cleared,
  modifiers,
  onCancel,
  request,
  alias,
  messages,
  compact,
  star,
  path,
  spring,
  role,
  color,
  style,
  variantOfScheme,
  css,
  curve,
  fromPixels,
  fromImage,
  wrong,
});
</script>

<template>
  <div />
</template>
