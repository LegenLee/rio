<script setup>
import { RioSelect, RioSelectOption } from '@rio-m3e/vue';
</script>

<template>
  <RioSelect model-value="fixed" label="Disabled" disabled>
    <RioSelectOption value="fixed" label="Fixed" />
  </RioSelect>
  <!-- Tab still reaches it. -->
  <RioSelect model-value="fixed" label="Soft-disabled" soft-disabled>
    <RioSelectOption value="fixed" label="Fixed" />
  </RioSelect>
</template>
