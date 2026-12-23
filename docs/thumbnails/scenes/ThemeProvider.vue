<script lang="ts">
export const width = 360;
</script>

<script setup lang="ts">
import { mdiPlus } from '@mdi/js';
import { RioButton, RioFab, RioIcon, RioSwitch, RioThemeProvider } from '@rio-m3e/vue';
import { ref } from 'vue';

/** Each panel's source color: the page's, then two of its own */
const colors = ['#6750a4', '#006a60', '#b3261e'];
const on = ref(true);
</script>

<template>
  <div class="row panels">
    <RioThemeProvider v-for="color in colors" :key="color" :theme="{ sourceColor: color }">
      <div class="panel">
        <RioFab label="Add"><RioIcon :icon="{ type: 'svg', path: mdiPlus }" /></RioFab>
        <RioButton>Save</RioButton>
        <RioSwitch v-model="on" aria-label="On" />
      </div>
    </RioThemeProvider>
  </div>
</template>

<style scoped>
.panels {
  flex-wrap: nowrap;
}

.panel {
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 16px 12px;
  border-radius: 16px;
  background: var(--rio-color-surface);
}
</style>
