import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readPage, exists } from './html.ts';
import { PHOTOS, VIEWS } from '../../src/content/projects/acdc/viewer.ts';

const html = readPage('dist', 'projects/acdc');

test('every image in the ACDC viewer is in the build', () => {
  const images = [...html.matchAll(/<img\b[^>]*data-image=[^>]*>/g)].map((m) => m[0]);
  assert.equal(images.length, PHOTOS.length * VIEWS.length);
  for (const img of images) {
    const src = img.match(/\ssrc="([^"]+)"/)?.[1];
    assert.ok(src && exists(`dist${src}`), img);
  }
});

test('the ACDC page says the results are saved, and is not labelled a demo', () => {
  assert.match(html, /saved results/);
  assert.doesNotMatch(html, /class="demo-tag"/);
});

test('on phones, the YOLO26 label gets its own line so the three options fit side by side', () => {
  assert.match(html, /class="choices trained"[^>]*aria-labelledby="viewer-yolo"/);
  const source = readFileSync(new URL('../../src/content/projects/acdc/Viewer.astro', import.meta.url), 'utf8');
  const phone = source.match(/@media \(max-width: 500px\) \{([\s\S]*?)\n  \}/)?.[1] ?? '';
  assert.match(phone, /\.trained span \{[^}]*flex-basis: 100%/);
  assert.match(phone, /\.trained button \{[^}]*flex: 1/);
});
