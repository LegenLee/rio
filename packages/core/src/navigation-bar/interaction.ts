// The navigation bar's behavior in the DOM.
//
// - Every destination stays in the tab order, as the app renders it: Tab goes through them, as the
//   spec has it. The left and right arrow keys also move the focus between the destinations,
//   wrapping around at the ends, the way the line goes, and Home and End go to the first and the
//   last (Rio's choice, as on the navigation rail).
// - Space follows a link destination, as Enter does, the way it presses a button one.

import { isRtl } from '../primitives/direction/direction';
import { isVisible } from '../utils/focus';
import { hasModifier } from '../utils/keyboard';

export interface NavigationBarDomHandle {
  detach(): void;
}

const ACTION = '.rio-navigation-bar__action';

export function attachNavigationBar(root: HTMLElement): NavigationBarDomHandle {
  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || hasModifier(event) || event.shiftKey) return;
    const action = (event.target as HTMLElement).closest<HTMLElement>(ACTION);
    if (!action) return;
    if (event.key === ' ' && action instanceof HTMLAnchorElement && action.hasAttribute('href')) {
      event.preventDefault();
      action.click();
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const list = [...root.querySelectorAll<HTMLElement>(ACTION)].filter(isVisible);
    const index = list.indexOf(action);
    if (index < 0) return;
    let next: number;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = list.length - 1;
    else {
      const forward = (event.key === 'ArrowRight') !== isRtl(root);
      next = (index + (forward ? 1 : -1) + list.length) % list.length;
    }
    event.preventDefault();
    list[next]!.focus();
  };

  root.addEventListener('keydown', onKeydown);
  return {
    detach() {
      root.removeEventListener('keydown', onKeydown);
    },
  };
}
