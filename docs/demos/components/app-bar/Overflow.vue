<script setup>
import { mdiArrowLeft, mdiDeleteOutline, mdiMagnify, mdiPencil, mdiShareVariant } from '@mdi/js';
import { RioAppBar, RioIcon, RioIconButton, breakpointQuery } from '@rio-m3e/vue';
import { onBeforeUnmount, onMounted, ref } from 'vue';

// In a compact window, two actions and the "More options" button that holds the rest; from the
// medium one up, as many as the bar has room for.
const compact = ref(false);
let query;
const onChange = () => (compact.value = !!query?.matches);
onMounted(() => {
  query = matchMedia(breakpointQuery('compact'));
  query.addEventListener('change', onChange);
  onChange();
});
onBeforeUnmount(() => query?.removeEventListener('change', onChange));

const actions = [
  { label: 'Search', icon: mdiMagnify },
  { label: 'Edit', icon: mdiPencil },
  { label: 'Share', icon: mdiShareVariant },
  { label: 'Delete', icon: mdiDeleteOutline },
];
</script>

<template>
  <!-- `scrolled` keeps the color still, as the bar isn't at the top of the page here. -->
  <RioAppBar
    headline="Trip to the mountains"
    :heading-level="2"
    :scrolled="false"
    overflow
    :max-items="compact ? 3 : undefined"
  >
    <template #leading>
      <RioIconButton label="Back" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiArrowLeft }" />
      </RioIconButton>
    </template>
    <template #trailing>
      <RioIconButton
        v-for="action in actions"
        :key="action.label"
        :label="action.label"
        variant="standard"
      >
        <RioIcon :icon="{ type: 'svg', path: action.icon }" />
      </RioIconButton>
    </template>
  </RioAppBar>
</template>
