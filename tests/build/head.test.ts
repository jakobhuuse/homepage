import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readPage } from './html.ts';

const titleOf = (html: string) => html.match(/<title>([^<]*)<\/title>/)?.[1];

test('the tab shows the project, if any, and then the domain', () => {
  assert.equal(titleOf(readPage('dist', '')), 'huuse.dev');
  assert.equal(titleOf(readPage('dist', 'projects/acdc')), 'ACDC: finding corrosion in inspection photos · huuse.dev');
});

test('shared links still carry the name', () => {
  assert.match(readPage('dist', ''), /<meta property="og:title" content="Jakob Huuse">/);
  assert.match(readPage('dist', 'projects/acdc'), /<meta property="og:title" content="ACDC: [^"]+ · Jakob Huuse">/);
});

test('every page links both icons, with addresses that change with their contents', () => {
  const versioned = (file: string) => {
    const icon = readFileSync(new URL(`../../dist/${file}`, import.meta.url));
    return `/${file}?v=${createHash('sha256').update(icon).digest('hex').slice(0, 8)}`;
  };
  for (const route of ['', 'projects/acdc']) {
    const html = readPage('dist', route);
    assert.ok(html.includes(`<link rel="icon" href="${versioned('icon.png')}" type="image/png" sizes="180x180">`), 'PNG');
    assert.ok(html.includes(`<link rel="icon" href="${versioned('favicon.svg')}" type="image/svg+xml">`), 'SVG');
    assert.ok(html.includes(`<link rel="apple-touch-icon" href="${versioned('icon.png')}">`), 'Home Screen');
  }
});
