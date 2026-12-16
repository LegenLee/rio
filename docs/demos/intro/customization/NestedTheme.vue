<script setup>
import { RioButton, RioThemeProvider } from '@rio-m3e/vue';
</script>

<template>
  <RioButton>Click me!</RioButton>

  <RioThemeProvider :theme="{ sourceColor: '#99f6e4' }">
    <RioButton>Different color!</RioButton>
  </RioThemeProvider>
</template>
