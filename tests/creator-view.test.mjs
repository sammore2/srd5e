import test from 'node:test';
import assert from 'node:assert/strict';
import { booksOf, describe, heldByClass, lineagesOf, markSrdCopies, plainText, tilesOf } from '../scripts/creator-view.mjs';

const species = (id, name, identifier, sourceId = 's1', sourceName = 'Book') => ({ id, name, sourceId, sourceName, data: { identifier } });
const high = species('1', 'High Elf', 'elf-high');
const wood = species('2', 'Wood Elf', 'elf-wood');
const human = species('3', 'Human', 'human');
const other = species('4', 'Wood Elf', 'elf-wood', 's2', 'Other book');

test('lineages of a species share one tile, named after it, in each book', () => {
  const tiles = tilesOf([high, wood, human, other], { parents: [species('0', 'Elf', 'elf')], picked: { entryId: '2', sourceId: 's1' }, head: (body) => `${body}.webp` });
  assert.deepEqual(tiles.map((tile) => [tile.name, tile.picked, tile.imgUrl]), [['Elf', true, 'elf.webp'], ['Human', false, 'human.webp'], ['Wood Elf', false, 'elf.webp']]);
  assert.deepEqual(lineagesOf([high, wood, human, other], wood), [high, wood]);
  assert.deepEqual(lineagesOf([high, wood, human], human), [human]);
});

test('homebrew without a picture gets its initial, and a book hides the others', () => {
  const [tile] = tilesOf([high, species('9', 'cogling', 'cogling', 's2', 'Other book')], { book: 'Other book', head: (body) => body });
  assert.deepEqual([tile.name, tile.imgUrl, tile.initial], ['cogling', '', 'C']);
  assert.deepEqual(booksOf([high, other, wood]), ['Book', 'Other book']);
});

test('what the SRD has too is offered once, in the SRD version', () => {
  const srd = 'local::srd5e::packs/x.sqlite', book = 'local::some-book::x.sqlite';
  const entry = (id, type, name, sourceId, data = {}) => ({ id, type, name, sourceId, sourceName: sourceId, data });
  const all = markSrdCopies([
    entry('1', 'class', 'Bard', srd, { classIdentifier: 'bard' }), entry('2', 'class', 'Bardo', book, { classIdentifier: 'bard' }),
    entry('3', 'class', 'Alchemist', book, { classIdentifier: 'alchemist' }), entry('4', 'spell', 'Planar Ally', srd), entry('5', 'spell', 'Amigo de Longe', book, { baseItem: 'planar-ally' }),
  ]);
  assert.deepEqual(all.filter((one) => one.srdCopy).map((one) => one.id), ['2', '5']);
  assert.deepEqual(tilesOf(all.slice(0, 3)).map((tile) => tile.name), ['Alchemist', 'Bard']);
  assert.deepEqual(tilesOf(all.slice(0, 3), { book }).map((tile) => tile.name), ['Alchemist', 'Bardo']);
});

test('compendium text is read as facts and plain text', () => {
  const entry = { data: { description: '<p>Feat: Alert (see @UUID[x.y]{Feats})</p><p>A life &amp; more.</p>' } };
  assert.deepEqual(describe(entry), { facts: [['Feat', 'Alert (see Feats)']], text: 'A life & more.' });
  assert.deepEqual(describe({ data: { description: 'Valores de Atributo: Força, Carisma Talento: Veloz Equipamento: Leve A ou B: (A) 3 Potes' } }).facts,
    [['Valores de Atributo', 'Força, Carisma'], ['Talento', 'Veloz'], ['Equipamento', 'Leve A ou B: (A) 3 Potes']]);
  assert.equal(plainText(undefined), '');
});

test('an unknown class holds nothing', () => {
  assert.deepEqual(heldByClass('constructor'), []);
  assert.equal(heldByClass('wizard').length, 1);
});
