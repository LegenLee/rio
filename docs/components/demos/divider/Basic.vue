<script setup lang="ts">
import { RioDivider } from '@rio-m3e/vue';
</script>

<template>
  <div class="column">
    <div class="row">Inbox</div>
    <!-- Full width -->
    <RioDivider />
    <div class="row">Starred</div>
    <!-- 16px in at the start, where the text starts -->
    <RioDivider inset="start" />
    <div class="row">Sent</div>
    <!-- 16px in at both ends -->
    <RioDivider inset="middle" />
    <div class="row">Drafts</div>
  </div>
</template>

<style scoped>
.column {
  inline-size: min(360px, 100%);
}

.row {
  padding: 12px 16px;
}
</style>
