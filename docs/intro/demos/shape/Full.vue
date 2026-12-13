<script setup lang="ts">
import { RioButton } from '@rio-m3e/vue';
import { ref } from 'vue';

const square = ref(false);
</script>

<template>
  <RioButton variant="tonal" @click="square = !square">{{ square ? 'Round' : 'Square' }}</RioButton>
  <div class="pills" :class="{ square }">
    <div class="pill full">full</div>
    <div class="pill half">half the height</div>
  </div>
</template>

<style scoped>
.pills {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.pill {
  display: grid;
  place-items: center;
  inline-size: 200px;
  block-size: 56px;
  background: var(--rio-color-secondary-container);
  color: var(--rio-color-on-secondary-container);
  font: var(--rio-typescale-label-large);
  letter-spacing: var(--rio-typescale-label-large-tracking);
  transition: border-radius var(--rio-motion-default-spatial);
}

/* 9999px: fully round for about half the change, then a jump */
.full {
  border-radius: var(--rio-shape-corner-full);
}

/* Half of 56px: as round, and every frame of the change shows */
.half {
  border-radius: calc(56px / 2);
}

.square .pill {
  border-radius: var(--rio-shape-corner-medium);
}
</style>
