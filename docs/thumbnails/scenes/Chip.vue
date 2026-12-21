<script lang="ts">
export const width = 320;
</script>

<script setup lang="ts">
import { mdiCalendarPlus, mdiMapMarkerOutline } from '@mdi/js';
import {
  RioBaselineAssistChip,
  RioChipSet,
  RioFilterChip,
  RioIcon,
  RioInputChip,
} from '@rio-m3e/vue';
import { ref } from 'vue';

const kinds = ref(['vue']);
</script>

<template>
  <div class="column">
    <RioChipSet v-model="kinds" selection="multiple" aria-label="Frameworks">
      <RioFilterChip value="vue">Vue</RioFilterChip>
      <RioFilterChip value="react">React</RioFilterChip>
      <RioFilterChip value="svelte">Svelte</RioFilterChip>
    </RioChipSet>
    <RioChipSet aria-label="Actions">
      <RioBaselineAssistChip>
        <template #icon><RioIcon :icon="{ type: 'svg', path: mdiCalendarPlus }" /></template>
        Add to calendar
      </RioBaselineAssistChip>
      <RioBaselineAssistChip elevated>
        <template #icon><RioIcon :icon="{ type: 'svg', path: mdiMapMarkerOutline }" /></template>
        Directions
      </RioBaselineAssistChip>
    </RioChipSet>
    <RioChipSet aria-label="Recipients">
      <RioInputChip>Ada Lovelace</RioInputChip>
      <RioInputChip>Alan Turing</RioInputChip>
    </RioChipSet>
  </div>
</template>
