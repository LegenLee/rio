<script setup lang="ts">
// An app's modal rail from a template, which Vue compiles as it compiles an app's: for the rail's
// tests, as its modal renders the content again. The content has template refs, and `v-memo`.
import { defineComponent, h, ref, type ShallowRef, useTemplateRef } from 'vue';
import Fab from '../fab/Fab.vue';
import NavigationRail from '../navigation-rail/NavigationRail.vue';
import NavigationRailItem from '../navigation-rail/NavigationRailItem.vue';
import NavigationRailSection from '../navigation-rail/NavigationRailSection.vue';

const {
  startExpanded = false,
  state = 'a',
  count = 0,
  onRefs,
} = defineProps<{
  /** Whether the rail is expanded as it mounts, its modal rendering the content first */
  startExpanded?: boolean;
  /** Given to the content's elements, as an app's state it shows */
  state?: string;
  /** Shown under `v-memo`, in a destination and in the list, rendered again only as it changes */
  count?: number;
  /** Gets the refs, as the rail mounts */
  onRefs: (refs: Record<string, Readonly<ShallowRef<unknown>>>) => void;
}>();
const expanded = ref(startExpanded);

/** A component of the app's own, around an icon */
const Wrapper = defineComponent(
  (_, { slots }) =>
    () =>
      h('span', slots.default?.()),
);

onRefs({
  item: useTemplateRef('item'),
  icon: useTemplateRef('icon'),
  wrapped: useTemplateRef('wrapped'),
  inner: useTemplateRef('inner'),
  fab: useTemplateRef('fab'),
});
</script>

<template>
  <NavigationRail v-model:expanded="expanded" modal menu model-value="inbox">
    <template #fab="{ expanded: extended }">
      <Fab ref="fab" label="Compose" :extended><span class="icon" /></Fab>
    </template>
    <NavigationRailItem ref="item" value="inbox" label="Inbox">
      <span ref="icon" class="icon" :data-state="state" />
    </NavigationRailItem>
    <NavigationRailItem value="sent" label="Sent">
      <Wrapper><span ref="wrapped" class="icon" :data-state="state" /></Wrapper>
    </NavigationRailItem>
    <NavigationRailSection label="Labels">
      <NavigationRailItem value="work" label="Work">
        <span ref="inner" class="icon" :data-state="state" />
      </NavigationRailItem>
    </NavigationRailSection>
    <NavigationRailItem value="memo" label="Memo">
      <span v-memo="[count]" class="memo"><b :data-n="count">{{ count }}</b></span>
    </NavigationRailItem>
    <li v-memo="[count]" class="memo"><b :data-n="count">{{ count }}</b></li>
  </NavigationRail>
</template>
