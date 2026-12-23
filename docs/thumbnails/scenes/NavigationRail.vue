<script lang="ts">
export const width = 520;
</script>

<script setup lang="ts">
import {
  mdiEmail,
  mdiEmailOutline,
  mdiPencilOutline,
  mdiSend,
  mdiSendOutline,
  mdiStar,
  mdiStarOutline,
} from '@mdi/js';
import { RioFab, RioIcon, RioNavigationRail, RioNavigationRailItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const destination = ref('inbox');
const destinations = [
  { value: 'inbox', label: 'Inbox', icon: mdiEmailOutline, active: mdiEmail, badge: 3 },
  { value: 'sent', label: 'Sent', icon: mdiSendOutline, active: mdiSend },
  { value: 'starred', label: 'Starred', icon: mdiStarOutline, active: mdiStar },
];
</script>

<template>
  <div class="window across">
    <RioNavigationRail v-model="destination" :expanded="true" label="Mail">
      <template #fab>
        <RioFab label="Compose" extended>
          <RioIcon :icon="{ type: 'svg', path: mdiPencilOutline }" />
        </RioFab>
      </template>
      <RioNavigationRailItem
        v-for="item in destinations"
        :key="item.value"
        :value="item.value"
        :label="item.label"
        :badge="item.badge"
      >
        <RioIcon :icon="{ type: 'svg', path: item.icon }" />
        <template #active-icon><RioIcon :icon="{ type: 'svg', path: item.active }" /></template>
      </RioNavigationRailItem>
    </RioNavigationRail>
    <div class="lines"><i v-for="n in 9" :key="n" /></div>
  </div>
</template>
