import { describe, expect, test } from 'vitest';
import { messagesFor } from '../locale/messages';
import {
  createSnackbar,
  createSnackbarHost,
  type SnackbarHostProps,
  type SnackbarProps,
} from './snackbar';

const setup = (props: SnackbarProps = {}) =>
  createSnackbar({ props: () => props, messages: () => messagesFor('en').snackbar });
const host = (props: SnackbarHostProps = {}) => createSnackbarHost({ props: () => props });

describe('createSnackbar', () => {
  test('the message alone, without buttons', () => {
    const snackbar = setup();
    expect(snackbar.parts.root()).toEqual({
      class: 'rio-snackbar',
      'data-action-on-new-line': undefined,
      'data-dismissible': undefined,
    });
    expect(snackbar.parts.supportingText()).toEqual({ class: 'rio-snackbar__supporting-text' });
    expect(snackbar.parts.actions()).toEqual({ class: 'rio-snackbar__actions' });
    expect([snackbar.showsAction(), snackbar.showsDismiss(), snackbar.showsActions()]).toEqual([
      false,
      false,
      false,
    ]);
  });

  test('an action, a close button, or both hold the buttons', () => {
    const action = setup({ action: 'Undo' });
    expect([action.showsAction(), action.showsDismiss(), action.showsActions()]).toEqual([
      true,
      false,
      true,
    ]);
    const dismiss = setup({ dismissible: true });
    expect([dismiss.showsAction(), dismiss.showsDismiss(), dismiss.showsActions()]).toEqual([
      false,
      true,
      true,
    ]);
    expect(dismiss.parts.root()['data-dismissible']).toBe('');
    // An empty label is no action.
    expect(setup({ action: '' }).showsAction()).toBe(false);
  });

  test('the action goes under the message only when there is one', () => {
    expect(setup({ action: 'Undo', actionOnNewLine: true }).parts.root()).toMatchObject({
      'data-action-on-new-line': '',
    });
    expect(setup({ actionOnNewLine: true, dismissible: true }).parts.root()).toMatchObject({
      'data-action-on-new-line': undefined,
    });
  });
});

describe('createSnackbarHost', () => {
  test('a manual popover, centered, 12px off the bottom, and a status region', () => {
    expect(host().parts.root()).toEqual({
      class: 'rio-snackbar-host',
      popover: 'manual',
      'data-align': 'center',
      style: '--rio-snackbar-offset: 12px',
    });
    expect(host().parts.live()).toEqual({ class: 'rio-snackbar-live', role: 'status' });
    expect(host().placement()).toEqual({ offset: 12, anchor: undefined });
  });

  test('at the start edge, its own offset, lifted as the DOM behavior reports', () => {
    const lifted = createSnackbarHost({
      props: () => ({ align: 'start', offset: 24, anchor: '.player' }),
      clearance: () => ({ lift: 80, start: 0, end: 0 }),
    });
    expect(lifted.parts.root()).toMatchObject({
      'data-align': 'start',
      style: '--rio-snackbar-offset: 24px; --rio-snackbar-lift: 80px',
    });
    expect(lifted.placement()).toEqual({ offset: 24, anchor: '.player' });
  });

  test('kept off the start or the end edge, beside a rail, as the DOM behavior reports', () => {
    const beside = createSnackbarHost({
      props: () => ({}),
      clearance: () => ({ lift: 0, start: 96, end: 0 }),
    });
    expect(beside.parts.root().style).toBe(
      '--rio-snackbar-offset: 12px; --rio-snackbar-clear-start: 96px',
    );
  });
});

test('the action’s text button, labeled with it, and the close button, in its language', () => {
  const snackbar = setup({ action: 'Undo' });
  expect(snackbar.actionButton()).toEqual({ label: 'Undo', variant: 'text' });
  expect(snackbar.closeButton()).toEqual({ label: 'Dismiss', variant: 'standard', icon: 'close' });
});
