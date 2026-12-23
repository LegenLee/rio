<script setup>
import { RioRadio, RioRadioGroup, SHAPE_CORNERS, shapeVar } from '@rio-m3e/vue';
import { computed, ref } from 'vue';

const corner = ref('medium');
const radius = computed(() => `var(${shapeVar(corner.value)})`);
</script>

<template>
  <div class="card" :style="{ borderRadius: radius }">
    <span class="title">{{ corner }}</span>
    <code class="variable">{{ shapeVar(corner) }}</code>
  </div>

  <RioRadioGroup v-model="corner" label="Corner radius" class="steps">
    <label v-for="step in SHAPE_CORNERS" :key="step" class="step">
      <RioRadio :value="step" />{{ step }}
    </label>
  </RioRadioGroup>
</template>

<style scoped>
.card {
  display: grid;
  place-content: center;
  gap: 4px;
  inline-size: 240px;
  block-size: 160px;
  padding: 16px;
  background: var(--rio-color-surface-container-highest);
  color: var(--rio-color-on-surface);
  text-align: center;
}

.title {
  font: var(--rio-typescale-title-medium);
  letter-spacing: var(--rio-typescale-title-medium-tracking);
}

.variable {
  color: var(--rio-color-on-surface-variant);
  font-size: 12px;
}

/* On a line of its own, in as many columns as fit */
.steps {
  display: grid;
  flex-basis: 100%;
  grid-template-columns: repeat(auto-fill, 224px);
  column-gap: 24px;
}

.step {
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}
</style>
