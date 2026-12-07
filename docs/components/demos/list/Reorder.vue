<script setup lang="ts">
import { mdiDotsVertical } from '@mdi/js';
import type { ListReorder } from '@rio-m3e/core';
import { RioIcon, RioIconButton, RioList, RioListItem, RioMenu, RioMenuItem } from '@rio-m3e/vue';
import { reactive, ref } from 'vue';

const stops = reactive(['Bakery', 'Market', 'Post office', 'Library', 'Pharmacy']);
// The list tells of each move; the app makes it in its data, and the list renders it.
const move = ({ from, to }: ListReorder) => stops.splice(to, 0, ...stops.splice(from, 1));

// The single-pointer alternative the spec asks of every drag: a menu to move the item.
const menu = ref<{ index: number; anchor: HTMLElement }>();
const open = ref(false);
const openMenu = (index: number, event: MouseEvent) => {
  menu.value = { index, anchor: event.currentTarget as HTMLElement };
  open.value = true;
};
</script>

<template>
  <!-- Drag a stop by its handle, or press and hold it on a touch screen; Alt and an arrow move
       the focused one. -->
  <RioList variant="segmented" reorderable label="Errands" class="stops" @reorder="move">
    <RioListItem v-for="(stop, index) in stops" :key="stop" handle>
      {{ stop }}
      <template #trailing>
        <RioIconButton
          label="Move"
          variant="standard"
          aria-haspopup="menu"
          @click="openMenu(index, $event)"
        >
          <RioIcon :icon="{ type: 'svg', path: mdiDotsVertical }" />
        </RioIconButton>
      </template>
    </RioListItem>
  </RioList>
  <RioMenu v-model:open="open" :anchor="menu?.anchor" label="Move">
    <RioMenuItem
      v-if="menu"
      :disabled="menu.index === 0"
      @click="move({ from: menu.index, to: menu.index - 1 })"
    >
      Move up
    </RioMenuItem>
    <RioMenuItem
      v-if="menu"
      :disabled="menu.index === stops.length - 1"
      @click="move({ from: menu.index, to: menu.index + 1 })"
    >
      Move down
    </RioMenuItem>
  </RioMenu>
</template>

<style scoped>
.stops {
  inline-size: min(360px, 100%);
}
</style>
