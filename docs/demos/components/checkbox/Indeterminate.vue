<script setup>
import { RioCheckbox } from '@rio-m3e/vue';
import { computed, reactive } from 'vue';

const toppings = reactive({ Cheese: true, Olives: false, Basil: true });
const names = Object.keys(toppings);
const all = computed(() => names.every((name) => toppings[name]));
const some = computed(() => names.some((name) => toppings[name]));
const setAll = (next) => names.forEach((name) => (toppings[name] = next));
</script>

<template>
  <div class="list">
    <label class="option">
      <RioCheckbox
        :model-value="all"
        :indeterminate="some && !all"
        @update:model-value="setAll"
      />All toppings
    </label>
    <div class="list children">
      <label v-for="name in names" :key="name" class="option">
        <RioCheckbox v-model="toppings[name]" />{{ name }}
      </label>
    </div>
  </div>
</template>

<style scoped>
.list {
  display: grid;
}

.children {
  padding-inline-start: 32px;
}

.option {
  display: inline-flex;
  align-items: center;
}
</style>
