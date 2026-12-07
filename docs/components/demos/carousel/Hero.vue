<script setup lang="ts">
import { RioCarousel, RioCarouselItem } from '@rio-m3e/vue';
import Scene from './Scene.vue';

const tones = ['primary', 'secondary', 'tertiary', 'primary', 'secondary'] as const;
</script>

<template>
  <div class="frame">
    <!-- One large item and a small one after it -->
    <RioCarousel layout="hero" label="Highlights" class="carousel">
      <RioCarouselItem v-for="(tone, i) in tones" :key="i" :aria-label="`Highlight ${i + 1}`">
        <Scene :tone="tone" />
      </RioCarouselItem>
    </RioCarousel>
    <!-- A large item between two small ones -->
    <RioCarousel layout="centered-hero" label="Featured" class="carousel">
      <RioCarouselItem v-for="(tone, i) in tones" :key="i" :aria-label="`Featured ${i + 1}`">
        <Scene :tone="tone" />
      </RioCarouselItem>
    </RioCarousel>
  </div>
</template>

<style scoped>
.frame {
  display: grid;
  gap: 16px;
  inline-size: min(100%, 412px);
}

.carousel {
  block-size: 200px;
}
</style>
