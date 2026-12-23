import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const css = read('src/styles/global.css');

function token(name: string): string {
  const value = css.match(new RegExp(`^\\s*--${name}:\\s*([^;]+);`, 'm'))?.[1];
  assert.ok(value, `--${name} is defined`);
  const reference = value.match(/^var\(--([\w-]+)\)$/)?.[1];
  return reference ? token(reference) : value;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

test('the site uses the palette colours', () => {
  assert.equal(token('bg'), '#0d1117');
  assert.equal(token('heading'), '#f0f6fc');
  assert.equal(token('accent'), '#4bb3e0');
  assert.equal(token('ml'), '#967bb6');
  assert.equal(token('game'), '#50c878');
});

test('every text colour is readable on the page and on raised surfaces', () => {
  for (const text of ['heading', 'text', 'muted', 'faint', 'accent']) {
    for (const background of ['bg', 'surface']) {
      const ratio = contrast(token(text), token(background));
      assert.ok(ratio >= 4.5, `--${text} on --${background} is ${ratio.toFixed(2)}:1`);
    }
  }
});

test('the link-preview image uses only colours from the stylesheet', () => {
  const used = read('scripts/og-image.typ').match(/#[0-9a-f]{6}\b/g) ?? [];
  assert.ok(used.length > 0);
  for (const colour of used) assert.ok(css.includes(colour), `${colour} is in global.css`);
});
