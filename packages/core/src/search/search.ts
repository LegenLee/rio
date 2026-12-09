import type { SearchMessages } from '../locale/messages';
import type { CancelableEvent, InnerButton, KeyEvent, PartAttrs, PartNode } from '../parts';
import { hasModifier } from '../utils/keyboard';
import { resolveProps } from '../utils/object';
import { partStyle, px } from '../utils/style';
import type { IconAlias } from '../icon/icon';

/**
 * Where the search view opens: below the bar in medium windows and wider, and over the whole window
 * in compact ones (`'adaptive'`), or always one of them.
 */
export const SEARCH_LAYOUTS = ['adaptive', 'docked', 'full-screen'] as const;
export type SearchLayout = (typeof SEARCH_LAYOUTS)[number];

export interface SearchProps {
  // The adapter owns it.
  /** Whether the search view is open */
  open?: boolean;
  // The adapter owns it.
  /** The query */
  value?: string;
  /**
   * The hinted search text, which also names the search, as "Search mail". Defaults to the
   * messages' `search`.
   */
  placeholder?: string;
  /** Defaults to `'adaptive'`. */
  layout?: SearchLayout;
  /** The bar can't open the view. */
  disabled?: boolean;
}

export const searchDefaults = {
  open: false,
  value: '',
  layout: 'adaptive',
  disabled: false,
} satisfies Omit<Required<SearchProps>, 'placeholder'>;

/** What the adapter has to put in the search, which only the adapter can see. */
export interface SearchContent {
  /**
   * The app's own leading element, as a menu button. Without it the bar shows a search icon, which
   * a search app bar leaves out.
   */
  leading?: boolean;
  /** Icon buttons or an avatar at the end of the bar, also shown in the view */
  trailing: boolean;
}

/**
 * Where a docked view goes, from the window's top left, as `attachSearch` measures it, in the
 * view's own px
 */
export interface SearchPlace {
  /** The top of the page's bar, which the view's lies over */
  top: number;
  /** Its left edge */
  left: number;
  /** Its width */
  width: number;
  /** How high the suggestions or results may be */
  resultsMax: number;
}

export interface SearchOptions {
  props: () => SearchProps;
  content?: () => SearchContent;
  messages: () => SearchMessages;
  /** An id unique in the document, from which the ids of its parts are made */
  id: string;
  /** Whether the window is compact, as `attachSearch` reports it, for an adaptive layout */
  compact?: () => boolean;
  /** Whether the view holds suggestions or results, as `attachSearch` reports it */
  results?: () => boolean;
  /** Whether the status announces them now, as `attachSearch` reports it */
  announcing?: () => boolean;
  /** Where a docked view goes, as `attachSearch` reports it */
  place?: () => SearchPlace | undefined;
  /** Called with the requested `open`. */
  onOpenChange: (open: boolean) => void;
  /** Called with the requested query, as the clear button empties it. */
  onChange: (value: string) => void;
  /** The query is submitted, with Enter or the keyboard's search key. */
  onSearch: (value: string) => void;
}

export type SearchPart =
  | 'root'
  | 'bar'
  | 'leading'
  | 'field'
  | 'text'
  | 'trailing'
  | 'view'
  | 'header'
  | 'back'
  | 'form'
  | 'input'
  | 'clear'
  | 'viewTrailing'
  | 'results'
  | 'status';
export type SearchWhen = 'showsTrailing' | 'showsClear';

export type SearchParts = Record<SearchPart, () => PartAttrs>;

/** The icons the search's slots show by default, by slot, named without `-icon` */
export const SEARCH_ICON = { leading: 'search' } as const satisfies Record<string, IconAlias>;

/**
 * The markup: the bar, with the leading icon, the field that opens the view and shows the query,
 * and the trailing elements; and the view, a `<dialog>` with its own bar, holding the back
 * button, the input in a search form, the clear button, and the trailing elements, over the
 * suggestions or results, with a status that announces them.
 */
export const searchSkeleton: PartNode<SearchPart, SearchWhen> = {
  part: 'root',
  tag: 'div',
  children: [
    {
      part: 'bar',
      tag: 'div',
      children: [
        { part: 'leading', tag: 'div', content: true },
        {
          part: 'field',
          tag: 'button',
          children: [{ part: 'text', tag: 'span', content: true }],
        },
        { part: 'trailing', tag: 'div', when: 'showsTrailing', content: true },
      ],
    },
    {
      part: 'view',
      tag: 'dialog',
      children: [
        {
          part: 'header',
          tag: 'div',
          children: [
            { part: 'back', tag: 'div', content: true },
            { part: 'form', tag: 'form', children: [{ part: 'input', tag: 'input' }] },
            { part: 'clear', tag: 'div', when: 'showsClear', content: true },
            { part: 'viewTrailing', tag: 'div', when: 'showsTrailing', content: true },
          ],
        },
        { part: 'results', tag: 'div', content: true },
        { part: 'status', tag: 'div', content: true },
      ],
    },
  ],
};

