// Answers the host's `combatInitiative` hook: when the GM starts a combat, each selected token reports its
// initiative modifier and Advantage/Disadvantage (same bonus and conditions as the sheet's own initiative
// roll) plus the health this ruleset tracks. The d20 itself is rolled later, from the die in the combat tab, which
// opens the same box as the sheet (`combatInitiativeRoll`).

import { LoomHooks, api } from '/_loom/sdk/index.js';
import { fetchPreparedActor, prepareActorRow } from './prepare-data.mjs';
import { getActorConditions, processInitiativeClassFeatures, srd5eRoll } from './roll-engine.mjs';
import { initiativeBaseSources, resolveInitiativeAdvantage } from './initiative-mechanics.mjs';
import { hasInitiativeAdvantage } from './class-feature-mechanics.mjs';
import { hasRemarkableAthlete } from './fighter-feature-mechanics.mjs';

/** The actor behind a token, derived like the sheet does; an unlinked token falls back to its own data. */
async function preparedSource(cast) {
  if (cast.actorId) {
    const actor = await fetchPreparedActor(cast.actorId);
    if (actor) return actor;
  }
  return prepareActorRow({ ...cast, systemData: structuredClone(cast.systemData || {}) });
}

async function initiativeSources(actorId, items = []) {
  return initiativeBaseSources(await getActorConditions(actorId), hasInitiativeAdvantage(items) || hasRemarkableAthlete(items));
}

/** The initiative box for a combatant of the combat tab. False when it was not rolled. */
export async function rollCombatantInitiative({ castId, actorId, meta }) {
  const cast = castId ? await api.get(`/cast/${castId}`) : null;
  const actor = cast ? await preparedSource(cast) : await fetchPreparedActor(actorId);
  if (!actor?.systemData) throw new Error('combatant without data');
  const name = cast?.name || actor.name;
  return await srd5eRoll({
    // The combat tab adds the decimal part (the tie-breaker) itself.
    label: `${name} rolls Initiative!`, parts: [{ label: 'Initiative', value: Math.trunc(Number(actor.systemData.attributes?.initiative?.total) || 0) }],
    actor, advantage: await initiativeSources(actorId, actor.items), initiative: true, extraMeta: { combatInitiativeFor: meta.combatInitiativeFor },
  }) === true;
}

async function describeCombatant(castId) {
  const cast = await api.get(`/cast/${castId}`);
  if (!cast) return null;
  const source = await preparedSource(cast);
  const sd = source?.systemData;
  if (!sd) return null;

  const base = await initiativeSources(cast.actorId, source.items || []);
  const health = sd.resources?.health;
  return {
    roll: { bonus: Number(sd.attributes?.initiative?.total) || 0, mode: resolveInitiativeAdvantage(base, 0, false) },
    health: health && Number.isFinite(Number(health.max))
      ? { hp: Number(health.value) || 0, maxHp: Number(health.max) }
      : null,
  };
}

export function registerCombatInitiative() {
  const handledRolls = new Set();
  window.Loom.socket.on('chat.roll', (message) => {
    const castId = message?.roll?.meta?.combatInitiativeFor;
    const actorId = message?.actorId;
    const user = window.Loom?.user;
    if (!castId || !actorId || !message.id || handledRolls.has(message.id)
      || !user?.id || String(message.userId) !== String(user.id) || !Number.isFinite(message.roll.total)) return;
    const combatants = window.Loom?.combat?.combatants || [];
    if (!combatants.some((entry) => String(entry.id) === String(castId))) return;
    handledRolls.add(message.id);
    if (handledRolls.size > 256) handledRolls.delete(handledRolls.values().next().value);
    void (async () => {
      const cast = await api.get(`/cast/${encodeURIComponent(castId)}`);
      if (cast?.isLinked !== true || String(cast.actorId) !== String(actorId)) return;
      await processInitiativeClassFeatures({ id: actorId });
    })().catch((error) => console.warn('[srd5e] Native initiative recovery failed:', error));
  });
  const asking = new Set();
  LoomHooks.on('combatInitiativeRoll', (ctx) => {
    if (!ctx.actorId) return undefined;
    if (asking.has(ctx.combatantId)) return false;
    asking.add(ctx.combatantId);
    void rollCombatantInitiative(ctx).catch((error) => {
      console.warn('[srd5e] initiative box failed, rolling without it:', error);
      ctx.rollDefault();
    }).finally(() => asking.delete(ctx.combatantId));
    return false;
  });
  LoomHooks.on('combatInitiative', (ctx) => {
    ctx.pending.push((async () => {
      for (const castId of ctx.castIds) {
        try {
          const info = await describeCombatant(castId);
          if (!info) continue;
          ctx.rolls[castId] = info.roll;
          if (info.health) ctx.health[castId] = info.health;
        } catch (e) {
          // One broken token must not stop the others: it keeps the host's default (a plain d20).
          console.warn('[srd5e] initiative for', castId, 'failed', e);
        }
      }
    })());
  });
}
