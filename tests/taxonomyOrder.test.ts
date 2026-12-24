import assert from 'node:assert/strict';
import { applyStoredOrder } from '../src/lib/taxonomyOrder';

// Stored order leads; items still present keep stored order.
assert.deepEqual(
  applyStoredOrder(['A', 'B', 'C'], ['C', 'A']),
  ['C', 'A', 'B'],
);

// Un-ordered (not in stored) items append in derived order, at the end.
assert.deepEqual(
  applyStoredOrder(['X', 'Y', 'Z'], []),
  ['X', 'Y', 'Z'],
);

// Stored names no longer present are dropped.
assert.deepEqual(
  applyStoredOrder(['A', 'B'], ['Z', 'B', 'A']),
  ['B', 'A'],
);

// Duplicates in stored order do not duplicate output.
assert.deepEqual(
  applyStoredOrder(['A', 'B'], ['A', 'A', 'B']),
  ['A', 'B'],
);

console.log('taxonomyOrder tests passed');
