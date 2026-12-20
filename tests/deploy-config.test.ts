import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Without this file, `wrangler deploy` tries to reconfigure the project (adapter, sessions) and fails.
test('wrangler.jsonc serves the static build with the 404 page', () => {
  const config = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  assert.equal(config.name, 'homepage');
  assert.equal(config.assets.directory, './dist');
  assert.equal(config.assets.not_found_handling, '404-page');
  assert.equal(config.main, undefined, 'static site: no Worker script');
});
