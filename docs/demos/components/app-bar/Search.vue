<script setup>
import { mdiAccountCircle, mdiMenu, mdiMicrophone } from '@mdi/js';
import { RioAppBar, RioIcon, RioIconButton, RioList, RioListItem, RioSearch } from '@rio-m3e/vue';
import { computed, ref } from 'vue';

const NOTES = ['Potato soup', 'Night sky photos', 'Garden plan', 'Rainy day playlist'];
const query = ref('');
const open = ref(false);
const shown = computed(() => {
  const typed = query.value.trim().toLowerCase();
  return NOTES.filter((note) => note.toLowerCase().includes(typed));
});
const choose = (note) => {
  query.value = note;
  open.value = false;
};
</script>

<template>
  <!-- `scrolled` keeps the color still, as the bar isn't at the top of the page here. -->
  <RioAppBar variant="search" :scrolled="false">
    <template #leading>
      <RioIconButton label="Menu" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiMenu }" />
      </RioIconButton>
    </template>
    <template #search>
      <RioSearch v-model="query" v-model:open="open" placeholder="Search notes">
        <template #trailing>
          <RioIconButton label="Search by voice" variant="standard">
            <RioIcon :icon="{ type: 'svg', path: mdiMicrophone }" />
          </RioIconButton>
        </template>
        <RioList v-if="shown.length" label="Notes">
          <RioListItem v-for="note in shown" :key="note" @click="choose(note)">
            {{ note }}
          </RioListItem>
        </RioList>
      </RioSearch>
    </template>
    <template #trailing>
      <RioIconButton label="Account" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiAccountCircle }" />
      </RioIconButton>
    </template>
  </RioAppBar>
</template>
