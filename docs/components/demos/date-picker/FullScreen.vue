<script setup lang="ts">
import { mdiCalendar, mdiPencil } from '@mdi/js';
import { RioButton, RioDatePickerDialog, RioIcon } from '@rio-m3e/vue';
import { ref } from 'vue';

const open = ref(false);
const birthday = ref<string>();
</script>

<template>
  <!-- 'full-screen' covers any window; 'adaptive' covers only a compact one, as a phone's. -->
  <RioButton variant="tonal" @click="open = true">{{
    birthday ? `Party on ${birthday}` : 'Plan the party'
  }}</RioButton>
  <RioDatePickerDialog v-model="birthday" v-model:open="open" variant="full-screen">
    <template #edit-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiPencil }" />
    </template>
    <template #calendar-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiCalendar }" />
    </template>
  </RioDatePickerDialog>
</template>
