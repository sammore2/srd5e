// What the character creation screen shows of a compendium entry: its tile, its tooltip and the body and weapon it gives
// the 3D character. Pure data in, plain data out.

import { SPECIES_VARIANT_PARENTS } from './species-mechanics.mjs';
import { itemBody } from './item-bodies.mjs';

// The weapon each class is shown with (by `classIdentifier`), in names of Loom's ready-made looks. The monk has none.
const CLASS_HELD = {
  barbarian: ['weapon:axe'], bard: ['weapon:dagger'], cleric: ['weapon:mace', 'weapon:wooden-shield'], druid: ['weapon:druid-staff'],
  fighter: ['weapon:longsword', 'weapon:wooden-shield'], paladin: ['weapon:longsword', 'weapon:wooden-shield'], ranger: ['weapon:shortbow'],
  rogue: ['weapon:dagger'], sorcerer: ['weapon:dagger'], warlock: ['weapon:dagger'], wizard: ['weapon:moon-staff'],
};
export const heldByClass = (classIdentifier) => (Object.hasOwn(CLASS_HELD, classIdentifier) ? CLASS_HELD[classIdentifier] : []);

export const bodyOfSpecies = (entry) => itemBody({ type: 'race', name: entry?.name, data: entry?.data ?? entry?.compendiumData });

const parentOf = (identifier) => Object.keys(SPECIES_VARIANT_PARENTS).find((key) => SPECIES_VARIANT_PARENTS[key].includes(identifier)) || '';

/** The lineages of one species in the same book, `entry` among them; just itself when it has none. */
export function lineagesOf(entries, entry) {
  const parent = parentOf(entry?.data?.identifier);
  const order = parent ? SPECIES_VARIANT_PARENTS[parent] : [];
  return parent ? entries.filter((other) => other.sourceId === entry.sourceId && parentOf(other.data?.identifier) === parent)
    .sort((a, b) => order.indexOf(a.data.identifier) - order.indexOf(b.data.identifier)) : [entry];
}

const isSrd = (entry) => /^[^:]*::srd5e::/.test(entry?.sourceId || '');
const slug = (text) => String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** What an entry is, whatever its book calls it: its codes, or its name for books without codes. */
const codesOf = ({ type, name, data }) => [data?.identifier, data?.baseItem, type === 'class' && data?.classIdentifier, slug(name)].filter(Boolean).map((code) => `${type}|${code}`);

/** Each reader has other books installed: what the SRD has too is marked, so that only the SRD's own is offered. */
export function markSrdCopies(entries) {
  const known = new Set((entries || []).filter(isSrd).flatMap(codesOf));
  return (entries || []).map((entry) => (!isSrd(entry) && codesOf(entry).some((code) => known.has(code)) ? { ...entry, srdCopy: true } : entry));
}

/** Compendium text as plain text: links become their label, tags go away. */
export function plainText(html) {
  return String(html || '')
    .replace(/Full text:\s*@UUID\[[^\]]*\]\{[^}]*\}/g, '')
    .replace(/@\w+\[[^\]]*\]\{([^}]*)\}/g, '$1')
    .replace(/@\w+\[[^\]]*\]/g, '')
    .replace(/<(br|\/p|\/li|\/h\d)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim();
}

/** "Label: value" lines become facts, the rest stays as text. */
/** Some books run the facts of a background together in one line: these are the ones the rules give it. */
const RUN_TOGETHER = / (?=(?:Ability Scores|Feat|Skill Proficienc(?:y|ies)|Tool Proficienc(?:y|ies)|Equipment|Valores de Atributo|Talento|Proficiências? em Perícias?|Proficiências? com Ferramentas?|Equipamento): )/g;

export function describe(entry) {
  const facts = [];
  const text = [];
  for (const line of plainText(entry?.data?.description ?? entry?.compendiumData?.description).replace(RUN_TOGETHER, '\n').split('\n')) {
    const fact = /^([^:.]{2,32}): (\S.*)$/.exec(line);
    if (fact && fact[1] !== entry.name) facts.push([fact[1], fact[2]]); else if (line) text.push(fact ? fact[2] : line);
  }
  return { facts, text: text.join('\n') };
}

export const booksOf = (entries) => [...new Set((entries || []).map((entry) => entry.sourceName).filter(Boolean))].sort();

/**
 * One tile per entry of the chosen book, one per species for lineages. With no book chosen, copies of SRD entries stay out.
 * `parents`: the species entries themselves (they name the tile), `picked`: the entry chosen now, `head`: picture of a body.
 */
export function tilesOf(entries, { book = '', picked = null, parents = [], head = null } = {}) {
  const tiles = [];
  const seen = new Set();
  for (const entry of entries || []) {
    if (book ? entry.sourceName !== book : entry.srdCopy) continue;
    const parent = parentOf(entry.data?.identifier);
    const group = parent ? `${entry.sourceId}|${parent}` : '';
    if (group && seen.has(group)) continue;
    seen.add(group);
    const family = group ? lineagesOf(entries, entry) : [entry];
    const name = (group && parents.find((p) => p.sourceId === entry.sourceId && p.data?.identifier === parent)?.name) || entry.name;
    const first = family[0];
    const body = head ? bodyOfSpecies(first) || (entry.data?.identifier === 'human' ? 'human' : '') : '';
    tiles.push({
      id: first.id, sourceId: first.sourceId, name, body, initial: name.slice(0, 1).toUpperCase(),
      imgUrl: body ? head(body) : entry.imgUrl || '',
      picked: family.some((one) => one.id === picked?.entryId && one.sourceId === picked?.sourceId),
    });
  }
  return tiles.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}
