<script setup lang="ts">
import { useData } from 'vitepress';
import { computed } from 'vue';
import { localePage, useTexts } from '../i18n';

// `translatedFrom` marks a page translated from another language's page (see config.ts).
const { frontmatter, page } = useData();

const text = useTexts({
  root: {
    before: 'This page was machine-translated from ',
    original: 'the Korean original',
    after: '.',
  },
  ko: { before: '이 문서는 ', original: '한국어 원문', after: '에서 기계 번역되었습니다.' },
});

const original = computed(() =>
  frontmatter.value.translatedFrom
    ? localePage(frontmatter.value.translatedFrom, page.value.relativePath)
    : undefined,
);
</script>

<template>
  <p v-if="original" class="custom-block info machine-translated" role="note">
    {{ text.before }}<a :href="original">{{ text.original }}</a>{{ text.after }}
  </p>
</template>

<style scoped>
/* Above the page's content, outside `.vp-doc`: the spacing and the link as `.vp-doc` has them */
.machine-translated {
  margin: 0 0 1.5rem;
}

.machine-translated a {
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 0.125rem;
  transition: color 0.25s;
}
</style>
