// The part of the ruleset that Loom's character entry screen needs before the game itself is loaded (`characterEntry` in
// ruleset.json): the looks and bodies of its items, the line under a character's name and the creation screen.
// srd5e.mjs imports it too, by the same address, so it runs once.

import { LoomHooks, windowManager } from '/_loom/sdk/index.js';
import { itemLook } from './item-looks.mjs';
import { itemBody } from './item-bodies.mjs';

LoomHooks.on('itemLook', (ctx) => {
  ctx.look = itemLook(ctx.item);
});
LoomHooks.on('itemBody', (ctx) => {
  ctx.body = itemBody(ctx.item);
});
LoomHooks.on('characterSummary', (ctx) => {
  const named = (type) => (ctx.actor?.items || []).filter((item) => item.type === type).map((item) => item.name).join(' / ');
  const level = Number(ctx.actor?.systemData?.details?.level);
  const label = window.Loom?.i18n?.localize?.('SRD5E.CharacterWizard.Level') || 'Level';
  ctx.text = [named('race'), named('class'), named('class') && level ? `${label} ${level}` : ''].filter(Boolean).join(' · ');
});

// Loom versions without the creator keep opening the wizard from the sheet.
if (window.Loom?.characterCreator) {
  window.Loom.characterCreator.createScreen = async () => {
    const { Srd5eCharacterWizard } = await import('./character-wizard.mjs');
    return new Promise((resolve, reject) => {
      const id = `srd5e-wizard-${Math.random().toString(36).slice(2, 9)}`;
      Promise.resolve(windowManager.open(id, Srd5eCharacterWizard, { id, onDone: resolve })).catch(reject);
    });
  };
}
