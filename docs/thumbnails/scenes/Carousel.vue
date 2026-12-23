<script lang="ts">
export const width = 400;
</script>

<script setup lang="ts">
import { RioCarousel, RioCarouselItem } from '@rio-m3e/vue';
import Landscape from '../Landscape.vue';

const tones = ['primary', 'tertiary', 'secondary', 'primary', 'tertiary'] as const;
</script>

<template>
  <RioCarousel label="Places" class="carousel">
    <RioCarouselItem v-for="(tone, i) in tones" :key="i" :aria-label="`Place ${i + 1}`">
      <Landscape :tone="tone" class="photo" />
    </RioCarouselItem>
  </RioCarousel>
</template>

<style scoped>
.carousel {
  inline-size: 100%;
  block-size: 180px;
}

.photo {
  inline-size: 100%;
  block-size: 100%;
}
</style>
