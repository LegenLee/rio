import { defaultClientConditions, defaultServerConditions } from 'vite';
import { defineConfig } from 'vitepress';
import llmstxt from 'vitepress-plugin-llms';

// Import workspace packages straight from src, like the playground, so the docs always show the
// current code without a build.
const source = '@rio-m3e/source';

export default defineConfig({
  title: 'Rio',
  description: 'Material 3 Expressive for Vue',
  lang: 'en',
  // Served from GitHub Pages at legenlee.github.io/rio/
  base: '/rio/',
  cleanUrls: true,
  // `sitemap.xml`: the pages' paths resolve against the hostname, so it ends with the base.
  sitemap: { hostname: 'https://legenlee.github.io/rio/' },

  themeConfig: {
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'Foundations', link: '/foundations' },
      { text: 'Components', link: '/components/button' },
      { text: 'Changelog', link: '/changelog' },
    ],
    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Getting started', link: '/guide/getting-started' },
          { text: 'Without a bundler', link: '/guide/without-a-bundler' },
          { text: 'Languages', link: '/guide/languages' },
          { text: 'Icons', link: '/guide/icons' },
          { text: 'Color', link: '/guide/color' },
          { text: 'Typography', link: '/guide/typography' },
          { text: 'Elevation', link: '/guide/elevation' },
          { text: 'Shape', link: '/guide/shape' },
          { text: 'Shape library', link: '/guide/shape-library' },
        ],
      },
      {
        text: 'Foundations',
        items: [{ text: 'M3E core principles', link: '/foundations' }],
      },
      {
        text: 'Components',
        items: [
          { text: 'App bar', link: '/components/app-bar' },
          { text: 'Badge', link: '/components/badge' },
          { text: 'Bottom sheet', link: '/components/bottom-sheet' },
          { text: 'Button', link: '/components/button' },
          { text: 'Button group', link: '/components/button-group' },
          { text: 'Card', link: '/components/card' },
          { text: 'Carousel', link: '/components/carousel' },
          { text: 'Checkbox', link: '/components/checkbox' },
          { text: 'Chips', link: '/components/chip' },
          { text: 'Date picker', link: '/components/date-picker' },
          { text: 'Dialog', link: '/components/dialog' },
          { text: 'Divider', link: '/components/divider' },
          { text: 'FAB', link: '/components/fab' },
          { text: 'FAB menu', link: '/components/fab-menu' },
          { text: 'Icon', link: '/components/icon' },
          { text: 'Icon button', link: '/components/icon-button' },
          { text: 'Lists', link: '/components/list' },
          { text: 'Loading indicator', link: '/components/loading-indicator' },
          { text: 'Menu', link: '/components/menu' },
          { text: 'Navigation bar', link: '/components/navigation-bar' },
          { text: 'Navigation rail', link: '/components/navigation-rail' },
          { text: 'Progress indicators', link: '/components/progress-indicator' },
          { text: 'Radio button', link: '/components/radio-button' },
          { text: 'Scroll fields', link: '/components/scroll-field' },
          { text: 'Search', link: '/components/search' },
          { text: 'Select', link: '/components/select' },
          { text: 'Side sheet', link: '/components/side-sheet' },
          { text: 'Slider', link: '/components/slider' },
          { text: 'Snackbar', link: '/components/snackbar' },
          { text: 'Split button', link: '/components/split-button' },
          { text: 'Switch', link: '/components/switch' },
          { text: 'Tabs', link: '/components/tabs' },
          { text: 'Text field', link: '/components/text-field' },
          { text: 'Time picker', link: '/components/time-picker' },
          { text: 'Toolbar', link: '/components/toolbar' },
          { text: 'Tooltip', link: '/components/tooltip' },
        ],
      },
      {
        text: 'Contributing',
        items: [{ text: 'Conventions', link: '/conventions' }],
      },
    ],
    outline: [2, 3],
    search: { provider: 'local' },
    editLink: {
      pattern: 'https://github.com/LegenLee/rio/edit/dev/docs/:path',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/LegenLee/rio', ariaLabel: 'GitHub' },
      { icon: 'npm', link: 'https://www.npmjs.com/package/@rio-m3e/vue', ariaLabel: 'npm' },
    ],
    footer: {
      message:
        'Released under the Apache License 2.0. Material Design and Material 3 are trademarks of Google LLC; Rio is not affiliated with Google.',
      copyright: 'Copyright © 2026 LegenLee',
    },
  },

  vite: {
    plugins: [llmstxt()],
    resolve: {
      conditions: [source, ...defaultClientConditions],
      // Replacements for VitePress's own components. The paths start at the docs' root.
      alias: [
        // The light and dark switch is in the Theme sheet, so VitePress's own renders nothing.
        {
          find: /^.*\/VPNavAppearance\.vue$/,
          replacement: '/.vitepress/theme/components/no-appearance-switch.ts',
        },
        // The social links are Rio icon buttons.
        {
          find: /^.*\/VPSocialLink\.vue$/,
          replacement: '/.vitepress/theme/components/SocialLink.vue',
        },
      ],
    },
    ssr: {
      resolve: { conditions: [source, ...defaultServerConditions] },
      // MCU breaks under Node ESM (upstream #195), so let Vite process it, as the Vitest unit
      // project does. The published @rio-m3e/tokens bundles it instead.
      noExternal: ['@material/material-color-utilities'],
    },
  },
});
