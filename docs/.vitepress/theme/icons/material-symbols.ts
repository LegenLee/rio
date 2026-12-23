// Rio's icons from Material Symbols, an icon font whose ligatures draw an icon for its name. Load
// the font with its fill axis and the icons the app uses, their names in alphabetical order, in the
// page's <head>:
//
// <link
//   rel="stylesheet"
//   href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:FILL@0..1&icon_names=arrow_back,arrow_drop_down,arrow_right,calendar_today,check,chevron_left,chevron_right,close,drag_handle,edit,keyboard,keyboard_arrow_down,menu,menu_open,more_vert,schedule,search,swipe_vertical&display=block"
// />
//
// and fill the icons named filled, in the app's CSS:
//
// .material-symbols-outlined.material-symbols-filled {
//   font-variation-settings: 'FILL' 1;
// }
//
// Then give them to Rio once: `app.use(createRio({ icons }))`. `resolve` takes any of the font's
// names, as in `<RioIcon icon="favorite" />` once `favorite` is in the list too, and `-filled`
// after one for its filled form: `favorite-filled`.
import type { RioIcons } from '@rio-m3e/vue';

const FILLED = '-filled';

export const icons: RioIcons = {
  aliases: {
    dropdown: 'arrow_drop_down',
    previous: 'chevron_left',
    next: 'chevron_right',
    edit: 'edit',
    calendar: 'calendar_today',
    keyboard: 'keyboard',
    clock: 'schedule',
    swipe: 'swipe_vertical',
    remove: 'close',
    menu: 'keyboard_arrow_down',
    check: 'check',
    submenu: 'arrow_right',
    close: 'close',
    'expand-rail': 'menu',
    'collapse-rail': 'menu_open',
    more: 'more_vert',
    search: 'search',
    back: 'arrow_back',
    reorder: 'drag_handle',
    'collapse-sheet': 'keyboard_arrow_down',
  },
  resolve: (name) => {
    const filled = name.endsWith(FILLED);
    return {
      type: 'ligature',
      name: filled ? name.slice(0, -FILLED.length) : name,
      className: filled
        ? 'material-symbols-outlined material-symbols-filled'
        : 'material-symbols-outlined',
    };
  },
};
