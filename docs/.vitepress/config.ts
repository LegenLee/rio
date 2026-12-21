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
// the English pages'; in Korean, each leads to the same page under `/ko/`, unless it is `shared`.
const NAV: NavItem[] = [
  { text: { root: 'Guide', ko: '가이드' }, link: '/intro/getting-started' },
  { text: { root: 'Changelog', ko: '변경 기록' }, link: '/changelog', shared: true },
];

const SIDEBAR: SidebarGroup[] = [
  {
    text: { root: 'Guide', ko: '가이드' },
    items: [
      { text: { root: 'Getting started', ko: '시작하기' }, link: '/intro/getting-started' },
      { text: { root: 'Customization', ko: '사용자 지정' }, link: '/intro/customization' },
      { text: { root: 'Localization', ko: '다국어화' }, link: '/intro/localization' },
    ],
  },
  {
    text: { root: 'Styles', ko: '스타일' },
    items: [
      {
        text: { root: 'Corner radius', ko: '모서리 둥글기' },
        link: '/styles/corner-radius',
      },
      {
        text: { root: 'Elevation (shadow)', ko: '위계 (그림자)' },
        link: '/styles/elevation',
      },
      {
        text: { root: 'Shape and morph', ko: '도형과 변형' },
        link: '/styles/shape-and-morph',
      },
      {
        text: { root: 'Spring animation', ko: '스프링 애니메이션' },
        link: '/styles/spring-animation',
      },
      {
        text: { root: 'Typography', ko: '타이포그래피' },
        link: '/styles/typography',
      },
    ],
  },
  {
    text: { root: 'Components', ko: '컴포넌트' },
    items: [{ text: { root: 'Overview', ko: '개요' }, link: '/components/overview' }],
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
      description: 'Vue 3용 Material 3 Expressive 디자인 시스템 라이브러리',
      markdown: {
        codeCopyButton: { tooltipText: '코드 복사', copiedText: '복사됨' },
        container: {
          infoLabel: '정보',
          noteLabel: '참고',
          tipLabel: '팁',
          importantLabel: '중요',
          warningLabel: '주의',
          cautionLabel: '경고',
          dangerLabel: '위험',
          detailsLabel: '자세히 보기',
        },
      },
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

  // A page machine-translated from its page in the other language says so in its frontmatter,
  // `machineTranslatedFrom: ko` or `en`, and shows it (see MachineTranslated.vue). The build fails
  // on a language that isn't the other one, an original that isn't there, or a page whose layout
  // isn't `doc`, as only that layout has the `doc-before` slot the notice shows in.
  transformPageData(pageData, { siteConfig }) {
    const { relativePath, frontmatter } = pageData;
    const from: unknown = frontmatter.machineTranslatedFrom;
    if (from === undefined) return;
    const layout: unknown = frontmatter.layout ?? 'doc';
    if (layout !== 'doc') {
      throw new Error(
        `${relativePath}: machineTranslatedFrom needs the doc layout, not ${JSON.stringify(layout)}`,
      );
    }
    const other = relativePath.startsWith('ko/') ? 'en' : 'ko';
    if (from !== other) {
      throw new Error(
        `${relativePath}: machineTranslatedFrom must be ${other}, the other language, ` +
          `not ${JSON.stringify(from)}`,
      );
    }
    const path = relativePath.replace(/^ko\//, '');
    const original = from === 'ko' ? `ko/${path}` : path;
    if (!siteConfig.pages.includes(original)) {
      throw new Error(
        `${relativePath}: machineTranslatedFrom ${from}, but ${original} isn't there`,
      );
    }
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
