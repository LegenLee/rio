<script setup>
import { TYPE_STYLES, typescaleVar } from '@rio-m3e/vue';

const style = (name) => ({
  font: `var(${typescaleVar(name)})`,
  letterSpacing: `var(${typescaleVar(name, { part: 'tracking' })})`,
});
</script>

<template>
  <div class="scale">
    <p v-for="name in TYPE_STYLES" :key="name" :style="style(name)">{{ name }}</p>
  </div>
</template>

<style scoped>
.scale {
  display: grid;
  gap: 8px;
  inline-size: 100%;
}

p {
  margin: 0;
  overflow-wrap: anywhere;
}
</style>
