<!--
  `v-model` binds the app's own refs, of the type its values have, under `strictTemplates`: each
  component takes its value's type from the ref, and reports a change as a value of that type.
  Every other state binds by its name, `v-model:open` and the like, to a ref of its own type.
  `tsconfig.json` checks it against the sources, and `tsconfig.dist.json` against the built
  declarations an app installs.
-->
<script setup lang="ts">
import {
  RioBottomSheet,
  type BottomSheetDetent,
  RioButton,
  RioButtonGroup,
  RioCheckbox,
  RioCard,
  RioChipSet,
  RioDatePicker,
  RioDateRangePickerDialog,
  RioDialog,
  RioFabMenu,
  RioBaselineFilterChip,
  RioBaselineInputChip,
  RioFilterChip,
  RioIconButton,
  RioInputChip,
  RioList,
  RioMenu,
  RioListItem,
  RioNavigationBar,
  RioNavigationRail,
  RioRadioGroup,
  RioRangeSlider,
  RioScrollField,
  RioSearch,
  RioSelect,
  RioSideSheet,
  RioSlider,
  RioSplitButton,
  RioSubMenu,
  RioSwitch,
  RioTabGroup,
  RioTabs,
  RioTextField,
  RioBaselineTextField,
  RioTimeInput,
  RioTimePickerDialog,
  RioTooltip,
} from '@rio-m3e/vue';
import { ref } from 'vue';

const text = ref('a');
const choice = ref<'a' | 'b'>('a');
const id = ref(1);
const texts = ref<string[]>([]);
const choices = ref<('a' | 'b')[]>([]);
const amount = ref(0);
const off = ref(false);
const range = ref<[number, number]>([0, 1]);
// A value that can be cleared reports `undefined`: the ref takes it.
const maybe = ref<'a' | 'b'>();
const time = ref<string>();
const date = ref<string>();
// The side whose actions are open behind an item that swipes: none once they close
const side = ref<'start' | 'end'>();
// A bottom sheet's height, without which it opens at its lower one
const detent = ref<BottomSheetDetent>();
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
  <RioBaselineTextField v-model="text" label="Name" />
  <RioBaselineTextField v-model.trim="text" label="Name" />
  <RioBaselineTextField v-model="amount" label="Amount" />
  <RioScrollField v-model="choice" :options="['a', 'b']" label="Pick" />
  <RioTimeInput v-model="time" />
  <RioSlider v-model="amount" />
  <RioRangeSlider v-model="range" />
  <RioMenu v-model="choice" selection="single" />
  <RioMenu v-model="choices" selection="multiple" />
  <RioSubMenu v-model="choice" label="Sort" selection="single" />
  <RioDatePicker v-model="date" />

  <!-- A toggle's value is whether it is on. -->
  <RioSwitch v-model="off" />
  <RioCheckbox v-model="off" />
  <RioButton v-model="off" toggle>Bold</RioButton>
  <RioIconButton v-model="off" toggle label="Bold" />
  <RioFilterChip v-model="off">Vegetarian</RioFilterChip>
  <RioBaselineFilterChip v-model="off">Vegetarian</RioBaselineFilterChip>
  <RioInputChip v-model="off" toggle>Ada</RioInputChip>
  <RioBaselineInputChip v-model="off" toggle>Ada</RioBaselineInputChip>

  <!-- Every other state binds by its name, without `undefined` where it has a default. -->
  <RioDialog v-model:open="off" />
  <RioBottomSheet v-model:open="off" v-model:detent="detent" />
  <RioSideSheet v-model:open="off" />
  <RioTooltip v-model:open="off" text="Help" />
  <RioFabMenu v-model:open="off" label="Create" />
  <RioMenu v-model:open="off" />
  <RioSelect v-model:open="off" label="Size" />
  <RioSearch v-model:open="off" />
  <RioDatePicker v-model:open="off" />
  <RioTimePickerDialog v-model:open="off" />
  <RioSplitButton v-model:open="off" menu-label="More" />
  <RioFilterChip v-model:open="off" menu>Sort</RioFilterChip>
  <RioBaselineFilterChip v-model:open="off" menu>Sort</RioBaselineFilterChip>
  <RioNavigationRail v-model:expanded="off" label="Main" />
  <RioScrollField v-model:editing="off" v-model:invalid="off" :options="['a', 'b']" label="Pick" />
  <!-- The range picker's two ends, each of which can be left unset -->
  <RioDateRangePickerDialog v-model:start="date" v-model:end="date" />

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
  <RioMenu v-model="off" />
  <!-- @vue-expect-error -->
  <RioSwitch v-model="choice" />
  <!-- @vue-expect-error -->
  <RioCard v-model:revealed="off" />
  <!-- @vue-expect-error -->
  <RioBottomSheet v-model:detent="choice" />
</template>
