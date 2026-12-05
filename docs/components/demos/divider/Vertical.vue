<script setup lang="ts">
import { RioDivider } from '@rio-m3e/vue';
</script>

<template>
  <!-- A vertical divider stretches down the flex row it is in. -->
  <div class="row">
    <p class="text">Text on one side of the line, and media on the other.</p>
    <RioDivider orientation="vertical" />
    <div class="media" />
    <!-- 16px in at the top and the bottom -->
    <RioDivider orientation="vertical" inset="middle" />
    <p class="text">More text</p>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  gap: 16px;
  block-size: 120px;
}

.text {
  max-inline-size: 160px;
  margin: 0;
  padding-block: 16px;
}

.media {
  flex: none;
  inline-size: 120px;
  border-radius: var(--rio-shape-corner-medium);
  background: var(--rio-color-tertiary-container);
}
</style>