export interface SearchApi extends Record<SearchWhen, () => boolean> {
  parts: SearchParts;
  /** Whether the view covers the window now, rather than opening below the bar */
  fullScreen: () => boolean;
  /** The hinted search text, which names the search */
  placeholderText: () => string;
  /** What the bar shows: the query, or else the hinted text */
  fieldText: () => string;
  /** What the status announces: that suggestions or results show, while they do */
  statusText: () => string;
  /** Opens the view, for a click on the bar's field. */
  handleFieldClick: () => void;
  /**
   * Opens the view on Down, for the field's `keydown`. Down with Shift, Alt, Ctrl, or Meta, or one
   * already handled, is left alone.
   */
  handleFieldKeydown: (event: KeyEvent) => void;
  /** Submits the query, for the search form's `submit`. */
  handleSubmit: (event: CancelableEvent) => void;
  /** Closes the view, for the back button. */
  close: () => void;
  /** The view's back button, which closes it (`close`) */
  backButton: () => InnerButton<'standard'>;
  /** The view's clear button, which empties the query (`clear`) */
  clearButton: () => InnerButton<'standard'>;
  /** Empties the query, for the clear button. */
  clear: () => void;
}

/** A docked view's place, for its part's style */
const placeStyle = (place: SearchPlace | undefined) =>
  partStyle({
    '--rio-search-top': px(place?.top),
    '--rio-search-left': px(place?.left),
    '--rio-search-width': px(place?.width),
    '--rio-search-results-max': px(place?.resultsMax),
  });

/** A search: its bar's and its view's parts, its decisions, its buttons, and its handlers */
export function createSearch(options: SearchOptions): SearchApi {
  const props = () => resolveProps(searchDefaults, options.props());
  const ids = { view: `${options.id}-view`, text: `${options.id}-text` };

  const fullScreen = () => {
    const { layout } = props();
    return layout === 'full-screen' || (layout === 'adaptive' && !!options.compact?.());
  };
  const placeholderText = () => props().placeholder ?? options.messages().search;
  const populated = () => props().value !== '';
  const showsResults = () => !!options.results?.();

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-search',
          'data-open': p.open ? '' : undefined,
          'data-populated': populated() ? '' : undefined,
          'data-disabled': p.disabled ? '' : undefined,
        };
      },
      // The bar rings for its field, which takes the focus.
      bar: () => ({ class: 'rio-search__bar rio-focus-ring-target' }),
      leading: () => ({
        class: 'rio-search__leading',
        // Holding the search icon of its own, not the app's element
        'data-default': options.content?.().leading ? undefined : '',
      }),
      field() {
        const p = props();
        return {
          class: 'rio-search__field',
          type: 'button',
          'aria-label': placeholderText(),
          // The query it shows, if any, describes it.
          'aria-describedby': populated() ? ids.text : undefined,
          'aria-haspopup': 'dialog',
          'aria-expanded': String(p.open),
          'aria-controls': ids.view,
          disabled: p.disabled ? '' : undefined,
        };
      },
      text: () => ({ class: 'rio-search__text', id: ids.text }),
      trailing: () => ({ class: 'rio-search__trailing' }),
      view: () => ({
        class: 'rio-search__view rio-focus-ring',
        id: ids.view,
        'aria-label': placeholderText(),
        'data-layout': fullScreen() ? 'full-screen' : 'docked',
        'data-results': showsResults() ? '' : undefined,
        // Focused itself after a search with nothing to show, its ring inside it
        tabindex: '-1',
        'data-focus-ring': 'inner',
        style: placeStyle(options.place?.()),
      }),
      header: () => ({ class: 'rio-search__header' }),
      back: () => ({ class: 'rio-search__back' }),
      form: () => ({ class: 'rio-search__form', role: 'search', novalidate: '' }),
      input: () => ({
        class: 'rio-search__input',
        type: 'search',
        enterkeyhint: 'search',
        'aria-label': placeholderText(),
        placeholder: placeholderText(),
      }),
      clear: () => ({ class: 'rio-search__clear' }),
      viewTrailing: () => ({ class: 'rio-search__trailing' }),
      // A region the focus goes to after a search (`attachSearch`), named, with its ring inside
      results: () => ({
        class: 'rio-search__results rio-focus-ring',
        role: 'region',
        'aria-label': options.messages().results,
        tabindex: '-1',
        'data-focus-ring': 'inner',
      }),
      status: () => ({ class: 'rio-search__status', role: 'status' }),
    },
    showsTrailing: () => !!options.content?.().trailing,
    showsClear: populated,
    fullScreen,
    placeholderText,
    fieldText: () => (populated() ? props().value : placeholderText()),
    statusText: () => (options.announcing?.() ? options.messages().suggestions : ''),
    handleFieldClick() {
      if (!props().disabled && !props().open) options.onOpenChange(true);
    },
    handleFieldKeydown(event) {
      if (event.key !== 'ArrowDown' || event.defaultPrevented) return;
      if (event.shiftKey || hasModifier(event)) return;
      if (props().disabled || props().open) return;
      event.preventDefault();
      options.onOpenChange(true);
    },
    handleSubmit(event) {
      event.preventDefault();
      options.onSearch(props().value);
    },
    close: () => options.onOpenChange(false),
    clear: () => options.onChange(''),
    backButton: () => ({ label: options.messages().back, variant: 'standard', icon: 'back' }),
    clearButton: () => ({ label: options.messages().clear, variant: 'standard', icon: 'close' }),
  };
}
