// What each spell looks like in Loom (its shared/item-cast-fx): worked out from the spell's own data, so homebrew and
// translated spells have a look too, and put right by hand in LOOKS where the data says too little.
import { SPELL_EFFECTS } from './spell-effects.mjs';
import { getSpellSaveInfo, isSpellAttackItem, isSpellHealingItem, withSummarisedSpellSave } from './spell-action-mechanics.mjs';
import { spellProjectiles } from './spell-targeting.mjs';

// Damage type -> [style, colour]; no colour: the style's own.
const ELEMENTS = {
  acid: ['nature', '#b8e21f'], cold: ['frost'], fire: ['embers'], force: ['sparkles', '#9d8bff'], lightning: ['lightning'],
  necrotic: ['shadow'], poison: ['nature', '#7fb52a'], psychic: ['sparkles', '#ff6ad5'], radiant: ['holy'], thunder: ['smoke', '#a9c7ff'],
  bludgeoning: ['smoke', '#cfc6b8'], piercing: ['smoke', '#cfc6b8'], slashing: ['smoke', '#cfc6b8'],
};
const SCHOOLS = {
  abjuration: ['sparkles', '#6fb7ff'], conjuration: ['sparkles', '#ffc95e'], divination: ['sparkles', '#dfe6ff'], enchantment: ['sparkles', '#ff8fd0'],
  evocation: ['sparkles', '#9d8bff'], illusion: ['sparkles', '#a98bff'], necromancy: ['shadow'], transmutation: ['sparkles', '#ffb25e'],
};
const HEALING = ['holy', '#a6ffb0'];

