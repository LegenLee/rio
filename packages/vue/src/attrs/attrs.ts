// The attributes and listeners an app gives a component that passes them on to an element of its
// own, typed for `strictTemplates`. vue-tsc reads them from the element on its own only where a
// component's single root takes them, or where its template binds `$attrs` alone; a component that
// merges them with its parts' attributes, or whose root is one tag or another, names them in its
// props with `/* @vue-ignore */`, which keeps them out of its runtime props. They are written out
// here, not taken from Vue's element types, which are too large for TypeScript in a props type.
import { computed, useAttrs, type AriaAttributes } from 'vue';

/** What any element takes: its global attributes, ARIA, and the listeners apps reach for */
export interface ElementAttrs extends AriaAttributes {
  id?: string;
  role?: string;
  title?: string;
  tabindex?: number | string;
  lang?: string;
  dir?: string;
  hidden?: boolean | 'until-found';
  inert?: boolean;
  translate?: 'yes' | 'no';
  onClick?: (event: MouseEvent) => void;
  onDblclick?: (event: MouseEvent) => void;
  onContextmenu?: (event: MouseEvent) => void;
  onMousedown?: (event: MouseEvent) => void;
  onMouseup?: (event: MouseEvent) => void;
  onMouseenter?: (event: MouseEvent) => void;
  onMouseleave?: (event: MouseEvent) => void;
  onMouseover?: (event: MouseEvent) => void;
  onMouseout?: (event: MouseEvent) => void;
  onMousemove?: (event: MouseEvent) => void;
  onWheel?: (event: WheelEvent) => void;
  onTouchstart?: (event: TouchEvent) => void;
  onTouchmove?: (event: TouchEvent) => void;
  onTouchend?: (event: TouchEvent) => void;
  onTouchcancel?: (event: TouchEvent) => void;
  onPointerdown?: (event: PointerEvent) => void;
  onPointerup?: (event: PointerEvent) => void;
  onPointerenter?: (event: PointerEvent) => void;
  onPointerleave?: (event: PointerEvent) => void;
  onPointermove?: (event: PointerEvent) => void;
  onFocus?: (event: FocusEvent) => void;
  onBlur?: (event: FocusEvent) => void;
  onFocusin?: (event: FocusEvent) => void;
  onFocusout?: (event: FocusEvent) => void;
  onKeydown?: (event: KeyboardEvent) => void;
  onKeyup?: (event: KeyboardEvent) => void;
}

/** What a button or a link takes besides: a form's, and a link's */
export interface ActionAttrs extends ElementAttrs {
  name?: string;
  value?: string | number;
  form?: string;
  autofocus?: boolean;
  target?: string;
  rel?: string;
  download?: boolean | string;
  hreflang?: string;
  referrerpolicy?: string;
}

/** What a checkbox's, a radio button's, a switch's, or a slider's input takes besides */
export interface ControlAttrs extends ElementAttrs {
  name?: string;
  value?: string | number;
  form?: string;
  autofocus?: boolean;
  required?: boolean;
  onInput?: (event: Event) => void;
  onChange?: (event: Event) => void;
  onInvalid?: (event: Event) => void;
}

/** What a text field's input or text area takes besides */
export interface FieldAttrs extends ElementAttrs {
  name?: string;
  value?: string | number;
  form?: string;
  type?: string;
  required?: boolean;
  readonly?: boolean;
  autocomplete?: string;
  autocapitalize?: string;
  autofocus?: boolean;
  placeholder?: string;
  inputmode?: string;
  enterkeyhint?: string;
  spellcheck?: boolean | 'true' | 'false';
  list?: string;
  pattern?: string;
  minlength?: number | string;
  onInput?: (event: Event) => void;
  onChange?: (event: Event) => void;
  onBeforeinput?: (event: InputEvent) => void;
  onInvalid?: (event: Event) => void;
  onSelect?: (event: Event) => void;
  onCompositionstart?: (event: CompositionEvent) => void;
  onCompositionend?: (event: CompositionEvent) => void;
  onPaste?: (event: ClipboardEvent) => void;
  onCopy?: (event: ClipboardEvent) => void;
  onCut?: (event: ClipboardEvent) => void;
}

/**
 * The app's attributes and listeners but `class` and `style`, for the element inside a component
 * that takes them, while `class` and `style` dress its root
 */
export function useRestAttrs() {
  const attrs = useAttrs();
  return computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
  });
}
