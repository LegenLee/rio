<script lang="ts">
export const width = 440;
</script>

<script setup lang="ts">
import { RioCheckbox, RioSideSheet } from '@rio-m3e/vue';
import { reactive, ref } from 'vue';

const open = ref(true);
const brands = reactive({ Aurora: true, Brightwave: false, Cobalt: true });
</script>

<template>
  <div class="window across">
    <div class="lines"><i v-for="n in 9" :key="n" /></div>
    <RioSideSheet v-model:open="open" headline="Filters">
      <label v-for="(_, brand) in brands" :key="brand" class="option">
        <RioCheckbox v-model="brands[brand]" />{{ brand }}
      </label>
    </RioSideSheet>
  </div>
</template>
