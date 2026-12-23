<script setup>
import { mdiCalendarPlus, mdiMapMarker } from '@mdi/js';
import {
  RioBaselineAssistChip,
  RioBaselineSuggestionChip,
  RioChipSet,
  RioIcon,
} from '@rio-m3e/vue';
import { ref } from 'vue';

const last = ref('');
</script>

<template>
  <RioChipSet aria-label="Event">
    <RioBaselineAssistChip @click="last = 'Added to calendar'">
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: mdiCalendarPlus }" />
      </template>
      Add to calendar
    </RioBaselineAssistChip>
    <RioBaselineAssistChip @click="last = 'Opened directions'">
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: mdiMapMarker }" />
      </template>
      Get directions
    </RioBaselineAssistChip>
  </RioChipSet>

  <RioChipSet aria-label="Suggested replies">
    <RioBaselineSuggestionChip
      v-for="text in ['Sounds good', 'See you then', 'Can we move it?']"
      :key="text"
      @click="last = `Replied: ${text}`"
    >
      {{ text }}
    </RioBaselineSuggestionChip>
  </RioChipSet>
  <span v-if="last">{{ last }}</span>
</template>
