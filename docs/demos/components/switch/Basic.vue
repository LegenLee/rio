<script setup>
import { RioSwitch } from '@rio-m3e/vue';
import { ref } from 'vue';

const wifi = ref(true);
const bluetooth = ref(false);
</script>

<template>
  <div class="settings">
    <label class="setting">Wi-Fi <RioSwitch v-model="wifi" /></label>
    <label class="setting">Bluetooth <RioSwitch v-model="bluetooth" /></label>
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
