<script setup lang="ts">
import {
  mdiBookmark,
  mdiBookmarkOutline,
  mdiCompass,
  mdiCompassOutline,
  mdiHome,
  mdiHomeOutline,
} from '@mdi/js';
import { RioIcon, RioNavigationBar, RioNavigationBarItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const destination = ref<string | number>('explore');
</script>

<template>
  <!-- A tablet's width: each icon beside its label, together in the middle; in a color -->
  <div class="window">
    <main>{{ destination }}</main>
    <RioNavigationBar v-model="destination" layout="horizontal" color="tertiary" label="Main">
      <RioNavigationBarItem value="home" label="Home">
        <RioIcon :icon="{ type: 'svg', path: mdiHomeOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiHome }" /></template>
      </RioNavigationBarItem>
      <RioNavigationBarItem value="explore" label="Explore">
        <RioIcon :icon="{ type: 'svg', path: mdiCompassOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiCompass }" /></template>
      </RioNavigationBarItem>
      <RioNavigationBarItem value="saved" label="Saved" :badge="3">
        <RioIcon :icon="{ type: 'svg', path: mdiBookmarkOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiBookmark }" /></template>
      </RioNavigationBarItem>
    </RioNavigationBar>
  </div>
</template>

<style scoped>
.window {
  display: flex;
  flex-direction: column;
  inline-size: 100%;
  block-size: 240px;
  border: 1px solid var(--rio-color-outline-variant);
}

main {
  flex: auto;
  padding: 16px;
  font: var(--rio-typescale-body-large);
}
</style>
