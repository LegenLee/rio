import { resolveLocale, messagesFor, type MessageOptions, type RioMessages } from '@rio-m3e/core';
import { computed, inject, type ComputedRef, type InjectionKey, type Ref } from 'vue';

/** The language a `RioLocaleProvider` or `createRio` gives the components inside */
export const localeKey: InjectionKey<Ref<string | undefined>> = Symbol('RioLocale');

/** The app's message tables and fallback language, from `createRio`, with a `RioLocaleProvider`'s */
export const messagesKey: InjectionKey<Ref<MessageOptions>> = Symbol('RioMessages');

/**
 * The language a component uses: its own `locale`, or the nearest one provided, or the document's,
 * the browser's, or English (`resolveLocale`). Call it in `setup`.
 */
export function useLocale(own: () => string | undefined) {
  const provided = inject(localeKey, undefined);
  return computed(() => resolveLocale(own() ?? provided?.value));
}

/** Whether two groups of messages say the same. A language's group has every message. */
const isSame = <Messages extends object>(a: Messages, b: Messages) =>
  (Object.keys(b) as (keyof Messages)[]).every((key) => a[key] === b[key]);

/**
 * A component's messages in its language: Rio's tables and the app's (`createRio`), the nearest
 * `RioLocaleProvider`'s over them, and the component's own `messages` over all. Call it in `setup`.
 */
export function useMessages<Group extends keyof RioMessages>(
  group: Group,
  locale: Ref<string>,
  own: () => Partial<RioMessages[Group]> | undefined,
): ComputedRef<RioMessages[Group]> {
  const options = inject(messagesKey, undefined);
  return computed<RioMessages[Group]>((last) => {
    // A message given as undefined leaves the one under it, as in the app's tables.
    const given = Object.entries(own() ?? {}).filter(([, message]) => message !== undefined);
    const text: RioMessages[Group] = {
      ...messagesFor(locale.value, options?.value)[group],
      ...Object.fromEntries(given),
    };
    // Tables written anew on each render, as with `t()` in a template, mostly say the same. The same
    // text stays the same object, so what reads it renders again only when a message changes.
    return last && isSame(last, text) ? last : text;
  });
}

/** The language and messages a container provides to the items inside it */
export interface ProvidedText<Group extends keyof RioMessages> {
  locale: Ref<string>;
  messages: ComputedRef<RioMessages[Group]>;
}

/**
 * An item's language and messages, as a tab's or a menu item's badge says them: those its
 * container provides, or for an item on its own, its own (`useLocale`, `useMessages`). Call it in
 * `setup`.
 */
export function useItemText<Group extends keyof RioMessages>(
  group: Group,
  provided: ProvidedText<Group> | undefined,
): ProvidedText<Group> {
  const locale = provided?.locale ?? useLocale(() => undefined);
  return { locale, messages: provided?.messages ?? useMessages(group, locale, () => undefined) };
}
