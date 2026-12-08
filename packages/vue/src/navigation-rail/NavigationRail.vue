<script setup lang="ts" generic="T extends NavigationRailValue">
import {
  attachNavigationRail,
  createNavigationRail,
  navigationRailDefaults,
  type NavigationRailDomHandle,
  type NavigationRailMessages,
  type NavigationRailProps,
  type NavigationRailValue,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/navigation-rail.css';
import {
  nextTick,
  onBeforeUnmount,
  onBeforeUpdate,
  onMounted,
  onUpdated,
  provide,
  ref,
  useTemplateRef,
  watch,
} from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import RioIcon from '../icon/Icon.vue';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import { navigationRailKey } from './context';
import { type ModelModifiers, useValueModel } from '../model/model';

// `v-model` without an argument binds `modelValue`; core calls the same thing `active`.
export interface Props<T extends NavigationRailValue> extends Omit<
  NavigationRailProps,
  'active' | 'expanded'
> {
  /** The value of the active destination's item, with `v-model`. */
  modelValue?: T;
  /** A language tag, for the menu button's name and badges' counts. Without it, the one provided, or the page's. */
  locale?: string;
  /** Replaces the menu button's name, the modal's, and what a small badge says. */
  messages?: Partial<NavigationRailMessages>;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
}

// No defaults here: core fills them in.
const { modal, hideWhenCollapsed, align, menu, label, color, modelValue, locale, messages } =
  defineProps<Props<T>>();
/** Whether the rail is expanded, with `v-model:expanded`. */
const expanded = defineModel<boolean>('expanded', { default: navigationRailDefaults.expanded });
defineEmits<{ 'update:modelValue': [value: T] }>();
const model = useValueModel(() => modelValue);
const slots = defineSlots<{
  /** The destinations (`RioNavigationRailItem`) and sections (`RioNavigationRailSection`) */
  default?: () => unknown;
  /** A FAB above the destinations: bind `expanded` to its `extended`, so it extends with the rail. */
  fab?: (props: { expanded: boolean }) => unknown;
  /** The menu button's icon while the rail is collapsed, in place of the one the app registered (`expand-rail`) */
  'expand-icon'?: () => unknown;
  /** The menu button's icon while the rail is expanded, in place of the one the app registered (`collapse-rail`) */
  'collapse-icon'?: () => unknown;
}>();

const resolvedLocale = useLocale(() => locale);
const text = useMessages('navigationRail', resolvedLocale, () => messages);

/** Whether the modal still shows: from expanding until its closing motion ends */
const modalShown = ref(false);
const rail = createNavigationRail({
  // `satisfies` fails the build if a prop added to NavigationRailProps is missing here.
  props: () =>
    ({
      active: model.value,
      expanded: expanded.value,
      modal,
      hideWhenCollapsed,
      align,
      menu,
      label,
      color,
    }) satisfies Record<keyof NavigationRailProps, unknown>,
  content: () => ({ fab: !!slots.fab }),
  modalShown: () => modalShown.value,
  messages: () => text.value,
  // Each destination's value is the app's, one of the type it binds.
  onChange: (value) => (model.value = value as T),
  onExpandedChange: (next) => (expanded.value = next),
});
// From the start too, for a rail expanded as it mounts: else, collapsing it would take the content
// out of the modal at once, before its closing motion.
watch(
  rail.modalOpen,
  (open) => {
    if (open) modalShown.value = true;
  },
  { immediate: true },
);

provide(navigationRailKey, {
  isActive: rail.isActive,
  choose: rail.choose,
  locale: resolvedLocale,
  messages: text,
});

const root = useTemplateRef<HTMLElement>('root');
const modalElement = useTemplateRef<HTMLDialogElement>('modal');
let handle: NavigationRailDomHandle | undefined;
onMounted(async () => {
  handle = attachNavigationRail(root.value!, {
    onExpandedChange: (next) => (expanded.value = next),
    onModalClosed: () => {
      if (!rail.modalOpen()) modalShown.value = false;
    },
  });
  // Once the content has moved into a modal that is open from the start
  await nextTick();
  handle?.sync(rail.modalOpen());
});
// After the render, so the content is in the modal when it opens.
watch(rail.modalOpen, (open) => handle?.sync(open), { flush: 'post' });
// Where the content is before the render, so it can move to its new layout after it
onBeforeUpdate(() => handle?.capture(rail.parts.panel()['data-expanded'] !== undefined));
// The content moves to its new layout, and may be back in place, to take the focus it had.
onUpdated(() => handle?.update());
onBeforeUnmount(() => {
  handle?.detach();
  handle = undefined;
});
</script>

<template>
  <div ref="root" v-bind="rail.parts.root()">
    <dialog v-if="rail.showsModal()" ref="modal" v-bind="rail.parts.modal()" v-on="keepPresses" />
    <!-- Moves into the modal and back, so the destinations stay mounted, with their state. The
         modal is there from the first render on. -->
    <Teleport :to="modalElement" :disabled="!rail.inModal() || !modalElement">
      <nav v-bind="rail.parts.panel()">
        <div v-if="rail.showsHeader()" v-bind="rail.parts.header()">
          <div v-if="rail.showsMenu()" v-bind="rail.parts.menu()">
            <IconButton
              :label="text.menu"
              variant="standard"
              v-bind="rail.menuButton()"
              @click="rail.toggle()"
            >
              <slot v-if="rail.expanded()" name="collapse-icon">
                <RioIcon :alias="rail.menuIcon()" />
              </slot>
              <slot v-else name="expand-icon"><RioIcon :alias="rail.menuIcon()" /></slot>
            </IconButton>
          </div>
          <div v-if="rail.showsFab()" v-bind="rail.parts.fab()">
            <slot name="fab" :expanded="rail.expanded()" />
          </div>
        </div>
        <ul v-bind="rail.parts.items()">
          <slot />
        </ul>
      </nav>
    </Teleport>
  </div>
</template>
