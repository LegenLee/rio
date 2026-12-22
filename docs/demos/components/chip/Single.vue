<script setup>
import { RioChipSet, RioFilterChip } from '@rio-m3e/vue';
import { ref } from 'vue';

const sort = ref('Newest');
</script>

<template>
  <RioChipSet v-model="sort" selection="single" required aria-label="Sort by">
    <RioFilterChip v-for="by in ['Newest', 'Oldest', 'Popular']" :key="by" :value="by">
      {{ by }}
    </RioFilterChip>
  </RioChipSet>
</template>
