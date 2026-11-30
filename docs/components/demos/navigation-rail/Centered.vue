<script setup lang="ts">
import {
  mdiCalendar,
  mdiCalendarOutline,
  mdiHome,
  mdiHomeOutline,
  mdiImage,
  mdiImageOutline,
} from '@mdi/js';
import { RioIcon, RioNavigationRail, RioNavigationRailItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const destination = ref<string | number>('photos');
</script>

<template>
  <div class="layout">
    <!-- Centered, as on a tablet, within reach; in a color of the theme -->
    <RioNavigationRail v-model="destination" align="center" color="tertiary" label="Gallery">
      <RioNavigationRailItem value="home" label="Home">
        <RioIcon :icon="{ type: 'svg', path: mdiHomeOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiHome }" /></template>
      </RioNavigationRailItem>
      <RioNavigationRailItem value="photos" label="Photos">
        <RioIcon :icon="{ type: 'svg', path: mdiImageOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiImage }" /></template>
      </RioNavigationRailItem>
      <RioNavigationRailItem value="events" label="Events">
        <RioIcon :icon="{ type: 'svg', path: mdiCalendarOutline }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiCalendar }" /></template>
      </RioNavigationRailItem>
    </RioNavigationRail>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  block-size: 400px;
  inline-size: 100%;
  border: 1px solid var(--rio-color-outline-variant);
}
</style>
