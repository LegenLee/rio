<script setup lang="ts">
import { RioButton, RioCarousel, RioCarouselItem } from '@rio-m3e/vue';
import { ref } from 'vue';
import Scene from './Scene.vue';

const places = [
  { name: 'Lake', tone: 'primary' },
  { name: 'Forest', tone: 'secondary' },
  { name: 'Desert', tone: 'tertiary' },
  { name: 'Coast', tone: 'primary' },
  { name: 'Canyon', tone: 'tertiary' },
  { name: 'Meadow', tone: 'secondary' },
] as const;
const opened = ref('');
// The spec asks for a way to see every item without scrolling sideways: Show all.
const all = ref(false);
</script>

<template>
  <div class="frame">
    <!-- Scroll it with a trackpad, a finger, or the keys: Tab, then Left and Right -->
    <RioCarousel label="Places" class="places">
      <RioCarouselItem v-for="place in places" :key="place.name" @click="opened = place.name">
        <Scene :tone="place.tone" />
        <span class="label">{{ place.name }}</span>
      </RioCarouselItem>
    </RioCarousel>
    <div class="show-all">
      <RioButton variant="text" :aria-expanded="all" @click="all = !all">Show all</RioButton>
    </div>
    <ul v-if="all" class="all">
      <li v-for="place in places" :key="place.name">{{ place.name }}</li>
    </ul>
    <p v-if="opened">Opened {{ opened }}</p>
  </div>
</template>

<style scoped>
.frame {
  inline-size: min(100%, 412px);
}

.places {
  block-size: 221px;
}

/* A label fades out as its item shrinks, as the spec shows small items without one. */
.label {
  position: absolute;
  inset-block-end: 16px;
  inset-inline: 0;
  text-align: center;
  color: var(--rio-color-on-surface);
  font: var(--rio-typescale-title-medium);
  opacity: calc((var(--rio-carousel-open, 1) - 0.85) * 6.67);
}

.show-all {
  display: flex;
  justify-content: flex-end;
  margin-block-start: 4px;
  padding-inline: 16px;
}

.all {
  margin: 8px 16px;
}
</style>
