<script setup lang="ts">
import {
  mdiCameraOutline,
  mdiHeartOutline,
  mdiHomeOutline,
  mdiMapMarkerOutline,
  mdiMusicNote,
  mdiStarOutline,
} from '@mdi/js';
import { RioIcon } from '@rio-m3e/vue';

const icons = [
  { path: mdiHomeOutline, color: 'primary' },
  { path: mdiStarOutline, color: 'tertiary' },
  { path: mdiHeartOutline, color: 'secondary' },
  { path: mdiCameraOutline, color: 'tertiary' },
  { path: mdiMusicNote, color: 'secondary' },
  { path: mdiMapMarkerOutline, color: 'primary' },
];
</script>

<template>
  <div class="icons">
    <RioIcon
      v-for="(icon, i) in icons"
      :key="i"
      :icon="{ type: 'svg', path: icon.path }"
      :size="36"
      :style="{ color: `var(--rio-color-${icon.color})` }"
    />
  </div>
</template>

<style scoped>
.icons {
  display: grid;
  grid-template-columns: repeat(3, auto);
  gap: 24px 36px;
}
</style>
