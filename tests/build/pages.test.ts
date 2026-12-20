import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readPage, exists } from './html.ts';
import { SITE } from '../../src/site.config.ts';

test('project page has the fixed layout and no demo for a write-up', () => {
  const html = readPage('dist-drafts', 'projects/example-writeup');
  for (const text of ['← All projects', 'Problem', 'Stack', 'Result', 'Write-up']) assert.ok(html.includes(text), text);
  assert.doesNotMatch(html, /class="demo"/);
});

test('drafts get no page in production', () => {
  assert.equal(exists('dist/projects/example-writeup/index.html'), false);
});

test('about page shows the bio and the CV link', () => {
  const html = readPage('dist', 'about');
  const text = html.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  assert.ok(text.includes(SITE.bio), 'bio text appears on the About page');
  assert.match(html, /href="\/cv\.pdf"/);
});

test('404 page exists and links home', () => {
  const html = readFileSync(new URL('../../dist/404.html', import.meta.url), 'utf8');
  assert.match(html, /href="\/"/);
});
