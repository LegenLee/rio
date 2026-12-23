<script setup>
import { RioCarousel, RioCarouselItem } from '@rio-m3e/vue';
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
</script>

<template>
  <div class="carousels">
    <RioCarousel layout="hero" label="Hero" class="places">
      <RioCarouselItem v-for="place in places" :key="place.name" :aria-label="place.name">
        <img :src="place.photo" alt="" />
      </RioCarouselItem>
    </RioCarousel>
    <RioCarousel layout="centered-hero" label="Centered hero" class="places">
      <RioCarouselItem v-for="place in places" :key="place.name" :aria-label="place.name">
        <img :src="place.photo" alt="" />
      </RioCarouselItem>
    </RioCarousel>
  </div>
</template>

<style scoped>
.carousels {
  display: grid;
  gap: 16px;
  inline-size: min(412px, 100%);
}

.places {
  block-size: 220px;
}
</style>
