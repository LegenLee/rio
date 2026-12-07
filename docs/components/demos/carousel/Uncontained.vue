<script setup lang="ts">
import { RioCarousel, RioCarouselItem } from '@rio-m3e/vue';
import Scene from './Scene.vue';

const stories = [
  { title: 'Morning walk', tone: 'primary' },
  { title: 'Market day', tone: 'secondary' },
  { title: 'Night sky', tone: 'tertiary' },
  { title: 'Rainy cafe', tone: 'primary' },
  { title: 'Hill path', tone: 'secondary' },
] as const;
</script>

<template>
  <!-- Items of one width, cut off at the edges; it scrolls freely, as the spec recommends -->
  <RioCarousel layout="uncontained" :item-width="160" label="Stories" class="stories">
    <RioCarouselItem v-for="story in stories" :key="story.title" href="#uncontained">
      <Scene :tone="story.tone" />
      <span class="title">{{ story.title }}</span>
    </RioCarouselItem>
  </RioCarousel>
</template>

<style scoped>
.stories {
  inline-size: min(100%, 412px);
  block-size: 200px;
}

.title {
  padding: 12px 16px;
  font: var(--rio-typescale-title-small);
}
</style>
