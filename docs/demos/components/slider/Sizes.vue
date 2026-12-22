<script setup>
import { mdiVolumeHigh, mdiVolumeOff } from '@mdi/js';
import { RioIcon, RioSlider } from '@rio-m3e/vue';
import { reactive } from 'vue';

const values = reactive({ xsmall: 30, small: 40, medium: 50, large: 60, xlarge: 70 });
</script>

<template>
  <div class="sizes">
    <!-- The icon shows on medium, large, and xlarge. -->
    <RioSlider
      v-for="(value, size) in values"
      :key="size"
      v-model="values[size]"
      :size="size"
      :aria-label="`Volume, ${size}`"
    >
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: value === 0 ? mdiVolumeOff : mdiVolumeHigh }" />
      </template>
    </RioSlider>
  </div>
</template>

<style scoped>
.sizes {
  display: grid;
  gap: 16px;
  inline-size: min(100%, 360px);
}
</style>
