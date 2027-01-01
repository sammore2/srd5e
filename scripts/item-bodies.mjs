// Which generic 3D body each species item gives the character. Loom has no body for the rest: they give ''.
// A lineage (`elf-wood`, `gnome-rock`) takes its species' body, but for those with a skin of their own.

import { addonEntry } from './addon-content.mjs';

const BODIES = ['elf', 'dwarf', 'gnome', 'halfling', 'goliath', 'orc', 'tiefling', 'dragonborn'];
const LINEAGES = { 'elf-drow': 'elf-dark' };

export function itemBody(item) {
  if (item?.type !== 'race') return '';
  const data = item.system || item.data || {};
  const name = String(item.name || '').trim().toLowerCase();
  const id = String(data.identifier || '').toLowerCase() || name.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return (Object.hasOwn(LINEAGES, id) && LINEAGES[id]) || BODIES.find((body) => id === body || id.startsWith(`${body}-`)) || addonEntry('speciesBodies', id) || '';
}
