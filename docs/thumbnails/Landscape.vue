<script setup lang="ts">
// A landscape in the theme's colors, standing in for a photo, as in a card or a carousel's item. It
// fills its box and is cut around its middle.
const { tone = 'primary' } = defineProps<{ tone?: 'primary' | 'secondary' | 'tertiary' }>();
</script>

<template>
  <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="200" :fill="`var(--rio-color-${tone}-container)`" />
    <circle cx="232" cy="64" r="22" :fill="`var(--rio-color-${tone}-fixed-dim)`" />
    <path d="M0 200 L104 84 L184 168 L248 112 L320 200 Z" :fill="`var(--rio-color-${tone})`" />
    <path
      d="M0 200 L72 140 L152 200 Z M168 200 L264 136 L320 184 L320 200 Z"
      :fill="`var(--rio-color-on-${tone}-container)`"
    />
  </svg>
</template>
