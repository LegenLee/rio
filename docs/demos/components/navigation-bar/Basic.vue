<script setup>
import {
  mdiBookmark,
  mdiBookmarkOutline,
  mdiCompass,
  mdiCompassOutline,
  mdiHome,
  mdiHomeOutline,
  mdiAccountCircle,
  mdiAccountCircleOutline,
} from '@mdi/js';
import { RioIcon, RioNavigationBar, RioNavigationBarItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const destination = ref('home');
</script>

<template>
  <!-- A phone's width: the bar along the bottom, the destinations sharing it -->
  <div class="window">
    <div class="content">{{ destination }}</div>
    <RioNavigationBar v-model="destination" layout="vertical" label="Main">
      <RioNavigationBarItem value="home" label="Home">
        <RioIcon :icon="{ type: 'svg', path: mdiHomeOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiHome }" /></template>
      </RioNavigationBarItem>
      <RioNavigationBarItem value="explore" label="Explore" badge>
        <RioIcon :icon="{ type: 'svg', path: mdiCompassOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiCompass }" /></template>
      </RioNavigationBarItem>
      <RioNavigationBarItem value="saved" label="Saved" :badge="3">
        <RioIcon :icon="{ type: 'svg', path: mdiBookmarkOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiBookmark }" /></template>
      </RioNavigationBarItem>
      <RioNavigationBarItem value="profile" label="Profile">
        <RioIcon :icon="{ type: 'svg', path: mdiAccountCircleOutline }" />
        <template #active-icon
          ><RioIcon :icon="{ type: 'svg', path: mdiAccountCircle }"
        /></template>
      </RioNavigationBarItem>
    </RioNavigationBar>
  </div>
</template>

<style scoped>
.window {
  display: flex;
  flex-direction: column;
  inline-size: min(100%, 412px);
  block-size: 280px;
  border: 1px solid var(--rio-color-outline-variant);
}

.content {
  flex: auto;
  padding: 16px;
}
</style>
