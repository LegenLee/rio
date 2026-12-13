<script setup lang="ts">
import { RioButton, createMorph, cubicsPath, materialShape, motionVar } from '@rio-m3e/vue';
import { computed, onBeforeUnmount, ref, useTemplateRef } from 'vue';

const morph = createMorph(materialShape('circle'), materialShape('flower'));
const shape = useTemplateRef<SVGSVGElement>('shape');
const flower = ref(false);
/** How far the shape has gone from the circle toward the flower */
const progress = ref(0);
const d = computed(() => cubicsPath(morph.cubics(progress.value)));
let frame = 0;

function toggle() {
  flower.value = !flower.value;
  // The theme's spatial motion where the shape is: its duration, 0ms under reduced motion, and
  // the easing that stands for its spring. A Web Animation with no target eases with it.
  const style = getComputedStyle(shape.value!);
  const clock = new KeyframeEffect(null, null, {
    // Without the theme's variables, at once
    duration: parseFloat(style.getPropertyValue(motionVar('default-spatial', 'duration'))) || 0,
    easing: style.getPropertyValue(motionVar('default-spatial', 'easing')) || 'linear',
    fill: 'forwards',
  });
  const animation = new Animation(clock);
  // From where the shape is, so a press midway turns it back
  const from = progress.value;
  const to = flower.value ? 1 : 0;
  const step = () => {
    progress.value = from + (to - from) * (clock.getComputedTiming().progress ?? 1);
    if (animation.playState === 'running') frame = requestAnimationFrame(step);
  };
  cancelAnimationFrame(frame);
  animation.play();
  step();
}

onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
  <RioButton variant="tonal" @click="toggle">{{ flower ? 'Circle' : 'Flower' }}</RioButton>
  <svg ref="shape" class="shape" viewBox="0 0 1 1" aria-hidden="true">
    <path :d="d" />
  </svg>
</template>

<style scoped>
.shape {
  inline-size: 120px;
  block-size: 120px;
  /* Room for the overshoot past the square */
  overflow: visible;
  fill: var(--rio-color-tertiary);
}
</style>
