<script setup>
import { RioCard, RioCardContent, RioCardHeader } from '@rio-m3e/vue';

const open = () => {};
</script>

<template>
  <div class="cards">
    <RioCard disabled @click="open">
      <RioCardHeader headline="Filled" />
      <RioCardContent>Sold out</RioCardContent>
    </RioCard>
    <RioCard variant="elevated" disabled @click="open">
      <RioCardHeader headline="Elevated" />
      <RioCardContent>Sold out</RioCardContent>
    </RioCard>
    <RioCard variant="outlined" disabled @click="open">
      <RioCardHeader headline="Outlined" />
      <RioCardContent>Sold out</RioCardContent>
    </RioCard>
  </div>
</template>

<style scoped>
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 8px;
  inline-size: 100%;
}
</style>
