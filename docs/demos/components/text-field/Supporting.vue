<script setup>
import { mdiAlertCircle } from '@mdi/js';
import { RioIcon, RioTextField } from '@rio-m3e/vue';
import { computed, ref } from 'vue';

const code = ref('12a');
const wrong = computed(() => /\D/.test(code.value));
</script>

<template>
  <RioTextField
    v-model="code"
    label="Code"
    :maxlength="6"
    supporting-text="From the email we sent"
    :error="wrong"
    error-text="Use digits only"
  >
    <template v-if="wrong" #trailing-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiAlertCircle }" />
    </template>
  </RioTextField>
</template>
