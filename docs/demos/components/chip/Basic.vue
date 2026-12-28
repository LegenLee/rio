<script setup>
import { mdiAccount } from '@mdi/js';
import { RioButton, RioChipSet, RioFilterChip, RioIcon, RioInputChip } from '@rio-m3e/vue';
import { ref } from 'vue';

const unread = ref(true);
const everyone = () => [
  { name: 'Ada Lovelace', selected: true },
  { name: 'Grace Hopper', selected: false },
  { name: 'Alan Turing', selected: false },
];
const people = ref(everyone());
</script>

<template>
  <RioFilterChip v-model="unread">Unread</RioFilterChip>

  <RioChipSet aria-label="Recipients">
    <RioInputChip
      v-for="person in people"
      :key="person.name"
      v-model="person.selected"
      toggle
      @remove="people = people.filter((each) => each !== person)"
    >
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: mdiAccount }" />
      </template>
      {{ person.name }}
    </RioInputChip>
  </RioChipSet>
  <RioButton variant="text" @click="people = everyone()">Reset</RioButton>
</template>
