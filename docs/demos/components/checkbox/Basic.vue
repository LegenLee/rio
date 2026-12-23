<script setup>
import { RioCheckbox } from '@rio-m3e/vue';
import { ref } from 'vue';

const updates = ref(true);
const newsletter = ref(false);
</script>

<template>
  <label class="option"><RioCheckbox v-model="updates" />Product updates</label>
  <label class="option"><RioCheckbox v-model="newsletter" />Newsletter</label>
</template>

<style scoped>
.option {
  display: inline-flex;
  align-items: center;
  padding-inline-end: 16px;
}
</style>
