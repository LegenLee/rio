<script setup lang="ts">
import {
  attachSearch,
  createSearch,
  mergePartAttrs,
  searchDefaults,
  type SearchDomHandle,
  type SearchMessages,
  type SearchProps,
  type SearchPlace,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/search.css';
import {
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  shallowRef,
  useId,
  useTemplateRef,
  watch,
} from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import { useComposingInput } from '../ime/composing';
import RioIcon from '../icon/Icon.vue';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import type { FieldAttrs } from '../attrs/attrs';

// `class` and `style` dress the whole search; every other attribute, such as `name` or
// `autocomplete`, and every listener belongs to the view's input.
defineOptions({ inheritAttrs: false });

interface Props extends Omit<SearchProps, 'open' | 'value'> {
  /**
   * A language tag, for the hinted text and the buttons. Without it, the one provided, or the
   * page's.
   */
  locale?: string;
  /** Replaces the hinted text's default, the buttons' names, and what the status announces. */
  messages?: Partial<SearchMessages>;
}

// No defaults here: core fills them in.
const { placeholder, layout, disabled, locale, messages } = defineProps<
  Props & /* @vue-ignore */ FieldAttrs
>();
/** The query, with `v-model` */
const model = defineModel<string>({ default: searchDefaults.value });
/** Whether the search view is open, with `v-model:open` */
const open = defineModel<boolean>('open', { default: searchDefaults.open });
const emit = defineEmits<{
  /** The query is submitted, with Enter or the keyboard's search key. */
  search: [value: string];
}>();
const slots = defineSlots<{
  /** The suggestions or results, as a `RioList`, shown in the view */
  default?: () => unknown;
  /**
   * Before the hinted text in the bar: a search icon by default (`search`), or an icon button,
   * such as a menu button. The view shows a back button there.
   */
  leading?: () => unknown;
  /**
   * Up to two icon buttons, or one and an avatar, after the text, in the bar and in the view.
   * `open` tells which.
   */
  trailing?: (props: { open: boolean }) => unknown;
  /** The view's back button's icon, in place of the one the app registered (`back`) */
  'back-icon'?: () => unknown;
  /** The view's clear button's icon, in place of the one the app registered (`close`) */
  'clear-icon'?: () => unknown;
}>();

const text = useMessages(
  'search',
  useLocale(() => locale),
  () => messages,
);

const id = useId();
const compact = ref(false);
const results = ref(false);
const announcing = ref(false);
/** Where a docked view goes, as `attachSearch` reports it */
const place = shallowRef<SearchPlace>();
const search = createSearch({
  // `satisfies` fails the build if a prop added to SearchProps is missing here.
  props: () =>
    ({
      open: open.value,
      value: model.value,
      placeholder,
      layout,
      disabled,
    }) satisfies Record<keyof SearchProps, unknown>,
  content: () => ({ leading: !!slots.leading, trailing: !!slots.trailing }),
  messages: () => text.value,
  id,
  compact: () => compact.value,
  results: () => results.value,
  announcing: () => announcing.value,
  place: () => place.value,
  onOpenChange: (next) => (open.value = next),
  onChange: (next) => (model.value = next),
  onSearch: (value) => emit('search', value),
});

// The query follows the text as an IME composes it, where `v-model` alone would wait.
const { onComposition, onInput } = useComposingInput((next) => (model.value = String(next)));

const bar = useTemplateRef<HTMLElement>('bar');
const field = useTemplateRef<HTMLElement>('field');
const view = useTemplateRef<HTMLDialogElement>('view');
const input = useTemplateRef<HTMLInputElement>('input');
const list = useTemplateRef<HTMLElement>('results');
let handle: SearchDomHandle | undefined;
onMounted(() => {
  handle = attachSearch(
    {
      bar: bar.value!,
      field: field.value!,
      view: view.value!,
      input: input.value!,
      results: list.value!,
    },
    {
      onOpenChange: (next) => (open.value = next),
      onResultsChange: (next) => (results.value = next),
      onAnnounceChange: (next) => (announcing.value = next),
      onCompactChange: (next) => (compact.value = next),
      onPlaceChange: (next) => (place.value = next),
    },
  );
  handle.sync(open.value);
});
// After the render, so the view is laid out as it opens.
watch(open, (next) => handle?.sync(next), { flush: 'post' });
// The bar may have moved or changed size.
onUpdated(() => handle?.update());
onBeforeUnmount(() => handle?.detach());

const clear = () => {
  search.clear();
  handle?.focusInput();
};
</script>

<template>
  <div v-bind="search.parts.root()" :class="$attrs.class" :style="$attrs.style">
    <div ref="bar" v-bind="search.parts.bar()">
      <div v-bind="search.parts.leading()">
        <slot name="leading"><RioIcon alias="search" /></slot>
      </div>
      <button
        ref="field"
        v-bind="search.parts.field()"
        @click="search.handleFieldClick"
        @keydown="search.handleFieldKeydown"
      >
        <span v-bind="search.parts.text()">{{ search.fieldText() }}</span>
      </button>
      <div v-if="search.showsTrailing()" v-bind="search.parts.trailing()">
        <slot name="trailing" :open="false" />
      </div>
    </div>
    <dialog ref="view" v-bind="search.parts.view()" v-on="keepPresses">
      <div v-bind="search.parts.header()">
        <div v-bind="search.parts.back()">
          <IconButton
            :label="search.backButton().label"
            :variant="search.backButton().variant"
            @click="search.close"
          >
            <slot name="back-icon"><RioIcon :alias="search.backButton().icon" /></slot>
          </IconButton>
        </div>
        <form v-bind="search.parts.form()" @submit="search.handleSubmit">
          <!-- v-model, which keeps the input as it is while an IME composes, and onInput -->
          <input
            ref="input"
            v-model="model"
            @compositionstart="onComposition"
            @compositionend="onComposition"
            @input="onInput"
            v-bind="
              mergePartAttrs(
                { ...$attrs, class: undefined, style: undefined },
                search.parts.input(),
              )
            "
          />
        </form>
        <div v-if="search.showsClear()" v-bind="search.parts.clear()">
          <IconButton
            :label="search.clearButton().label"
            :variant="search.clearButton().variant"
            @click="clear"
          >
            <slot name="clear-icon"><RioIcon :alias="search.clearButton().icon" /></slot>
          </IconButton>
        </div>
        <div v-if="search.showsTrailing()" v-bind="search.parts.viewTrailing()">
          <slot name="trailing" :open="true" />
        </div>
      </div>
      <div ref="results" v-bind="search.parts.results()"><slot /></div>
      <div v-bind="search.parts.status()">{{ search.statusText() }}</div>
    </dialog>
  </div>
</template>
