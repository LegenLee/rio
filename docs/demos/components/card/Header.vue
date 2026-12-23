<script setup>
import { mdiDotsVertical } from '@mdi/js';
import { RioCard, RioCardContent, RioCardHeader, RioIcon, RioIconButton } from '@rio-m3e/vue';
</script>

<template>
  <RioCard class="card">
    <RioCardHeader headline="Ana Costa" subhead="2 hours ago">
      <template #leading><span class="avatar" aria-hidden="true">A</span></template>
      <template #trailing>
        <RioIconButton label="More options" variant="standard">
          <RioIcon :icon="{ type: 'svg', path: mdiDotsVertical }" />
        </RioIconButton>
      </template>
    </RioCardHeader>
    <RioCardContent>The trail opens again on Saturday. Who is coming?</RioCardContent>
  </RioCard>
</template>

<style scoped>
.card {
  inline-size: min(320px, 100%);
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
