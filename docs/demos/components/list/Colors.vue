<script setup>
import { RioList, RioListItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const toppings = ref(['cheese', 'olive', 'chili']);
</script>

<template>
  <RioList v-model="toppings" selection="multiple" color="tertiary" label="Toppings" class="list">
    <RioListItem value="cheese">Cheese</RioListItem>
    <RioListItem value="olive">Olive</RioListItem>
    <RioListItem value="basil">Basil</RioListItem>
    <!-- Its own color comes before the list's. -->
    <RioListItem value="chili" color="error">Chili</RioListItem>
  </RioList>
</template>

<style scoped>
.list {
  inline-size: min(360px, 100%);
}
</style>
