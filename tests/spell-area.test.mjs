import test from 'node:test';
import assert from 'node:assert/strict';
import { spellArea, spellLook } from '../scripts/spell-looks.mjs';

test('a cylinder written in Portuguese takes its radius, not its height', () => {
  assert.deepEqual(spellArea({ description: 'Um Cilindro: 1,5 metro de raio, altura de 9 metros.' }), { type: 'circle', size: 1.5 });
  assert.equal(spellLook({ description: 'Um Cilindro: 1,5 metro de raio, altura de 9 metros.', range: '30 metros' }, 'Coluna de luz').fx.area.size, 1.5);
  assert.deepEqual(spellArea({ description: 'Uma Esfera, 6 metros de raio.' }), { type: 'circle', size: 6 });
  assert.deepEqual(spellArea({ description: 'A 5-foot-radius, 40-foot-high cylinder.' }), { type: 'circle', size: 5 });
});
