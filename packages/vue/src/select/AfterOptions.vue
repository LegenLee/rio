<script setup lang="ts">
// Renders its slot in a render of its own: after the components before it in the select, its
// options, have been set up and have registered their labels. A slot's content is worked out as
// the component that renders it renders, here, rather than as the select does. Not exported.
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <slot />
</template>
