<script setup lang="ts">
import {
  attachSnackbarHost,
  createSnackbarHost,
  createSnackbarQueue,
  mergePartAttrs,
  type SnackbarClearance,
  type SnackbarEntry,
  type SnackbarHostProps,
  type SnackbarMessages,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/snackbar.css';
import {
  computed,
  onBeforeUnmount,
  provide,
  ref,
  useTemplateRef,
  watch,
  type ComponentPublicInstance,
} from 'vue';
import { keepPresses } from '../overlay/presses';
import Snackbar from './Snackbar.vue';
import { snackbarKey, type SnackbarController } from './snackbar';
import { useRestAttrs, type ElementAttrs } from '../attrs/attrs';
import { useAttached } from '../attach/attach';

interface Props extends Omit<SnackbarHostProps, 'anchor'> {
  /**
   * What else the snackbar keeps clear of, besides Rio's FABs, toolbars, and navigation bars: an
   * element, a component's template ref, or a selector for some.
   */
  anchor?: string | Element | ComponentPublicInstance | null;
  /** A language tag, for the close button's name. Without it, the one provided, or the page's. */
  locale?: string;
  /** Replaces the close button's name. */
  messages?: Partial<SnackbarMessages>;
}

// The app's attributes, as a class, go to the element that holds the snackbar.
defineOptions({ inheritAttrs: false });

// No defaults here: core fills them in.
const { align, offset, anchor, shortcut, locale, messages } = defineProps<
  Props & /* @vue-ignore */ ElementAttrs
>();
defineSlots<{
  /** The app's content: `useSnackbar()` inside it shows snackbars here. */
  default?: () => unknown;
  /**
   * The snackbar, in place of a `RioSnackbar` with the request's message and buttons: a
   * `RioSnackbar` of the app's own, with `action` and `dismiss` on its buttons.
   */
  snackbar?: (props: {
    snackbar: SnackbarEntry;
    /** Ends the snackbar with its action. */
    action: () => void;
    /** Ends the snackbar, dismissed. */
    dismiss: () => void;
  }) => unknown;
}>();

/** How far the snackbar is moved to clear what stays put on the screen, as core reports it */
const clearance = ref<SnackbarClearance>({ lift: 0, start: 0, end: 0 });
/** What the status region holds, as core gives it */
const announcement = ref('');
const host = createSnackbarHost({
  // `satisfies` fails the build if a prop added to SnackbarHostProps is missing here.
  props: () =>
    ({
      align,
      offset,
      // A component's template ref stands for its root element.
      anchor: anchor && typeof anchor === 'object' && '$el' in anchor ? anchor.$el : anchor,
      shortcut,
    }) satisfies Record<keyof SnackbarHostProps, unknown>,
  clearance: () => clearance.value,
});

// The queue changes outside Vue: counting its changes tells the render and `sync` when.
const changes = ref(0);
const queue = createSnackbarQueue({ onChange: () => changes.value++ });
const current = computed(() => {
  void changes.value;
  return queue.current();
});

const action = () => queue.end('action');
const dismiss = () => queue.end('dismissed');
const controller: SnackbarController = { show: queue.show, dismiss };
provide(snackbarKey, controller);
// For the component that renders the host, which `useSnackbar()` can't reach: a template ref.
// Its members' docs are `SnackbarController`'s.
defineExpose(controller);

const root = useTemplateRef<HTMLElement>('root');
const handle = useAttached(
  root,
  (element) => {
    const dom = attachSnackbarHost(element, {
      queue,
      placement: host.placement,
      onClearanceChange: (next) => (clearance.value = next),
      onAnnouncementChange: (message) => (announcement.value = message),
      shortcut: () => shortcut,
    });
    dom.sync();
    return dom;
  },
  // The snackbar, `offset`, or `anchor` may have changed, and with them its place.
  { afterRender: (dom) => dom.update() },
);
// After the render, so the snackbar holds the one it shows.
watch(changes, () => handle()?.sync(), { flush: 'post' });
onBeforeUnmount(() => queue.clear());
const rest = useRestAttrs();
</script>

<template>
  <slot />
  <div v-bind="host.parts.live()">{{ announcement }}</div>
  <div
    ref="root"
    v-bind="mergePartAttrs(rest, host.parts.root())"
    :class="$attrs.class"
    :style="$attrs.style"
    v-on="keepPresses"
  >
    <template v-if="current">
      <slot name="snackbar" :snackbar="current" :action="action" :dismiss="dismiss">
        <Snackbar
          :key="current.id"
          :message="current.message"
          :action="current.action"
          :dismissible="current.dismissible"
          :action-on-new-line="current.actionOnNewLine"
          :locale="locale"
          :messages="messages"
          @action="action"
          @dismiss="dismiss"
        />
      </slot>
    </template>
  </div>
</template>
