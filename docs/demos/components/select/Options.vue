<script setup>
import { mdiAccountGroupOutline, mdiAccountOutline, mdiDomain } from '@mdi/js';
import { RioIcon, RioSelect, RioSelectOption } from '@rio-m3e/vue';
import { ref } from 'vue';

const plan = ref('free');
</script>

<template>
  <RioSelect v-model="plan" label="Plan">
    <RioSelectOption value="free" label="Free">
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: mdiAccountOutline }" />
      </template>
      <template #supporting-text>For one person</template>
    </RioSelectOption>
    <RioSelectOption value="team" label="Team">
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: mdiAccountGroupOutline }" />
      </template>
      <template #supporting-text>Up to 20 people</template>
    </RioSelectOption>
    <RioSelectOption value="enterprise" label="Enterprise" disabled>
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: mdiDomain }" />
      </template>
      <template #supporting-text>Contact sales</template>
    </RioSelectOption>
  </RioSelect>
</template>
