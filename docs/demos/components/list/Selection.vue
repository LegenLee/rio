<script setup>
import { RioList, RioListItem } from '@rio-m3e/vue';
import { ref } from 'vue';

const size = ref('medium');
const toppings = ref(['cheese']);
</script>

<template>
  <div class="lists">
    <RioList v-model="size" selection="single" required label="Size">
      <RioListItem value="small">Small</RioListItem>
      <RioListItem value="medium">Medium</RioListItem>
      <RioListItem value="large">Large</RioListItem>
    </RioList>
    <RioList v-model="toppings" selection="multiple" label="Toppings">
      <RioListItem value="cheese">Cheese</RioListItem>
      <RioListItem value="olive">Olive</RioListItem>
      <RioListItem value="basil">Basil</RioListItem>
    </RioList>
  </div>
</template>

<style scoped>
.lists {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px;
  inline-size: 100%;
}
</style>
