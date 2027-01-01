import test from 'node:test';
import assert from 'node:assert/strict';
import { itemLook } from '../scripts/item-looks.mjs';
import { spellKey, spellLook } from '../scripts/spell-looks.mjs';

test('a chosen type decides the look, whatever the name says', () => {
  assert.equal(itemLook({ type: 'weapon', name: 'Espada Longa', data: { baseItem: 'dagger' } }), 'weapon:dagger');
  assert.equal(itemLook({ type: 'weapon', name: 'Espada Longa', data: { baseItem: 'dagger', primarySlot: 'offHand' } }), 'weapon:dagger:off');
  assert.equal(itemLook({ type: 'item', name: 'Qualquer Coisa', data: { baseItem: 'boots' } }), 'leather-travel:feet');
  assert.equal(itemLook({ type: 'armor', name: 'Placas', data: { baseItem: 'leather-armor' } }), 'leather-travel');
});

test('a blank or unknown type acts as the name and identifier do today', () => {
  assert.equal(itemLook({ type: 'weapon', name: 'Longsword', data: { baseItem: '' } }), 'weapon:longsword');
  assert.equal(itemLook({ type: 'weapon', name: 'Longsword', data: { baseItem: undefined } }), 'weapon:longsword');
  assert.equal(itemLook({ type: 'weapon', name: 'Whatever', data: { identifier: 'longsword', baseItem: 'zzz' } }), 'weapon:longsword');
  assert.equal(itemLook({ type: 'item', name: 'Mail', data: { baseItem: 'nope' } }), '');
});

test('a known type with no look gives none', () => {
  assert.equal(itemLook({ type: 'weapon', name: 'Longsword', data: { baseItem: 'whip' } }), '');
  assert.equal(itemLook({ type: 'armor', name: 'Shield', data: { baseItem: 'chain-mail', armorType: 'shield' } }), '');
});

test('Darkness is drawn by its key even when the spell has a Portuguese name', () => {
  const idata = { baseItem: 'darkness', description: 'Uma Esfera, 4,5 metros de raio.', school: 'evocação', range: '36 metros', spellLevel: 2 };
  assert.equal(spellKey(idata, 'Breu'), 'darkness');
  assert.equal(spellLook(idata, 'Breu').fx.style, 'shadow');
  assert.equal(spellKey({ baseItem: 'nope' }, 'Darkness'), 'darkness');
  assert.equal(spellKey({ baseItem: '' }, 'Darkness'), 'darkness');
});
