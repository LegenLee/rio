<script setup>
import { mdiArchiveOutline, mdiMenuDown, mdiMenuRight, mdiReply, mdiShare } from '@mdi/js';
import {
  RioButton,
  RioButtonGroup,
  RioIcon,
  RioMenu,
  RioMenuItem,
  RioOverflowItem,
  RioSubMenu,
} from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const actions = [
  { label: 'Reply', path: mdiReply },
  { label: 'Forward', path: mdiShare },
  { label: 'Archive', path: mdiArchiveOutline },
];
const folders = ['Work', 'Travel'];
const last = ref('');

const open = ref(false);
const button = useTemplateRef('button');
</script>

<template>
  <div class="box">
    <RioButtonGroup overflow aria-label="Message">
      <RioButton
        v-for="{ label, path } in actions"
        :key="label"
        variant="tonal"
        @click="last = label"
      >
        <template #icon>
          <RioIcon :icon="{ type: 'svg', path }" />
        </template>
        {{ label }}
      </RioButton>

      <!-- A menu button in the group, and a submenu in the overflow menu -->
      <RioOverflowItem>
        <RioButton
          ref="button"
          variant="tonal"
          aria-haspopup="menu"
          :aria-expanded="open"
          @click="open = !open"
        >
          <template #icon>
            <RioIcon :icon="{ type: 'svg', path: mdiMenuDown }" />
          </template>
          Move to
        </RioButton>
        <RioMenu v-model:open="open" :anchor="button" label="Move to">
          <RioMenuItem v-for="folder in folders" :key="folder" @click="last = folder">
            {{ folder }}
          </RioMenuItem>
        </RioMenu>
        <template #menu>
          <RioSubMenu label="Move to">
            <template #trailing-icon>
              <RioIcon :icon="{ type: 'svg', path: mdiMenuRight }" />
            </template>
            <RioMenuItem v-for="folder in folders" :key="folder" @click="last = folder">
              {{ folder }}
            </RioMenuItem>
          </RioSubMenu>
        </template>
      </RioOverflowItem>
    </RioButtonGroup>
  </div>
  <output>{{ last || 'Nothing yet' }}</output>
</template>

<style scoped>
.box {
  inline-size: 360px;
  max-inline-size: 100%;
  padding-block: 8px;
  overflow: hidden;
  resize: horizontal;
  border: 1px dashed var(--rio-color-outline-variant);
}
</style>
