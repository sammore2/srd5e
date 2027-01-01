import test from 'node:test';
import assert from 'node:assert/strict';
import { withPtSpellMechanics } from '../scripts/spell-text-ptbr.mjs';
import { getSpellSaveInfo, isSpellAttackItem, offersSpellAttack, resolveSpellHealingFormula } from '../scripts/spell-action-mechanics.mjs';

const UP = 'Usando um Espaço de Magia de Círculo Superior. ';

test('Portuguese text gives damage scaling and a half-damage save', () => {
  const spell = { damage: { formula: '8d6', type: 'fire' }, description: `<p>Quem está perto tenta uma salvaguarda de Destreza: são 8d6 pontos de dano Ígneo, metade do dano para quem passa. ${UP}O dano aumenta em 1d6 por círculo acima de 3.</p>` };
  assert.deepEqual(withPtSpellMechanics(spell).damage.scaling, { perLevel: '1d6', fromLevel: 3, atSlotLevel: 1 });
  assert.deepEqual(getSpellSaveInfo(spell, { dc: 15 }), { dc: 15, ability: 'dex', isHalfOnSave: true });
});

test('Portuguese cantrips scale by character level and roll a spell attack', () => {
  const spell = { damage: { formula: '1d10', type: 'fire' }, description: 'Um ataque mágico de brasa: 1d10 pontos de dano Ígneo. Aprimoramento de Truque. Mais brasas no 5 (2d10), 11 (3d10), 17 (4d10).' };
  assert.deepEqual(withPtSpellMechanics(spell).damage.scalingByCharacterLevel.at(-1), { level: 17, formula: '4d10' });
  assert.equal(isSpellAttackItem(spell), true);
});

test('only the damage type named by the scaling text grows', () => {
  const spell = { damage: { formula: '1d10', type: 'piercing' }, description: `O espinho fura: 1d10 pontos de dano Perfurante. Depois estoura: salvaguarda de Destreza ou 2d6 pontos de dano Gélido. ${UP}O dano Gélido aumenta em 1d6 por círculo acima de 1.` };
  assert.deepEqual(withPtSpellMechanics(spell).damage.components, [{ formula: '1d10', type: 'piercing' },
    { formula: '2d6', type: 'cold', scaling: { perLevel: '1d6', fromLevel: 1, atSlotLevel: 1 } }]);
});

test('Portuguese healing scales and adds the casting modifier', () => {
  const spell = withPtSpellMechanics({ description: `O ferido recupera Pontos de Vida iguais a 2d8 mais seu modificador. ${UP}A cura aumenta em 2d8 por círculo acima de 1.` });
  assert.equal(resolveSpellHealingFormula(spell, { slotLevel: 3, abilityMod: 4 }), '6d8 + 4');
});

test('a second spell glued to the text and hand-edited formulas are ignored', () => {
  const glued = { damage: { formula: '1d6', type: 'thunder' }, description: 'Dois vasos conversam. Estrondo, outra magia (Bardo, Mago) Todos levam 1d6 pontos de dano Trovejante. Aprimoramento de Truque. No 5 (2d6).' };
  assert.equal(withPtSpellMechanics(glued).damage, glued.damage);
  const edited = { damage: { formula: '9d6', type: 'fire' }, description: `Queima por 8d6 pontos de dano Ígneo. ${UP}O dano aumenta em 1d6 por círculo acima de 3.` };
  assert.equal(withPtSpellMechanics(edited).damage, edited.damage);
  const english = { damage: { formula: '1d4' }, description: 'The target takes 1d4 damage.' };
  assert.equal(withPtSpellMechanics(english), english);
});

test('Portuguese text that sets the base Armor Class leaves an effect, and the spell offers no attack', () => {
  const spell = { duration: '8 horas', damage: { formula: '', type: '' }, description: '<p>Uma casca cobre seu amigo: a CA base do amigo se torna 13 mais o modificador de Destreza.' };
  const [effect] = withPtSpellMechanics(spell).effects;
  assert.deepEqual(effect.changes, [{ key: 'attributes.da.base', mode: 'override', value: 13, priority: 5 }]);
  assert.deepEqual([effect.durationUnit, effect.duration], ['hours', 8]);
  assert.equal(offersSpellAttack('Casca', withPtSpellMechanics(spell)), false);
  const own = { ...spell, effects: [{ name: 'GM version' }] };
  assert.equal(withPtSpellMechanics(own).effects[0].name, 'GM version');
  // A summary that leaves its attack out keeps the button through its damage.
  assert.equal(offersSpellAttack('Arcane Hand', { damage: { formula: '4d8' }, description: 'You create a hand.' }), true);
});
