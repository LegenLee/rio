<script setup>
import { mdiCheck } from '@mdi/js';
import { RioIcon, RioList, RioListItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const LANGUAGES = ['English', 'French', 'Korean'];
const connections = ref(['wifi']);
const language = ref('English');
</script>

<template>
  <div class="lists">
    <RioList v-model="connections" selection="multiple" control="switch" label="Connections">
      <RioListItem value="wifi">Wi-Fi</RioListItem>
      <RioListItem value="bluetooth">Bluetooth</RioListItem>
      <RioListItem value="nfc">NFC</RioListItem>
    </RioList>
    <!-- A check mark in place of the radio buttons -->
    <RioList v-model="language" selection="single" control="none" required label="Language">
      <RioListItem v-for="each in LANGUAGES" :key="each" :value="each">
        {{ each }}
        <template #trailing="{ selected }">
          <RioIcon v-if="selected" :icon="{ type: 'svg', path: mdiCheck }" />
        </template>
      </RioListItem>
    </RioList>
  </div>
</template>

<style scoped>
.lists {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px;
  inline-size: 100%;
}
</style>
