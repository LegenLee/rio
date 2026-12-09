<script setup lang="ts">
import { RioCard, RioCardContent, RioCardHeader } from '@rio-m3e/vue';
import { ref } from 'vue';

const spec = 'https://m3.material.io/components/cards/overview';
const message = ref('');
</script>

<template>
  <!-- Actionable cards hold no buttons or links of their own. -->
  <div class="cards">
    <!-- With href, the card is a link. -->
    <RioCard :href="spec" target="_blank" rel="noopener">
      <RioCardHeader headline="M3 cards" subhead="m3.material.io" />
      <RioCardContent>The spec's overview, in a new tab.</RioCardContent>
    </RioCard>
    <!-- With a click listener, it is a button, named by its header and described by its
         content. -->
    <RioCard
      variant="elevated"
      aria-labelledby="hike-header"
      aria-describedby="hike-content"
      @click="message = 'Glacier hike opened'"
    >
      <RioCardHeader id="hike-header" headline="Glacier hike" subhead="Iceland" />
      <RioCardContent id="hike-content">A day on the ice with a guide.</RioCardContent>
    </RioCard>
    <RioCard
      variant="outlined"
      disabled
      aria-labelledby="cave-header"
      aria-describedby="cave-content"
      @click="message = 'Ice cave opened'"
    >
      <RioCardHeader id="cave-header" headline="Ice cave" subhead="Sold out" />
      <RioCardContent id="cave-content">
        Disabled: out of the tab order, and a press does nothing.
      </RioCardContent>
    </RioCard>
  </div>
  <span v-if="message">{{ message }}</span>
</template>

<style scoped>
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 8px;
  inline-size: 100%;
}
</style>
