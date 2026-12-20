import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findPlaceholders } from '../src/lib/placeholders.ts';

test('finds keys whose value starts with TODO', () => {
  assert.deepEqual(findPlaceholders({ name: 'TODO: Your Name', url: 'https://x.dev' }), ['name']);
});

test('returns nothing when filled in', () => {
  assert.deepEqual(findPlaceholders({ name: 'Ada' }), []);
});

test('only a leading TODO counts', () => {
  assert.deepEqual(findPlaceholders({ intro: 'I wrote TODO lists' }), []);
});
