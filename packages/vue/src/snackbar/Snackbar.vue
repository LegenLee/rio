<script setup lang="ts">
import { createSnackbar, type SnackbarMessages, type SnackbarProps } from '@rio-m3e/core';
import '@rio-m3e/styles/snackbar.css';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import { innerButtonProps } from '../icon-button/inner-button';
import RioIcon from '../icon/Icon.vue';
import { useLocale, useMessages } from '../locale/locale';

interface Props extends SnackbarProps {
  /** The message. The default slot takes richer content instead. */
  message?: string;
  /** A language tag, for the close button's name. Without it, the one provided, or the page's. */
  locale?: string;
  /** Replaces the close button's name. */
  messages?: Partial<SnackbarMessages>;
}

// No defaults here: core fills them in.
const { action, dismissible, actionOnNewLine, message, locale, messages } = defineProps<Props>();
const emit = defineEmits<{
  /** The action's button was pressed. */
  action: [];
  /** The close button was pressed. */
  dismiss: [];
}>();
defineSlots<{
  /** The message, in place of the `message` prop */
  default?: () => unknown;
  /** The close button's icon, in place of the one the app registered (`close`) */
  'close-icon'?: () => unknown;
}>();

const text = useMessages(
  'snackbar',
  useLocale(() => locale),
  () => messages,
);

const snackbar = createSnackbar({
  // `satisfies` fails the build if a prop added to SnackbarProps is missing here.
  props: () =>
    ({ action, dismissible, actionOnNewLine }) satisfies Record<keyof SnackbarProps, unknown>,
  messages: () => text.value,
});
</script>

<template>
  <div v-bind="snackbar.parts.root()">
    <div v-bind="snackbar.parts.supportingText()">
      <slot>{{ message }}</slot>
    </div>
    <div v-if="snackbar.showsActions()" v-bind="snackbar.parts.actions()">
      <Button
        v-if="snackbar.showsAction()"
        :variant="snackbar.actionButton().variant"
        @click="emit('action')"
      >
        {{ snackbar.actionButton().label }}
      </Button>
      <IconButton
        v-if="snackbar.showsDismiss()"
        v-bind="innerButtonProps(snackbar.closeButton())"
        @click="emit('dismiss')"
      >
        <slot name="close-icon"><RioIcon :alias="snackbar.closeButton().icon" /></slot>
      </IconButton>
    </div>
  </div>
</template>
