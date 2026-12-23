<script setup>
import { RioButton, RioDatePicker } from '@rio-m3e/vue';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';

const { t, locale } = useI18n();
const date = ref();
</script>

<template>
  <RioDatePicker v-model="date" :label="t('departure')" />

  <RioButton @click="locale = 'en'">English</RioButton>
  <RioButton @click="locale = 'ko'">한국어</RioButton>
  <RioButton @click="locale = 'ja'">日本語</RioButton>
</template>
