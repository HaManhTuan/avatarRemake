import { expect, test } from 'vitest';
import { SPECIES } from '../../src/art/fish.ts';
import { FISH } from '../../src/core/data/fish.ts';

test('TC-T17.1: loài nào trong bảng cá cũng có hình, không có hình thừa', () => {
  expect(Object.keys(SPECIES).sort()).toEqual(FISH.map((f) => f.id).sort());
});
