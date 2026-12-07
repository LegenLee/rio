<script setup lang="ts">
import { mdiDeleteOutline, mdiDotsVertical, mdiHeart, mdiHeartOutline } from '@mdi/js';
import {
  RioButton,
  RioCard,
  RioCardContent,
  RioCardHeader,
  RioIcon,
  RioIconButton,
  RioMenu,
  RioMenuItem,
} from '@rio-m3e/vue';
import { reactive, ref } from 'vue';

interface Trip {
  id: number;
  name: string;
  place: string;
  favorite: boolean;
}

const all: Trip[] = [
  { id: 1, name: 'Glacier hike', place: 'Vatnajökull, Iceland', favorite: false },
  { id: 2, name: 'Night market', place: 'Taipei, Taiwan', favorite: true },
  { id: 3, name: 'Canyon trail', place: 'Fish River, Namibia', favorite: false },
];
const trips = reactive(all.map((trip) => ({ ...trip })));
const remove = (trip: Trip) => trips.splice(trips.indexOf(trip), 1);
const restore = () => trips.splice(0, trips.length, ...all.map((trip) => ({ ...trip })));

// The single-pointer alternative the spec asks of every swipe: the same actions in a menu.
const menu = ref<{ trip: Trip; anchor: HTMLElement }>();
const open = ref(false);
const openMenu = (trip: Trip, event: MouseEvent) => {
  menu.value = { trip, anchor: event.currentTarget as HTMLElement };
  open.value = true;
};
</script>

<template>
  <div class="trips">
    <!-- The second card reveals its action as it swipes toward the end; the others swipe away. -->
    <RioCard
      v-for="trip in trips"
      :key="trip.id"
      variant="outlined"
      :swipe="trip.id === 2 ? 'reveal' : 'dismiss'"
      @dismiss="remove(trip)"
    >
      <RioCardHeader :headline="trip.name" :subhead="trip.place">
        <template #trailing>
          <RioIconButton
            label="More options"
            variant="standard"
            aria-haspopup="menu"
            @click="openMenu(trip, $event)"
          >
            <RioIcon :icon="{ type: 'svg', path: mdiDotsVertical }" />
          </RioIconButton>
        </template>
      </RioCardHeader>
      <RioCardContent>{{ trip.favorite ? 'In your favorites' : 'Saved for later' }}</RioCardContent>
      <template v-if="trip.id === 2" #swipe-start>
        <RioIconButton v-model:selected="trip.favorite" label="Favorite" toggle variant="standard">
          <RioIcon :icon="{ type: 'svg', path: mdiHeartOutline }" />
          <template #selected-icon>
            <RioIcon :icon="{ type: 'svg', path: mdiHeart }" />
          </template>
        </RioIconButton>
      </template>
      <template v-else #swipe-end>
        <!-- Only shows what the swipe does: the menu's Remove is the action. -->
        <RioIcon :icon="{ type: 'svg', path: mdiDeleteOutline }" />
      </template>
    </RioCard>
    <RioButton v-if="trips.length < all.length" variant="text" @click="restore">
      Bring them back
    </RioButton>
  </div>
  <RioMenu v-model:open="open" :anchor="menu?.anchor" label="Trip">
    <RioMenuItem v-if="menu" @click="menu.trip.favorite = !menu.trip.favorite">
      {{ menu.trip.favorite ? 'Remove from favorites' : 'Add to favorites' }}
    </RioMenuItem>
    <RioMenuItem v-if="menu && menu.trip.id !== 2" @click="remove(menu.trip)">Remove</RioMenuItem>
  </RioMenu>
</template>

<style scoped>
.trips {
  display: grid;
  gap: 8px;
  inline-size: min(320px, 100%);
}
</style>
