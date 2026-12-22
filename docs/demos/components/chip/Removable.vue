<script setup>
import { RioButton, RioChipSet, RioFilterChip } from '@rio-m3e/vue';
import { ref } from 'vue';

const saved = ['Vegan', 'Spicy', 'Under 30 minutes'];
const filters = ref(saved);
const applied = ref(['Vegan']);
// Out of the list, and out of the selection
const remove = (name) => {
  filters.value = filters.value.filter((filter) => filter !== name);
  applied.value = applied.value.filter((filter) => filter !== name);
};
const reset = () => {
  filters.value = saved;
  applied.value = ['Vegan'];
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
  <RioButton variant="text" @click="reset">Reset</RioButton>
</template>
