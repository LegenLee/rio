<script setup>
import { RioButton, RioSelect, RioSelectOption } from '@rio-m3e/vue';
import { ref } from 'vue';

const shipping = ref();
const sent = ref('');
const submit = (event) => {
  sent.value = new URLSearchParams(new FormData(event.target)).toString();
};
</script>

<template>
  <form class="form" @submit.prevent="submit">
    <RioSelect v-model="shipping" label="Shipping" name="shipping" required>
      <RioSelectOption value="standard" label="Standard" />
      <RioSelectOption value="express" label="Express" />
    </RioSelect>
    <RioButton type="submit">Order</RioButton>
    <output>Sent: {{ sent || '—' }}</output>
  </form>
</template>

<style scoped>
.form {
  display: grid;
  justify-items: start;
  gap: 16px;
}
</style>
