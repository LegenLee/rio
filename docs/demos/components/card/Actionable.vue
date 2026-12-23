<script setup>
import { RioCard, RioCardContent, RioCardHeader } from '@rio-m3e/vue';
import { ref } from 'vue';

const opened = ref(0);
</script>

<template>
  <div class="cards">
    <!-- A link -->
    <RioCard href="https://m3.material.io/components/cards" target="_blank" rel="noopener">
      <RioCardHeader headline="Cards" subhead="m3.material.io" />
      <RioCardContent>Opens the guidelines in a new tab.</RioCardContent>
    </RioCard>
    <!-- A button, named by its header and described by its content -->
    <RioCard aria-labelledby="hike-header" aria-describedby="hike-content" @click="opened++">
      <RioCardHeader id="hike-header" headline="Glacier hike" subhead="Iceland" />
      <RioCardContent id="hike-content">Opened {{ opened }} times</RioCardContent>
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
