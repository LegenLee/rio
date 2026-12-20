<script setup>
import { mdiHeart, mdiHeartOutline } from '@mdi/js';
import { RioButton, RioFilterChip, RioIcon, RioIconButton } from '@rio-m3e/vue';
import { ref } from 'vue';

const round = ref(false);
const square = ref(false);
const favorite = ref(false);
const chip = ref(false);
</script>

<template>
  <RioButton size="medium">Round</RioButton>
  <RioButton size="medium" shape="square">Square</RioButton>
  <RioButton v-model="round" size="medium" variant="tonal" toggle>Toggle round</RioButton>
  <RioButton v-model="square" size="medium" variant="tonal" shape="square" toggle>
    Toggle square
  </RioButton>
  <RioIconButton v-model="favorite" size="medium" label="Add to favorites" toggle>
    <RioIcon :icon="{ type: 'svg', path: mdiHeartOutline }" />
    <template #selected-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiHeart }" />
    </template>
  </RioIconButton>
  <RioFilterChip v-model="chip">Filter</RioFilterChip>
</template>
