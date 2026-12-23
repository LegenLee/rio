<script setup>
import { RioDatePicker } from '@rio-m3e/vue';
import { ref } from 'vue';

const event = ref('2026-12-24');
const birthday = ref();
</script>

<template>
  <RioDatePicker v-model="event" variant="modal" label="Event date" />
  <!-- A date far away: the dialog starts in the text input. -->
  <RioDatePicker v-model="birthday" variant="modal" initial-mode="input" label="Date of birth" />
</template>
