<script setup>
import { RioButton, RioTimePickerDialog } from '@rio-m3e/vue';
import { ref } from 'vue';

const alarmOpen = ref(false);
const alarm = ref();
const reminderOpen = ref(false);
const reminder = ref();
</script>

<template>
  <RioButton variant="tonal" @click="alarmOpen = true">
    {{ alarm ? `Alarm at ${alarm}` : 'Set alarm (dial)' }}
  </RioButton>
  <RioTimePickerDialog v-model="alarm" v-model:open="alarmOpen" />

  <RioButton variant="tonal" @click="reminderOpen = true">
    {{ reminder ? `Remind me at ${reminder}` : 'Set reminder (scroll)' }}
  </RioButton>
  <RioTimePickerDialog v-model="reminder" v-model:open="reminderOpen" picker="scroll" />
</template>
