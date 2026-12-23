<script setup>
import {
  MOTION_SCHEMES,
  RioButton,
  RioButtonGroup,
  createSpring,
  getMotionSpring,
  prefersReducedMotion,
} from '@rio-m3e/vue';
import { onBeforeUnmount, reactive, ref } from 'vue';

const token = ref('fast-spatial');
const moved = ref(false);
const progress = reactive({ expressive: 0, standard: 0 });
const springs = MOTION_SCHEMES.map((scheme) => ({
  scheme,
  spring: createSpring({
    value: 0,
    precision: 0.001,
    onUpdate: (value) => (progress[scheme] = value),
  }),
}));

function move() {
  moved.value = !moved.value;
  const target = moved.value ? 1 : 0;
  for (const { scheme, spring } of springs) {
    if (prefersReducedMotion()) spring.jump(target);
    else spring.to(target, getMotionSpring(scheme, token.value));
  }
}

onBeforeUnmount(() => springs.forEach(({ spring }) => spring.stop()));
</script>

<template>
  <RioButtonGroup v-model="token" variant="connected" selection="single" required>
    <RioButton variant="tonal" value="fast-spatial">fast</RioButton>
    <RioButton variant="tonal" value="default-spatial">default</RioButton>
    <RioButton variant="tonal" value="slow-spatial">slow</RioButton>
  </RioButtonGroup>
  <RioButton @click="move">Move</RioButton>

  <div v-for="scheme in MOTION_SCHEMES" :key="scheme" class="row">
    <span class="caption">{{ scheme }}</span>
    <div class="lane">
      <div class="ball" :style="{ '--progress': progress[scheme] }" />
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
</style>
