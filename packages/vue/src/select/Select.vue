<script setup lang="ts" generic="T extends SelectSelected">
import {
  attachSelect,
  createSelect,
  mergePartAttrs,
  SELECT_ICON,
  selectDefaults,
  type SelectProps,
  type SelectSelected,
  type SelectValue,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/anchored-position.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/menu.css';
import '@rio-m3e/styles/select.css';
import '@rio-m3e/styles/text-field.css';
import { provide, shallowRef, useAttrs, useId, useTemplateRef, watch } from 'vue';
import { keepPresses } from '../overlay/presses';
import { type ModelModifiers, useValueModel } from '../model/model';
import AfterOptions from './AfterOptions.vue';
import { selectKey, type SelectOptionEntry } from './context';
import RioIcon from '../icon/Icon.vue';
import { useRestAttrs, type ElementAttrs } from '../attrs/attrs';
import { useFieldset } from '../fieldset/fieldset';
import { useRegistry } from '../registry/registry';
import { useAttached } from '../attach/attach';

export interface Props<T extends SelectSelected> extends Omit<SelectProps, 'selected' | 'open'> {
  /** The selected value, or with `multiple`, the selected values, with `v-model`. */
  modelValue?: T;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
}

// `class` and `style` dress the whole select; every other attribute, such as `id` or
// `aria-label`, and every listener belongs to the field, the `combobox`.
defineOptions({ inheritAttrs: false });

// No defaults here: core fills them in.
const {
  variant,
  baselineField,
  label,
  multiple,
  supportingText,
  error,
  errorText,
  reserveSpace,
  color,
  density,
  required,
  disabled,
  softDisabled,
  name,
  autocomplete,
  menuVariant,
  instant,
  modelValue,
} = defineProps<Props<T> & /* @vue-ignore */ ElementAttrs>();
defineEmits<{ 'update:modelValue': [value: T] }>();
const model = useValueModel(() => modelValue);
/** Whether the list is open, with `v-model:open`. The select keeps it when it isn't bound. */
const open = defineModel<boolean>('open', { default: selectDefaults.open });
const slots = defineSlots<{
  /** `RioSelectOption`s. Give each its `label` for the field to show it in a server render. */
  default?: () => unknown;
  /** An icon before the selection */
  'leading-icon'?: () => unknown;
  /**
   * The dropdown arrow, such as arrow_drop_down. It turns over while the list is open. Without one,
   * the `dropdown` icon registered with `createRio`.
   */
  'dropdown-icon'?: () => unknown;
  /**
   * The selection as the field shows it, in place of the selected options' labels separated by
   * commas. `labels` are in the order of the options.
   */
  value?: (props: { selected: SelectValue[]; labels: string[] }) => unknown;
}>();

const entries = useRegistry<SelectOptionEntry>((entry) => entry.element());
/** The options' labels as rendered, from `attachSelect`, for those without a `label` */
const rendered = shallowRef<ReadonlyMap<HTMLElement, string>>(new Map());
/** The options, in the order they appear once rendered */
const options = () =>
  entries.ordered().map((entry) => {
    const element = entry.element();
    return {
      value: entry.value(),
      label: entry.label() ?? (element && rendered.value.get(element)) ?? '',
    };
  });

const id = useId();
const attrs = useAttrs();
const rest = useRestAttrs();
const root = useTemplateRef<HTMLElement>('root');
const field = useTemplateRef<HTMLElement>('field');
const fieldset = useFieldset(root, {
  element: () => field.value,
  attrs: () => mergePartAttrs(rest.value, select.parts.field()),
});
const select = createSelect({
  // `satisfies` fails the build if a prop added to SelectProps is missing here.
  props: () =>
    ({
      variant,
      baselineField,
      label,
      multiple,
      selected: model.value,
      open: open.value,
      supportingText,
      error,
      errorText,
      reserveSpace,
      color,
      density,
      required,
      disabled,
      softDisabled,
      name,
      autocomplete,
      menuVariant,
      instant,
    }) satisfies Record<keyof SelectProps, unknown>,
  options,
  content: () => ({ leadingIcon: !!slots['leading-icon'] }),
  id,
  // The app's own id stays the field's, for an aria-labelledby of its own.
  appId: () => (typeof attrs.id === 'string' ? attrs.id : undefined),
  appName: () => ({
    label: typeof attrs['aria-label'] === 'string' ? attrs['aria-label'] : undefined,
    labelledBy: typeof attrs['aria-labelledby'] === 'string' ? attrs['aria-labelledby'] : undefined,
  }),
  fieldsetDisabled: fieldset.disabled,
  // Made of the options' values, which are the app's: a value, or a list with `multiple`.
  onChange: (next) => (model.value = next as T),
  onOpenChange: (next) => (open.value = next),
});

provide(selectKey, {
  isSelected: select.isSelected,
  choose: select.choose,
  register: entries.register,
});

const container = useTemplateRef<HTMLElement>('container');
const listbox = useTemplateRef<HTMLElement>('listbox');
const native = useTemplateRef<HTMLSelectElement>('native');
const handle = useAttached(
  container,
  (element) => {
    const dom = attachSelect(
      { container: element, field: field.value!, listbox: listbox.value!, native: native.value! },
      {
        blocked: select.blocked,
        selected: () => select.selectedValues().map(select.nativeValue),
        onOpenChange: select.setOpen,
        onNativeChange: select.nativeChanged,
        onLabelsChange: (labels) => (rendered.value = labels),
      },
    );
    dom.sync(open.value);
    return dom;
  },
  { afterRender: (dom) => dom.update() },
);
// After the render, so options that came with the change can take the focus.
watch(
  () => open.value,
  (next) => handle()?.sync(next),
  { flush: 'post' },
);
</script>

<!-- The list comes first, so its options register their labels before the field shows them, in a
     server render as in the page: what shows their labels renders in `AfterOptions`. -->
<template>
  <div ref="root" v-bind="select.parts.root()" :class="$attrs.class" :style="$attrs.style">
    <div ref="listbox" v-bind="select.parts.listbox()" v-on="keepPresses">
      <slot />
    </div>
    <div v-bind="select.parts.frame()">
      <span v-if="select.showsOutline()" v-bind="select.parts.outline()">
        <span v-bind="select.parts.outlineStart()" />
        <span v-bind="select.parts.outlineNotch()">{{ select.labelText() }}</span>
        <span v-bind="select.parts.outlineEnd()" />
      </span>
      <span v-if="select.showsLabel()" v-bind="select.parts.label()">{{ select.labelText() }}</span>
      <div ref="container" v-bind="select.parts.container()">
        <span v-if="select.showsLeadingIcon()" v-bind="select.parts.leadingIcon()">
          <slot name="leading-icon" />
        </span>
        <div v-bind="select.parts.content()">
          <div ref="field" v-bind="mergePartAttrs(rest, select.parts.field())">
            <span v-bind="select.parts.value()"
              ><AfterOptions
                ><slot
                  name="value"
                  :selected="select.selectedValues()"
                  :labels="select.selectedLabels()"
                  >{{ select.valueText() }}</slot
                ></AfterOptions
              ></span
            >
            <span v-bind="select.parts.sizer()">
              <AfterOptions>
                <span v-for="(text, index) in select.sizerTexts()" :key="index">{{ text }}</span>
              </AfterOptions>
            </span>
          </div>
        </div>
        <span v-bind="select.parts.arrow()"
          ><slot name="dropdown-icon"><RioIcon :alias="SELECT_ICON.dropdown" /></slot
        ></span>
        <select ref="native" v-bind="select.parts.native()">
          <option v-if="!select.multiple()" value="" />
          <AfterOptions>
            <!-- `selected`, which a server render writes as the attribute, so it submits the
                 selection before the page runs -->
            <option
              v-for="option in options()"
              :key="select.nativeValue(option.value)"
              :value="select.nativeValue(option.value)"
              :selected="select.isSelected(option.value)"
            >
              {{ option.label }}
            </option>
          </AfterOptions>
        </select>
      </div>
    </div>
    <div v-if="select.showsSupporting()" v-bind="select.parts.supporting()">
      <!-- A new element for the error text, so it arrives with its alert role. -->
      <span
        v-if="select.showsSupportingText()"
        :key="select.showsErrorText() ? 'error' : 'supporting'"
        v-bind="select.parts.supportingText()"
        >{{ select.supportingTextNow() }}</span
      >
    </div>
  </div>
</template>
