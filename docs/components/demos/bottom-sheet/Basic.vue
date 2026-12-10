<script setup lang="ts">
import { mdiContentCopy, mdiEmailOutline, mdiMessageTextOutline, mdiPrinterOutline } from '@mdi/js';
import { RioBottomSheet, RioButton, RioIcon, RioList, RioListItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const WAYS = [
  { name: 'Email', icon: mdiEmailOutline },
  { name: 'Message', icon: mdiMessageTextOutline },
  { name: 'Copy link', icon: mdiContentCopy },
  { name: 'Print', icon: mdiPrinterOutline },
];
const open = ref(false);
const shared = ref('');
const share = (way: string) => {
  shared.value = way;
  open.value = false;
};
</script>

<template>
  <RioButton variant="tonal" @click="open = true">Share</RioButton>
  <RioBottomSheet v-model:open="open" modal label="Share to">
    <!-- An action closes the sheet: the app sets `open`. -->
    <RioList>
      <RioListItem v-for="way in WAYS" :key="way.name" @click="share(way.name)">
        <template #leading><RioIcon :icon="{ type: 'svg', path: way.icon }" /></template>
        {{ way.name }}
      </RioListItem>
    </RioList>
  </RioBottomSheet>
  <span v-if="shared">{{ shared }}</span>
</template>
