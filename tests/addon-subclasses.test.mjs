import './addon-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { subclassFeatureGrants } from '../scripts/subclass-features.mjs';
import { selectClassFeaturesToGrant } from '../scripts/class-feature-grants.mjs';
import { resolveSubclassAlwaysPreparedSpells } from '../scripts/subclass-spell-grants.mjs';

const entry = (name, classIdentifier, identifier, levelGained, source = 'Test Book') => ({ name, data: { classIdentifier, identifier, levelGained, source } });
const pack = [
  entry('Own Dice', 'fighter', 'own-dice', 3), entry('Own Finish', 'fighter', 'own-finish', 10),
  entry('Own Finish', 'fighter', 'own-finish', 18), entry('Other Feature', 'fighter', 'own-other', 2),
  entry('Own Critical', 'fighter', 'own-critical', 3), entry('Improved Critical', 'fighter', 'improved-critical', 3, 'SRD 5.2 (CC-BY-4.0)'),
  entry('Own Form', 'rogue', 'own-form', 3),
];
const names = (...args) => subclassFeatureGrants(...args).map((grant) => `${grant.name} ${grant.data.levelGained}`);

test('an addon subclass grants its own features by level, and only once', () => {
  assert.deepEqual(names('fighter', 'Test Champion', 10, [], pack), ['Own Dice 3', 'Own Critical 3', 'Own Finish 10']);
  const owned = subclassFeatureGrants('fighter', 'Test Champion', 10, [], pack);
  assert.deepEqual(names('fighter', 'Test Champion', 18, owned, pack), ['Own Finish 18']);
});

test('a feature the pack filed under another class is granted as the right class', () => {
  const [grant] = subclassFeatureGrants('warlock', 'Test Patron', 3, [], pack);
  assert.equal(grant.data.classIdentifier, 'warlock');
});

test('addon always-prepared spells resolve by level and never block when a book is missing', () => {
  const spells = ['Bless', 'Beacon of Hope'].map((name) => ({ name, data: { spellLevel: 2 } }));
  const result = resolveSubclassAlwaysPreparedSpells('cleric', 'Test Domain', 3, spells);
  assert.equal(result.valid, true);
  assert.deepEqual(result.grants.map((grant) => grant.name), ['Bless']);
});

test('class progression never hands out the features of an addon subclass', () => {
  const picked = (cls) => selectClassFeaturesToGrant(pack, cls, 0, 20).selected.map((feature) => feature.name);
  assert.deepEqual(picked('fighter'), ['Other Feature']);
  assert.deepEqual(picked('rogue'), []);
});

test('a class feature that a book reprints is granted once, from the SRD', () => {
  const both = [entry('Action Surge', 'fighter', 'own-surge', 2), entry('Action Surge', 'fighter', 'action-surge', 2, 'SRD 5.2 (CC-BY-4.0)')];
  assert.deepEqual(selectClassFeaturesToGrant(both, 'fighter', 0, 20).selected.map((feature) => feature.data.identifier), ['action-surge']);
});
