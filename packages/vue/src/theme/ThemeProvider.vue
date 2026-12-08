<script setup lang="ts">
import { createThemeProvider } from '@rio-m3e/core';
import '@rio-m3e/styles/theme-provider.css';
import { createThemeStyle, nestThemeOptions } from '@rio-m3e/tokens';
import { computed, inject, provide } from 'vue';
import { localeKey } from '../locale/locale';
import type { RioThemeOptions } from '../rio/rio';
import { themeKey, withLanguageHeight } from './context';

const { theme } = defineProps<{
  /**
   * The theme for what is inside, over the one around it: what it leaves out, or gives as
   * `undefined`, as the shapes or the typefaces, stays the outer theme's. Its `colorScheme` makes
   * the part light or dark; without one, the part follows the page's.
   */
  theme?: Partial<RioThemeOptions>;
}>();
defineSlots<{
  /** What takes the theme: the provider's element, and every Rio component inside it */
  default?: () => unknown;
}>();

const outer = inject(themeKey, undefined);
const locale = inject(localeKey, undefined);
/** The options, nested over the outer theme's, which a provider inside nests its own over */
const nested = computed(() => nestThemeOptions(outer?.value, theme));
provide(themeKey, nested);

const provider = createThemeProvider({
  // Without its own `languageHeight`, the line heights follow the script of the language here.
  style: () => createThemeStyle(withLanguageHeight(nested.value, locale?.value)),
});
</script>

<template>
  <div v-bind="provider.parts.root()"><slot /></div>
</template>
