<script setup>
import { RioScrollField } from '@rio-m3e/vue';
import { ref } from 'vue';

const iso = ref(400);
const shutter = ref('1/125');
</script>

<template>
  <div class="setting">
    <span aria-hidden="true">ISO</span>
    <RioScrollField v-model="iso" :options="[100, 200, 400, 800, 1600, 3200]" label="ISO" />
  </div>
  <div class="setting">
    <span aria-hidden="true">Shutter speed</span>
    <RioScrollField
      v-model="shutter"
      :options="['1/30', '1/60', '1/125', '1/250', '1/500']"
      label="Shutter speed"
    />
  </div>
</template>

<style scoped>
.setting {
  display: grid;
  justify-items: center;
  gap: 8px;
}
</style>
