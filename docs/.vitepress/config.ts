import { defaultClientConditions, defaultServerConditions } from 'vite';
import { defineConfig } from 'vitepress';
import llmstxt from 'vitepress-plugin-llms';
import { rioCodeGroup } from './code-group.ts';
import { navIn, sidebarIn, type NavItem, type SidebarGroup } from './i18n.ts';

// Import workspace packages straight from src, like the playground, so the docs always show the
// current code without a build.
const source = '@rio-m3e/source';

const EDIT_LINK = 'https://github.com/LegenLee/rio/edit/dev/docs/:path';
const COPYRIGHT = 'Copyright © 2026 LegenLee';

// The nav and the sidebar, with each label in English (`root`) and Korean (`ko`). The links are
// the English pages'; in Korean, each leads to the same page under `/ko/`.
const NAV: NavItem[] = [
  { text: { root: 'Test', ko: '테스트' }, link: '/test' },
  { text: { root: 'Guide', ko: '가이드' }, link: '/intro/getting-started' },
  { text: { root: 'Foundations', ko: '기초' }, link: '/foundations' },
  { text: { root: 'Components', ko: '컴포넌트' }, link: '/components/button' },
  { text: { root: 'Changelog', ko: '변경 기록' }, link: '/changelog' },
];

const SIDEBAR: SidebarGroup[] = [
  {
    text: { root: 'Guide', ko: '가이드' },
    items: [
      { text: { root: 'Getting started', ko: '시작하기' }, link: '/intro/getting-started' },
      { text: { root: 'Without a bundler', ko: '번들러 없이' }, link: '/intro/without-a-bundler' },
      { text: { root: 'Languages', ko: '언어' }, link: '/intro/languages' },
      { text: { root: 'Icons', ko: '아이콘' }, link: '/intro/icons' },
      { text: { root: 'Color', ko: '색' }, link: '/intro/color' },
      { text: { root: 'Typography', ko: '타이포그래피' }, link: '/intro/typography' },
      { text: { root: 'Elevation', ko: '엘리베이션' }, link: '/intro/elevation' },
      { text: { root: 'Shape', ko: '모양' }, link: '/intro/shape' },
      { text: { root: 'Shape library', ko: '모양 라이브러리' }, link: '/intro/shape-library' },
    ],
  },
  {
    text: { root: 'Foundations', ko: '기초' },
    items: [{ text: { root: 'M3E core principles', ko: 'M3E 핵심 원칙' }, link: '/foundations' }],
  },
  {
    text: { root: 'Components', ko: '컴포넌트' },
    items: [
      { text: { root: 'App bar', ko: '앱 바' }, link: '/components/app-bar' },
      { text: { root: 'Badge', ko: '배지' }, link: '/components/badge' },
      { text: { root: 'Bottom sheet', ko: '바텀 시트' }, link: '/components/bottom-sheet' },
      { text: { root: 'Button', ko: '버튼' }, link: '/components/button' },
      { text: { root: 'Button group', ko: '버튼 그룹' }, link: '/components/button-group' },
      { text: { root: 'Card', ko: '카드' }, link: '/components/card' },
      { text: { root: 'Carousel', ko: '캐러셀' }, link: '/components/carousel' },
      { text: { root: 'Checkbox', ko: '체크박스' }, link: '/components/checkbox' },
      { text: { root: 'Chips', ko: '칩' }, link: '/components/chip' },
      { text: { root: 'Date picker', ko: '날짜 선택기' }, link: '/components/date-picker' },
      { text: { root: 'Dialog', ko: '대화상자' }, link: '/components/dialog' },
      { text: { root: 'Divider', ko: '구분선' }, link: '/components/divider' },
      { text: { root: 'FAB', ko: 'FAB' }, link: '/components/fab' },
      { text: { root: 'FAB menu', ko: 'FAB 메뉴' }, link: '/components/fab-menu' },
      { text: { root: 'Icon', ko: '아이콘' }, link: '/components/icon' },
      { text: { root: 'Icon button', ko: '아이콘 버튼' }, link: '/components/icon-button' },
      { text: { root: 'Lists', ko: '리스트' }, link: '/components/list' },
      {
        text: { root: 'Loading indicator', ko: '로딩 인디케이터' },
        link: '/components/loading-indicator',
      },
      { text: { root: 'Menu', ko: '메뉴' }, link: '/components/menu' },
      { text: { root: 'Navigation bar', ko: '내비게이션 바' }, link: '/components/navigation-bar' },
      {
        text: { root: 'Navigation rail', ko: '내비게이션 레일' },
        link: '/components/navigation-rail',
      },
      {
        text: { root: 'Progress indicators', ko: '진행 표시기' },
        link: '/components/progress-indicator',
      },
      { text: { root: 'Radio button', ko: '라디오 버튼' }, link: '/components/radio-button' },
      { text: { root: 'Scroll fields', ko: '스크롤 필드' }, link: '/components/scroll-field' },
      { text: { root: 'Search', ko: '검색' }, link: '/components/search' },
      { text: { root: 'Select', ko: '셀렉트' }, link: '/components/select' },
      { text: { root: 'Side sheet', ko: '사이드 시트' }, link: '/components/side-sheet' },
      { text: { root: 'Slider', ko: '슬라이더' }, link: '/components/slider' },
      { text: { root: 'Snackbar', ko: '스낵바' }, link: '/components/snackbar' },
      { text: { root: 'Split button', ko: '분할 버튼' }, link: '/components/split-button' },
      { text: { root: 'Switch', ko: '스위치' }, link: '/components/switch' },
      { text: { root: 'Tabs', ko: '탭' }, link: '/components/tabs' },
      { text: { root: 'Text field', ko: '텍스트 필드' }, link: '/components/text-field' },
      { text: { root: 'Time picker', ko: '시간 선택기' }, link: '/components/time-picker' },
      { text: { root: 'Toolbar', ko: '툴바' }, link: '/components/toolbar' },
      { text: { root: 'Tooltip', ko: '툴팁' }, link: '/components/tooltip' },
    ],
  },
  {
    text: { root: 'Contributing', ko: '기여' },
    items: [{ text: { root: 'Conventions', ko: '규칙' }, link: '/conventions' }],
  },
];

