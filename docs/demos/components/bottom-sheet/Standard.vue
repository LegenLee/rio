<script setup>
import { mdiMusicNote } from '@mdi/js';
import { RioAppBar, RioBottomSheet, RioButton, RioIcon, RioList, RioListItem } from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const ALBUMS = [
  'Harbor Lights',
  'Northern Roads',
  'Paper Moons',
  'Quiet Hours',
  'Salt and Stone',
  'Slow Rivers',
  'Summer Static',
  'Winter Gardens',
];
const TRACKS = Array.from({ length: 12 }, (_, index) => `Track ${index + 1}`);
const content = useTemplateRef('content');
const open = ref(false);
const album = ref('');
const play = (name) => {
  album.value = name;
  open.value = true;
};
</script>

<template>
  <!-- A column as high as the window: the sheet is its last row -->
  <div class="app">
    <RioAppBar headline="Albums" :heading-level="2" :scroll-target="content" />
    <div ref="content" class="content">
      <RioList>
        <RioListItem v-for="each in ALBUMS" :key="each" @click="play(each)">{{ each }}</RioListItem>
      </RioList>
    </div>
    <RioBottomSheet v-model:open="open" :headline="album" :preview-height="96">
      <RioList>
        <RioListItem v-for="track in TRACKS" :key="track">
          <template #leading><RioIcon :icon="{ type: 'svg', path: mdiMusicNote }" /></template>
          {{ track }}
        </RioListItem>
      </RioList>
      <!-- The sheet doesn't close itself: the app sets `open`. -->
      <div class="actions">
        <RioButton variant="tonal" @click="open = false">Stop</RioButton>
      </div>
    </RioBottomSheet>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  inline-size: 100%;
  block-size: 480px;
  overflow: clip;
  border: 1px solid var(--rio-color-outline-variant);
}

/* The rest of the column, which makes room for the sheet's preview */
.content {
  flex: 1;
  min-block-size: 0;
  overflow: auto;
}

.actions {
  display: flex;
  justify-content: flex-end;
  padding: 8px 16px 16px;
}
</style>
