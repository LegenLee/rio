<script setup lang="ts">
import { mdiDotsVertical, mdiHeart, mdiPencilOutline, mdiShareVariantOutline } from '@mdi/js';
import { RioIcon, RioIconButton } from '@rio-m3e/vue';
</script>

<template>
  <div class="row">
    <RioIconButton label="Edit">
      <RioIcon :icon="{ type: 'svg', path: mdiPencilOutline }" />
    </RioIconButton>
    <RioIconButton label="Favorite" variant="tonal" toggle :selected="true">
      <RioIcon :icon="{ type: 'svg', path: mdiHeart }" />
    </RioIconButton>
    <RioIconButton label="Share" variant="outlined">
      <RioIcon :icon="{ type: 'svg', path: mdiShareVariantOutline }" />
    </RioIconButton>
    <RioIconButton label="More" variant="standard">
      <RioIcon :icon="{ type: 'svg', path: mdiDotsVertical }" />
    </RioIconButton>
  </div>
</template>
