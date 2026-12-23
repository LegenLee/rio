<script setup>
import { RioChipSet, RioFilterChip, RioMenu, RioMenuItem } from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const open = ref(false);
const size = ref();
const inStock = ref(false);
const chip = useTemplateRef('chip');
</script>

<template>
  <RioChipSet aria-label="Filters">
    <!-- The app decides when the chip shows as selected. -->
    <RioFilterChip ref="chip" v-model:open="open" menu :model-value="size !== undefined">
      {{ size ?? 'Size' }}
    </RioFilterChip>
    <RioFilterChip v-model="inStock">In stock</RioFilterChip>
  </RioChipSet>
  <RioMenu v-model:open="open" v-model="size" :anchor="chip" selection="single" label="Size">
    <RioMenuItem v-for="option in ['Small', 'Medium', 'Large']" :key="option" :value="option">
      {{ option }}
    </RioMenuItem>
  </RioMenu>
</template>
