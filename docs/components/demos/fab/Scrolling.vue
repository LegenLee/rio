<script setup lang="ts">
import { mdiPencilOutline } from '@mdi/js';
import { RioFab, RioIcon } from '@rio-m3e/vue';
import { useTemplateRef } from 'vue';

// In an app the window scrolls, which the FAB follows without a scroll target.
const page = useTemplateRef('page');
</script>

<template>
  <div class="screen">
    <div ref="page" class="page">
      <p v-for="n in 16" :key="n" class="message">Message {{ n }}</p>
    </div>
    <!-- Its icon only as the content scrolls down, extended again as it scrolls up -->
    <RioFab label="Compose" extended shrink-on-scroll :scroll-target="page" class="fab">
      <RioIcon :icon="{ type: 'svg', path: mdiPencilOutline }" />
    </RioFab>
  </div>
</template>

<style scoped>
.screen {
  position: relative;
  inline-size: 100%;
}

.page {
  block-size: 280px;
  overflow: auto;
}

.message {
  margin: 0;
  padding: 12px 16px;
}

/* In the lower trailing corner, 16px in, as the guidelines place it */
.fab {
  position: absolute;
  inset-block-end: 16px;
  inset-inline-end: 16px;
}
</style>
