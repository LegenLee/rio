<script setup>
import { RioCheckbox } from '@rio-m3e/vue';
import { ref } from 'vue';

const terms = ref(false);
</script>

<template>
  <label class="option"><RioCheckbox v-model="terms" :error="!terms" />I accept the terms</label>
</template>

<style scoped>
.option {
  display: inline-flex;
  align-items: center;
}
</style>
