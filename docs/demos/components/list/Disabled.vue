<script setup>
import { RioList, RioListItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const seat = ref('window');
</script>

<template>
  <RioList v-model="seat" selection="single" label="Seat" class="list">
    <RioListItem value="window">Window</RioListItem>
    <RioListItem value="middle">Middle</RioListItem>
    <RioListItem value="aisle" disabled>
      Aisle
      <template #supporting>Sold out</template>
    </RioListItem>
  </RioList>
</template>

<style scoped>
.list {
  inline-size: min(360px, 100%);
}
</style>
