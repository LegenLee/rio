<script setup lang="ts">
import { mdiFormatAlignCenter, mdiFormatAlignLeft, mdiFormatAlignRight } from '@mdi/js';
import { RioButton, RioButtonGroup, RioIcon, RioIconButton } from '@rio-m3e/vue';
import { ref } from 'vue';

const view = ref('week');
const align = ref('left');
const aligns = [
  { value: 'left', label: 'Align left', path: mdiFormatAlignLeft },
  { value: 'center', label: 'Align center', path: mdiFormatAlignCenter },
  { value: 'right', label: 'Align right', path: mdiFormatAlignRight },
];
</script>

<template>
  <div class="column">
    <RioButtonGroup v-model="view" variant="connected" selection="single" required>
      <RioButton value="day">Day</RioButton>
      <RioButton value="week">Week</RioButton>
      <RioButton value="month">Month</RioButton>
    </RioButtonGroup>
    <RioButtonGroup v-model="align" selection="single" required>
      <RioIconButton
        v-for="item in aligns"
        :key="item.value"
        :value="item.value"
        :label="item.label"
        variant="tonal"
      >
        <RioIcon :icon="{ type: 'svg', path: item.path }" />
      </RioIconButton>
    </RioButtonGroup>
  </div>
</template>
