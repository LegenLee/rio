<script setup>
import { RioButton, RioTooltip } from '@rio-m3e/vue';
</script>

<template>
  <RioTooltip variant="rich" subhead="Storage" text="You have 2 GB of 15 GB left.">
    <RioButton variant="outlined">Storage</RioButton>
  </RioTooltip>
  <RioTooltip variant="rich" subhead="Backups">
    <RioButton variant="outlined">Backups</RioButton>
    <template #content>Photos back up every night while your phone charges.</template>
    <template #actions>
      <RioButton variant="text">Learn more</RioButton>
      <RioButton variant="text">Settings</RioButton>
    </template>
  </RioTooltip>
</template>
