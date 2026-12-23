<script setup>
import { RioSlider } from '@rio-m3e/vue';
</script>

<template>
  <div class="sliders">
    <RioSlider :model-value="40" disabled aria-label="Disabled" />
    <!-- Tab still reaches it. -->
    <RioSlider :model-value="60" soft-disabled aria-label="Soft-disabled" />
  </div>
</template>

<style scoped>
.sliders {
  inline-size: min(100%, 360px);
}
</style>
