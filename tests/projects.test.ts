import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  typeLabel,
  primaryType,
  visible,
  newestFirst,
  typesPresent,
  filtersFor,
  formatMonth,
  resolveDemo,
} from '../src/lib/projects.ts';

test('typeLabel joins types with a middle dot', () => {
  assert.equal(typeLabel(['game', 'ml']), 'Game · ML');
});

test('primaryType is the first type', () => {
  assert.equal(primaryType(['game', 'ml']), 'game');
});

test('visible hides drafts unless asked', () => {
  const items = [{ draft: true }, { draft: false }];
  assert.equal(visible(items, false).length, 1);
  assert.equal(visible(items, true).length, 2);
});

test('newestFirst sorts by date descending without mutating', () => {
  const items = [
    { date: new Date('2026-01-01') },
    { date: new Date('2027-03-01') },
    { date: new Date('2026-12-01') },
  ];
  const before = items.map((i) => i.date.toISOString());
  const sorted = newestFirst(items).map((i) => i.date.toISOString().slice(0, 10));
  assert.deepEqual(sorted, ['2027-03-01', '2026-12-01', '2026-01-01']);
  assert.deepEqual(items.map((i) => i.date.toISOString()), before);
});

test('typesPresent returns types in canonical order', () => {
  assert.deepEqual(typesPresent([{ types: ['game'] }, { types: ['game', 'ml'] }]), ['ml', 'game']);
  assert.deepEqual(typesPresent([]), []);
});

test('filtersFor offers types only when there are at least two', () => {
  assert.deepEqual(filtersFor([{ types: ['ml'] }, { types: ['game'] }]), [
    { id: 'ml', label: 'ML' },
    { id: 'game', label: 'Games' },
  ]);
  assert.deepEqual(filtersFor([{ types: ['ml'] }, { types: ['ml'] }]), []);
  assert.deepEqual(filtersFor([]), []);
});

test('filtersFor offers demos when some projects, but not all, have one', () => {
  const demos = { id: 'demo', label: 'Demos' };
  assert.deepEqual(filtersFor([{ types: ['ml'], demo: 'Demo.astro' }, { types: ['ml'] }]), [demos]);
  assert.deepEqual(filtersFor([{ types: ['ml'], demo: 'Demo.astro' }, { types: ['game'] }]).at(-1), demos);
  assert.deepEqual(filtersFor([{ types: ['ml'], demo: 'Demo.astro' }]), []);
});

test('formatMonth uses UTC so date-only values do not shift', () => {
  assert.equal(formatMonth(new Date('2027-03-01')), 'Mar 2027');
});

test('resolveDemo returns the module key when the file exists', () => {
  assert.equal(
    resolveDemo(['/src/content/projects/a/Demo.astro'], 'a', 'Demo.astro'),
    '/src/content/projects/a/Demo.astro',
  );
});

test('resolveDemo throws a clear error for a missing file', () => {
  assert.throws(
    () => resolveDemo([], 'a', 'demo.astro'),
    /Project "a" sets demo: "demo.astro" but src\/content\/projects\/a\/demo.astro does not exist/,
  );
});