// `area: null`: the area in the text is not where the spell is aimed, so there is nothing to place.
const LOOKS = {
  // cantrips
  'acid-splash': { shape: 'projectile', area: null }, 'eldritch-blast': { shape: 'beam', color: '#8a5cff' }, 'ray-of-frost': { shape: 'beam' },
  'sacred-flame': { shape: 'area', area: null }, 'dancing-lights': { style: 'holy' }, light: { style: 'holy' }, druidcraft: { style: 'nature', area: null },
  elementalism: { shape: 'aura', area: null }, shillelagh: { style: 'nature' }, guidance: { style: 'holy' }, thaumaturgy: { style: 'holy' },
  'spare-the-dying': { style: 'holy' },
  // level 1
  bane: { style: 'shadow' }, bless: { style: 'holy' }, 'color-spray': { color: '#ffd23f' }, 'create-or-destroy-water': { style: 'frost' },
  'ensnaring-strike': { style: 'nature' }, entangle: { style: 'nature' }, 'faerie-fire': { color: '#c77dff' }, 'fog-cloud': { style: 'smoke', color: '#cfd6dc' },
  goodberry: { style: 'nature' }, grease: { style: 'smoke', color: '#6b5a2e' }, heroism: { style: 'holy' }, 'hunters-mark': { style: 'nature', shape: 'aura' },
  hex: { shape: 'projectile' }, 'ice-knife': { style: 'frost', color: '' }, 'ray-of-sickness': { shape: 'beam' }, 'protection-from-evil-and-good': { style: 'holy' },
  'purify-food-and-drink': { style: 'holy', shape: 'aura', area: null }, sanctuary: { style: 'holy', shape: 'aura' }, 'animal-friendship': { shape: 'aura' }, 'shield-of-faith': { style: 'holy' }, thunderwave: { shape: 'aura', area: null },
  // level 2
  aid: { style: 'holy' }, 'animal-messenger': { shape: 'aura' }, 'dragons-breath': { shape: 'aura' }, 'enlarge-reduce': { shape: 'aura' }, 'flame-blade': { shape: 'beam' }, levitate: { shape: 'aura' }, barkskin: { style: 'nature' }, 'blindness-deafness': { style: 'shadow' }, 'continual-flame': { style: 'embers' }, darkness: { style: 'shadow' },
  'flaming-sphere': { shape: 'area' }, 'gust-of-wind': { style: 'smoke', color: '#dfeaf2', shape: 'beam', area: { type: 'ray', size: 60 } }, 'heat-metal': { shape: 'aura' },
  'lesser-restoration': { style: 'holy' }, 'pass-without-trace': { style: 'shadow' }, 'phantasmal-force': { shape: 'projectile', area: null }, 'ray-of-enfeeblement': { shape: 'beam' },
  'scorching-ray': { shape: 'beam' }, 'spike-growth': { style: 'nature', color: '' }, web: { style: 'smoke', color: '#e6e6e6' }, 'warding-bond': { style: 'holy' },
  // level 3
  'beacon-of-hope': { style: 'holy', shape: 'aura' }, 'conjure-animals': { style: 'nature', color: '', shape: 'aura' }, 'glyph-of-warding': { shape: 'aura' }, haste: { shape: 'aura' }, 'meld-into-stone': { shape: 'aura' }, 'call-lightning': { shape: 'area', area: { type: 'circle', size: 5 } }, counterspell: { shape: 'beam' }, 'dispel-magic': { shape: 'beam' },
  'create-food-and-water': { style: 'holy' }, daylight: { style: 'holy' }, fear: { style: 'shadow' }, fireball: { shape: 'burst' }, 'plant-growth': { style: 'nature' },
  'remove-curse': { style: 'holy' }, revivify: { style: 'holy' }, 'sleet-storm': { style: 'frost' }, 'speak-with-plants': { style: 'nature' }, 'stinking-cloud': { style: 'smoke', color: '#9aa84a' },
  'vampiric-touch': { shape: 'beam' }, 'water-breathing': { style: 'frost' }, 'water-walk': { style: 'frost' }, 'wind-wall': { style: 'smoke', color: '#dfeaf2', shape: 'area' },
  // level 4
  'aura-of-life': { style: 'holy' }, banishment: { style: 'holy', shape: 'beam' }, 'black-tentacles': { style: 'shadow', color: '' }, 'control-water': { style: 'frost', shape: 'area', color: '' },
  'dimension-door': { shape: 'aura' }, 'death-ward': { style: 'holy' }, fabricate: { shape: 'aura', area: null }, 'faithful-hound': { shape: 'aura' }, 'giant-insect': { style: 'nature' },
  'guardian-of-faith': { shape: 'aura' }, 'hallucinatory-terrain': { shape: 'aura', area: null }, 'ice-storm': { style: 'frost', color: '' }, 'vitriolic-sphere': { shape: 'burst' },
  'wall-of-fire': { shape: 'area' },
  // level 5
  'arcane-hand': { shape: 'aura' }, dream: { shape: 'aura' }, seeming: { shape: 'aura' }, awaken: { style: 'nature' }, 'commune-with-nature': { style: 'nature' }, contagion: { shape: 'beam' }, 'conjure-elemental': { shape: 'aura' }, creation: { shape: 'aura', area: null },
  'dispel-evil-and-good': { style: 'holy' }, 'greater-restoration': { style: 'holy' }, hallow: { style: 'holy' }, cloudkill: { style: 'smoke', color: '#7f9a4a' }, 'insect-plague': { style: 'nature', color: '#8a8f3a' },
  'raise-dead': { style: 'holy' }, reincarnate: { style: 'nature' }, 'tree-stride': { style: 'nature' }, 'wall-of-force': { shape: 'area' }, 'wall-of-stone': { style: 'smoke', color: '#a39a8a', shape: 'area' },
  // level 6
  'blade-barrier': { shape: 'area' }, 'chain-lightning': { shape: 'beam' }, disintegrate: { shape: 'beam', color: '#6dff4a', area: null }, 'finger-of-death': { shape: 'beam' },
  'flesh-to-stone': { style: 'smoke', color: '#a39a8a' }, 'freezing-sphere': { shape: 'burst' }, 'heroes-feast': { style: 'holy' }, 'move-earth': { style: 'smoke', color: '#9a7b52', shape: 'area' },
  'planar-ally': { style: 'holy' }, 'programmed-illusion': { shape: 'aura', area: null }, 'transport-via-plants': { style: 'nature' }, 'wall-of-ice': { shape: 'area', area: null },
  'wall-of-thorns': { style: 'nature', color: '', shape: 'area' }, 'wind-walk': { style: 'smoke', color: '#dfeaf2' }, 'word-of-recall': { style: 'holy' },
  // levels 7 to 9
  'conjure-celestial': { shape: 'area' }, 'delayed-blast-fireball': { shape: 'burst' }, 'divine-word': { style: 'holy' }, forcecage: { shape: 'area' }, 'prismatic-spray': { style: 'sparkles', color: '#ff6ad5' },
  'fire-storm': { shape: 'area' }, 'reverse-gravity': { shape: 'area' }, symbol: { shape: 'aura' }, 'antipathy-sympathy': { shape: 'aura' },
  regenerate: { style: 'nature' }, resurrection: { style: 'holy' }, teleport: { shape: 'aura' }, 'animal-shapes': { style: 'nature' }, 'control-weather': { style: 'lightning' },
  earthquake: { style: 'smoke', color: '#9a7b52' }, 'holy-aura': { style: 'holy' }, tsunami: { style: 'frost', color: '', shape: 'area' }, foresight: { style: 'holy' },
  'mass-heal': { style: 'holy' }, 'power-word-kill': { style: 'shadow', color: '', shape: 'beam' }, 'power-word-stun': { shape: 'beam' }, 'prismatic-wall': { style: 'sparkles', color: '#ff6ad5', shape: 'area' },
  'storm-of-vengeance': { style: 'lightning', color: '', shape: 'area' }, 'true-resurrection': { style: 'holy' }, wish: { style: 'holy' },
};

