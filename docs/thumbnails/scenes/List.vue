<script lang="ts">
export const width = 400;
</script>

<script setup lang="ts">
import { mdiChevronRight } from '@mdi/js';
import { RioIcon, RioList, RioListItem } from '@rio-m3e/vue';

const people = [
  { name: 'Ada Lovelace', note: 'Notes on the engine', color: 'primary' },
  { name: 'Grace Hopper', note: 'Compiler meeting', color: 'tertiary' },
  { name: 'Alan Turing', note: 'Draft of the paper', color: 'secondary' },
];
</script>

<template>
  <div class="window">
    <RioList label="People">
      <RioListItem v-for="person in people" :key="person.name" action>
        <template #leading>
          <span
            class="avatar"
            :style="{ background: `var(--rio-color-${person.color}-container)` }"
          >
            {{ person.name[0] }}
          </span>
        </template>
        {{ person.name }}
        <template #supporting>{{ person.note }}</template>
        <template #trailing><RioIcon :icon="{ type: 'svg', path: mdiChevronRight }" /></template>
      </RioListItem>
    </RioList>
  </div>
</template>

<style scoped>
.window {
  justify-content: center;
}

.avatar {
  display: grid;
  place-items: center;
  inline-size: 40px;
  block-size: 40px;
  border-radius: 50%;
  font: var(--rio-typescale-title-medium);
}
</style>
