<script setup>
import { RioCarousel, RioCarouselItem } from '@rio-m3e/vue';
import { ref } from 'vue';
import canyon from './images/canyon.svg';
import coast from './images/coast.svg';
import desert from './images/desert.svg';
import forest from './images/forest.svg';
import lake from './images/lake.svg';
import meadow from './images/meadow.svg';

const places = [
  { name: 'Lake', photo: lake },
  { name: 'Desert', photo: desert },
  { name: 'Forest', photo: forest },
  { name: 'Coast', photo: coast },
  { name: 'Canyon', photo: canyon },
  { name: 'Meadow', photo: meadow },
];
const opened = ref('');
</script>

<template>
  <RioCarousel label="Places" class="places">
    <RioCarouselItem v-for="place in places" :key="place.name" @click="opened = place.name">
      <img :src="place.photo" alt="" />
      <span class="name">{{ place.name }}</span>
    </RioCarouselItem>
  </RioCarousel>
  <span>{{ opened ? `Opened ${opened}` : 'Nothing opened yet' }}</span>
</template>

<style scoped>
.places {
  inline-size: 100%;
  block-size: 220px;
}

/* The name fades out as its item shrinks, from 1 at the large width. */
.name {
  position: absolute;
  inset-block-end: 0;
  inset-inline: 0;
  padding: 32px 20px 16px;
  background: linear-gradient(transparent, rgb(0 0 0 / 60%));
  color: white;
  font: var(--rio-typescale-title-medium);
  opacity: calc((var(--rio-carousel-open, 1) - 0.85) / 0.15);
}
</style>
