<script setup lang="ts">
import { mdiEarth, mdiMenuDown } from '@mdi/js';
import { RioIcon, RioSelect, RioSelectOption, type SelectSelected } from '@rio-m3e/vue';
import { ref, watch } from 'vue';

const climate = ref<SelectSelected>();
const open = ref(false);
// In error once the list has closed without a choice
const touched = ref(false);
watch(open, (now) => {
  if (!now) touched.value = true;
});
const plan = ref<SelectSelected>('free');
</script>

<template>
  <RioSelect
    v-model="climate"
    v-model:open="open"
    label="Climate"
    required
    :error="touched && !climate"
    error-text="Choose a climate"
  >
    <template #dropdown-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiMenuDown }" />
    </template>
    <template #leading-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiEarth }" />
    </template>
    <RioSelectOption value="tropical" label="Tropical" />
    <RioSelectOption value="temperate" label="Temperate" />
    <RioSelectOption value="polar" label="Polar" />
  </RioSelect>
  <RioSelect v-model="plan" variant="outlined" label="Plan" supporting-text="Change it at any time">
    <template #dropdown-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiMenuDown }" />
    </template>
    <RioSelectOption value="free" label="Free" />
    <RioSelectOption value="team" label="Team">
      <template #supporting-text>Up to 20 people</template>
    </RioSelectOption>
    <RioSelectOption value="enterprise" label="Enterprise" disabled>
      <template #supporting-text>Contact sales</template>
    </RioSelectOption>
  </RioSelect>
  <RioSelect label="Disabled" model-value="a" disabled>
    <template #dropdown-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiMenuDown }" />
    </template>
    <RioSelectOption value="a" label="Fixed" />
  </RioSelect>
  <RioSelect label="Soft-disabled" model-value="a" soft-disabled>
    <template #dropdown-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiMenuDown }" />
    </template>
    <RioSelectOption value="a" label="Fixed" />
  </RioSelect>
</template>