const plain = (idata) => String(idata?.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const slug = (name) => String(name || '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// The spell keys a spell's `baseItem` may name (the sheet lists them).
export const SPELL_KEYS = [...new Set([...Object.keys(LOOKS), ...Object.keys(SPELL_EFFECTS)])].sort();

/** A spell has no identifier in most copies: its icon has the English name even when the item was renamed or translated. */
export function spellKey(idata = {}, name = '') {
  // a chosen key decides first; a blank or unknown one is ignored
  if (Object.hasOwn(LOOKS, idata.baseItem)) return idata.baseItem;
  if (idata.identifier) return slug(idata.identifier);
  const own = slug(name);
  if (Object.hasOwn(LOOKS, own)) return own;
  const icon = /\/icons\/spells\/([a-z0-9-]+)\.\w+$/i.exec(String(idata.imgUrl || ''))?.[1];
  return icon ? icon.toLowerCase().replace(/-s-/g, 's-') : own;
}

const AREAS = { sphere: 'circle', cylinder: 'circle', circle: 'circle', emanation: 'circle', cube: 'rect', square: 'rect', cone: 'cone', line: 'ray',
  esfera: 'circle', cilindro: 'circle', 'emanação': 'circle', cubo: 'rect', quadrado: 'rect', linha: 'ray' };

/** The first area the text names, in the unit of the text: "20-foot-radius Sphere", "Esfera com 6 metros de raio". */
export function spellArea(idata = {}) {
  const text = plain(idata);
  const en = /((?:\d+-foot[\w-]*,? ?)+)(sphere|cone|cube|line|emanation|cylinder|square|circle)\b/i.exec(text);
  if (en) {
    const type = AREAS[en[2].toLowerCase()];
    const sizes = [...en[1].matchAll(/(\d+)-foot(?:-(\w+))?/g)].map(([, size, of]) => ({ size: Number(size), of }));
    const across = sizes.find((s) => s.of === 'diameter');
    if (type === 'ray') return { type, size: Math.max(...sizes.map((s) => s.size)) };
    return { type, size: across ? across.size / 2 : (sizes.find((s) => s.of === 'radius') || sizes[0]).size };
  }
  // A radius is the size of a round area; a height in the same sentence is not.
  const pt = /\b(Esfera|Cone|Cubo|Linha|Cilindro|Emanação|Quadrado)(?![\wà-ú])([^.]{0,80})/i.exec(text);
  if (!pt) return null;
  const rest = pt[2];
  const radius = /(\d+(?:,\d+)?) metros? de raio/i.exec(rest), across = /(\d+(?:,\d+)?) metros? de di[aâ]metro/i.exec(rest);
  const size = radius ? radius[1] : across ? Number(across[1].replace(',', '.')) / 2 : /(\d+(?:,\d+)?) metros?/i.exec(rest)?.[1];
  return size ? { type: AREAS[pt[1].toLowerCase()] || 'cone', size: Number(String(size).replace(',', '.')) } : null;
}

const lasts = (idata) => !/^(?:instant|1 round|1 rodada)/i.test(String(idata.duration || 'instant').trim());

/**
 * How the spell shows: `motion` and `fx` for Loom.itemUsed. `moment` 'cast' is the casting itself, null for a spell whose attack
 * roll shows it; 'attack' is one attack roll of the spell (each ray has its own, so it carries a single projectile).
 */
export function spellLook(idata = {}, name = '', { moment = 'cast', characterLevel = 1, slotLevel = 0 } = {}) {
  const attack = isSpellAttackItem(idata);
  if (moment === 'cast' && attack && !lasts(idata)) return null;
  const known = LOOKS[spellKey(idata, name)] || {};
  const type = String(idata.damage?.type || idata.damage?.components?.[0]?.type || '').toLowerCase();
  const heals = isSpellHealingItem(idata, name);
  const [style, color] = heals ? HEALING : ELEMENTS[type] || SCHOOLS[String(idata.school || '').toLowerCase()] || ['sparkles'];
  const range = String(idata.range?.value ?? idata.range ?? '').trim();
  const self = /^(?:self|pessoal)/i.test(range), touch = /^(?:touch|toque)/i.test(range);
  const unit = /metro|\bm\b/i.test(range) || !/foot|feet/i.test(plain(idata)) && /\d metros/i.test(plain(idata)) ? 'm' : 'ft';
  const reach = /mil/i.test(range) ? 0 : Number(/\d+(?:[.,]\d+)?/.exec(range)?.[0]?.replace(',', '.')) || 0;

  let area = known.area !== undefined ? known.area : spellArea(idata);
  // around the caster, or something done to what is touched: nothing to aim
  if (attack || heals || touch || (self && known.area === undefined && !['cone', 'ray'].includes(area?.type))) area = null;
  const harms = !!type || !!getSpellSaveInfo(withSummarisedSpellSave(name, idata));
  let shape = known.shape;
  if (moment === 'cast' && attack) { shape = 'aura'; area = null; } // a weapon or a flame that stays: its attacks fly later
  else if (!shape && !area) shape = attack ? (touch ? 'beam' : 'projectile') : heals || self || !harms ? 'aura' : touch ? 'beam' : 'projectile';
  const count = moment === 'cast' && shape === 'projectile' ? spellProjectiles(idata, { characterLevel, slotLevel })?.count : 0;
  // an own style without a colour of its own takes the one of that style
  const paint = known.color ?? (known.style ? '' : color);
  return {
    motion: shape === 'aura' ? 'cast' : 'spell',
    fx: { style: known.style || style, ...(paint ? { color: paint } : {}), ...(shape ? { shape } : {}), ...(area ? { area } : {}), ...(reach ? { range: reach } : {}), unit, ...(count > 1 ? { count } : {}) },
  };
}
