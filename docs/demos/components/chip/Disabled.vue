<script setup>
import { RioChipSet, RioFilterChip, RioInputChip } from '@rio-m3e/vue';
</script>

<template>
  <RioChipSet aria-label="Disabled chips">
    <RioFilterChip disabled>Disabled</RioFilterChip>
    <RioInputChip disabled>Disabled input</RioInputChip>
    <!-- The keyboard still reaches it. -->
    <RioFilterChip soft-disabled :model-value="true">Soft-disabled</RioFilterChip>
  </RioChipSet>
</template>
