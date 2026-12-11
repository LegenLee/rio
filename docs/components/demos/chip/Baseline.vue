<script setup lang="ts">
import { mdiCheck, mdiClose, mdiLeaf } from '@mdi/js';
import { RioBaselineFilterChip, RioBaselineInputChip, RioChipSet, RioIcon } from '@rio-m3e/vue';
import { ref } from 'vue';

const vegan = ref(false);
const quick = ref(true);
const people = ref(['Ada Lovelace', 'Grace Hopper']);
const remove = (name: string) => (people.value = people.value.filter((each) => each !== name));
</script>

<template>
  <RioChipSet aria-label="Recipe filters">
    <RioBaselineFilterChip v-model="vegan">
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: mdiLeaf }" />
      </template>
      <template #selected-icon>
        <RioIcon :icon="{ type: 'svg', path: mdiCheck }" />
      </template>
      Vegan
    </RioBaselineFilterChip>
    <RioBaselineFilterChip v-model="quick">
      <template #selected-icon>
        <RioIcon :icon="{ type: 'svg', path: mdiCheck }" />
      </template>
      Under 30 minutes
    </RioBaselineFilterChip>
  </RioChipSet>
  <RioChipSet aria-label="Recipients">
    <RioBaselineInputChip v-for="name in people" :key="name" @remove="remove(name)">
      {{ name }}
      <template #remove-icon>
        <RioIcon :icon="{ type: 'svg', path: mdiClose }" />
      </template>
    </RioBaselineInputChip>
  </RioChipSet>
</template>
