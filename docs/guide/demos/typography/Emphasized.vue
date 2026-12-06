<script setup lang="ts">
import { typescaleVar, type TypeStyle } from '@rio-m3e/tokens';

const STYLES: TypeStyle[] = ['headline-small', 'title-medium', 'body-large', 'label-large'];

const style = (name: TypeStyle, emphasized: boolean) => ({
  font: `var(${typescaleVar(name, { emphasized })})`,
  letterSpacing: `var(${typescaleVar(name, { emphasized, part: 'tracking' })})`,
});
</script>

<template>
  <table class="pairs">
    <thead>
      <tr>
        <th scope="col">Style</th>
        <th scope="col">Baseline</th>
        <th scope="col">Emphasized</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="name in STYLES" :key="name">
        <th scope="row"><code>{{ name }}</code></th>
        <td :style="style(name, false)">Selected</td>
        <td :style="style(name, true)">Selected</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.pairs {
  border-collapse: collapse;
  color: var(--rio-color-on-surface);
}

th,
td {
  padding: 8px 8px 8px 0;
  text-align: start;
}

thead th {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-label-medium);
  letter-spacing: var(--rio-typescale-label-medium-tracking);
}

tbody th {
  font-weight: normal;
}
</style>
