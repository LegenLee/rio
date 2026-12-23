import {
  createThemeCss,
  languageHeightOf,
  type MotionScheme,
  type SchemeVariant,
} from '@rio-m3e/vue';
import { useData } from 'vitepress';
import { computed, defineComponent, h, reactive } from 'vue';

/** The theme options the Theme sheet changes */
export interface DocsTheme {
  sourceColor: string;
  variant: SchemeVariant;
  motion: MotionScheme;
}

/** The docs' theme as a page opens: the README example's source color, and the defaults. */
export const DEFAULT_THEME: Readonly<DocsTheme> = {
  sourceColor: '#6750a4',
  variant: 'tonal-spot',
  motion: 'expressive',
};

/**
 * The theme the Theme sheet changes. It lasts as long as the page: moving to another page of the
 * site keeps it, and a reload starts again from `DEFAULT_THEME`.
 */
export const docsTheme = reactive<DocsTheme>({ ...DEFAULT_THEME });

/** The static colors the Color guide's examples use, the same as getting started's */
const STATIC_COLORS = { success: '#2e7d32' };

/**
 * Writes the theme as a <style> element, and writes it again as `docsTheme` changes. It renders
 * during SSR, so the first paint already has Rio's colors, before any JavaScript runs.
 */
export const RioTheme = defineComponent({
  name: 'RioTheme',
  setup() {
    const { lang } = useData();
    // No `color-scheme`: it would override VitePress's light and dark setting. VitePress sets
    // `color-scheme` on the root, and every color variable is a light-dark() pair, so that
    // setting picks the side. The line heights are those of the page's language.
    const css = computed(() =>
      createThemeCss({
        ...docsTheme,
        staticColors: STATIC_COLORS,
        colorScheme: false,
        languageHeight: languageHeightOf(lang.value),
      }),
    );
    // innerHTML, not a text child: SSR would escape quotes in a text child, such as those around a
    // font family name, and CSS inside <style> doesn't decode entities.
    return () => h('style', { innerHTML: css.value });
  },
});
