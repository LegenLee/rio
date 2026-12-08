// Things the adapter registers, each with its element, in the order their elements stand in the
// page, which may differ from the order they registered in, as a `v-for` sorts its items.

/** `Node.DOCUMENT_POSITION_FOLLOWING`: the other node comes after this one. */
const FOLLOWING = 4;

/**
 * `items` in their elements' order in the page, once every one has its element; until then, as
 * given, as on a server.
 */
export function inDocumentOrder<T>(
  items: readonly T[],
  elementOf: (item: T) => Node | null | undefined,
): T[] {
  const elements = items.map(elementOf);
  if (elements.some((element) => !element)) return [...items];
  return items
    .map((item, i) => ({ item, element: elements[i]! }))
    .sort((a, b) => (a.element.compareDocumentPosition(b.element) & FOLLOWING ? -1 : 1))
    .map(({ item }) => item);
}
