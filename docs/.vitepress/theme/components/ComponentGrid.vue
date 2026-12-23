<script setup lang="ts">
defineSlots<{
  /** The cards, as `ComponentCard` */
  default?: () => unknown;
}>();
</script>

<template>
  <!-- vp-raw keeps VitePress's content styles, as its links' color and underline, off the cards
       (see postcss.config.mjs). -->
  <div class="component-grid vp-raw">
    <slot />
  </div>
</template>

<style scoped>
/* Three cards to a row in the page's column, two on a phone */
.component-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
  margin-block: 16px;
}

@media (max-width: 639px) {
  .component-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
}
</style>
