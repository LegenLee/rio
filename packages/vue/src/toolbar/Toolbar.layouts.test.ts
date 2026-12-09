// A docked toolbar in an app's layouts (`test/bottom-bar-layouts.ts`)
import { mdiFormatBold, mdiFormatItalic } from '@mdi/js';
import { h } from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import RioIcon from '../icon/Icon.vue';
import { describeBottomBarLayouts } from '../test/bottom-bar-layouts';
import Toolbar from './Toolbar.vue';

const icon = (path: string) => () => h(RioIcon, { icon: { type: 'svg', path } });
const items = () => [
  h(IconButton, { label: 'Bold' }, icon(mdiFormatBold)),
  h(IconButton, { label: 'Italic' }, icon(mdiFormatItalic)),
];

describeBottomBarLayouts({
  bar: (props) => h(Toolbar, { hideOnScroll: true, 'aria-label': 'Formatting', ...props }, items),
  selector: '.rio-toolbar',
  offset: '--rio-toolbar-offset',
});
