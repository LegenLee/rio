<script setup>
import { RioIcon } from '@rio-m3e/vue';

const DIRECTIONS = [
  { dir: 'ltr', name: 'Left to right' },
  { dir: 'rtl', name: 'Right to left' },
];
// A clock doesn't point along the line, so it isn't mirrored.
const ALIASES = ['previous', 'next', 'back', 'clock'];
</script>

<template>
  <div v-for="{ dir, name } in DIRECTIONS" :key="dir" class="direction">
    <span class="name">{{ name }}</span>
    <div :dir="dir" class="icons">
      <RioIcon v-for="alias in ALIASES" :key="alias" :alias="alias" />
    </div>
  </div>
</template>

<style scoped>
.direction {
  display: flex;
  align-items: center;
  gap: 16px;
}

.name {
  inline-size: 7em;
}

.icons {
  display: flex;
  gap: 16px;
}
</style>
