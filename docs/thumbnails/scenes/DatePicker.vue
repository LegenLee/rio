<script lang="ts">
export const width = 400;
export const height = 640;
</script>

<script setup lang="ts">
import { mdiCalendar } from '@mdi/js';
import { RioDatePicker, RioIcon } from '@rio-m3e/vue';
import { ref } from 'vue';

const date = ref('2026-03-04');
</script>

<template>
  <!-- The field near the top, its calendar open below it, past the scene's bottom -->
  <RioDatePicker v-model="date" label="Departure" class="picker">
    <template #calendar-icon>
      <RioIcon data-capture="click" :icon="{ type: 'svg', path: mdiCalendar }" />
    </template>
  </RioDatePicker>
</template>

<style scoped>
.picker {
  align-self: start;
}
</style>
