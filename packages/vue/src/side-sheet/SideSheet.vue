<script setup lang="ts">
import {
  attachSideSheet,
  createSideSheet,
  sideSheetDefaults,
  type SheetMessages,
  type SideSheetDomHandle,
  type SideSheetProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/sheet.css';
import { useId, useTemplateRef, watch } from 'vue';
import { useAttached } from '../attach/attach';
import IconButton from '../icon-button/IconButton.vue';
import { innerButtonProps } from '../icon-button/inner-button';
import RioIcon from '../icon/Icon.vue';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import type { ElementAttrs } from '../attrs/attrs';
import { useShownWhileOpen } from '../overlay/shown';

interface Props extends Omit<SideSheetProps, 'open'> {
  /** Names the sheet. Without it, give the sheet an `aria-label`. */
  headline?: string;
  /** A language tag, for the buttons' names. Without it, the one provided, or the page's. */
  locale?: string;
  /** Replaces the sheet's own words: its name, and the buttons'. */
  messages?: Partial<SheetMessages>;
}

// No defaults here: core fills them in.
const { modal, side, backButton, headline, locale, messages } = defineProps<
  Props & /* @vue-ignore */ ElementAttrs
>();
/** Whether the sheet is shown, with `v-model:open`. */
const open = defineModel<boolean>('open', { default: sideSheetDefaults.open });
const emit = defineEmits<{
  /** The back button was pressed, as to go to the sheet's step before. */
  back: [event: MouseEvent];
}>();
const slots = defineSlots<{
  /** The content, which scrolls when it doesn't fit */
  default?: () => unknown;
  /** Buttons below the content, as Save and Cancel */
  actions?: () => unknown;
  /** The back button's icon, in place of the one the app registered (`back`) */
  'back-icon'?: () => unknown;
  /** The close button's icon, in place of the one the app registered (`close`) */
  'close-icon'?: () => unknown;
}>();

const text = useMessages(
  'sheet',
  useLocale(() => locale),
  () => messages,
);

const id = useId();
/** A modal sheet's panel renders from opening until the closing motion ends. */
const panel = useShownWhileOpen(() => open.value);
const sheet = createSideSheet({
  // `satisfies` fails the build if a prop added to SideSheetProps is missing here.
  props: () =>
    ({ open: open.value, modal, side, backButton }) satisfies Record<keyof SideSheetProps, unknown>,
  content: () => ({ headline: !!headline, actions: !!slots.actions }),
  messages: () => text.value,
  id,
  onOpenChange: (next) => (open.value = next),
  shown: panel.shown,
});

const root = useTemplateRef<HTMLElement>('root');
// A modal sheet is a `<dialog>`, a new element as `modal` changes, which takes over from the one
// before.
const handle = useAttached(root, (element, before: SideSheetDomHandle | undefined) => {
  const dom = attachSideSheet(element, {
    onOpenChange: (next) => (open.value = next),
    onClosed: panel.closed,
    from: before,
  });
  dom.sync(open.value);
  return dom;
});
// After the render, so the content is there when the sheet opens.
watch(open, (next) => handle()?.sync(next), { flush: 'post' });
</script>

<template>
  <component
    :is="sheet.modal() ? 'dialog' : 'div'"
    ref="root"
    v-bind="sheet.parts.root()"
    v-on="sheet.modal() ? keepPresses : {}"
  >
    <div v-if="sheet.showsPanel()" v-bind="sheet.parts.panel()">
      <div v-bind="sheet.parts.header()">
        <div v-if="sheet.showsBack()" v-bind="sheet.parts.back()">
          <IconButton v-bind="innerButtonProps(sheet.backButton())" @click="emit('back', $event)">
            <slot name="back-icon"><RioIcon :alias="sheet.backButton().icon" /></slot>
          </IconButton>
        </div>
        <h2 v-if="sheet.showsHeadline()" v-bind="sheet.parts.headline()">{{ headline }}</h2>
        <div v-bind="sheet.parts.close()">
          <IconButton v-bind="innerButtonProps(sheet.closeButton())" @click="sheet.handleClose">
            <slot name="close-icon"><RioIcon :alias="sheet.closeButton().icon" /></slot>
          </IconButton>
        </div>
      </div>
      <div v-bind="sheet.parts.content()"><slot /></div>
      <div v-if="sheet.showsActions()" v-bind="sheet.parts.actions()">
        <slot name="actions" />
      </div>
    </div>
  </component>
</template>
