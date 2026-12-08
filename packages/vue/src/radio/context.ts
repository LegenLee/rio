import type { RadioGroupContext } from '@rio-m3e/core';
import type { InjectionKey } from 'vue';

/** What a `RioRadioGroup` gives the radio buttons inside it, which core's radio buttons read */
export const radioGroupKey: InjectionKey<RadioGroupContext> = Symbol('rio-radio-group');
