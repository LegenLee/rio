// First, so the order of the layers comes before any layer (see layers.css)
import './layers.css';
// Rio doesn't load fonts itself; apps load Roboto. The docs are such an app.
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import { createRio, RioLocaleProvider, RioTabPanel } from '@rio-m3e/vue';
import { useData, type Theme } from 'vitepress';
// The site uses Rio's typeface instead of VitePress's Inter (see custom.css).
import DefaultTheme from 'vitepress/theme-without-fonts';
import { defineComponent, h } from 'vue';
import { icons } from './icons/mdi';
import ComponentCard from './components/ComponentCard.vue';
import ComponentGrid from './components/ComponentGrid.vue';
import Demo from './components/Demo.vue';
import HeroActions from './components/HeroActions.vue';
import MachineTranslated from './components/MachineTranslated.vue';
import RioCodeGroup from './components/RioCodeGroup.vue';
import ThemeSheet from './components/ThemeSheet.vue';
import './custom.css';
import { RioTheme } from './rio-theme';

/**
 * VitePress's layout, in the page's language for Rio's components: on the server too, where Rio
 * can't read the document's `lang`, and again as the reader moves to the other language.
 */
const Layout = defineComponent({
  name: 'RioDocsLayout',
  setup() {
    const { lang } = useData();
    return () =>
      h(RioLocaleProvider, { locale: lang.value }, () =>
        h(DefaultTheme.Layout, null, {
          'layout-top': () => h(RioTheme),
          // The home's hero has no `actions`; its links are Rio buttons instead.
          'home-hero-actions-after': () => h(HeroActions),
          // The Theme button, at the bar's end, and the sheet it opens
          'nav-bar-content-after': () => h(ThemeSheet),
          // On a translated page, above its content
          'doc-before': () => h(MachineTranslated),
        }),
      );
  },
});

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('Demo', Demo);
    // The components overview's cards (components/overview.md)
    app.component('ComponentGrid', ComponentGrid);
    app.component('ComponentCard', ComponentCard);
    // `::: code-group` renders as these (see code-group.ts).
    app.component('RioCodeGroup', RioCodeGroup);
    app.component('RioTabPanel', RioTabPanel);
    // The icons the components draw on their own, from Material Design Icons, as the Icons guide
    // registers them. RioTheme writes the theme, so `createRio` writes none: its default theme's
    // `color-scheme`, in the `rio` layer, would win over VitePress's light and dark in its own
    // layer before it.
    app.use(createRio({ icons, theme: false }));
  },
} satisfies Theme;
