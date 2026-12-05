<script setup lang="ts">
import { RioList, RioListItem, RioSearch } from '@rio-m3e/vue';
import { computed, ref } from 'vue';

const FRUITS = [
  'Apple',
  'Apricot',
  'Avocado',
  'Banana',
  'Blackberry',
  'Blueberry',
  'Cherry',
  'Coconut',
  'Grape',
  'Grapefruit',
  'Lemon',
  'Lime',
  'Mango',
  'Melon',
  'Orange',
  'Peach',
  'Pear',
  'Pineapple',
  'Plum',
  'Strawberry',
];

const query = ref('');
const open = ref(false);
const searched = ref('');
const suggestions = computed(() => {
  const typed = query.value.trim().toLowerCase();
  return typed ? FRUITS.filter((fruit) => fruit.toLowerCase().includes(typed)) : [];
});

// A search, from Enter or a suggestion, closes the view; the bar keeps the query.
const search = (value: string) => {
  searched.value = value;
  open.value = false;
};
const choose = (fruit: string) => {
  query.value = fruit;
  search(fruit);
};
</script>

<template>
  <RioSearch v-model="query" v-model:open="open" placeholder="Search fruit" @search="search">
    <RioList v-if="suggestions.length" label="Suggestions">
      <RioListItem v-for="fruit in suggestions" :key="fruit" @click="choose(fruit)">
        {{ fruit }}
      </RioListItem>
    </RioList>
  </RioSearch>
  <p v-if="searched">Results for “{{ searched }}”</p>
</template>
