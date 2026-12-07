<script setup lang="ts">
// A landscape drawn in the theme's colors, standing in for a photo. It fills the item and is cut
// around its middle as the item shrinks, so it is wider than tall.
const { tone } = defineProps<{ tone: 'primary' | 'secondary' | 'tertiary' }>();
</script>

<template>
  <!-- Only decoration, so hidden from assistive technology -->
  <svg class="scene" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="200" :fill="`var(--rio-color-${tone}-container)`" />
    <circle cx="232" cy="64" r="22" :fill="`var(--rio-color-${tone}-fixed-dim)`" />
    <path d="M0 200 L104 84 L184 168 L248 112 L320 200 Z" :fill="`var(--rio-color-${tone})`" />
    <path
      d="M0 200 L72 140 L152 200 Z M168 200 L264 136 L320 184 L320 200 Z"
      :fill="`var(--rio-color-on-${tone}-container)`"
    />
  </svg>
</template>

<style scoped>
.scene {
  flex: 1;
  inline-size: 100%;
  min-block-size: 0;
}
</style>
