import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { itemLook } from '../scripts/item-looks.mjs';
import { magicWeaponData } from '../scripts/magic-items.mjs';

const pack = (file) => {
  const found = new Map();
  (function walk(node) {
    if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === 'object') {
      if (node.name && node.type && node.data) found.set(node.name, { ...node, data: typeof node.data === 'string' ? JSON.parse(node.data) : node.data });
      else Object.values(node).forEach(walk);
    }
  })(JSON.parse(readFileSync(new URL(`../packs/source/${file}.json`, import.meta.url), 'utf8')));
  return found;
};
const equipment = pack('equipment');
const magic = pack('magic-items');
const look = (name) => itemLook(equipment.get(name) || magic.get(name) || assert.fail(name));

test('armor wears a whole set; mail has none yet', () => {
  assert.equal(look('Plate Armor'), 'plate-noble');
  assert.equal(look('Splint Armor'), 'plate-war');
  assert.equal(look('Studded Leather Armor'), 'leather-dark');
  assert.equal(look('Robe'), 'robe-long');
  assert.equal(look('Robe of the Archmagi'), 'robe-long');
  assert.equal(look('Dwarven Plate'), 'plate-noble');
  for (const name of ['Chain Shirt', 'Chain Mail', 'Ring Mail', 'Scale Mail', 'Dragon Scale Mail']) assert.equal(look(name), '', name);
});

test('magic pieces change one part', () => {
  assert.equal(look('Boots of Speed'), 'leather-travel:feet');
  assert.equal(look('Winged Boots'), 'leather-travel:feet');
  assert.equal(look('Gloves of Thievery'), 'leather-dark:hands');
  assert.equal(look('Gauntlets of Ogre Power'), 'plate-war:hands');
  assert.equal(look('Cloak of Protection'), 'cloak-green');
  assert.equal(look('Belt of Dwarvenkind'), '');
  assert.equal(look('Brooch of Shielding'), '');
  assert.equal(look('Ring of Mind Shielding'), '');
});

test('weapons and shields go to the hands', () => {
  assert.equal(look('Longsword'), 'weapon:longsword');
  assert.equal(look('Shield'), 'weapon:wooden-shield');
  assert.equal(look('Sentinel Shield'), 'weapon:wooden-shield');
  assert.equal(look('Staff of Fire'), 'weapon:ember-staff');
  assert.equal(look('Quarterstaff'), 'weapon:druid-staff');
  assert.equal(look('Whip'), '');
  assert.equal(itemLook({ type: 'weapon', name: 'Dagger', data: { identifier: 'dagger', primarySlot: 'offHand' } }), 'weapon:dagger:off');
});

test('the identifier decides when the name is translated or the weapon is magic', () => {
  assert.equal(itemLook({ type: 'armor', name: 'Armadura de Placas', data: { identifier: 'plate-armor' } }), 'plate-noble');
  assert.equal(itemLook({ type: 'weapon', name: 'Bordão', data: { identifier: 'quarterstaff' } }), 'weapon:druid-staff');
  const flame = magicWeaponData(magic.get('Flame Tongue').data, equipment.get('Greatsword').data);
  assert.equal(itemLook({ type: 'weapon', name: 'Flame Tongue (Greatsword)', data: flame }), 'weapon:longsword');
});

test('spells, feats and potions never dress anyone', () => {
  for (const type of ['spell', 'feat', 'consumable', 'class']) assert.equal(itemLook({ type, name: 'Cloak of Shadows', data: {} }), '');
  assert.equal(itemLook(null), '');
});
