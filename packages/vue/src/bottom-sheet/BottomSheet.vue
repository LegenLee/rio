<script setup lang="ts">
import {
  attachBottomSheet,
  bottomSheetDefaults,
  createBottomSheet,
  type BottomSheetDetent,
  type BottomSheetDomHandle,
  type BottomSheetLayout,
  type BottomSheetProps,
  type SheetMessages,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/sheet.css';
import { getCurrentInstance, ref, shallowRef, useId, useTemplateRef, watch } from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import { innerButtonProps } from '../icon-button/inner-button';
import RioIcon from '../icon/Icon.vue';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import { useShownWhileOpen } from '../overlay/shown';
import { useAttached } from '../attach/attach';
import type { ElementAttrs } from '../attrs/attrs';

interface Props extends Omit<BottomSheetProps, 'open' | 'detent'> {
  /** The sheet's title, in a row of its own below the drag handle, which names the sheet */
  headline?: string;
  /** A language tag, for the buttons' names. Without it, the one provided, or the page's. */
  locale?: string;
  /** Replaces the sheet's own words: its name, and the buttons'. */
  messages?: Partial<SheetMessages>;
}

// No defaults here: core fills them in. `dragHandle` stays undefined when absent, which means
// shown, where Vue would make an absent boolean false.
const {
  modal,
  label,
  dragHandle = undefined,
  previewHeight,
  headline,
  locale,
  messages,
} = defineProps<Props & /* @vue-ignore */ ElementAttrs>();
/** Whether the sheet is shown, with `v-model:open`. */
const open = defineModel<boolean>('open', { default: bottomSheetDefaults.open });
/**
 * The height it is at, and closed, the one it opens at, with `v-model:detent`. Without a value, its
 * lower one.
 */
const detent = defineModel<BottomSheetDetent | undefined>('detent');
const slots = defineSlots<{
  /** The content, which scrolls when it doesn't fit */
  default?: () => unknown;
  /**
   * The app's own row in place of the headline's, as an app bar of its own. `collapse` takes a
   * standard sheet back to its preview, as the collapse button does where it would show
   * (`collapsible`): at its full height (`fullHeight`), with its preview to go back to.
   */
  bar?: (props: { fullHeight: boolean; collapsible: boolean; collapse: () => void }) => unknown;
  /** The collapse button's icon, in place of the one the app registered (`collapse-sheet`) */
  'collapse-icon'?: () => unknown;
}>();

const text = useMessages(
  'sheet',
  useLocale(() => locale),
  () => messages,
);

const id = useId();
const instance = getCurrentInstance()!;
// Read from the props the app wrote, as `defineModel` reads them: unbound, the model's value is
// the sheet's own, and tells nothing. By the prop alone, not by `defineModel`'s test of the prop
// and its event, so the sheet opens at a prop given alone, as a prop alone sets a model's state.
// The attach starts the height over as the sheet opens, where setting the model back would
// report `undefined` first.
/**
 * Whether the height is the sheet's own, as the app gives no `detent`, bound or not: it opens at
 * its lower one each time.
 */
const ownDetent = () => !(instance.vnode.props && 'detent' in instance.vnode.props);
/** What `attachBottomSheet` measured */
const layout = shallowRef<BottomSheetLayout>();
/** Whether the content is scrolled from its top */
const scrolled = ref(false);
/** A modal sheet's parts render from opening until the closing motion ends. */
const content = useShownWhileOpen(() => open.value);
const sheet = createBottomSheet({
  // `satisfies` fails the build if a prop added to BottomSheetProps is missing here.
  props: () =>
    ({
      open: open.value,
      detent: detent.value,
      modal,
      label,
      dragHandle,
      previewHeight,
    }) satisfies Record<keyof BottomSheetProps, unknown>,
  content: () => ({ headline: !!headline, bar: !!slots.bar }),
  messages: () => text.value,
  id,
  layout: () => layout.value,
  scrolled: () => scrolled.value,
  onDetentChange: (next) => (detent.value = next),
  onOpenChange: (next) => (open.value = next),
  shown: content.shown,
});

const root = useTemplateRef<HTMLElement>('root');
// A modal sheet is a `<dialog>`, a new element as `modal` changes, which takes over from the one
// before.
const handle = useAttached(
  root,
  (element, before: BottomSheetDomHandle | undefined) => {
    const dom = attachBottomSheet(element, {
      onOpenChange: (next) => (open.value = next),
      onDetentChange: (next) => (detent.value = next),
      onLayoutChange: (next) => (layout.value = next),
      onScrolledChange: (next) => (scrolled.value = next),
      onClosed: content.closed,
      detent: sheet.detent,
      asked: () => detent.value,
      ownDetent,
      dragHandle: sheet.showsHandle,
      previewHeight: () => previewHeight,
      from: before,
    });
    dom.sync(open.value);
    return dom;
  },
  // The content may have changed, and with it the sheet's height.
  { afterRender: (dom) => dom.update() },
);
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
    <div v-if="sheet.showsContent()" v-bind="sheet.parts.surface()">
      <div v-if="sheet.showsHeader()" v-bind="sheet.parts.header()">
        <button v-bind="sheet.parts.handle()" @click="sheet.handleHandleClick" />
      </div>
      <div v-if="sheet.showsBar()" v-bind="sheet.parts.bar()">
        <div v-if="sheet.showsCollapse()" v-bind="sheet.parts.collapse()">
          <IconButton
            v-bind="innerButtonProps(sheet.collapseButton())"
            @click="sheet.handleCollapse"
          >
            <slot name="collapse-icon"><RioIcon :alias="sheet.collapseButton().icon" /></slot>
          </IconButton>
        </div>
        <h2 v-if="sheet.showsHeadline()" v-bind="sheet.parts.headline()">{{ headline }}</h2>
      </div>
      <div v-if="sheet.showsCustomBar()" v-bind="sheet.parts.customBar()">
        <slot
          name="bar"
          :fullHeight="sheet.fullHeight()"
          :collapsible="sheet.collapsible()"
          :collapse="sheet.handleCollapse"
        />
      </div>
      <div v-bind="sheet.parts.content()"><slot /></div>
    </div>
  </component>
</template>
