<script setup>
import { mdiMagnify } from '@mdi/js';
import { RioIcon, RioIconButton, RioTooltip } from '@rio-m3e/vue';
</script>

<template>
  <RioTooltip text="Search">
    <RioIconButton label="Search" variant="standard">
      <RioIcon :icon="{ type: 'svg', path: mdiMagnify }" />
    </RioIconButton>
  </RioTooltip>
</template>
