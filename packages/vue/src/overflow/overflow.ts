// Overflow menus for the components whose trailing buttons can move into a menu: an app bar's
// actions, a toolbar, a button group (`primitives/overflow` in `@rio-m3e/core`). The component
// around them is the host: it provides a context, which `RioButton`, `RioIconButton`, and
// `RioOverflowItem` inside it register with, each saying how it shows in the menu. The host
// measures the ones its container lays out, in the order they stand there, and renders the ones
// that don't fit in its menu (`OverflowMenu.vue`). `RioOverflowItem` and the menu provide no host,
// so what they hold doesn't register.

import { attachOverflow, type OverflowHandle, type OverflowSettings } from '@rio-m3e/core';
import {
  computed,
  inject,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  ref,
  shallowRef,
  watch,
  type InjectionKey,
  type Ref,
} from 'vue';

/** How an item shows in the overflow menu, as it registers */
export interface OverflowEntry {
  /** Its element in the row, which goes into the menu when it doesn't fit */
  element: () => HTMLElement | null;
  /** The menu item's label, as text or the button's own label slot */
  label?: () => unknown;
  /** The menu item's leading icon, read as the menu renders: nothing (`undefined`) for none */
  icon?: () => unknown;
  /** A disabled button's item can't be chosen. */
  disabled?: () => boolean;
  /** For a toggle button: whether it is on, which the item shows as selected */
  selected?: () => boolean | undefined;
  /** Content of the app's own in place of a menu item, as `RioOverflowItem`'s `menu` slot */
  menu?: () => unknown;
}

/** An entry, as the host keeps it */
export interface OverflowRecord extends OverflowEntry {
  readonly id: number;
}

interface OverflowContext {
  /** Adds an item; the function it returns takes it away. */
  register(entry: OverflowEntry): () => void;
}

/** What a host provides. `null` inside the menu itself, so its button doesn't register. */
export const overflowKey: InjectionKey<OverflowContext | null> = Symbol('RioOverflow');

let ids = 0;

/** For an item: registers with the host around it, if there is one, while mounted. */
export function useOverflowItem(entry: OverflowEntry) {
  const host = inject(overflowKey, null);
  if (!host) return;
  let unregister: (() => void) | undefined;
  onMounted(() => (unregister = host.register(entry)));
  onBeforeUnmount(() => unregister?.());
}

export interface OverflowHostOptions {
  /**
   * Whether trailing items that don't fit go into the menu, the most that show, and the button's
   * look
   */
  overflow: () => OverflowSettings;
  /** The element the items sit in, a row or a column. Items elsewhere stay where they are. */
  container: Ref<HTMLElement | null>;
  /** Defaults to a row. */
  axis?: () => 'horizontal' | 'vertical';
  /** The room the container has, for one that takes the size of its content (`attachOverflow`) */
  room?: () => number;
}

export interface OverflowHost {
  /** The items in the menu now, in their order in the row */
  overflowed: Readonly<Ref<readonly OverflowRecord[]>>;
  /** Where the menu's button goes: `OverflowMenu` sets it. */
  indicator: Ref<HTMLElement | null>;
  /** Whether the host moves items into a menu */
  enabled: () => boolean;
  /** Whether any items are in the menu, for the container's part, which shows the button then */
  overflowing: () => boolean;
  /** The "More options" button's variant */
  indicatorVariant: () => OverflowSettings['indicatorVariant'];
}

/** For a host: provides the context, and measures its items while `overflow` is on. */
export function useOverflowHost(options: OverflowHostOptions): OverflowHost {
  const records = shallowRef<readonly OverflowRecord[]>([]);
  /** The elements in the menu, as `attachOverflow` reports them */
  const gone = shallowRef<readonly HTMLElement[]>([]);
  const indicator = ref<HTMLElement | null>(null);
  const enabled = () => options.overflow().enabled;

  provide(overflowKey, {
    register(entry) {
      const record: OverflowRecord = { ...entry, id: ++ids };
      records.value = [...records.value, record];
      return () => (records.value = records.value.filter((each) => each !== record));
    },
  });

  /**
   * Every registered element; the primitive keeps the ones the container lays out, in its order.
   */
  const items = () =>
    records.value
      .map((record) => record.element())
      .filter((element): element is HTMLElement => !!element);
  const overflowed = computed(() => {
    if (!enabled()) return [];
    const byElement = new Map(records.value.map((record) => [record.element(), record]));
    return gone.value
      .map((element) => byElement.get(element))
      .filter((record): record is OverflowRecord => !!record);
  });

  let handle: OverflowHandle | undefined;
  /** The container the primitive measures, which a host may replace, as a toolbar a FAB comes to */
  let attached: HTMLElement | null = null;
  const release = () => {
    handle?.detach();
    handle = undefined;
    attached = null;
  };
  const sync = () => {
    const container = options.container.value;
    if (!enabled() || !container) {
      release();
      return;
    }
    if (handle && attached === container) {
      handle.update();
      return;
    }
    release();
    attached = container;
    handle = attachOverflow(container, {
      items,
      indicator: () => indicator.value,
      maxItems: () => options.overflow().maxItems,
      axis: options.axis,
      room: options.room,
      held: () => !!options.overflow().held,
      onOverflowedChange: (next) => (gone.value = next),
    });
  };
  onMounted(sync);
  // The items, their content, `overflow`, or the container may have changed.
  onUpdated(sync);
  watch([records, options.container], sync, { flush: 'post' });
  onBeforeUnmount(release);

  return {
    overflowed,
    indicator,
    enabled,
    // As last measured, not by the records: one that another takes the place of leaves none until
    // the next measurement, and the menu, closing in between, gives the focus back to the button.
    overflowing: () => enabled() && gone.value.length > 0,
    indicatorVariant: () => options.overflow().indicatorVariant,
  };
}
