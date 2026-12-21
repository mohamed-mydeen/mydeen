import test from 'node:test';
import assert from 'node:assert/strict';
import { GRADUATION_CUTOFF_MS, isGraduated } from './graduation.ts';

test('graduation switches at midnight on May 1, 2027 in India', () => {
  assert.equal(isGraduated(Date.parse('2027-04-01T00:00:00+05:30')), false);
  assert.equal(isGraduated(Date.parse('2027-04-30T23:59:59.999+05:30')), false);
  assert.equal(isGraduated(Date.parse('2027-05-01T00:00:00+05:30')), true);
  assert.equal(isGraduated(GRADUATION_CUTOFF_MS + 1), true);
  assert.equal(isGraduated(Date.parse('2028-01-01T00:00:00Z')), true);
});
