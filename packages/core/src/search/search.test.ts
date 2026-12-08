import { expectTypeOf, test } from 'vitest';
import { searchDefaults, type SearchProps } from './search';

// The search's behavior is tested through the Vue component; this holds its defaults to its props.
test('the defaults are of the props’ own types, as `layout`', () => {
  expectTypeOf(searchDefaults).toMatchTypeOf<Partial<SearchProps>>();
});
