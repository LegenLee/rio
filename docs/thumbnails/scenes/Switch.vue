<script setup lang="ts">
import { RioSwitch } from '@rio-m3e/vue';
import { ref } from 'vue';

const wifi = ref(true);
const bluetooth = ref(false);
</script>

<template>
  <div class="column switches">
    <label class="option"><span>Wi-Fi</span><RioSwitch v-model="wifi" /></label>
    <label class="option"><span>Bluetooth</span><RioSwitch v-model="bluetooth" /></label>
  </div>
</template>

<style scoped>
.switches {
  justify-items: stretch;
  min-inline-size: 180px;
}

.option {
  justify-content: space-between;
}
</style>
