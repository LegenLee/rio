<script setup>
import { RioRadio, RioRadioGroup } from '@rio-m3e/vue';
import { ref } from 'vue';

const size = ref('medium');
</script>

<template>
  <RioRadioGroup v-model="size" label="Size">
    <label class="option"><RioRadio value="small" />Small</label>
    <label class="option"><RioRadio value="medium" />Medium</label>
    <label class="option"><RioRadio value="large" />Large</label>
  </RioRadioGroup>
  <span>Size: {{ size }}</span>
</template>

<style scoped>
.option {
  display: inline-flex;
  align-items: center;
}
</style>
