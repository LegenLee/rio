<script setup>
import { mdiCheck } from '@mdi/js';
import { RioIcon, RioSelect, RioSelectOption } from '@rio-m3e/vue';
import { ref } from 'vue';

const toppings = ref(['cheese', 'basil']);
const options = { cheese: 'Cheese', mushroom: 'Mushroom', olive: 'Olive', basil: 'Basil' };
</script>

<template>
  <!-- Wider than its widest option, to fit more than one -->
  <RioSelect v-model="toppings" label="Toppings" multiple style="inline-size: 280px">
    <RioSelectOption v-for="(name, value) in options" :key="value" :value="value" :label="name">
      <template #icon="{ selected }">
        <RioIcon v-if="selected" :icon="{ type: 'svg', path: mdiCheck }" />
      </template>
    </RioSelectOption>
  </RioSelect>
</template>
