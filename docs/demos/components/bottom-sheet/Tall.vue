<script setup>
import { mdiFolderOutline } from '@mdi/js';
import { RioBottomSheet, RioButton, RioIcon, RioList, RioListItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const FOLDERS = [
  'Archive',
  'Books',
  'Drafts',
  'Family',
  'Finance',
  'Health',
  'Home',
  'Music',
  'Photos',
  'Receipts',
  'Recipes',
  'School',
  'Taxes',
  'Travel',
  'Videos',
  'Work',
];
const open = ref(false);
const folder = ref('');
const move = (to) => {
  folder.value = to;
  open.value = false;
};
</script>

<template>
  <RioButton variant="tonal" @click="open = true">Move to</RioButton>
  <!-- Taller than half the window, it opens with half the window showing. -->
  <RioBottomSheet v-model:open="open" modal headline="Move to">
    <RioList>
      <RioListItem v-for="each in FOLDERS" :key="each" @click="move(each)">
        <template #leading><RioIcon :icon="{ type: 'svg', path: mdiFolderOutline }" /></template>
        {{ each }}
      </RioListItem>
    </RioList>
  </RioBottomSheet>
  <span v-if="folder">Moved to {{ folder }}</span>
</template>
