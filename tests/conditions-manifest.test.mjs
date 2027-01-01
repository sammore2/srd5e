// The Loom takes the conditions of a world from the manifest of its system: each one needs a name in every language.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONDITIONS } from '../scripts/config.mjs';

const json = (file) => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
const { conditions, languages } = json('ruleset.json');

test('the manifest declares every condition the ruleset registers by code', () => {
  const ids = conditions.map((condition) => condition.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(CONDITIONS.map(({ id }) => id).filter((id) => !ids.includes(id)), []);
});

test('every declared condition has a name in every language, a color and an icon', () => {
  for (const { lang, path } of languages) {
    const bundle = json(path);
    for (const { id, label, color, icon } of conditions) {
      assert.equal(typeof label.split('.').reduce((node, key) => node?.[key], bundle), 'string', `${lang}: ${id}`);
      assert.match(color, /^#[0-9a-f]{6}$/);
      assert.match(icon, /^fa-solid fa-/);
    }
  }
});
