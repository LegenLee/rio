import { useData, withBase } from 'vitepress';
import { computed } from 'vue';
import type { Locale } from '../i18n';

/** The page's language, by VitePress's locale key */
function useLocale() {
  const { localeIndex } = useData();
  return computed<Locale>(() => (localeIndex.value === 'ko' ? 'ko' : 'root'));
}

/** The theme's strings in the page's language */
export function useTexts<T>(texts: Record<Locale, T>) {
  const locale = useLocale();
  return computed(() => texts[locale.value]);
}

/**
 * A page's link in the page's language: the same page, under `/ko/` in Korean. `page` is the
 * English page's path, as `intro/getting-started.md`.
 */
export function useLocalePage() {
  const locale = useLocale();
  return (page: string) => {
    const path = page.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');
    return withBase(`${locale.value === 'ko' ? '/ko/' : '/'}${path}`);
  };
}
