<script lang="ts">
export const width = 360;
</script>

<script setup lang="ts">
import { mdiDotsVertical, mdiMagnify, mdiMenu } from '@mdi/js';
import { RioAppBar, RioIcon, RioIconButton } from '@rio-m3e/vue';
</script>

<template>
  <div class="window">
    <RioAppBar variant="medium-flexible" headline="Inbox" :scrolled="false">
      <template #leading>
        <RioIconButton label="Menu" variant="standard">
          <RioIcon :icon="{ type: 'svg', path: mdiMenu }" />
        </RioIconButton>
      </template>
      <template #trailing>
        <RioIconButton label="Search" variant="standard">
          <RioIcon :icon="{ type: 'svg', path: mdiMagnify }" />
        </RioIconButton>
        <RioIconButton label="More" variant="standard">
          <RioIcon :icon="{ type: 'svg', path: mdiDotsVertical }" />
        </RioIconButton>
      </template>
    </RioAppBar>
    <div class="lines"><i v-for="n in 6" :key="n" /></div>
  </div>
</template>
