import './addon-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { itemBody } from '../scripts/item-bodies.mjs';

const race = (name, identifier) => ({ type: 'race', name, system: identifier ? { identifier } : {} });

test('each species gives its body', () => {
  for (const id of ['elf', 'dwarf', 'gnome', 'halfling', 'goliath', 'orc', 'tiefling', 'dragonborn']) {
    assert.equal(itemBody(race(id, id)), id, id);
  }
});

test('a lineage takes its species body', () => {
  assert.equal(itemBody(race('Wood Elf', 'elf-wood')), 'elf');
  assert.equal(itemBody(race('High Elf', 'elf-high')), 'elf');
  assert.equal(itemBody(race('Drow', 'elf-drow')), 'elf-dark');
  assert.equal(itemBody(race('Forest Gnome', 'gnome-forest')), 'gnome');
  assert.equal(itemBody(race('Rock Gnome', 'gnome-rock')), 'gnome');
  assert.equal(itemBody(race('Abyssal Tiefling', 'tiefling-abyssal')), 'tiefling');
});

test('a species with only a name is read by its name', () => {
  assert.equal(itemBody({ type: 'race', name: 'Elf (Drow)' }), 'elf-dark');
  assert.equal(itemBody({ type: 'race', name: 'Elf (Wood Elf)' }), 'elf');
  assert.equal(itemBody({ type: 'race', name: 'Dragonborn' }), 'dragonborn');
});

test('human, half-elf, homebrew and other items give no body', () => {
  assert.equal(itemBody(race('Skyborn', 'skyborn')), 'aasimar', 'a species of an addon names its body');
  assert.equal(itemBody(race('Human', 'human')), '');
  assert.equal(itemBody({ type: 'race', name: 'Half-Elf' }), '');
  assert.equal(itemBody(race('Half-Elf', 'half-elf')), '');
  assert.equal(itemBody(race('Homebrew Dwarf Plus', 'homebrew-dwarf')), '');
  assert.equal(itemBody({ type: 'feat', name: 'Elf', system: {} }), '');
  assert.equal(itemBody({ type: 'race' }), '');
  assert.equal(itemBody(null), '');
});
