<script setup lang="ts">
import { RioButton } from '@rio-m3e/vue';
import { useLocalePage, useTexts } from '../i18n';

const github = 'https://github.com/LegenLee/rio';
const page = useLocalePage();
const text = useTexts({
  root: { start: 'Get started', components: 'Components' },
  ko: { start: '시작하기', components: '컴포넌트' },
});
</script>

<template>
  <!-- Outside .vp-raw, so VitePress's router turns clicks on the internal links into client-side
       navigation. The router leaves links with a target to the browser. -->
  <div class="hero-actions">
    <RioButton :href="page('intro/getting-started.md')">{{ text.start }}</RioButton>
    <RioButton variant="tonal" :href="page('components/overview.md')">{{
      text.components
    }}</RioButton>
    <RioButton variant="tonal" :href="github" target="_blank" rel="noreferrer">GitHub</RioButton>
  </div>
</template>

<style scoped>
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 24px;
}

@media (min-width: 640px) {
  .hero-actions {
    padding-top: 32px;
  }
}
</style>
