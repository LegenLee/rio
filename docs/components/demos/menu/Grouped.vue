<script setup lang="ts">
import { mdiContentCopy, mdiContentCut, mdiContentPaste } from '@mdi/js';
import { RioButton, RioIcon, RioMenu, RioMenuGroup, RioMenuItem } from '@rio-m3e/vue';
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
    Edit
  </RioButton>
  <!-- Each group is a surface of its own, so every item goes in one -->
  <RioMenu v-model:open="open" :anchor="button" layout="grouped" label="Edit">
    <RioMenuGroup>
      <RioMenuItem>
        <template #icon>
          <RioIcon :icon="{ type: 'svg', path: mdiContentCut }" />
        </template>
        Cut
        <template #trailing-text>Ctrl+X</template>
      </RioMenuItem>
      <RioMenuItem>
        <template #icon>
          <RioIcon :icon="{ type: 'svg', path: mdiContentCopy }" />
        </template>
        Copy
        <template #trailing-text>Ctrl+C</template>
      </RioMenuItem>
      <RioMenuItem>
        <template #icon>
          <RioIcon :icon="{ type: 'svg', path: mdiContentPaste }" />
        </template>
        Paste
        <template #trailing-text>Ctrl+V</template>
      </RioMenuItem>
    </RioMenuGroup>
    <RioMenuGroup label="Share">
      <RioMenuItem>Email</RioMenuItem>
      <RioMenuItem>Copy link</RioMenuItem>
    </RioMenuGroup>
  </RioMenu>
</template>
