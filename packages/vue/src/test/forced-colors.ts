import { onTestFinished } from 'vitest';
import { cdp } from 'vitest/browser';

/**
 * The system's colors in place of the page's, as in Windows' contrast themes, until the test
 * finishes. Chromium only.
 */
export const forceColors = async () => {
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'forced-colors', value: 'active' }],
  });
  onTestFinished(async () => {
    await cdp().send('Emulation.setEmulatedMedia', { features: [] });
  });
};

/** A system color, as the browser computes it */
export const systemColor = (name: string) => {
  const probe = document.body.appendChild(document.createElement('span'));
  probe.style.color = name;
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
};
