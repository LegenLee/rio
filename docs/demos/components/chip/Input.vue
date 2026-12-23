<script setup>
import { mdiAccount } from '@mdi/js';
import { RioButton, RioChipSet, RioIcon, RioInputChip } from '@rio-m3e/vue';
import { ref } from 'vue';

const allPeople = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing'];
const allTags = ['Design', 'Research'];
const people = ref(allPeople);
const tags = ref(allTags);
const opened = ref('');
const without = (list, name) => list.filter((each) => each !== name);
const reset = () => {
  people.value = allPeople;
  tags.value = allTags;
  opened.value = '';
};
</script>

<template>
  <RioChipSet aria-label="Recipients">
    <RioInputChip
      v-for="name in people"
      :key="name"
      @click="opened = name"
      @remove="people = without(people, name)"
    >
      <template #icon>
        <RioIcon :icon="{ type: 'svg', path: mdiAccount }" />
      </template>
      {{ name }}
    </RioInputChip>
  </RioChipSet>

  <!-- Nothing but removing: a press anywhere on the chip removes it. -->
  <RioChipSet aria-label="Tags">
    <RioInputChip v-for="tag in tags" :key="tag" remove-only @remove="tags = without(tags, tag)">
      {{ tag }}
    </RioInputChip>
  </RioChipSet>
  <span v-if="opened">Opened {{ opened }}</span>
  <RioButton variant="text" @click="reset">Reset</RioButton>
</template>
