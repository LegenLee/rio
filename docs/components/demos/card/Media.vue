<script setup lang="ts">
import {
  RioButton,
  RioCard,
  RioCardActions,
  RioCardContent,
  RioCardHeader,
  RioCardMedia,
} from '@rio-m3e/vue';
</script>

<template>
  <RioCard variant="outlined" class="card">
    <RioCardMedia>
      <!-- Only decoration, so hidden from assistive technology -->
      <svg viewBox="0 0 320 160" aria-hidden="true">
        <rect class="sky" width="320" height="160" />
        <circle class="sun" cx="248" cy="48" r="20" />
        <path class="far" d="M0 160 L96 64 L168 136 L224 88 L320 160 Z" />
        <path class="near" d="M0 160 L64 116 L136 160 Z M152 160 L248 108 L320 148 L320 160 Z" />
      </svg>
    </RioCardMedia>
    <RioCardHeader headline="Glacier hike" subhead="Vatnajökull, Iceland">
      <template #leading>
        <span class="avatar" aria-hidden="true">G</span>
      </template>
    </RioCardHeader>
    <RioCardContent>A day on the ice with a guide, crampons and helmets included.</RioCardContent>
    <RioCardActions>
      <RioButton variant="outlined">Save</RioButton>
      <RioButton>Book</RioButton>
    </RioCardActions>
  </RioCard>
</template>

<style scoped>
.card {
  inline-size: min(320px, 100%);
}

.sky {
  fill: var(--rio-color-tertiary-container);
}

.sun {
  fill: var(--rio-color-tertiary-fixed-dim);
}

.far {
  fill: var(--rio-color-tertiary);
}

.near {
  fill: var(--rio-color-on-tertiary-container);
}

.avatar {
  display: grid;
  place-items: center;
  inline-size: 40px;
  block-size: 40px;
  border-radius: 50%;
  background: var(--rio-color-primary-container);
  color: var(--rio-color-on-primary-container);
  font: var(--rio-typescale-title-medium);
}
</style>
