<script setup lang="ts">
import { mdiCheck, mdiClose } from '@mdi/js';
import { RioBaselineFilterChip, RioChipSet, RioIcon } from '@rio-m3e/vue';
import { ref } from 'vue';

const filters = ref([
  { value: 'vegan', label: 'Vegan' },
  { value: 'spicy', label: 'Spicy' },
  { value: 'quick', label: 'Under 30 minutes' },
]);
const applied = ref(['vegan']);
// The app takes a removed chip out of its list, and out of the set's selection.
const remove = (value: string) => {
  filters.value = filters.value.filter((filter) => filter.value !== value);
  applied.value = applied.value.filter((each) => each !== value);
};
</script>

<template>
  <p id="saved-filters">Saved filters</p>
  <RioChipSet v-model="applied" selection="multiple" aria-labelledby="saved-filters">
    <RioBaselineFilterChip
      v-for="filter in filters"
      :key="filter.value"
      :value="filter.value"
      removable
      @remove="remove(filter.value)"
    >
      <template #selected-icon>
        <RioIcon :icon="{ type: 'svg', path: mdiCheck }" />
      </template>
      {{ filter.label }}
      <template #remove-icon>
        <RioIcon :icon="{ type: 'svg', path: mdiClose }" />
      </template>
    </RioBaselineFilterChip>
  </RioChipSet>
  <p>Applied: {{ applied.join(', ') || 'none' }}</p>
</template>
