<script setup>
import { RioList, RioListItem } from '@rio-m3e/vue';
</script>

<template>
  <!-- On a background of another color, the gaps show. -->
  <div class="page">
    <RioList variant="segmented">
      <RioListItem>Wi-Fi</RioListItem>
      <RioListItem>Bluetooth</RioListItem>
      <RioListItem>Mobile network</RioListItem>
    </RioList>
  </div>
</template>

<style scoped>
.page {
  inline-size: min(360px, 100%);
  padding: 16px;
  background: var(--rio-color-surface-container);
}
</style>
