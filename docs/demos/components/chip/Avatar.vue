<script setup>
import { RioButton, RioChipSet, RioInputChip } from '@rio-m3e/vue';
import { ref } from 'vue';
import ada from './images/ada.svg';
import alan from './images/alan.svg';
import grace from './images/grace.svg';

const everyone = [
  { name: 'Ada Lovelace', photo: ada },
  { name: 'Grace Hopper', photo: grace },
  { name: 'Alan Turing', photo: alan },
];
const people = ref(everyone);
const selected = ref(['Ada Lovelace']);
// Out of the list, and out of the selection
const remove = (name) => {
  people.value = people.value.filter((person) => person.name !== name);
  selected.value = selected.value.filter((person) => person !== name);
};
const reset = () => {
  people.value = everyone;
  selected.value = ['Ada Lovelace'];
};
</script>

<template>
  <RioChipSet v-model="selected" selection="multiple" aria-label="Recipients">
    <RioInputChip
      v-for="{ name, photo } in people"
      :key="name"
      :value="name"
      @remove="remove(name)"
    >
      <template #avatar><img :src="photo" alt="" /></template>
      {{ name }}
    </RioInputChip>
  </RioChipSet>
  <RioButton variant="text" @click="reset">Reset</RioButton>
</template>
