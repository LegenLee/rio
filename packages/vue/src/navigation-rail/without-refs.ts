// The modal renders the rail's content again while it shows. Were its render to set the app's
// template refs too, they would point into the modal while it shows, and at nothing once its
// content has gone, the rail's own still there. So it renders copies without them: the app's
// template refs stay on the rail's own content all along.

import { cloneVNode, type FunctionalComponent, isVNode, type VNode, type VNodeChild } from 'vue';

/** A slot, with the marks Vue gives one compiled from a template */
type Slot = ((...args: unknown[]) => unknown) & {
  /** Whether it is compiled from a template */
  _c?: boolean;
  /** Whether it stops Vue tracking the vnodes that change in what it renders, as it renders */
  _d?: boolean;
};

/** A vnode's `patchFlag` for one Vue patches in full, by its children */
const BAIL = -2;

/**
 * A copy of `content` without template refs, and of what its components' slots render, as they
 * render. What the app gave, its vnodes and its slots, stays as it is: the rail's own content
 * renders it too, and an app may keep it from one render to the next.
 */
function withoutRefs(content: unknown): unknown {
  if (Array.isArray(content)) return content.map(withoutRefs);
  if (!isVNode(content)) return content;
  const copy = cloneVNode(content);
  copy.ref = null;
  // Without the element of the vnode copied, for which Vue would take it as mounted, and copy it
  copy.el = null;
  // Patched by its children, not by the vnodes that change in the vnode copied: where an app keeps
  // that one from one render to the next (`v-memo`), those are the rail's own content's.
  copy.patchFlag = BAIL;
  const { children } = content;
  if (Array.isArray(children)) copy.children = withoutRefs(children) as VNode[];
  else if (children && typeof children === 'object') {
    // A component's slots
    const slots: Record<string, unknown> = { ...children };
    for (const [name, slot] of Object.entries(slots)) {
      if (typeof slot !== 'function') continue;
      // Every argument passed on: a server render's slot takes four, and returns nothing.
      slots[name] = (...args: unknown[]) => slotWithoutRefs(slot as Slot, args);
    }
    copy.children = slots as VNode['children'];
  }
  return copy;
}

/**
 * What `slot` renders for `args`, copied without template refs. Rendered as Vue renders a slot
 * from a template's `<slot>`, as the rail's own content renders it, tracking the vnodes that change
 * in it: an app's `v-memo` there keeps the vnode made by whichever content renders first, and the
 * other takes it as it is.
 */
function slotWithoutRefs(slot: Slot, args: unknown[]): unknown {
  if (!slot._c) return withoutRefs(slot(...args));
  const stops = slot._d;
  slot._d = false;
  let content: unknown;
  try {
    content = slot(...args);
  } finally {
    slot._d = stops;
  }
  return withoutRefs(content);
}

/** Renders `content`, a slot, for `slotProps`, without the app's template refs */
export const WithoutRefs: FunctionalComponent<{ content?: Slot; slotProps?: object }> = (props) =>
  (props.content && slotWithoutRefs(props.content, [props.slotProps ?? {}])) as VNodeChild;
WithoutRefs.props = ['content', 'slotProps'];
