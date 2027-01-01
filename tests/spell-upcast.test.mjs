import './addon-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { activeWeaponEnchantment, spellDamageAddsAbility, spellTempHpFormula, upcastGain, weaponSpellBonus } from '../scripts/spell-upcast.mjs';
import { withPtSpellMechanics } from '../scripts/spell-text-ptbr.mjs';

test('Temporary Hit Point spells grow with the slot, in both languages', () => {
  const falseLife = { description: 'You gain 2d4 + 4 Temporary Hit Points.\n\nUsing a Higher-Level Spell Slot. You gain 5 additional Temporary Hit Points for each spell slot level above 1.' };
  assert.equal(spellTempHpFormula(falseLife, 1), '2d4+4');
  assert.equal(spellTempHpFormula(falseLife, 3), '2d4+4+10');
  const ownWard = { description: '<p>Neve gruda na roupa. Você recebe 5 Pontos de Vida Temporários contra o vento. Usando um Espaço de Magia de Círculo Superior: tudo cresce. Pontos de Vida Temporários e o dano Sonoro aumentam em 7 por círculo acima de 1.</p>' };
  assert.equal(spellTempHpFormula(ownWard, 2), '5+7');
  assert.equal(spellTempHpFormula({ description: 'When you cast the spell, you gain a number of Temporary Hit Points equal to the form.' }, 5), '');
});

test('only a spell whose own damage states it adds the spellcasting modifier', () => {
  const text = 'On a hit, the target takes Force damage equal to 1d8 plus your spellcasting ability modifier.';
  assert.equal(spellDamageAddsAbility({ description: text, damage: { formula: '1d8' } }), true);
  assert.equal(spellDamageAddsAbility({ description: text, damage: { formula: '5d8' } }), false);
  const sword = withPtSpellMechanics({ description: 'A lâmina corta com dano Energético igual a 4d12 mais modificador de conjuração.', damage: { formula: '', type: '' } });
  assert.deepEqual([sword.damage.formula, sword.damage.type, spellDamageAddsAbility(sword)], ['4d12', 'force', true]);
});

test('Magic Weapon and an addon weapon spell follow their slot tiers', () => {
  assert.deepEqual([2, 3, 5, 6, 9].map((level) => weaponSpellBonus('Magic Weapon', level).damage), [1, 2, 2, 3, 3]);
  assert.deepEqual([3, 4, 5, 6, 7, 9].map((level) => weaponSpellBonus('Own Blade', level).dice), ['1d4', '1d4', '2d4', '2d4', '3d4', '3d4']);
  assert.equal(weaponSpellBonus('Bless', 3), null);
  const weapon = { data: { spellEnchantment: { spellId: 's', attack: 1, concentration: true } } };
  const caster = (concentratingOn, concentrating = true) => ({ systemData: { resources: { concentrating, concentratingOn } } });
  assert.ok(activeWeaponEnchantment(caster('s'), weapon));
  assert.equal(activeWeaponEnchantment(caster('other'), weapon), null);
  assert.equal(activeWeaponEnchantment(caster('s', false), weapon), null);
});

test('the cast card names extra targets, or quotes the spell for any other gain', () => {
  const bless = { spellLevel: 1, description: 'Using a Higher-Level Spell Slot. You can target one additional creature for each spell slot level above 1.' };
  assert.deepEqual(upcastGain(bless, 3), { targets: 2 });
  assert.equal(upcastGain(bless, 1), null);
  assert.deepEqual(upcastGain({ spellLevel: 2, description: 'Usando um Espaço de Magia de Círculo Superior. Prenda um bicho adicional a cada círculo acima de 2.' }, 3), { targets: 1 });
  assert.match(upcastGain({ spellLevel: 1, description: "Using a Higher-Level Spell Slot. The fog's radius increases by 20 feet for each spell slot level above 1." }, 2).text, /radius/);
});
