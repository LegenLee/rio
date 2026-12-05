<script setup lang="ts">
import { mdiDotsVertical } from '@mdi/js';
import {
  RioButton,
  RioCard,
  RioCardActions,
  RioCardContent,
  RioCardHeader,
  RioIcon,
  RioIconButton,
} from '@rio-m3e/vue';

const CARDS = [
  { variant: 'elevated', headline: 'Elevated', text: 'A shadow lifts it off the page.' },
  { variant: 'filled', headline: 'Filled', text: 'A fill sets it apart from the page.' },
  { variant: 'outlined', headline: 'Outlined', text: 'An outline draws its edge.' },
] as const;
</script>

<template>
  <!-- Container cards: the buttons in them act, the cards don't. -->
  <div class="cards">
    <RioCard v-for="card in CARDS" :key="card.variant" :variant="card.variant">
      <RioCardHeader :headline="card.headline" subhead="Container card">
        <template #trailing>
          <RioIconButton label="More" variant="standard">
            <RioIcon :icon="{ type: 'svg', path: mdiDotsVertical }" />
          </RioIconButton>
        </template>
      </RioCardHeader>
      <RioCardContent>{{ card.text }}</RioCardContent>
      <RioCardActions>
        <RioButton variant="text">Share</RioButton>
        <RioButton>Open</RioButton>
      </RioCardActions>
    </RioCard>
  </div>
</template>

<style scoped>
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 8px;
  inline-size: 100%;
}
</style>
