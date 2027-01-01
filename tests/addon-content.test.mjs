import test from 'node:test';
import assert from 'node:assert/strict';
import { backgroundEquipmentPackageOptions, resolveBackgroundEquipment } from '../scripts/background-equipment.mjs';
import { classFeatureIdentifier } from '../scripts/class-feature-identity.mjs';
import { spellDamageFeatureBonuses } from '../scripts/class-core-features.mjs';
import { permanentResistance } from '../scripts/class-powers.mjs';
import { subclassFeatureGrants } from '../scripts/subclass-features.mjs';
import { subclassAlwaysPreparedSpellNames } from '../scripts/subclass-spell-grants.mjs';

const glow = { type: 'feature', data: { classIdentifier: 'warlock', identifier: 'own-glow' } };
const warlock = [{ type: 'class', data: { classIdentifier: 'warlock', levels: 6 } }, glow];
const entries = [{ name: 'Own Dice', data: { classIdentifier: 'fighter', identifier: 'own-dice', levelGained: 3, source: 'Test Book' } }];
const state = () => [
  backgroundEquipmentPackageOptions('own-wanderer').length, resolveBackgroundEquipment('own-wanderer', { package: 'B' }).valid,
  classFeatureIdentifier({ classIdentifier: 'barbarian', identifier: 'own-rage' }), permanentResistance(glow.data),
  spellDamageFeatureBonuses(warlock, {}, ['fire'], { cha: 3 }).length,
  subclassFeatureGrants('fighter', 'Test Champion', 3, [], entries).length,
  subclassAlwaysPreparedSpellNames('cleric', 'Test Domain', 3).length,
];

test('what an addon brings exists only while it is there, and is read when asked for', async () => {
  assert.deepEqual(state(), [0, false, 'own-rage', null, 0, 0, 0]);
  await import('./addon-fixture.mjs');
  assert.deepEqual(state(), [2, true, 'rage', 'radiant', 1, 1, 2]);
});
