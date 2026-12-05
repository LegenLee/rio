<script setup lang="ts">
import { RioSnackbar } from '@rio-m3e/vue';
</script>

<template>
  <!-- RioSnackbar alone, as the host draws it, here in the page's flow -->
  <div class="stack">
    <RioSnackbar message="Single-line snackbar" />
    <RioSnackbar message="Single-line snackbar with action" action="Action" />
    <RioSnackbar message="Two-line snackbar without action, its text running on" />
    <RioSnackbar message="Two-line snackbar with action, its text running on" action="Action" />
    <RioSnackbar
      message="Two-line snackbar with longer action"
      action="Longer action"
      action-on-new-line
    />
    <RioSnackbar message="Single-line snackbar with close" action="Action" dismissible />
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
  max-inline-size: 344px;
}
</style>
