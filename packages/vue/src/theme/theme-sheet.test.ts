import { attachThemeSheet, createThemeCss, createThemeVariables } from '@rio-m3e/tokens';
import { expect, onTestFinished, test } from 'vitest';

// `attachThemeSheet` in a browser, where a document adopts only a stylesheet made in its own window
test('a frame’s document adopts the stylesheet, made in the frame’s window', async () => {
  const frame = document.body.appendChild(document.createElement('iframe'));
  onTestFinished(() => frame.remove());
  const inner = frame.contentDocument!;
  const handle = attachThemeSheet(inner, createThemeCss({ sourceColor: '#006a6a' }));
  expect(inner.adoptedStyleSheets).toHaveLength(1);
  expect(document.adoptedStyleSheets).not.toContain(inner.adoptedStyleSheets[0]);
  const primary = () =>
    getComputedStyle(inner.documentElement).getPropertyValue('--rio-color-primary').trim();
  expect(primary()).toBe(createThemeVariables({ sourceColor: '#006a6a' })['--rio-color-primary']);
  handle.detach();
  expect(inner.adoptedStyleSheets).toHaveLength(0);
  expect(primary()).toBe('');
});
