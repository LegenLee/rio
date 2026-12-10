// Rio's icons from Material Symbols, an icon font whose ligatures draw an icon for its name. Load
// the font with the icons the app uses, their names in alphabetical order, in the page's <head>:
//
// <link
//   rel="stylesheet"
//   href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined&icon_names=arrow_back,arrow_drop_down,arrow_right,calendar_today,check,chevron_left,chevron_right,close,drag_handle,edit,keyboard,keyboard_arrow_down,menu,menu_open,more_vert,schedule,search,swipe_vertical&display=block"
// />
//
// Then give them to Rio once: `app.use(createRio({ icons }))`. `resolve` takes any of the font's
// names, as in `<RioIcon icon="home" />`, once `home` is in the list too.
import type { RioIcons } from '@rio-m3e/vue';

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
  resolve: (name) => ({ type: 'ligature', name, className: 'material-symbols-outlined' }),
};
