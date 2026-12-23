<script lang="ts">
export const width = 360;
</script>

<script setup lang="ts">
import { mdiCloudOutline } from '@mdi/js';
import { RioButton, RioIcon, RioIconButton, RioTooltip } from '@rio-m3e/vue';
import { ref } from 'vue';

const open = ref(true);
</script>

<template>
  <div class="scene">
    <RioTooltip
      v-model:open="open"
      variant="rich"
      subhead="Storage"
      text="You have 2 GB of 15 GB left."
      persistent
    >
      <RioIconButton label="Storage" variant="tonal">
        <RioIcon :icon="{ type: 'svg', path: mdiCloudOutline }" />
      </RioIconButton>
      <template #actions>
        <RioButton variant="text">Manage</RioButton>
      </template>
    </RioTooltip>
  </div>
</template>

<style scoped>
/* The button low in the scene, so the tooltip has room above it */
.scene {
  align-self: end;
}
</style>
