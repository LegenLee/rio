<script setup lang="ts">
import {
  RioBaselineFilterChip,
  RioBaselineInputChip,
  RioChipSet,
  RioDatePicker,
  RioSelect,
  RioSelectOption,
  RioSplitButton,
  type SelectSelected,
} from '@rio-m3e/vue';
import { ref } from 'vue';

const size = ref<SelectSelected>('m');
const departure = ref<string>();
const inStock = ref(true);
const people = ref(['Ada Lovelace', 'Grace Hopper']);
</script>

<template>
  <!-- No icon slots: each component draws the icon the app registered for its place. -->
  <RioSelect v-model="size" label="Size">
    <RioSelectOption value="s" label="Small" />
    <RioSelectOption value="m" label="Medium" />
    <RioSelectOption value="l" label="Large" />
  </RioSelect>
  <RioDatePicker v-model="departure" label="Departure" />
  <RioSplitButton menu-label="More save options">Save</RioSplitButton>
  <RioChipSet aria-label="Filters and recipients">
    <RioBaselineFilterChip v-model="inStock">In stock</RioBaselineFilterChip>
    <RioBaselineInputChip
      v-for="person in people"
      :key="person"
      @remove="people = people.filter((p) => p !== person)"
    >
      {{ person }}
    </RioBaselineInputChip>
  </RioChipSet>
</template>
