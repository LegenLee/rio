<script setup lang="ts">
import {
  mdiEmailOutline,
  mdiLinkVariant,
  mdiMessageTextOutline,
  mdiShareVariantOutline,
} from '@mdi/js';
import { RioFabMenu, RioFabMenuItem, RioIcon } from '@rio-m3e/vue';
import { ref } from 'vue';

const ways = [
  { label: 'Copy link', path: mdiLinkVariant },
  { label: 'Email', path: mdiEmailOutline },
  { label: 'Message', path: mdiMessageTextOutline },
];
const open = ref(false);
const shared = ref('');
</script>

<template>
  <div class="screen">
    <p class="photo">A photo of the sky</p>
    <p class="status">{{ shared ? `Shared by ${shared}` : 'Not shared yet' }}</p>
    <!-- Choosing a way closes the menu, as do Escape and a press outside -->
    <RioFabMenu v-model:open="open" label="Share" class="fab">
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: mdiShareVariantOutline }" />
      </template>
      <RioFabMenuItem
        v-for="way in ways"
        :key="way.label"
        :label="way.label"
        @click="shared = way.label"
      >
        <template #icon>
          <RioIcon :icon="{ type: 'svg', path: way.path }" />
        </template>
      </RioFabMenuItem>
    </RioFabMenu>
  </div>
</template>

<style scoped>
.screen {
  position: relative;
  inline-size: min(100%, 412px);
  block-size: 360px;
  border: 1px solid var(--rio-color-outline-variant);
}

.photo,
.status {
  margin: 0;
  padding: 12px 16px;
}

/* In the lower trailing corner, 16px in, as the guidelines place it */
.fab {
  position: absolute;
  inset-block-end: 16px;
  inset-inline-end: 16px;
}
</style>
