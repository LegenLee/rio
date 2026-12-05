<script setup lang="ts">
import {
  mdiCalendar,
  mdiCalendarOutline,
  mdiHome,
  mdiHomeOutline,
  mdiImage,
  mdiImageOutline,
} from '@mdi/js';
import { breakpointQuery } from '@rio-m3e/core';
import {
  RioIcon,
  RioNavigationBar,
  RioNavigationBarItem,
  RioNavigationRail,
  RioNavigationRailItem,
} from '@rio-m3e/vue';
import { onBeforeUnmount, onMounted, ref } from 'vue';

// One list of destinations, which either draws
const destinations = [
  { value: 'home', label: 'Home', icon: mdiHomeOutline, activeIcon: mdiHome },
  { value: 'photos', label: 'Photos', icon: mdiImageOutline, activeIcon: mdiImage, badge: 3 },
  { value: 'events', label: 'Events', icon: mdiCalendarOutline, activeIcon: mdiCalendar },
];
const destination = ref<string | number>('home');

// A compact window, narrower than 600px, takes the navigation bar; a wider one, the rail. Read
// once the page has loaded: a server has no window.
const compact = ref(false);
let query: MediaQueryList | undefined;
const follow = () => (compact.value = !!query?.matches);
onMounted(() => {
  query = matchMedia(breakpointQuery('compact'));
  follow();
  query.addEventListener('change', follow);
});
onBeforeUnmount(() => query?.removeEventListener('change', follow));
</script>

<template>
  <div class="window" :class="{ compact }">
    <!-- At the leading edge, beside the content -->
    <RioNavigationRail v-if="!compact" v-model="destination" label="Main">
      <RioNavigationRailItem
        v-for="d in destinations"
        :key="d.value"
        :value="d.value"
        :label="d.label"
        :badge="d.badge"
      >
        <RioIcon :icon="{ type: 'svg', path: d.icon }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: d.activeIcon }" /></template>
      </RioNavigationRailItem>
    </RioNavigationRail>
    <main>{{ destination }}</main>
    <!-- At the bottom, under the content -->
    <RioNavigationBar v-if="compact" v-model="destination" label="Main">
      <RioNavigationBarItem
        v-for="d in destinations"
        :key="d.value"
        :value="d.value"
        :label="d.label"
        :badge="d.badge"
      >
        <RioIcon :icon="{ type: 'svg', path: d.icon }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: d.activeIcon }" /></template>
      </RioNavigationBarItem>
    </RioNavigationBar>
  </div>
</template>

<style scoped>
.window {
  display: flex;
  inline-size: 100%;
  block-size: 320px;
  border: 1px solid var(--rio-color-outline-variant);
}

.window.compact {
  flex-direction: column;
}

main {
  flex: auto;
  padding: 16px;
  font: var(--rio-typescale-body-large);
}
</style>
