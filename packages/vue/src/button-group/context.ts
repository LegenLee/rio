import type { ButtonGroupContext } from '@rio-m3e/core';
import type { InjectionKey } from 'vue';

/** What `RioButtonGroup` provides to the buttons inside it, which core's buttons read (`group`) */
export const buttonGroupKey: InjectionKey<ButtonGroupContext> = Symbol('RioButtonGroup');
