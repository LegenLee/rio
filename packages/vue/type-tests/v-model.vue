<!--
  `v-model` binds the app's own refs, of the type its values have, under `strictTemplates`: each
  component takes its value's type from the ref, and reports a change as a value of that type.
  `tsconfig.json` checks it against the sources, and `tsconfig.dist.json` against the built
  declarations an app installs.
-->
<script setup lang="ts">
import {
  RioButtonGroup,
  RioCard,
  RioChipSet,
  RioList,
  RioListItem,
  RioNavigationBar,
  RioNavigationRail,
  RioRadioGroup,
  RioScrollField,
  RioSelect,
  RioTabGroup,
  RioTabs,
  RioTextField,
  RioTimeInput,
} from '@rio-m3e/vue';
import { ref } from 'vue';

const text = ref('a');
const choice = ref<'a' | 'b'>('a');
const id = ref(1);
const texts = ref<string[]>([]);
const choices = ref<('a' | 'b')[]>([]);
const amount = ref(0);
const off = ref(false);
// A value that can be cleared reports `undefined`: the ref takes it.
const maybe = ref<'a' | 'b'>();
const time = ref<string>();
// The side whose actions are open behind an item that swipes: none once they close
const side = ref<'start' | 'end'>();
</script>

<template>
  <RioNavigationRail v-model="text" label="Main" />
  <RioNavigationRail v-model="choice" label="Main" />
  <RioNavigationRail v-model="id" label="Main" />
  <RioNavigationBar v-model="choice" label="Main" />
  <RioTabs v-model="choice" />
  <RioTabGroup v-model="choice" />
  <RioRadioGroup v-model="choice" label="Size" />
  <RioSelect v-model="choice" label="Size" />
  <RioSelect v-model="choices" label="Sizes" multiple />
  <RioTextField v-model="text" label="Name" />
  <RioTextField v-model.trim="text" label="Name" />
  <RioTextField v-model="amount" label="Amount" />
  <RioScrollField v-model="choice" :options="['a', 'b']" label="Pick" />
  <RioTimeInput v-model="time" />

  <!-- A single selection that can be cleared reports `undefined`, unless `required` keeps one. -->
  <RioButtonGroup v-model="maybe" selection="single" />
  <RioButtonGroup v-model="choice" selection="single" required />
  <RioButtonGroup v-model="choices" selection="multiple" />
  <RioChipSet v-model="maybe" selection="single" />
  <RioChipSet v-model="choice" selection="single" required />
  <RioChipSet v-model="choices" selection="multiple" />
  <RioList v-model="maybe" selection="single" />
  <RioList v-model="choice" selection="single" required />
  <RioList v-model="texts" selection="multiple" />
  <RioCard v-model:revealed="side" />
  <RioListItem v-model:revealed="side" />
  <!-- @vue-expect-error -->
  <RioButtonGroup v-model="choice" selection="single" />
  <!-- @vue-expect-error -->
  <RioChipSet v-model="choice" selection="single" />
  <!-- @vue-expect-error -->
  <RioList v-model="choice" selection="single" />

  <!-- A value of another type than the component's values is still refused. -->
  <!-- @vue-expect-error -->
  <RioNavigationRail v-model="off" label="Main" />
  <!-- @vue-expect-error -->
  <RioSelect v-model="off" label="Size" />
  <!-- @vue-expect-error -->
  <RioCard v-model:revealed="off" />
</template>
