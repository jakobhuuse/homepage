import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readPage } from './html.ts';

const scriptSrcs = (html: string) => new Set([...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]));

test('the snake page carries its demo and label', () => {
  const html = readPage('dist-drafts', 'projects/example-snake');
  assert.match(html, /snake-canvas/);
  assert.match(html, /<span class="kind">Game<\/span>/);
  assert.match(html, /<span class="demo-tag">Demo<\/span>/);
});

test('the homepage never loads the snake demo', () => {
  const home = readPage('dist-drafts', '');
  assert.doesNotMatch(home, /snake-canvas/);
  const homeSrcs = scriptSrcs(home);
  const writeupSrcs = scriptSrcs(readPage('dist-drafts', 'projects/example-writeup'));
  const snakeOnly = [...scriptSrcs(readPage('dist-drafts', 'projects/example-snake'))].filter((s) => !writeupSrcs.has(s));
  assert.deepEqual(snakeOnly.filter((s) => homeSrcs.has(s)), []);
  assert.doesNotMatch(home, /createGame|TICK_MS/);
});

test('the drafts homepage shows All, ML, Games and Demos filters', () => {
  const home = readPage('dist-drafts', '');
  assert.match(home, /data-filter="all"[^>]*>All</);
  assert.match(home, /data-filter="game"[^>]*>Games</);
  assert.match(home, /data-filter="ml"[^>]*>ML</);
  assert.match(home, /data-filter="demo"[^>]*>Demos</);
});

test('exactly the projects tagged Demo match the Demos filter', () => {
  const rows = readPage('dist-drafts', '').split('<li class="row').slice(1);
  assert.ok(rows.length > 0);
  for (const row of rows) {
    const matches = /data-filters="([^"]+)"/.exec(row)?.[1].split(' ') ?? [];
    assert.equal(matches.includes('demo'), /<h2>.*?<span class="demo-tag">Demo<\/span><\/h2>/s.test(row));
  }
});
