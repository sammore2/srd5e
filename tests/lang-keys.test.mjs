import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { CLASS_PROFICIENCIES, classProficiencyChoiceContext } from '../scripts/class-proficiencies.mjs';
import { classChoiceSlots } from '../scripts/creation-class-choices.mjs';
import { SPECIES_CHOICE_OPTIONS } from '../scripts/species-mechanics.mjs';
import { classStartingEquipmentChoices, classStartingEquipmentPackageOptions } from '../scripts/class-equipment.mjs';

const root = path.resolve(import.meta.dirname, '..');
// Helpers that prepend a namespace to the key they receive.
const PREFIX_HELPERS = {
  localizeCharacterWizard: 'SRD5E.CharacterWizard.',
  localizeSlot: 'SRD5E.CharacterWizard.',
  localizeEncounter: 'SRD5E.Encounter.',
  localizeWizard: 'SRD5E.Wizard.LevelUp.',
  localizeSpell: 'SRD5E.Spellcasting.',
  localizeClassFeature: 'SRD5E.ClassFeatures.',
  localizeCombat: 'SRD5E.Combat.',
  localizeSpellDamage: 'SRD5E.Spell.',
  localizeItemUse: 'SRD5E.ItemUse.',
  localizeItemSpell: 'SRD5E.ItemSpell.',
};

function flatKeys(object, prefix = '', out = new Set()) {
  for (const [key, value] of Object.entries(object)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object') flatKeys(value, full, out);
    else out.add(full);
  }
  return out;
}

function sourceFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) sourceFiles(file, out);
    else if (/\.(mjs|hbs)$/.test(name)) out.push(file);
  }
  return out;
}

export function usedLangKeys() {
  const files = [...sourceFiles(path.join(root, 'scripts')), ...sourceFiles(path.join(root, 'templates')), path.join(root, 'srd5e.mjs')];
  const used = new Map();
  const helperCall = new RegExp(`\\b(${Object.keys(PREFIX_HELPERS).join('|')})\\(\\s*['"]([A-Za-z0-9_.]+)['"]`, 'g');
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const [, key] of text.matchAll(/['"`](SRD5E\.[A-Za-z0-9_.-]*[A-Za-z0-9_])['"`]/g)) if (!used.has(key)) used.set(key, file);
    for (const [, helper, key] of text.matchAll(helperCall)) {
      const full = PREFIX_HELPERS[helper] + key;
      if (!used.has(full)) used.set(full, file);
    }
  }
  return used;
}

for (const lang of ['pt-BR', 'en']) {
  test(`every SRD5E text key used in the code exists in lang/${lang}.json`, () => {
    const keys = flatKeys(JSON.parse(readFileSync(path.join(root, 'lang', `${lang}.json`), 'utf8')));
    const used = usedLangKeys();
    assert.ok(used.size > 400, `found ${used.size} keys; the scan is broken`);
    // A key that names a whole group (e.g. a prefix later joined with a variable) counts as present.
    const missing = [...used].filter(([key]) => !keys.has(key) && ![...keys].some((k) => k.startsWith(`${key}.`)))
      .map(([key, file]) => `${key}  (${path.relative(root, file)})`);
    assert.deepEqual(missing, []);
  });
}

// The scan above cannot see keys joined with a variable, so walk what each class offers.
for (const lang of ['pt-BR', 'en']) {
  test(`every class and species choice of the character creator has a text in lang/${lang}.json`, () => {
    const keys = flatKeys(JSON.parse(readFileSync(path.join(root, 'lang', `${lang}.json`), 'utf8')).SRD5E.CharacterWizard);
    const missing = Object.keys(CLASS_PROFICIENCIES).flatMap((id) => {
      const context = classProficiencyChoiceContext(id);
      return [
        ...context.saves.map((key) => `ClassAbilities.${key}`),
        ...context.skillOptions.map((key) => `ClassSkills.${key}`),
        ...context.armor.map((key) => `ArmorKinds.${key}`),
        ...context.tools.map((key) => `ClassProficiencyTools.${key}`),
        ...context.toolOptions.map(({ label }) => label),
        ...classStartingEquipmentChoices(id).flatMap((choice) => [choice.label, ...choice.options.map(([, label]) => label)]),
        ...['', 'champion', 'hunter', 'draconic sorcery', 'college of lore', 'circle of the land']
          .flatMap((subclass) => classChoiceSlots(id, 0, 20, subclass)).map((slot) => `ClassChoice.Slot.${slot.id}`),
        ...classStartingEquipmentPackageOptions(id).map((value) => `ClassEquipmentPackages.${id}.${value}`),
      ].filter((key) => !keys.has(key)).map((key) => `${id}: ${key}`);
    });
    const species = Object.values(SPECIES_CHOICE_OPTIONS).flatMap(({ options }) => options.map((key) => `SpeciesChoice.${key}`));
    const magicInitiate = [...['cleric', 'druid', 'wizard'].map((key) => `MagicInitiateLists.${key}`), ...['int', 'wis', 'cha'].map((key) => `MagicInitiateAbilities.${key}`)];
    missing.push(...[...species, ...magicInitiate].filter((key) => !keys.has(key)));
    assert.deepEqual([...new Set(missing)], []);
  });
}
