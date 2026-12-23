<script setup>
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

const destination = ref('explore');
</script>

<template>
  <div class="window">
    <div class="content">{{ destination }}</div>
    <RioNavigationBar v-model="destination" layout="horizontal" label="Main">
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

.content {
  flex: auto;
  padding: 16px;
}
</style>
