<script setup lang="ts">
import { mdiClose } from '@mdi/js';
import {
  RioBaselineAssistChip,
  RioBaselineFilterChip,
  RioBaselineInputChip,
  RioChipSet,
  RioIcon,
} from '@rio-m3e/vue';
</script>

<template>
  <RioChipSet aria-label="Disabled chips">
    <RioBaselineAssistChip disabled>Disabled</RioBaselineAssistChip>
    <RioBaselineFilterChip soft-disabled selected>Soft-disabled</RioBaselineFilterChip>
    <RioBaselineInputChip disabled>
      Disabled
      <template #remove-icon>
        <RioIcon :icon="{ type: 'svg', path: mdiClose }" />
      </template>
    </RioBaselineInputChip>
  </RioChipSet>
</template>
