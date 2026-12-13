<script setup lang="ts">
import { cubicsPath, materialShape } from '@rio-m3e/vue';
import { useId } from 'vue';

const id = useId();

/** Each picture's clip path: its id and its shape's outline, and the picture's size */
const pictures = (['cookie-9-sided', 'clover-4-leaf', 'arch'] as const).map((shape, i) => ({
  clip: `${id}-${shape}`,
  d: cubicsPath(materialShape(shape).cubics),
  size: 72 + 24 * i,
}));
</script>

<template>
  <!-- The clip paths, out of the layout. With objectBoundingBox, a path's 0 to 1 spans the
       element it clips, whatever its size. -->
  <svg class="defs" aria-hidden="true">
    <clipPath
      v-for="picture in pictures"
      :id="picture.clip"
      :key="picture.clip"
      clipPathUnits="objectBoundingBox"
    >
      <path :d="picture.d" />
    </clipPath>
  </svg>

  <div class="row">
    <!-- A landscape in the theme's colors stands in for a photo: an <img> clips the same way.
         Square, or the shape stretches with it. -->
    <svg
      v-for="picture in pictures"
      :key="picture.clip"
      class="picture"
      viewBox="0 0 120 120"
      :style="{ inlineSize: `${picture.size}px`, clipPath: `url(#${picture.clip})` }"
      aria-hidden="true"
    >
      <rect width="120" height="120" fill="var(--rio-color-tertiary-container)" />
      <circle cx="84" cy="40" r="14" fill="var(--rio-color-tertiary-fixed-dim)" />
      <path d="M0 120 L40 56 L72 96 L96 72 L120 104 V120 Z" fill="var(--rio-color-tertiary)" />
      <path
        d="M0 120 L28 92 L60 120 Z M76 120 L104 96 L120 112 V120 Z"
        fill="var(--rio-color-on-tertiary-container)"
      />
    </svg>
  </div>
</template>

<style scoped>
.defs {
  position: absolute;
  inline-size: 0;
  block-size: 0;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 24px;
}

.picture {
  aspect-ratio: 1;
}
</style>
