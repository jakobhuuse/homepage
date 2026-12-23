import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { readPage } from './html.ts';
import { SITE } from '../../src/site.config.ts';

/** Folder names of the projects whose header doesn't mark them as drafts. */
function publishedIds(): string[] {
  const dir = new URL('../../src/content/projects/', import.meta.url);
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((id) => {
      const header = readFileSync(new URL(`${id}/index.mdx`, dir), 'utf8').split(/^---$/m)[1];
      return !/^draft:\s*true\s*$/m.test(header);
    });
}

test('production homepage lists every published project and no drafts', () => {
  const html = readPage('dist', '');
  const published = publishedIds();
  const listed = [...html.matchAll(/href="\/projects\/([^"/]+)\/"/g)].map((m) => m[1]);
  assert.deepEqual(listed.sort(), published.sort());
  assert.equal(html.includes('First projects coming soon.'), published.length === 0, 'empty state only without projects');
});

test('drafts homepage lists the example write-up, all rows visible', () => {
  const html = readPage('dist-drafts', '');
  assert.match(html, /Example: a write-up without a demo/);
  assert.match(html, /href="\/projects\/example-writeup\/"/);
  assert.match(html, /Dec 2026/);
  assert.doesNotMatch(html, /class="row"[^>]*hidden/);
});

test('filter buttons appear only for types that are listed', () => {
  const html = readPage('dist-drafts', '');
  const listed = new Set([...html.matchAll(/data-types="([^"]+)"/g)].flatMap((m) => m[1].split(' ')));
  const filters = [...html.matchAll(/data-filter="([^"]+)"/g)].map((m) => m[1]).filter((f) => f !== 'all');
  for (const f of filters) assert.ok(listed.has(f), `filter "${f}" has no listed project`);
  assert.equal(filters.length, listed.size < 2 ? 0 : listed.size);
});

test('both homepages link the CV from the top bar', () => {
  for (const out of ['dist', 'dist-drafts'] as const) {
    const html = readPage(out, '');
    assert.ok(html.includes(`href="${SITE.cvPath}"`), 'CV link');
    assert.match(html, /class="cv"/);
  }
});

test('homepage shows the headline and intro, and the top bar has the email address', () => {
  const html = readPage('dist', '');
  const text = html.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  assert.ok(text.includes(SITE.headline), 'headline');
  assert.ok(text.includes(SITE.intro), 'intro');
  assert.ok(html.includes(`href="mailto:${SITE.email}"`), 'email link');
  assert.doesNotMatch(html, /href="\/about/);
});

test('the top bar and the browser tab icon show the same logo', () => {
  const icon = readFileSync(new URL('../../dist/favicon.svg', import.meta.url), 'utf8');
  const shape = icon.match(/<path[^>]*\sd="([^"]+)"/)?.[1];
  assert.ok(shape, 'favicon has a logo shape');
  const home = readPage('dist', '').match(/<a class="name"[\s\S]*?<\/a>/)?.[0] ?? '';
  assert.ok(home.includes(`d="${shape}"`), 'logo in the top bar');
  assert.match(home, /<svg[^>]*aria-hidden="true"/, 'logo is decorative: the link is named by the text');
  assert.ok(home.includes(SITE.name), 'name stays next to the logo');
});
