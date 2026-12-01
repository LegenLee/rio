// The navigation bar's behavior in the DOM: its destinations' keys (`primitives/destination-keys`).
// Every destination stays in the tab order, as the app renders it: Tab goes through them. The left
// and right arrow keys also move the focus between them, the way the line goes, wrapping around at
// the ends, and Home and End go to the first and the last. Space follows a link destination, as
// Enter does.

import { handleDestinationKeys } from '../primitives/destination-keys/destination-keys';

export interface NavigationBarDomHandle {
  detach(): void;
}

const ACTION = '.rio-navigation-bar__action';

export function attachNavigationBar(root: HTMLElement): NavigationBarDomHandle {
  const onKeydown = (event: KeyboardEvent) =>
    handleDestinationKeys(event, { action: ACTION, group: () => root, axis: 'horizontal' });

  root.addEventListener('keydown', onKeydown);
  return {
    detach() {
      root.removeEventListener('keydown', onKeydown);
    },
  };
}
