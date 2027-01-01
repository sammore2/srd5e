import test from 'node:test';
import assert from 'node:assert/strict';
import { attackAction, registerAttackActions, weaponMotion } from '../scripts/attack-action.mjs';

const attack = (natural, total, over = {}, mode = 'public') => ({
  actorId: 'hero', userId: 'me',
  roll: { mode, total, terms: [{ kind: 'dice', faces: 20, rolls: [natural] }],
    meta: { isAttack: true, itemId: 'sword', srd5eMotion: 'melee1h', targets: [{ castId: 'goblin', name: 'Goblin', ac: 15 }], ...over } },
});
const ended = (message) => attackAction(message).options.outcome;

test('each target gets its own outcome, by its token id', () => {
  assert.deepEqual(ended(attack(13, 18)), { goblin: 'hit' });
  assert.deepEqual(ended(attack(7, 12)), { goblin: 'miss' });
  assert.deepEqual(ended(attack(20, 22)), { goblin: 'critical' });
  assert.deepEqual(ended(attack(1, 30)), { goblin: 'miss' });
  assert.deepEqual(ended(attack(19, 24, { srd5eCriticalThreshold: 19 })), { goblin: 'critical' });
  const two = attackAction(attack(13, 18, { targets: [{ castId: 'a', ac: 18 }, { castId: 'b', ac: 19 }] }));
  assert.deepEqual(two.options, { motion: 'melee1h', targets: ['a', 'b'], outcome: { a: 'hit', b: 'miss' } });
});

test('no target swings at the air; an unknown armor class says nothing of the outcome', () => {
  assert.deepEqual(attackAction(attack(13, 18, { targets: undefined })).options, { motion: 'melee1h', targets: [], outcome: {} });
  assert.deepEqual(attackAction(attack(13, 18, { targets: [{ castId: 'x' }] })).options, { motion: 'melee1h', targets: ['x'], outcome: {} });
});

test('hidden rolls, other rolls and items with their own effect show nothing', () => {
  for (const mode of ['gmroll', 'blindroll', 'selfroll']) assert.equal(attackAction(attack(13, 18, {}, mode)), null);
  assert.equal(attackAction(attack(13, 18, { isAttack: false })), null);
  assert.equal(attackAction(attack(13, 18, { srd5eMotion: null })), null);
  assert.equal(attackAction({ roll: { mode: 'gmroll' } }), null);
  assert.equal(weaponMotion({ rangeType: 'melee', castFx: { style: 'embers' } }), null);
});

test('the weapon says the move', () => {
  assert.equal(weaponMotion({ rangeType: 'melee', handlingType: 'versatile' }, 'Longsword'), 'melee1h');
  assert.equal(weaponMotion({ rangeType: 'melee', handlingType: 'twoHanded' }, 'Greatsword'), 'melee2h');
  assert.equal(weaponMotion({ rangeType: 'ranged', properties: ['Two-Handed'] }, 'Longbow'), 'ranged');
  assert.equal(weaponMotion({ rangeType: 'ranged', properties: ['Thrown (Range 20/60)'] }, 'Dart'), 'thrown');
  assert.equal(weaponMotion({ rangeType: 'ranged', identifier: 'musket' }, 'Mosquete'), 'firearm');
  assert.equal(weaponMotion({}, 'Bite'), 'melee1h');
});

test('only the user who rolled tells Loom, once', async (t) => {
  let heard;
  const used = [];
  const before = globalThis.window;
  t.after(() => { globalThis.window = before; });
  globalThis.window = { Loom: { user: { id: 'me' }, socket: { on: (_type, fn) => { heard = fn; } }, itemUsed: (...args) => used.push(args) } };
  registerAttackActions();
  heard({ ...attack(13, 18), userId: 'other' });
  heard(attack(13, 18));
  assert.equal(used.length, 0, 'waits for the dice of the same message to start');
  await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual(used, [['hero', 'sword', { motion: 'melee1h', targets: ['goblin'], outcome: { goblin: 'hit' } }]]);
});
