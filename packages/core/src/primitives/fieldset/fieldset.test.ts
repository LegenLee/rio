import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { attachFieldset } from './fieldset';

/** The page's `html`, with a `<div class="control">` in it, and beside that a native input. */
const page = (html: string) => {
  const root = document.createElement('div');
  root.innerHTML = html.replace('$', '<div class="control"></div><input>');
  document.body.append(root);
  onTestFinished(() => root.remove());
  const control = root.querySelector<HTMLElement>('.control')!;
  const reports: boolean[] = [];
  const handle = attachFieldset(control, (disabled) => reports.push(disabled));
  onTestFinished(() => handle.detach());
  return {
    root,
    control,
    reports,
    handle,
    /** What the browser makes of the input beside it */
    native: () => root.querySelector('input')!.matches(':disabled'),
    fieldset: (name: string) => root.querySelector<HTMLFieldSetElement>(`fieldset.${name}`)!,
  };
};

/** Once the changes made now are reported */
const settled = () => new Promise((resolve) => setTimeout(resolve));

describe('attachFieldset', () => {
  test.each([
    ['none around', '$', false],
    ['one that is on', '<fieldset>$</fieldset>', false],
    ['a disabled one', '<fieldset disabled>$</fieldset>', true],
    ['a disabled one around another', '<fieldset disabled><fieldset>$</fieldset></fieldset>', true],
    ['a disabled one beside it', '<fieldset disabled></fieldset>$', false],
    ['in the first legend', '<fieldset disabled><legend>$</legend></fieldset>', false],
    [
      'in the first legend, after other content',
      '<fieldset disabled><p>Text</p><legend><span>$</span></legend></fieldset>',
      false,
    ],
    [
      'in the second legend',
      '<fieldset disabled><legend>One</legend><legend>$</legend></fieldset>',
      true,
    ],
    [
      'in a legend that isn’t the fieldset’s child',
      '<fieldset disabled><div><legend>$</legend></div></fieldset>',
      true,
    ],
    [
      'in the first legend of one in a disabled one',
      '<fieldset disabled><fieldset disabled><legend>$</legend></fieldset></fieldset>',
      true,
    ],
  ])('as the browser has it: %s', (_, html, disabled) => {
    const { reports, native } = page(html);
    expect(native()).toBe(disabled);
    expect(reports).toEqual(disabled ? [true] : []);
  });

  test('follows each fieldset around it, and reports only a change', async () => {
    const { reports, native, fieldset } = page(
      '<fieldset class="outer"><fieldset class="inner">$</fieldset></fieldset>',
    );
    const steps = [
      ['outer', true, [true]],
      ['inner', true, [true]],
      ['outer', false, [true]],
      ['inner', false, [true, false]],
    ] as const;
    for (const [name, disabled, reported] of steps) {
      fieldset(name).disabled = disabled;
      await settled();
      expect(reports).toEqual(reported);
      expect(reports.at(-1)).toBe(native());
    }
  });

  test.each(['pointerdown', 'click', 'keydown', 'wheel', 'focusin'])(
    'moved elsewhere, it is read again on %s, before any listener inside the element',
    async (type) => {
      const { root, control, reports, fieldset } = page(
        '<fieldset class="off" disabled></fieldset>$',
      );
      const seen: (boolean | undefined)[] = [];
      const inside = control.appendChild(document.createElement('span'));
      inside.addEventListener(type, () => seen.push(reports.at(-1)));
      const act = () => inside.dispatchEvent(new Event(type, { bubbles: true }));
      act();
      fieldset('off').append(control);
      act();
      expect(seen).toEqual([undefined, true]);
      // The one it is in now is followed, and out of it, no more.
      fieldset('off').disabled = false;
      await settled();
      expect(reports).toEqual([true, false]);
      root.append(control);
      act();
      fieldset('off').disabled = true;
      await settled();
      expect(reports).toEqual([true, false]);
    },
  );

  test('moved from one fieldset to another, it follows that one, not the first', async () => {
    const { control, reports, fieldset } = page(
      '<fieldset class="first">$</fieldset><fieldset class="second"></fieldset>',
    );
    fieldset('second').append(control);
    control.dispatchEvent(new Event('focusin'));
    fieldset('first').disabled = true;
    await settled();
    expect(reports).toEqual([]);
    fieldset('second').disabled = true;
    await settled();
    expect(reports).toEqual([true]);
  });

  test('detached, it reports it gone, and stops', async () => {
    const { control, reports, handle, fieldset } = page(
      '<fieldset class="it" disabled>$</fieldset>',
    );
    handle.detach();
    expect(reports).toEqual([true, false]);
    fieldset('it').disabled = false;
    fieldset('it').disabled = true;
    await settled();
    control.dispatchEvent(new Event('click'));
    expect(reports).toEqual([true, false]);
  });

  test('with no fieldset around, it watches nothing', () => {
    const observe = vi.spyOn(MutationObserver.prototype, 'observe');
    onTestFinished(() => observe.mockRestore());
    page('$');
    expect(observe).not.toHaveBeenCalled();
    page('<fieldset>$</fieldset>');
    expect(observe).toHaveBeenCalledOnce();
  });
});
