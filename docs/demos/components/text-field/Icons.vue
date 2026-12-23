<script setup>
import { mdiClose, mdiMagnify } from '@mdi/js';
import { RioIcon, RioIconButton, RioTextField } from '@rio-m3e/vue';
import { ref } from 'vue';

const query = ref('Jazz');
const site = ref('google');
</script>

<template>
  <RioTextField v-model="query" label="Search">
    <template #leading-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiMagnify }" />
    </template>
    <!-- Only while there is text to clear -->
    <template v-if="query" #trailing-icon>
      <RioIconButton label="Clear" variant="standard" @click="query = ''">
        <RioIcon :icon="{ type: 'svg', path: mdiClose }" />
      </RioIconButton>
    </template>
  </RioTextField>
  <RioTextField v-model="site" label="Website" prefix="https://" suffix=".com" />
</template>
