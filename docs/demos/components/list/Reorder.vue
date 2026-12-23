<script setup>
import { mdiDotsVertical } from '@mdi/js';
import { RioIcon, RioIconButton, RioList, RioListItem, RioMenu, RioMenuItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const stops = ref(['Bakery', 'Market', 'Post office', 'Library']);
const move = ({ from, to }) => stops.value.splice(to, 0, ...stops.value.splice(from, 1));

// The same moves in a menu, for those who can't drag
const open = ref(false);
const anchor = ref();
const index = ref(0);
const openMenu = (i, event) => {
  index.value = i;
  anchor.value = event.currentTarget;
  open.value = true;
};
</script>

<template>
  <RioList reorderable label="Errands" class="list" @reorder="move">
    <RioListItem v-for="(stop, i) in stops" :key="stop" handle>
      {{ stop }}
      <template #trailing>
        <RioIconButton
          label="Move"
          variant="standard"
          aria-haspopup="menu"
          @click="openMenu(i, $event)"
        >
          <RioIcon :icon="{ type: 'svg', path: mdiDotsVertical }" />
        </RioIconButton>
      </template>
    </RioListItem>
  </RioList>

  <RioMenu v-model:open="open" :anchor="anchor" label="Move">
    <RioMenuItem :disabled="index === 0" @click="move({ from: index, to: index - 1 })">
      Move up
    </RioMenuItem>
    <RioMenuItem
      :disabled="index === stops.length - 1"
      @click="move({ from: index, to: index + 1 })"
    >
      Move down
    </RioMenuItem>
  </RioMenu>
</template>

<style scoped>
.list {
  inline-size: min(360px, 100%);
}
</style>
