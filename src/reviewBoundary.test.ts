import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewFixturesEnabled } from './reviewBoundary';

test('review fixtures require both development and the explicit environment gate', () => {
  assert.equal(reviewFixturesEnabled(true, '1'), true);
  assert.equal(reviewFixturesEnabled(false, '1'), false);
  assert.equal(reviewFixturesEnabled(true, '0'), false);
});
