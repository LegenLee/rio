<script lang="ts">
export const width = 360;
</script>

<script setup lang="ts">
import { mdiMusicNote } from '@mdi/js';
import { RioBottomSheet, RioIcon, RioList, RioListItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const open = ref(true);
const tracks = ['Morning light', 'Harbor', 'Late train'];
</script>

<template>
  <div class="window">
    <div class="lines"><i v-for="n in 9" :key="n" /></div>
  </div>
  <RioBottomSheet v-model:open="open" modal label="Album">
    <RioList>
      <RioListItem v-for="track in tracks" :key="track">
        <template #leading><RioIcon :icon="{ type: 'svg', path: mdiMusicNote }" /></template>
        {{ track }}
      </RioListItem>
    </RioList>
  </RioBottomSheet>
</template>
