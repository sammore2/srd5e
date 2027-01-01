// How a spell spreads over its targets: rays and darts, saves already rolled, cover and life drain (SRD 5.2).
import { isSpellAttackItem } from './spell-action-mechanics.mjs';

const plain = (idata) => String(idata?.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

/**
 * Rays or darts one casting creates. `attack` is false for darts that always hit (Magic Missile).
 * Read from the text so the Portuguese compendiums work too. One projectile returns null.
 */
export function spellProjectiles(idata = {}, { characterLevel = 1, slotLevel = 0 } = {}) {
  const text = plain(idata);
  let count = 1;
  if (/two beams at level 5|dois feixes no nível 5/i.test(text)) {
    count = 1 + [5, 11, 17].filter((level) => characterLevel >= level).length;
  } else if (/\bthree (?:\w+ )?(?:rays|darts)\b|\btrês (?:raios|dardos)\b/i.test(text)) {
    const base = Number(text.match(/(?:additional ray|one more dart|(?:raio|dardo) adicional)[^.]*?(?:above|acima de) (\d)/i)?.[1]);
    if (base) count = 3 + Math.max(0, (Number(slotLevel) || 0) - base);
  }
  return count > 1 ? { count, attack: isSpellAttackItem(idata) } : null;
}

/** Sacred Flame: Half and Three-Quarters Cover give no bonus to its save. */
export const spellSaveIgnoresCover = (idata) => /no benefit from Half Cover|nenhum benefício de Cobertura/i.test(plain(idata));

/** Vampiric Touch: the caster regains half the damage dealt. */
export const spellDrainsHalf = (idata) => /regain Hit Points equal to half the amount of \w+ damage dealt|iguais à metade d[^.]{0,20} dano \S+ causado/i
  .test(plain(idata));

/** Even split of `count` projectiles over `targets` targets, first targets first. */
export const spreadProjectiles = (count, targets) => Array.from({ length: targets },
  (_, index) => Math.floor(count / targets) + (index < count % targets ? 1 : 0));

/** Total damage formula of `count` projectiles that hit the same target: 1d4+1 three times is 3d4+3. */
export const repeatFormula = (formula, count) => String(formula).replace(/\s+/g, '')
  .replace(/(\d*)d(\d+)|(\d+)/gi, (_, dice, faces, flat) => (faces ? `${(Number(dice) || 1) * count}d${faces}` : String(Number(flat) * count)));

// Latest save each token rolled for a cast card or monster action, filled as the chat cards render.
const saveOutcomes = new Map();
const saveKey = (source, castId) => `${source}|${castId}`;
// The chat draws its cards again and again: each save counts once, or a forgotten one would come back.
const seenSaves = new WeakMap();
const saveListeners = new Set();

export function recordSaveOutcome(save, total) {
  if (!save?.source || !save.castId || Number.isNaN(Number(total))) return;
  if (seenSaves.get(save) === Number(total)) return;
  seenSaves.set(save, Number(total));
  saveOutcomes.set(saveKey(save.source, save.castId), Number(total) >= Number(save.dc));
  for (const listener of saveListeners) listener(String(save.source), String(save.castId));
}

/** Calls `listener(source, castId)` on each save that arrives, from any player. Returns the function that stops it. */
export function onSaveOutcome(listener) {
  saveListeners.add(listener);
  return () => saveListeners.delete(listener);
}

/** The tokens with a save for this source. */
export const savedCasts = (source) => [...saveOutcomes.keys()].filter((key) => key.startsWith(`${source}|`)).map((key) => key.slice(String(source).length + 1));

/** true = saved, false = failed, undefined = no save seen for this source. */
export function rolledSave(source, castId) {
  return saveOutcomes.get(saveKey(source, castId));
}

/** Damage was applied: a later save from the same card (Moonbeam next turn) starts clean. */
export function forgetSaves(source, castIds) {
  for (const castId of castIds) saveOutcomes.delete(saveKey(source, castId));
}
