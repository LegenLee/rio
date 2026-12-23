<script lang="ts">
export const width = 320;
</script>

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

const destination = ref('home');
const destinations = [
  { value: 'home', label: 'Home', icon: mdiHomeOutline, active: mdiHome },
  { value: 'explore', label: 'Explore', icon: mdiCompassOutline, active: mdiCompass },
  { value: 'saved', label: 'Saved', icon: mdiBookmarkOutline, active: mdiBookmark, badge: 3 },
];
</script>

<template>
  <div class="window">
    <div class="lines"><i v-for="n in 6" :key="n" /></div>
    <RioNavigationBar v-model="destination" label="Main">
      <RioNavigationBarItem
        v-for="item in destinations"
        :key="item.value"
        :value="item.value"
        :label="item.label"
        :badge="item.badge"
      >
        <RioIcon :icon="{ type: 'svg', path: item.icon }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: item.active }" /></template>
      </RioNavigationBarItem>
    </RioNavigationBar>
  </div>
</template>
