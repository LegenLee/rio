<script setup>
import { RioCheckbox } from '@rio-m3e/vue';
</script>

<template>
  <label class="option"><RioCheckbox disabled />Disabled, off</label>
  <label class="option"><RioCheckbox :model-value="true" disabled />Disabled, on</label>
  <!-- Tab still reaches it. -->
  <label class="option"><RioCheckbox soft-disabled />Soft-disabled</label>
</template>

<style scoped>
.option {
  display: inline-flex;
  align-items: center;
  padding-inline-end: 16px;
}
</style>
