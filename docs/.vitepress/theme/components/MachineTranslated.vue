<script setup lang="ts">
import { useData } from 'vitepress';
import { computed } from 'vue';
import { localePage, useTexts } from '../i18n';
import Interpolated from './Interpolated.vue';

// `machineTranslatedFrom` marks a page machine-translated from its page in the other language,
// `en` or `ko`, as its frontmatter says (checked in config.ts).
const { frontmatter, page } = useData();

const text = useTexts({
  root: {
    note: 'This page was machine-translated from {original}.',
    original: { en: 'the English original', ko: 'the Korean original' },
  },
  ko: {
    note: '이 문서는 {original}에서 기계 번역되었습니다.',
    original: { en: '영어 원문', ko: '한국어 원문' },
  },
});

/** The original's language */
const from = computed(() => frontmatter.value.machineTranslatedFrom as 'en' | 'ko' | undefined);
/** The same page in the original's language */
const original = computed(() =>
  from.value
    ? localePage(from.value === 'ko' ? 'ko' : 'root', page.value.relativePath.replace(/^ko\//, ''))
    : undefined,
);
</script>

<template>
  <p v-if="from" class="custom-block info machine-translated" role="note">
    <Interpolated :text="text.note">
      <template #original>
        <a :href="original" :hreflang="from">{{ text.original[from] }}</a>
      </template>
    </Interpolated>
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
