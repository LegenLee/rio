<script setup>
import {
  RioBaselineFilterChip,
  RioBaselineInputChip,
  RioChipSet,
  RioFilterChip,
  RioInputChip,
} from '@rio-m3e/vue';
</script>

<template>
  <RioChipSet aria-label="Expressive chips">
    <RioFilterChip>Filter</RioFilterChip>
    <RioFilterChip :model-value="true">Selected</RioFilterChip>
    <RioInputChip>Input</RioInputChip>
  </RioChipSet>
  <RioChipSet aria-label="Baseline chips">
    <RioBaselineFilterChip>Filter</RioBaselineFilterChip>
    <RioBaselineFilterChip :model-value="true">Selected</RioBaselineFilterChip>
    <RioBaselineInputChip>Input</RioBaselineInputChip>
  </RioChipSet>
</template>
