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
import { computed, onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import RioIcon from '../icon/Icon.vue';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import type { ElementAttrs } from '../attrs/attrs';

interface Props extends Omit<SideSheetProps, 'open'> {
  /** Names the sheet. Without it, give the sheet an `aria-label`. */
  headline?: string;
  /** A language tag, for the buttons' names. Without it, the one provided, or the page's. */
  locale?: string;
  /** Replaces the sheet's own words: its name, and the buttons'. */
  messages?: Partial<SheetMessages>;
}

// No defaults here: core fills them in.
const { modal, backButton, headline, locale, messages } = defineProps<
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
const sheet = createSideSheet({
  // `satisfies` fails the build if a prop added to SideSheetProps is missing here.
  props: () =>
    ({ open: open.value, modal, backButton }) satisfies Record<keyof SideSheetProps, unknown>,
  content: () => ({ headline: !!headline, actions: !!slots.actions }),
  messages: () => text.value,
  ids: { headline: `${id}-headline` },
  onOpenChange: (next) => (open.value = next),
});

// A modal sheet's content renders from opening until the closing motion ends; a standard one's
// stays.
const shown = ref(open.value);
watch(open, (next) => {
  if (next) shown.value = true;
  // A standard sheet's content stays as it closes; turned modal, it is closed.
  else if (!sheet.modal()) shown.value = false;
});
const rendered = computed(() => !sheet.modal() || shown.value);

const root = useTemplateRef<HTMLElement>('root');
let handle: SideSheetDomHandle | undefined;
// A modal sheet is a `<dialog>`, a new element as `modal` changes.
watch(
  root,
  (element) => {
    const before = handle;
    handle = element
      ? attachSideSheet(element, {
          onOpenChange: (next) => (open.value = next),
          onClosed: () => {
            if (!open.value) shown.value = false;
          },
          from: before,
        })
      : undefined;
    before?.detach();
    handle?.sync(open.value);
  },
  { flush: 'post' },
);
// After the render, so the content is there when the sheet opens.
watch(open, (next) => handle?.sync(next), { flush: 'post' });
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <component
    :is="sheet.modal() ? 'dialog' : 'div'"
    ref="root"
    v-bind="sheet.parts.root()"
    v-on="sheet.modal() ? keepPresses : {}"
  >
    <div v-if="rendered" v-bind="sheet.parts.panel()">
      <div v-bind="sheet.parts.header()">
        <div v-if="sheet.showsBack()" v-bind="sheet.parts.back()">
          <IconButton :label="text.back" variant="standard" @click="emit('back', $event)">
            <slot name="back-icon"><RioIcon alias="back" /></slot>
          </IconButton>
        </div>
        <h2 v-if="sheet.showsHeadline()" v-bind="sheet.parts.headline()">{{ headline }}</h2>
        <div v-bind="sheet.parts.close()">
          <IconButton :label="text.close" variant="standard" @click="sheet.handleClose">
            <slot name="close-icon"><RioIcon alias="close" /></slot>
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
