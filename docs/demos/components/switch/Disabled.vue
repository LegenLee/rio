<script setup>
import { RioSwitch } from '@rio-m3e/vue';
</script>

<template>
  <div class="settings">
    <label class="setting">Disabled, off <RioSwitch disabled /></label>
    <label class="setting">Disabled, on <RioSwitch :model-value="true" disabled /></label>
    <!-- Tab still reaches it. -->
    <label class="setting">Soft-disabled <RioSwitch soft-disabled /></label>
  </div>
</template>

<style scoped>
.settings {
  display: grid;
  min-inline-size: 200px;
}

.setting {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
</style>
