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
  assert.match(html, /Example: A write-up without a demo/);
  assert.match(html, /href="\/projects\/example-writeup\/"/);
  assert.match(html, /Dec 2026/);
  assert.doesNotMatch(html, /<li class="row[^>]*hidden/);
});

test('every filter button matches a listed project', () => {
  const html = readPage('dist-drafts', '');
  const listed = new Set([...html.matchAll(/data-filters="([^"]+)"/g)].flatMap((m) => m[1].split(' ')));
  const filters = [...html.matchAll(/data-filter="([^"]+)"/g)].map((m) => m[1]).filter((f) => f !== 'all');
  for (const f of filters) assert.ok(listed.has(f), `filter "${f}" has no listed project`);
});

test('both homepages link the CV from the top bar', () => {
  for (const out of ['dist', 'dist-drafts'] as const) {
    const html = readPage(out, '');
    const nav = html.match(/<nav aria-label="Main">.*?<\/nav>/s)?.[0] ?? '';
    assert.ok(nav.includes(`href="${SITE.cvPath}"`), 'CV link');
  }
});

test('each project in the list is marked with its main type', () => {
  const rows = [...readPage('dist-drafts', '').matchAll(/<li class="([^"]+)" data-filters="(\w+)/g)];
  assert.ok(rows.length > 0);
  for (const [, classes, type] of rows) assert.equal(classes, `row row-${type}`);
});

test('the title link of each project covers its whole row', () => {
  const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(css, /\.row \{[^}]*position: relative/, 'the row bounds the link');
  const cover = css.match(/\.row h2 a::after \{([^}]*)\}/)?.[1] ?? '';
  assert.match(cover, /content: ''/);
  assert.match(cover, /position: absolute/);
  assert.match(cover, /inset: 0/);
});

test('project rows show an arrow, and respond to the mouse and keyboard', () => {
  const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');
  const arrow = css.match(/\.row::after \{([^}]*)\}/)?.[1] ?? '';
  assert.match(arrow, /content: '→'/);
  assert.match(arrow, /pointer-events: none/, 'the arrow must not block the link under it');
  assert.match(css, /\.row:hover h2 a::after/);
  assert.match(css, /\.row:has\(a:focus-visible\) h2 a::after/);
  assert.match(css, /prefers-reduced-motion/);
});

test('the Demo tag never wraps onto a line of its own', () => {
  const html = readPage('dist-drafts', '');
  assert.match(html, /<\/a>(&nbsp;|\u00a0)<span class="demo-tag">/, 'a non-breaking space ties it to the title');
  const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(css, /\.row \.demo-tag \{[^}]*display: inline;/, 'browsers may break the line before an inline-block');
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
  const shapes = (html: string) => [...html.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
  const icon = readFileSync(new URL('../../dist/favicon.svg', import.meta.url), 'utf8');
  const home = readPage('dist', '').match(/<a class="name"[\s\S]*?<\/a>/)?.[0] ?? '';
  assert.equal(shapes(icon).length, 2, 'the h and the house');
  assert.deepEqual(shapes(home), shapes(icon));
  assert.match(home, /<svg[^>]*aria-hidden="true"/, 'logo is decorative: the link is named by the text');
  assert.ok(home.includes(SITE.name), 'name stays next to the logo');
});
