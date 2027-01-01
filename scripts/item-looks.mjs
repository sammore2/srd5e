// Which of Loom's ready-made looks (its shared/outfit-looks) each SRD item shows on the 3D character while equipped.
// A name alone is a whole set; `set:part` is one piece. An item left out shows nothing until the GM picks a look on it.

const ARMOR = {
  'padded-armor': 'clothes-simple',
  'leather-armor': 'leather-travel', 'hide-armor': 'leather-travel', 'studded-leather-armor': 'leather-dark',
  breastplate: 'plate-war', 'half-plate-armor': 'plate-war', 'splint-armor': 'plate-war', 'plate-armor': 'plate-noble',
  // chain-shirt, ring-mail, chain-mail and scale-mail: Loom has no mail yet, and plate or leather would lie about them
};

const WEAPONS = {
  longsword: 'longsword', greatsword: 'longsword', shortsword: 'sword', scimitar: 'sword', rapier: 'sword', dagger: 'dagger',
  handaxe: 'hand-axe', battleaxe: 'axe', greataxe: 'axe', mace: 'mace', morningstar: 'mace', 'war-pick': 'pickaxe',
  spear: 'spear', javelin: 'spear', pike: 'spear', lance: 'spear', halberd: 'halberd', glaive: 'halberd',
  shortbow: 'shortbow', longbow: 'shortbow', 'light-crossbow': 'light-crossbow', 'heavy-crossbow': 'light-crossbow', pistol: 'flintlock',
};

// Worn and held kinds, and the codes with no table above of their own (quarterstaff, shield).
const KINDS = {
  quarterstaff: 'weapon:druid-staff', shield: 'weapon:wooden-shield', staff: 'weapon:druid-staff', wand: 'weapon:moon-wand',
  robe: 'robe-long', cloak: 'cloak-green', boots: 'leather-travel:feet', gloves: 'leather-dark:hands',
  gauntlets: 'plate-war:hands', bracers: 'leather-travel:wrist', hat: 'robe-skirt:head',
};

// Every code an item may carry in `baseItem` (its ruleset slug); the sheet lists them. A code with no look gives none.
export const BASE_ITEMS = [
  ...Object.keys(ARMOR), ...Object.keys(WEAPONS), ...Object.keys(KINDS),
  'club', 'dart', 'greatclub', 'light-hammer', 'maul', 'flail', 'sickle', 'sling', 'trident', 'warhammer', 'whip', 'blowgun', 'musket', 'hand-crossbow',
  'chain-shirt', 'ring-mail', 'chain-mail', 'scale-mail',
];

// Magic items carry no identifier: read by name, first match wins.
const NAMED = [
  [/^(dwarven plate|plate armor of etherealness|demon armor|armor of invulnerability)$/, 'plate-noble'],
  [/\bshield\b/, 'weapon:wooden-shield'],
  [/\bstaff\b.*\bfire\b/, 'weapon:ember-staff'], [/\bstaff\b.*\b(frost|magi|power)\b/, 'weapon:moon-staff'], [/\bstaff\b.*\bwithering\b/, 'weapon:abyss-staff'],
  [/\b(quarter)?staff\b/, 'weapon:druid-staff'],
  [/\bwand\b.*\bfire/, 'weapon:ember-wand'], [/\bwand\b/, 'weapon:moon-wand'],
  [/^robe\b/, 'robe-long'], [/^clothes\b/, 'clothes-simple'],
  [/^cloak of the bat$/, 'cloak-collar'], [/^cape\b/, 'cloak-knight'], [/^(cloak|mantle)\b/, 'cloak-green'],
  [/^(boots|slippers)\b|\bboots$/, 'leather-travel:feet'], [/^gauntlets\b/, 'plate-war:hands'], [/^gloves\b/, 'leather-dark:hands'],
  [/^bracers\b/, 'leather-travel:wrist'], [/^hat\b/, 'robe-skirt:head'],
];

function codeLook(code, data) {
  if (Object.hasOwn(WEAPONS, code)) return `weapon:${WEAPONS[code]}${data.primarySlot === 'offHand' ? ':off' : ''}`;
  if (Object.hasOwn(ARMOR, code)) return ARMOR[code];
  return Object.hasOwn(KINDS, code) ? KINDS[code] : '';
}

export function itemLook(item) {
  if (!['armor', 'weapon', 'item'].includes(item?.type)) return '';
  const data = item.system || item.data || {};
  // a chosen type decides first; a blank or unknown one is ignored
  if (BASE_ITEMS.includes(data.baseItem)) return codeLook(data.baseItem, data);
  const name = String(item.name || '').trim().toLowerCase();
  const id = String(data.identifier || '').toLowerCase() || name.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (item.type === 'armor' && data.armorType === 'shield') return 'weapon:wooden-shield';
  if (Object.hasOwn(ARMOR, id)) return ARMOR[id];
  if (Object.hasOwn(WEAPONS, id)) return `weapon:${WEAPONS[id]}${data.primarySlot === 'offHand' ? ':off' : ''}`;
  // the identifier too: a translated item keeps it ("Cajado", quarterstaff)
  return (NAMED.find(([pattern]) => pattern.test(name)) || NAMED.find(([pattern]) => pattern.test(id.replaceAll('-', ' '))))?.[1] || '';
}
