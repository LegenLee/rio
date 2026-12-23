<script setup>
import { RioBadge } from '@rio-m3e/vue';

const COLORS = [undefined, 'primary', 'tertiary'];
</script>

<template>
  <div class="badges">
    <RioBadge v-for="color in COLORS" :key="color ?? 'default'" value="New" :color="color" />
  </div>
  <div class="badges">
    <RioBadge
      v-for="color in COLORS"
      :key="color ?? 'default'"
      value="New"
      variant="tonal"
      :color="color"
    />
  </div>
</template>

<style scoped>
.badges {
  display: flex;
  gap: 16px;
}
</style>
