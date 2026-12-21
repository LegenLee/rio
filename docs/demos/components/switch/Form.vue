<script setup>
import { RioButton, RioSwitch } from '@rio-m3e/vue';
import { ref } from 'vue';

const sent = ref('');
const submit = (event) => {
  sent.value = new URLSearchParams(new FormData(event.target)).toString() || 'Nothing';
};
</script>

<template>
  <form class="form" @submit.prevent="submit">
    <label class="setting">Newsletter <RioSwitch name="newsletter" /></label>
    <label class="setting">
      I accept the terms
      <RioSwitch name="terms" value="accepted" required />
    </label>
    <RioButton type="submit">Submit</RioButton>
    <output>Sent: {{ sent || '—' }}</output>
  </form>
</template>

<style scoped>
.form {
  display: grid;
  justify-items: start;
  gap: 8px;
  min-inline-size: 240px;
}

.setting {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  inline-size: 100%;
}
</style>
