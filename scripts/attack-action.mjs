import { resolveAttackAgainstTarget } from './attack-target-mechanics.mjs';

/**
 * The move a weapon makes in the 3D scene, in Loom's own words. Null for an item with a hand-made effect (`castFx`):
 * Loom already plays that one from the roll itself, and both would show twice.
 * shortcut: a melee weapon with Thrown always swings, since the roll does not say it was thrown; tell them apart when it does.
 */
export function weaponMotion(idata = {}, name = '') {
  if (idata.castFx) return null;
  const known = `${idata.identifier || ''} ${idata.baseItem || ''} ${name}`;
  if (idata.rangeType === 'ranged') {
    if (/pistol|musket|firearm|mosquete/i.test(known)) return 'firearm';
    const properties = Array.isArray(idata.properties) ? idata.properties.join(' ') : '';
    return /thrown/i.test(properties) || /\bsling\b|funda/i.test(known) ? 'thrown' : 'ranged';
  }
  return idata.handlingType === 'twoHanded' ? 'melee2h' : 'melee1h';
}

/**
 * What to tell Loom about a finished attack roll: the move, the targets and how it ended for each. Null when there is
 * nothing to show: not an attack, or a roll that is not public (the blow would give a hidden result away).
 */
export function attackAction(message) {
  const roll = message?.roll;
  const meta = roll?.meta;
  if (!message?.actorId || meta?.isAttack !== true || !meta.srd5eMotion || (roll.mode || 'public') !== 'public') return null;
  const targets = [];
  const outcome = {};
  for (const target of Array.isArray(meta.targets) ? meta.targets : []) {
    if (target?.castId == null) continue;
    const id = String(target.castId);
    targets.push(id);
    const { resolved, hit, critical } = resolveAttackAgainstTarget(roll, target.ac);
    if (resolved) outcome[id] = critical ? 'critical' : hit ? 'hit' : 'miss';
  }
  return { actorId: String(message.actorId), itemId: String(meta.itemId || ''), options: { motion: meta.srd5eMotion, targets, outcome, ...(meta.srd5eFx ? { fx: meta.srd5eFx } : {}) } };
}

/** Shows this user's public attacks in the 3D scene; Loom passes them on to the other players. */
export function registerAttackActions() {
  window.Loom?.socket?.on?.('chat.roll', (message) => {
    const userId = window.Loom?.user?.id;
    if (!userId || String(message?.userId) !== String(userId)) return;
    const action = attackAction(message);
    // One task later: Loom waits for the dice in flight, and those of this same message start after this listener.
    if (action) setTimeout(() => window.Loom.itemUsed?.(action.actorId, action.itemId, action.options), 0);
  });
}
