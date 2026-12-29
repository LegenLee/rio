<script setup lang="ts">
import {
  attachSplitButtonMenuIcon,
  createSplitButton,
  SPLIT_BUTTON_ICON,
  splitButtonDefaults,
  type SplitButtonProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/base/target-size.css';
import '@rio-m3e/styles/base/touch-target.css';
import '@rio-m3e/styles/button.css';
import '@rio-m3e/styles/split-button.css';
import { useTemplateRef } from 'vue';
import { vRipple } from '../ripple/ripple';
import { vCornerMorph } from '../corner-morph/corner-morph';
import RioIcon from '../icon/Icon.vue';
import { useAttached } from '../attach/attach';
import { renderIndicator, type ButtonLoadingIndicator } from '../button/indicator';

// No defaults here: core fills them in.
const {
  menuLabel,
  label,
  variant,
  size,
  color,
  density,
  popup,
  disabled,
  softDisabled,
  loading,
  type,
  loadingIndicator,
} = defineProps<
  Omit<SplitButtonProps, 'open'> & {
    /**
     * What the leading button shows while it is loading: `RioCircularProgress`, or
     * `RioLoadingIndicator`, which the spec has for waits up to 5 seconds, at its icon's size and
     * in its label's color. Defaults to `RioCircularProgress`.
     */
    loadingIndicator?: ButtonLoadingIndicator;
  }
>();
/**
 * Whether what the trailing button opens is open, with `v-model:open`. The split button keeps it
 * when it isn't bound.
 */
const open = defineModel<boolean>('open', { default: splitButtonDefaults.open });
const emit = defineEmits<{
  /** A click on the leading button: none while it is disabled, soft-disabled, or loading */
  click: [event: MouseEvent];
}>();
const slots = defineSlots<{
  /** The leading button's label. Without it, give the split button a `label`. */
  default?: () => unknown;
  /** The leading button's icon. Hidden from assistive technology. */
  icon?: () => unknown;
  /**
   * The trailing button's icon: an expand icon pointing down, which turns when the menu opens.
   * Hidden from assistive technology; `menuLabel` names the button. Without one, the `menu` icon
   * registered with `createRio`.
   */
  'menu-icon'?: () => unknown;
}>();

const sb = createSplitButton({
  // `satisfies` fails the build if a prop added to SplitButtonProps is missing here.
  props: () =>
    ({
      menuLabel,
      label,
      variant,
      size,
      color,
      density,
      open: open.value,
      popup,
      disabled,
      softDisabled,
      loading,
      type,
    }) satisfies Record<keyof SplitButtonProps, unknown>,
  content: () => ({ icon: !!slots.icon, label: !!slots.default }),
  onClick: (event) => emit('click', event),
  onChange: (next) => (open.value = next),
});

const LoadingIndicator = () => renderIndicator(loadingIndicator, sb.indicator);

const leading = useTemplateRef<HTMLButtonElement>('leading');
const trailing = useTemplateRef<HTMLButtonElement>('trailing');
defineExpose({
  /** The leading button's element */
  leading,
  /**
   * The trailing button's element, which opens the menu: the menu's `anchor`, which the focus goes
   * back to as the menu closes
   */
  trailing,
});

useAttached(trailing, attachSplitButtonMenuIcon);
</script>

<template>
  <div v-bind="sb.parts.root()">
    <button
      ref="leading"
      v-ripple
      v-corner-morph
      v-bind="sb.parts.leading()"
      @click="sb.handleLeadingClick"
    >
      <span v-bind="sb.parts.touch()" />
      <span v-if="sb.showsLoading()" v-bind="sb.parts.loading()"><LoadingIndicator /></span>
      <span v-if="sb.showsIcon()" v-bind="sb.parts.icon()"><slot name="icon" /></span>
      <span v-if="sb.showsLabel()" v-bind="sb.parts.label()"><slot /></span>
    </button>
    <button
      ref="trailing"
      v-ripple
      v-corner-morph
      v-bind="sb.parts.trailing()"
      @click="sb.handleTrailingClick"
    >
      <span v-bind="sb.parts.touch()" />
      <span v-bind="sb.parts.menuIcon()"
        ><slot name="menu-icon"><RioIcon :alias="SPLIT_BUTTON_ICON.menu" /></slot
      ></span>
    </button>
  </div>
</template>
