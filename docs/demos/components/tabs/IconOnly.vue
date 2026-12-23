<script setup>
import { mdiFormatListBulleted, mdiMapOutline, mdiViewGridOutline } from '@mdi/js';
import { RioIcon, RioTab, RioTabs } from '@rio-m3e/vue';
import { ref } from 'vue';

const views = [
  { value: 'grid', label: 'Grid', path: mdiViewGridOutline },
  { value: 'list', label: 'List', path: mdiFormatListBulleted },
  { value: 'map', label: 'Map', path: mdiMapOutline },
];
const view = ref('grid');
</script>

<template>
  <div class="window">
    <RioTabs v-model="view" icon-only label="View">
      <RioTab v-for="v in views" :key="v.value" :value="v.value" :label="v.label">
        <RioIcon :icon="{ type: 'svg', path: v.path }" />
      </RioTab>
    </RioTabs>
    <p class="view">Shown as a {{ view }}</p>
  </div>
</template>

<style scoped>
.window {
  inline-size: min(100%, 412px);
  border: 1px solid var(--rio-color-outline-variant);
}

.view {
  margin: 0;
  padding: 16px;
}
</style>
