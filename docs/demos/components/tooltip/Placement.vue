<script setup>
import { RioButton, RioTooltip } from '@rio-m3e/vue';

const SIDES = ['top', 'bottom', 'start', 'end'];
</script>

<template>
  <RioTooltip v-for="side in SIDES" :key="side" :side="side" text="Tooltip">
    <RioButton variant="outlined">{{ side }}</RioButton>
  </RioTooltip>
</template>