export default defineConfig({
  title: 'Rio',
  description: 'Material 3 Expressive for Vue',
  lang: 'en',
  // Served from GitHub Pages at legenlee.github.io/rio/
  base: '/rio/',
  cleanUrls: true,
  // `sitemap.xml`: the pages' paths resolve against the hostname, so it ends with the base.
  sitemap: { hostname: 'https://legenlee.github.io/rio/' },

  locales: {
    root: { label: 'English', lang: 'en' },
    ko: {
      label: '한국어',
      lang: 'ko',
      link: '/ko/',
      description: 'Vue를 위한 Material 3 Expressive',
      themeConfig: {
        nav: navIn('ko', NAV),
        sidebar: sidebarIn('ko', SIDEBAR),
        outline: { level: [2, 3], label: '이 페이지의 내용' },
        docFooter: { prev: '이전 페이지', next: '다음 페이지' },
        editLink: { pattern: EDIT_LINK, text: 'GitHub에서 이 페이지 고치기' },
        returnToTopLabel: '맨 위로',
        sidebarMenuLabel: '메뉴',
        langMenuLabel: '언어',
        skipToContentLabel: '본문으로 건너뛰기',
        notFound: {
          title: '페이지를 찾을 수 없습니다',
          quote: '주소가 맞는지 다시 확인해 주세요.',
          linkLabel: '홈으로',
          linkText: '홈으로 가기',
        },
        footer: {
          message:
            'Apache License 2.0으로 배포됩니다. Material Design과 Material 3는 Google LLC의 상표이며 Rio는 Google과 관계가 없습니다.',
          copyright: COPYRIGHT,
        },
      },
    },
  },

  themeConfig: {
    nav: navIn('root', NAV),
    sidebar: sidebarIn('root', SIDEBAR),
    outline: [2, 3],
    search: {
      provider: 'local',
      options: {
        locales: {
          ko: {
            translations: {
              button: { buttonText: '검색', buttonAriaLabel: '검색' },
              modal: {
                displayDetails: '자세히 보기',
                resetButtonTitle: '검색어 지우기',
                backButtonTitle: '검색 닫기',
                noResultsText: '결과가 없습니다',
                footer: {
                  selectText: '선택',
                  selectKeyAriaLabel: 'Enter',
                  navigateText: '이동',
                  navigateUpKeyAriaLabel: '위 화살표',
                  navigateDownKeyAriaLabel: '아래 화살표',
                  closeText: '닫기',
                  closeKeyAriaLabel: 'Esc',
                },
              },
            },
          },
        },
      },
    },
    editLink: { pattern: EDIT_LINK },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/LegenLee/rio', ariaLabel: 'GitHub' },
      { icon: 'npm', link: 'https://www.npmjs.com/package/@rio-m3e/vue', ariaLabel: 'npm' },
    ],
    footer: {
      message:
        'Released under the Apache License 2.0. Material Design and Material 3 are trademarks of Google LLC; Rio is not affiliated with Google.',
      copyright: COPYRIGHT,
    },
  },

  markdown: {
    config: (md) => {
      md.use(rioCodeGroup);
    },
  },

  vite: {
    // llms.txt and llms-full.txt hold the English pages only.
    plugins: [llmstxt({ ignoreFiles: ['ko/**'] })],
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
