<script setup lang="ts">
import { RioButton, createMorph, cubicsShape, materialShape } from '@rio-m3e/vue';
import { ref } from 'vue';

const morph = createMorph(materialShape('circle'), materialShape('flower'));
// The morph's ends rather than the two shapes' own outlines: the morph has paired their curves,
// and CSS interpolates each pair point by point, as the morph does.
const start = cubicsShape(morph.cubics(0));
const end = cubicsShape(morph.cubics(1));
const flower = ref(false);
</script>

<template>
  <RioButton variant="tonal" @click="flower = !flower">{{
    flower ? 'Circle' : 'Flower'
  }}</RioButton>
  <div class="shape" :style="{ clipPath: flower ? end : start }" />
</template>

<style scoped>
.shape {
  inline-size: 120px;
  block-size: 120px;
  background: var(--rio-color-tertiary);
  /* A spatial token, as for a corner: it overshoots a little in the expressive scheme */
  transition: clip-path var(--rio-motion-default-spatial);
}
</style>
