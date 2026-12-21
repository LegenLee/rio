<script lang="ts">
export const width = 400;
</script>

<script setup lang="ts">
import { RioCard, RioCardHeader, RioCardMedia } from '@rio-m3e/vue';
import Landscape from '../Landscape.vue';
</script>

<template>
  <div class="cards">
    <RioCard variant="outlined">
      <RioCardMedia><Landscape class="media" /></RioCardMedia>
      <RioCardHeader headline="Glacier hike" subhead="Iceland" />
    </RioCard>
    <RioCard variant="elevated">
      <RioCardMedia><Landscape class="media" tone="tertiary" /></RioCardMedia>
      <RioCardHeader headline="Coast walk" subhead="Portugal" />
    </RioCard>
  </div>
</template>

<style scoped>
.cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  inline-size: 100%;
}

.media {
  block-size: 96px;
}
</style>
