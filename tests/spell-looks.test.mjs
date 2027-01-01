import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spellArea, spellKey, spellLook } from '../scripts/spell-looks.mjs';
import { attackAction } from '../scripts/attack-action.mjs';

const pack = JSON.parse(readFileSync(new URL('../packs/source/spells.json', import.meta.url), 'utf8'));
const spells = new Map(pack.tables.find((t) => t.name === 'entries').rows.map((r) => [r.name, JSON.parse(r.data)]));
const look = (name, options) => spellLook(spells.get(name), name, options);

test('every spell of the pack shows something: at the casting, or at its attack roll', () => {
  for (const [name, data] of spells) {
    const seen = look(name) || look(name, { moment: 'attack' });
    assert.ok(seen?.fx.style, name);
    assert.match(seen.fx.color || '#000000', /^#[0-9a-f]{6}$/, name);
    assert.ok(seen.fx.shape || seen.fx.area, name);
    if (seen.fx.area) assert.ok(seen.fx.area.size > 0 && ['circle', 'cone', 'rect', 'ray'].includes(seen.fx.area.type), name);
    assert.ok(data.description);
  }
});

test('the known ones look as they should', () => {
  assert.deepEqual(look('Fireball'), { motion: 'spell', fx: { style: 'embers', shape: 'burst', area: { type: 'circle', size: 20 }, range: 150, unit: 'ft' } });
  assert.deepEqual(look('Lightning Bolt').fx.area, { type: 'ray', size: 100 });
  assert.deepEqual(look('Cone of Cold').fx.area, { type: 'cone', size: 60 });
  assert.equal(look('Cure Wounds').motion, 'cast');
  assert.equal(look('Spirit Guardians').fx.area, undefined);
});

test('darts grow with the slot; a ray has its own roll and is not counted', () => {
  assert.equal(look('Magic Missile', { slotLevel: 1 }).fx.count, 3);
  assert.equal(look('Magic Missile', { slotLevel: 4 }).fx.count, 6);
  assert.equal(look('Scorching Ray', { slotLevel: 5 }), null, 'its attack rolls show it');
  assert.equal(look('Scorching Ray', { moment: 'attack' }).fx.count, undefined);
  assert.equal(look('Spiritual Weapon').fx.shape, 'aura', 'the weapon appears first, and strikes later');
});

test('a renamed or translated spell is known by its icon, and an unknown one by its data', () => {
  const fireball = spells.get('Fireball');
  assert.equal(spellKey(fireball, 'Meu Fogo'), 'fireball');
  assert.equal(spellLook(fireball, 'Meu Fogo').fx.shape, 'burst');
  assert.equal(spellKey(spells.get("Hunter's Mark"), 'Marca'), 'hunters-mark');
  const pt = { school: 'evocation', range: '45 metros', damage: { formula: '8d6', type: 'cold' }, description: 'A neve cai numa Esfera, 6 metros de raio.' };
  assert.deepEqual(spellArea(pt), { type: 'circle', size: 6 });
  assert.deepEqual(spellLook(pt, 'Neve').fx, { style: 'frost', area: { type: 'circle', size: 6 }, range: 45, unit: 'm' });
  assert.ok(spellLook({}, '').fx.style);
});

test('an attack roll takes the look along', () => {
  const roll = { mode: 'public', total: 18, terms: [], meta: { isAttack: true, itemId: 'x', srd5eMotion: 'spell', srd5eFx: { style: 'embers' } } };
  assert.deepEqual(attackAction({ actorId: 'a', roll }).options.fx, { style: 'embers' });
});
