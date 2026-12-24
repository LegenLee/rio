import type { DatePickerMessages } from '@rio-m3e/core';

/** What an app gives every date picker besides the props core reads */
export interface DatePickerAppProps {
  /** Makes dates unavailable, besides those outside `min` and `max`. */
  isDateDisabled?: (date: string) => boolean;
  /** A language tag. Without it, the one provided, or the document's, or the browser's. */
  locale?: string;
  /** Overrides the language's first day of the week: 1 (Monday) to 7 (Sunday). */
  firstDayOfWeek?: number;
  /** Replaces any of the text the picker shows. */
  messages?: Partial<DatePickerMessages>;
  /**
   * The text fields in M3's baseline style, from before M3 Expressive, as `RioBaselineTextField`'s.
   * Defaults to false, the expressive style.
   */
  baselineField?: boolean;
}
