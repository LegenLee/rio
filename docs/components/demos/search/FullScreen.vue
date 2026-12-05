<script setup lang="ts">
import { mdiHistory, mdiMenu, mdiMicrophone } from '@mdi/js';
import { RioIcon, RioIconButton, RioList, RioListItem, RioSearch } from '@rio-m3e/vue';
import { computed, ref } from 'vue';

const recent = ref(['Rainy day playlist', 'Potato soup', 'Night sky photos']);
const query = ref('');
const open = ref(false);

// Recent searches before typing, and the ones that match as the query grows
const shown = computed(() => {
  const typed = query.value.trim().toLowerCase();
  return recent.value.filter((item) => item.toLowerCase().includes(typed));
});

const search = (value: string) => {
  const typed = value.trim();
  if (typed) recent.value = [typed, ...recent.value.filter((item) => item !== typed)].slice(0, 5);
  open.value = false;
};
const choose = (item: string) => {
  query.value = item;
  search(item);
};
</script>

<template>
  <RioSearch
    v-model="query"
    v-model:open="open"
    layout="full-screen"
    placeholder="Search notes"
    @search="search"
  >
    <template #leading>
      <RioIconButton label="Menu" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiMenu }" />
      </RioIconButton>
    </template>
    <template #trailing>
      <RioIconButton label="Search by voice" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiMicrophone }" />
      </RioIconButton>
    </template>
    <RioList v-if="shown.length" label="Recent searches">
      <RioListItem v-for="item in shown" :key="item" @click="choose(item)">
        <template #leading><RioIcon :icon="{ type: 'svg', path: mdiHistory }" /></template>
        {{ item }}
      </RioListItem>
    </RioList>
  </RioSearch>
</template>
