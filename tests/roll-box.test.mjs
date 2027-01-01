import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';

// The Loom serves its SDK to the browser; here the api, the hooks and the dialog answer the test, the rest is empty.
const names = new Set();
for (const file of readdirSync(new URL('../scripts/', import.meta.url)).filter((f) => f.endsWith('.mjs'))) {
  const source = readFileSync(new URL(`../scripts/${file}`, import.meta.url), 'utf8');
  for (const [, list] of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*'\/_loom\/sdk\/index\.js'/g)) for (const name of list.split(',')) names.add(name.trim().split(/\s+as\s+/)[0]);
}
for (const own of ['', 'default', 'api', 'LoomHooks', 'LoomDialog']) names.delete(own);
const sdk = `const x = new Proxy(class {}, { get: (t, k) => (k in t ? t[k] : k === 'then' ? undefined : () => undefined) });
export const api = globalThis.fakeSdk.api, LoomHooks = globalThis.fakeSdk.LoomHooks, LoomDialog = globalThis.fakeSdk.LoomDialog;${[...names].map((n) => `export { x as ${n} };`).join('')}`;
registerHooks({ resolve: (spec, ctx, next) => (spec === '/_loom/sdk/index.js' ? { url: `data:text/javascript,${encodeURIComponent(sdk)}`, shortCircuit: true } : next(spec, ctx)) });

const field = (value = '') => ({ value, options: ['public', 'gmroll', 'blindroll', 'selfroll'].map((v) => ({ value: v })) });
globalThis.document ??= { addEventListener() {}, createElement: () => {
  const fields = { '.srdn-roll-dialog-situational': field('0'), '.srdn-roll-dialog-mode': field('public') };
  return { querySelector: (q) => fields[q] ?? null };
} };
globalThis.window ??= globalThis;
window.addEventListener ??= () => {};

const abilities = Object.fromEntries(['str', 'dex', 'con', 'int', 'wis', 'cha'].map((k) => [k, { value: k === 'dex' ? 14 : 10 }]));
let press; let boxes = 0; let rolls = [];
const hooks = {};
const actor = () => ({ id: 'a1', name: 'Goblin', type: 'npc', items: [], systemData: structuredClone({ abilities, resources: { health: { value: 7, max: 7 } } }) });
const api = { get: async (url) => (url.startsWith('/cast/') ? { id: 'c1', name: 'Goblin', actorId: 'a1', isLinked: true, statusMarkers: [] } : url.startsWith('/cast') ? [] : actor()), put: async () => ({}) };
globalThis.fakeSdk = {
  api,
  LoomHooks: { on: (name, fn) => { hooks[name] = fn; } },
  LoomDialog: { wait: async ({ buttons }) => { boxes++; return press ? buttons.find((b) => b.action === press).callback() : null; } },
};
window.Loom = { api, dispatchRoll: (roll) => rolls.push(roll), user: {}, socket: { on() {} } };
const { registerCombatInitiative } = await import('../scripts/combat-initiative.mjs');
const { rollActorSave, rollDeathSave } = await import('../scripts/roll-engine.mjs');
registerCombatInitiative();

const reset = (button) => { press = button; boxes = 0; rolls = []; };
const settle = () => new Promise((done) => setTimeout(done, 50));
const die = (extra = {}) => { let plain = 0; return { ctx: { combatantId: 'c1', castId: 'c1', actorId: 'a1', meta: { combatInitiativeFor: 'c1' }, rollDefault: () => { plain++; }, ...extra }, plain: () => plain }; };

test('the die of the combat tab opens the box and rolls what was chosen', async () => {
  for (const [button, dice] of [['advantage', '2d20kh1'], ['normal', '1d20'], ['disadvantage', '2d20kl1']]) {
    reset(button);
    const { ctx, plain } = die();
    assert.equal(hooks.combatInitiativeRoll(ctx), false);
    assert.equal(hooks.combatInitiativeRoll(ctx), false, 'a second click does not open a second box');
    await settle();
    assert.deepEqual([boxes, rolls.length, plain()], [1, 1, 0]);
    assert.equal(rolls[0].formula, `${dice} + 2`);
    assert.equal(rolls[0].meta.combatInitiativeFor, 'c1');
  }
});

test('closing the box rolls nothing, and the die can be clicked again', async () => {
  reset(null);
  const { ctx, plain } = die();
  hooks.combatInitiativeRoll(ctx); await settle();
  assert.deepEqual([rolls.length, plain()], [0, 0]);
  hooks.combatInitiativeRoll(ctx); await settle();
  assert.equal(boxes, 2);
});

test('a combatant without an actor keeps the plain roll of the Loom', () => {
  assert.notEqual(hooks.combatInitiativeRoll(die({ actorId: null }).ctx), false);
});

test('a save asked by a card opens the box, one asked by a spell does not', async () => {
  reset('advantage');
  await rollActorSave(actor(), 'dex', 12);
  assert.equal(boxes, 1);
  assert.match(rolls[0].formula, /^2d20kh1/);
  reset('advantage');
  await rollActorSave(actor(), 'dex', 12, '', null, true);
  assert.equal(boxes, 0);
  assert.match(rolls[0].formula, /^1d20/);
});

test('closing the box of a death save changes nothing', async () => {
  reset(null);
  let writes = 0;
  const dying = { ...actor(), type: 'character', update: async () => { writes++; } };
  assert.equal(await rollDeathSave(dying), null);
  assert.deepEqual([boxes, writes, rolls.length], [1, 0, 0]);
  reset('normal');
  const result = await rollDeathSave(dying);
  assert.ok(result.naturalRoll >= 1 && result.naturalRoll <= 20);
  assert.equal(rolls.length, 1);
});
