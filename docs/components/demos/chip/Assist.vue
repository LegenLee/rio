<script setup lang="ts">
import { mdiCalendarPlus, mdiMapMarker } from '@mdi/js';
import { RioBaselineAssistChip, RioChipSet, RioIcon } from '@rio-m3e/vue';
import { ref } from 'vue';

const added = ref(false);
</script>

<template>
  <RioChipSet aria-label="Actions">
    <RioBaselineAssistChip @click="added = !added">
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: mdiCalendarPlus }" />
      </template>
      {{ added ? 'Added to calendar' : 'Add to calendar' }}
    </RioBaselineAssistChip>
    <RioBaselineAssistChip href="https://maps.google.com/?q=park" target="_blank">
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: mdiMapMarker }" />
      </template>
      Get directions
    </RioBaselineAssistChip>
    <RioBaselineAssistChip elevated>Elevated</RioBaselineAssistChip>
  </RioChipSet>
</template>
