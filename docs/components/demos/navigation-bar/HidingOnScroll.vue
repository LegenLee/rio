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
import { ref, useTemplateRef } from 'vue';

const destination = ref<string | number>('home');
const main = useTemplateRef('main');
</script>

<template>
  <!-- A column as high as the window: the content scrolls, the bar its last row -->
  <div class="window">
    <main ref="main">
      <p v-for="n in 20" :key="n" class="post">Post {{ n }}</p>
    </main>
    <RioNavigationBar
      v-model="destination"
      layout="vertical"
      label="Main"
      hide-on-scroll
      :scroll-target="main"
    >
      <RioNavigationBarItem value="home" label="Home">
        <RioIcon :icon="{ type: 'svg', path: mdiHomeOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiHome }" /></template>
      </RioNavigationBarItem>
      <RioNavigationBarItem value="explore" label="Explore">
        <RioIcon :icon="{ type: 'svg', path: mdiCompassOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiCompass }" /></template>
      </RioNavigationBarItem>
      <RioNavigationBarItem value="saved" label="Saved">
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
  inline-size: min(100%, 412px);
  block-size: 320px;
  overflow: hidden;
  border: 1px solid var(--rio-color-outline-variant);
}

main {
  flex: auto;
  min-block-size: 0;
  overflow: auto;
}

.post {
  margin: 0;
  padding: 12px 16px;
}
</style>
