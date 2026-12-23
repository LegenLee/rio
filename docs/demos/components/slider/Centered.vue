<script setup>
import { RioSlider } from '@rio-m3e/vue';
import { ref } from 'vue';

const balance = ref(-20);
</script>

<template>
  <div class="field">
    <label for="balance">Balance: {{ balance }}</label>
    <RioSlider id="balance" v-model="balance" centered :min="-50" :max="50" />
  </div>
</template>

<style scoped>
.field {
  inline-size: min(100%, 360px);
}
</style>
