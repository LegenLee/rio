<script lang="ts">
export const width = 448;
</script>

<script setup lang="ts">
import {
  mdiEmailOutline,
  mdiLinkVariant,
  mdiMessageTextOutline,
  mdiShareVariantOutline,
} from '@mdi/js';
import { RioFabMenu, RioFabMenuItem, RioIcon } from '@rio-m3e/vue';
import { ref } from 'vue';

const open = ref(true);
const ways = [
  { label: 'Copy link', path: mdiLinkVariant },
  { label: 'Email', path: mdiEmailOutline },
  { label: 'Message', path: mdiMessageTextOutline },
];
</script>

<template>
  <RioFabMenu v-model:open="open" label="Share" class="fab">
    <template #icon>
      <RioIcon :icon="{ type: 'svg', path: mdiShareVariantOutline }" />
    </template>
    <RioFabMenuItem v-for="way in ways" :key="way.label" :label="way.label">
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: way.path }" />
      </template>
    </RioFabMenuItem>
  </RioFabMenu>
</template>

<style scoped>
.fab {
  position: fixed;
  inset-block-end: 16px;
  inset-inline-end: 16px;
}
</style>
