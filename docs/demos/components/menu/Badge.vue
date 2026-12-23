<script setup>
import { RioButton, RioMenu, RioMenuItem } from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const open = ref(false);
const button = useTemplateRef('button');
</script>

<template>
  <RioButton
    ref="button"
    variant="tonal"
    aria-haspopup="menu"
    :aria-expanded="open"
    @click="open = !open"
  >
    Mail
  </RioButton>
  <RioMenu v-model:open="open" :anchor="button" label="Mail">
    <RioMenuItem :badge="3">Inbox</RioMenuItem>
    <RioMenuItem badge>Updates</RioMenuItem>
    <RioMenuItem :badge="{ value: 'New', color: 'primary', variant: 'tonal' }">
      Schedule send
    </RioMenuItem>
  </RioMenu>
</template>
