<script setup>
import {
  RioButton,
  RioCard,
  RioCardActions,
  RioCardContent,
  RioCardHeader,
  RioCardMedia,
} from '@rio-m3e/vue';
</script>

<template>
  <RioCard class="card">
    <RioCardMedia><img src="./images/glacier.svg" alt="" /></RioCardMedia>
    <RioCardHeader headline="Glacier hike" subhead="Vatnajökull, Iceland" />
    <RioCardContent>A day on the ice with a guide, crampons and helmets included.</RioCardContent>
    <RioCardActions>
      <RioButton variant="outlined">Save</RioButton>
      <RioButton>Book</RioButton>
    </RioCardActions>
  </RioCard>
</template>

<style scoped>
.card {
  inline-size: min(320px, 100%);
}
</style>
