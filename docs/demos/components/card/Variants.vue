<script setup>
import { RioCard, RioCardContent, RioCardHeader } from '@rio-m3e/vue';
</script>

<template>
  <div class="cards">
    <RioCard>
      <RioCardHeader headline="Filled" />
      <RioCardContent>A fill sets it apart from the page.</RioCardContent>
    </RioCard>
    <RioCard variant="elevated">
      <RioCardHeader headline="Elevated" />
      <RioCardContent>A shadow lifts it off the page.</RioCardContent>
    </RioCard>
    <RioCard variant="outlined">
      <RioCardHeader headline="Outlined" />
      <RioCardContent>An outline draws its edge.</RioCardContent>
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
