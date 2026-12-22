<script setup>
import { RioChipSet, RioFilterChip } from '@rio-m3e/vue';
import { ref } from 'vue';

const filters = ref(['Vegan', 'Spicy', 'Under 30 minutes']);
const applied = ref(['Vegan']);
// Out of the list, and out of the selection
const remove = (name) => {
  filters.value = filters.value.filter((filter) => filter !== name);
  applied.value = applied.value.filter((filter) => filter !== name);
};
</script>

<template>
  <RioChipSet v-model="applied" selection="multiple" aria-label="Saved filters">
    <RioFilterChip
      v-for="filter in filters"
      :key="filter"
      :value="filter"
      removable
      @remove="remove(filter)"
    >
      {{ filter }}
    </RioFilterChip>
  </RioChipSet>
</template>
