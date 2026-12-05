<script setup lang="ts">
// The place of a floating toolbar's FAB: it gives the FAB in the `fab` slot the toolbar's size,
// variant, and color, and nothing else under the toolbar, as a dialog opened from an item.
import { provide } from 'vue';
import { toolbarFabKey, type ToolbarFabContext } from './context';

const { context } = defineProps<{ context: ToolbarFabContext }>();
provide(toolbarFabKey, context);
</script>

<template>
  <slot />
</template>
