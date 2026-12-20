<script setup>
import {
  MATERIAL_SHAPES,
  RioIcon,
  RioIconButton,
  createMorph,
  createSpring,
  cubicsPath,
  materialShape,
  prefersReducedMotion,
  readSpringParams,
} from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const shape = ref('circle');
const path = ref(cubicsPath(materialShape('circle').cubics));
const svg = useTemplateRef('svg');

// The morph from the shape shown to the one picked, which the spring drives from 0 to 1
let morph = createMorph(materialShape('circle'), materialShape('circle'));
const spring = createSpring({
  value: 1,
  onUpdate: (progress) => (path.value = cubicsPath(morph.cubics(progress))),
});

function pick(name) {
  if (name === shape.value) return;
  morph = createMorph(materialShape(shape.value), materialShape(name));
  shape.value = name;
  spring.jump(0);
  const params = readSpringParams(svg.value, 'default-spatial');
  if (params && !prefersReducedMotion()) spring.to(1, params);
  else spring.jump(1);
}

// Each shape as an icon, in the square from (0, 0) to (1, 1) the shapes fill
const icons = Object.fromEntries(
  MATERIAL_SHAPES.map((name) => [
    name,
    { type: 'svg', path: cubicsPath(materialShape(name).cubics), viewBox: '0 0 1 1' },
  ]),
);
</script>

<template>
  <svg ref="svg" class="shape" viewBox="0 0 1 1" role="img" :aria-label="shape">
    <path :d="path" />
  </svg>

  <div class="shapes">
    <RioIconButton
      v-for="name in MATERIAL_SHAPES"
      :key="name"
      :model-value="name === shape"
      :label="name"
      variant="standard"
      toggle
      @update:model-value="pick(name)"
    >
      <RioIcon :icon="icons[name]" />
    </RioIconButton>
  </div>
</template>

<style scoped>
.shape {
  inline-size: 160px;
  block-size: 160px;
  margin-inline: auto;
  overflow: visible;
  fill: var(--rio-color-primary);
}

/* The shapes to pick, on a line of their own */
.shapes {
  display: flex;
  flex-basis: 100%;
  flex-wrap: wrap;
}
</style>
