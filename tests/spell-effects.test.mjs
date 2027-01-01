import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SPELL_EFFECTS, spellCode } from '../scripts/spell-effects.mjs';
import { withPtSpellMechanics } from '../scripts/spell-text-ptbr.mjs';
import { SPELL_KEYS } from '../scripts/spell-looks.mjs';

const rows = JSON.parse(readFileSync(new URL('../packs/source/spells.json', import.meta.url), 'utf8')).tables[0].rows;

test('the SRD pack and the effects by type code say the same', () => {
  const packed = rows.map((row) => [spellCode(row.name), JSON.parse(row.data).effects]).filter(([, effects]) => effects?.length);
  assert.equal(packed.length, Object.keys(SPELL_EFFECTS).length);
  for (const [code, effects] of packed) assert.deepEqual(effects.map(({ icon, ...effect }) => effect), SPELL_EFFECTS[code], code);
  for (const code of Object.keys(SPELL_EFFECTS)) assert.ok(SPELL_KEYS.includes(code), code);
});

test('a book spell with a type code takes the effects of the SRD, without its English name', () => {
  const [effect] = withPtSpellMechanics({ baseItem: 'shield-of-faith', description: '<p>Um campo cintilante.</p>' }).effects;
  assert.deepEqual([effect.name, effect.changes[0].key, effect.changes[0].value], [undefined, 'attributes.da.bonus', 2]);
  assert.equal(withPtSpellMechanics({ baseItem: 'aid', description: '' }).effects.length, 8);
  assert.equal(withPtSpellMechanics({ baseItem: 'fireball', description: '' }).effects, undefined);
  assert.equal(withPtSpellMechanics({ baseItem: 'toString', description: '' }).effects, undefined);
});

test('the effects of the copy itself win, even when its owner emptied them', () => {
  assert.deepEqual(withPtSpellMechanics({ baseItem: 'bless', effects: [], description: '' }).effects, []);
});
