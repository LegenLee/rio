<script lang="ts">
export const width = 360;
</script>

<script setup lang="ts">
import { mdiAirplane, mdiBed, mdiCar } from '@mdi/js';
import { RioIcon, RioTab, RioTabs } from '@rio-m3e/vue';
import { ref } from 'vue';

const tab = ref('flights');
const tabs = [
  { value: 'flights', label: 'Flights', icon: mdiAirplane },
  { value: 'hotels', label: 'Hotels', icon: mdiBed },
  { value: 'cars', label: 'Cars', icon: mdiCar },
];
</script>

<template>
  <div class="window">
    <RioTabs v-model="tab" label="Trips">
      <RioTab v-for="item in tabs" :key="item.value" :value="item.value" :label="item.label">
        <RioIcon :icon="{ type: 'svg', path: item.icon }" />
      </RioTab>
    </RioTabs>
    <div class="lines"><i v-for="n in 6" :key="n" /></div>
  </div>
</template>
