import type { CarouselApi } from '@rio-m3e/core';
import type { InjectionKey } from 'vue';

/** What `RioCarousel` provides to the items inside it */
export interface CarouselContext extends Pick<CarouselApi, 'snapOf'> {
  /** Counts an item in, with its element for its place among the others; returns its removal. */
  register: (element: () => HTMLElement | null) => () => void;
  /** The item's place among the items, in the page's order */
  indexOf: (element: HTMLElement | null) => number;
}

export const carouselKey: InjectionKey<CarouselContext> = Symbol('RioCarousel');
