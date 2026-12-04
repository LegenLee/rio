// Overflow menus for the components whose trailing buttons can move into a menu: an app bar's
// actions, a toolbar, a button group (`primitives/overflow` in `@rio-m3e/core`). The component
// around them is the host: it provides a context, which `RioButton`, `RioIconButton`, and
// `RioOverflowItem` inside it register with, each saying how it shows in the menu. The host
// measures the ones in its container, in the order they stand there, and renders the ones that
// don't fit in its menu (`OverflowMenu.vue`). `RioOverflowItem` and the menu provide no host, so
// what they hold doesn't register.

import { attachOverflow, type OverflowHandle } from '@rio-m3e/core';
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
  /** The menu item's leading icon */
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
  /** Whether trailing items that don't fit go into the menu, and the most that show */
  overflow: () => { enabled: boolean; maxItems: number | undefined };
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
}

/** For a host: provides the context, and measures its items while `overflow` is on. */
export function useOverflowHost(options: OverflowHostOptions): OverflowHost {
  const records = shallowRef<readonly OverflowRecord[]>([]);
  const count = ref(Infinity);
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
   * The items in the container, in their order there, which may differ from the order they
   * registered in and change without a new registration, as a `v-for` sorts its items: it is taken
   * at each measurement. A button outside the container, as an app bar's leading one, stays.
   */
  const measured = shallowRef<readonly OverflowRecord[]>([]);
  const items = () => {
    const container = options.container.value;
    const inOrder = records.value
      .map((record) => ({ record, element: record.element() }))
      .filter(
        (each): each is { record: OverflowRecord; element: HTMLElement } =>
          !!each.element && !!container?.contains(each.element),
      )
      .sort((a, b) =>
        a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );
    const next = inOrder.map((each) => each.record);
    const same =
      next.length === measured.value.length &&
      next.every((record, i) => record === measured.value[i]);
    if (!same) measured.value = next;
    return inOrder.map((each) => each.element);
  };
  const overflowed = computed(() => (enabled() ? measured.value.slice(count.value) : []));

  let handle: OverflowHandle | undefined;
  const sync = () => {
    const container = options.container.value;
    if (!enabled() || !container) {
      handle?.detach();
      handle = undefined;
      count.value = Infinity;
      return;
    }
    if (handle) {
      handle.update();
      return;
    }
    handle = attachOverflow(container, {
      items,
      indicator: () => indicator.value,
      maxItems: () => options.overflow().maxItems,
      axis: options.axis,
      room: options.room,
      onCountChange: (next) => (count.value = next),
    });
  };
  onMounted(sync);
  // The items, their content, or `overflow` may have changed.
  onUpdated(sync);
  watch(records, sync, { flush: 'post' });
  onBeforeUnmount(() => handle?.detach());

  return { overflowed, indicator, enabled };
}
