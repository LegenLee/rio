<script setup>
import { mdiCheck, mdiClose } from '@mdi/js';
import { RioIcon, RioSwitch } from '@rio-m3e/vue';
import { ref } from 'vue';

const sync = ref(true);
const location = ref(false);
</script>

<template>
  <div class="settings">
    <label class="setting">
      Sync
      <RioSwitch v-model="sync">
        <template #selected-icon>
          <RioIcon :icon="{ type: 'svg', path: mdiCheck }" />
        </template>
      </RioSwitch>
    </label>
    <label class="setting">
      Location
      <RioSwitch v-model="location">
        <template #selected-icon>
          <RioIcon :icon="{ type: 'svg', path: mdiCheck }" />
        </template>
        <template #unselected-icon>
          <RioIcon :icon="{ type: 'svg', path: mdiClose }" />
        </template>
      </RioSwitch>
    </label>
  </div>
</template>

<style scoped>
.settings {
  display: grid;
  min-inline-size: 200px;
}

.setting {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
</style>
