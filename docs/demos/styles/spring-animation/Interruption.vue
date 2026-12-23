<script setup>
import { RioButton, createSpring, prefersReducedMotion, readSpringParams } from '@rio-m3e/vue';
import { onBeforeUnmount, ref, useTemplateRef } from 'vue';

const ball = useTemplateRef('ball');
const moved = ref(false);
const progress = ref(0);
const spring = createSpring({
  value: 0,
  precision: 0.001,
  onUpdate: (value) => (progress.value = value),
});

function move() {
  moved.value = !moved.value;
  const target = moved.value ? 1 : 0;
  const params = readSpringParams(ball.value, 'slow-spatial');
  if (!params || prefersReducedMotion()) spring.jump(target);
  else spring.to(target, params);
}

onBeforeUnmount(() => spring.stop());
</script>

<template>
  <RioButton @click="move">Move</RioButton>

  <div class="row">
    <span class="caption">transition</span>
    <div class="lane">
      <div class="ball transition" :style="{ '--progress': moved ? 1 : 0 }" />
    </div>
  </div>

  <div class="row">
    <span class="caption">spring</span>
    <div class="lane">
      <div ref="ball" class="ball" :style="{ '--progress': progress }" />
    </div>
  </div>
</template>

<style scoped>
.row {
  display: grid;
  grid-template-columns: 88px minmax(0, 320px);
  flex-basis: 100%;
  align-items: center;
  column-gap: 32px;
  padding-inline-end: 32px;
}

.caption {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-label-large);
  letter-spacing: var(--rio-typescale-label-large-tracking);
}

.lane {
  position: relative;
  container-type: inline-size;
}

.lane::before {
  position: absolute;
  inset-block-start: calc(50% - 1px);
  inset-inline: 20px;
  block-size: 2px;
  background: var(--rio-color-outline-variant);
  content: '';
}

.ball {
  position: relative;
  inline-size: 40px;
  block-size: 40px;
  border-radius: var(--rio-shape-corner-full);
  background: var(--rio-color-primary);
  translate: calc(var(--progress) * (100cqi - 40px));
}

.transition {
  transition: translate var(--rio-motion-slow-spatial);
}
</style>
