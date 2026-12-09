// The navigation bar in an app's layouts (`test/bottom-bar-layouts.ts`)
import { mdiHome, mdiMagnify } from '@mdi/js';
import { h } from 'vue';
import RioIcon from '../icon/Icon.vue';
import { describeBottomBarLayouts } from '../test/bottom-bar-layouts';
import NavigationBar from './NavigationBar.vue';
import NavigationBarItem from './NavigationBarItem.vue';

const icon = (path: string) => () => h(RioIcon, { icon: { type: 'svg', path } });
const items = () => [
  h(NavigationBarItem, { value: 'home', label: 'Home' }, icon(mdiHome)),
  h(NavigationBarItem, { value: 'search', label: 'Search' }, icon(mdiMagnify)),
];

describeBottomBarLayouts({
  bar: (props) => h(NavigationBar, { hideOnScroll: true, ...props }, items),
  selector: '.rio-navigation-bar',
  offset: '--rio-navigation-bar-offset',
});
