// What a spell of the SRD leaves on its target, by the spell's type code (`baseItem`), whatever the book, the language or
// the name of the copy. The SRD pack is built from here too (enrich-packs.mjs).

const DEFINITIONS = {
  'bless': {
    name: 'Bless',
    description: '+1d4 (+2.5) em jogadas de ataque e salvaguardas.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'bless',
    removeOnCombatEnd: true,
    changes: [
      { key: 'attributes.attackBonus', mode: 'add', value: 2.5, priority: 10 },
      { key: 'saves.str.misc', mode: 'add', value: 2.5, priority: 10 },
      { key: 'saves.dex.misc', mode: 'add', value: 2.5, priority: 10 },
      { key: 'saves.con.misc', mode: 'add', value: 2.5, priority: 10 },
      { key: 'saves.int.misc', mode: 'add', value: 2.5, priority: 10 },
      { key: 'saves.wis.misc', mode: 'add', value: 2.5, priority: 10 },
      { key: 'saves.cha.misc', mode: 'add', value: 2.5, priority: 10 },
    ],
    visual: { kind: 'aura', color: '#ffd700', intensity: 0.8, speed: 1.2, size: 1.3 }
  },
  'bane': {
    name: 'Bane',
    description: '-1d4 (-2.5) em jogadas de ataque e salvaguardas.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'bane',
    removeOnCombatEnd: true,
    changes: [
      { key: 'attributes.attackBonus', mode: 'add', value: -2.5, priority: 10 },
      { key: 'saves.str.misc', mode: 'add', value: -2.5, priority: 10 },
      { key: 'saves.dex.misc', mode: 'add', value: -2.5, priority: 10 },
      { key: 'saves.con.misc', mode: 'add', value: -2.5, priority: 10 },
      { key: 'saves.int.misc', mode: 'add', value: -2.5, priority: 10 },
      { key: 'saves.wis.misc', mode: 'add', value: -2.5, priority: 10 },
      { key: 'saves.cha.misc', mode: 'add', value: -2.5, priority: 10 },
    ],
    visual: { kind: 'aura', color: '#4a154b', intensity: 0.8, speed: 0.8, size: 1.2 }
  },
  'shield': {
    name: 'Shield',
    description: '+5 de bônus na Classe de Armadura (AC).',
    durationUnit: 'rounds',
    duration: 1,
    expireOn: 'turn-start',
    conditionId: 'shield-spell',
    removeOnCombatEnd: true,
    changes: [
      { key: 'attributes.da.bonus', mode: 'add', value: 5, priority: 10 }
    ],
    visual: { kind: 'aura', color: '#00bfff', intensity: 0.9, speed: 1.5, size: 1.2 }
  },
  'shield-of-faith': {
    name: 'Shield of Faith',
    description: '+2 de bônus na Classe de Armadura (AC).',
    durationUnit: 'minutes',
    duration: 10,
    conditionId: 'shield-of-faith',
    removeOnCombatEnd: false,
    changes: [
      { key: 'attributes.da.bonus', mode: 'add', value: 2, priority: 10 }
    ],
    visual: { kind: 'aura', color: '#4169e1', intensity: 0.7, speed: 1.0, size: 1.3 }
  },
  'mage-armor': {
    name: 'Mage Armor',
    description: 'Armadura Arcana: Base AC torna-se 13 + Mod de Destreza.',
    durationUnit: 'hours',
    duration: 8,
    conditionId: 'mage-armor',
    removeOnCombatEnd: false,
    changes: [
      { key: 'attributes.da.base', mode: 'override', value: 13, priority: 5 }
    ],
    visual: { kind: 'tint', color: '#1e90ff', intensity: 0.5, speed: 1.0, size: 1.0 }
  },
  'haste': {
    name: 'Haste',
    description: '+2 na CA, vantagem em testes de Des, dobro de velocidade de movimento.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'haste',
    removeOnCombatEnd: true,
    changes: [
      { key: 'attributes.da.bonus', mode: 'add', value: 2, priority: 10 },
      { key: 'attributes.movement.walk', mode: 'multiply', value: 2, priority: 20 }
    ],
    visual: { kind: 'aura', color: '#ffff00', intensity: 0.9, speed: 2.5, size: 1.4 }
  },
  'slow': {
    name: 'Slow',
    description: '-2 na CA, metade do deslocamento, sem reações.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'slow',
    removeOnCombatEnd: true,
    changes: [
      { key: 'attributes.da.bonus', mode: 'add', value: -2, priority: 10 },
      { key: 'attributes.movement.walk', mode: 'multiply', value: 0.5, priority: 20 }
    ],
    visual: { kind: 'tint', color: '#8a2be2', intensity: 0.7, speed: 0.4, size: 1.1 }
  },
  'hold-person': {
    name: 'Hold Person',
    description: 'Condição: Paralisado (Paralyzed). Incapacitado e não pode se mover.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'paralyzed',
    removeOnCombatEnd: true,
    changes: [],
    visual: { kind: 'aura', color: '#ffbf00', intensity: 0.8, speed: 0.5, size: 1.2 }
  },
  'hold-monster': {
    name: 'Hold Monster',
    description: 'Condição: Paralisado (Paralyzed). Incapacitado e não pode se mover.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'paralyzed',
    removeOnCombatEnd: true,
    changes: [],
    visual: { kind: 'aura', color: '#ffbf00', intensity: 0.8, speed: 0.5, size: 1.2 }
  },
  'blindness-deafness': {
    name: 'Blindness',
    description: 'Condição: Cego (Blinded). Ataques contra têm vantagem; próprios têm desvantagem.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'blinded',
    removeOnCombatEnd: true,
    changes: [],
    visual: { kind: 'tint', color: '#333333', intensity: 0.8, speed: 1.0, size: 1.0 }
  },
  'invisibility': {
    name: 'Invisibility',
    description: 'Condição: Invisível (Invisible). Vantagem em ataques próprios; desvantagem contra.',
    durationUnit: 'hours',
    duration: 1,
    conditionId: 'invisible',
    removeOnCombatEnd: false,
    changes: [],
    visual: { kind: 'tint', color: '#00ffff', intensity: 0.4, speed: 1.0, size: 1.0 }
  },
  'greater-invisibility': {
    name: 'Greater Invisibility',
    description: 'Condição: Invisível (Invisible). Permanece invisível mesmo após atacar ou conjurar.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'invisible',
    removeOnCombatEnd: false,
    changes: [],
    visual: { kind: 'tint', color: '#00ffff', intensity: 0.4, speed: 1.0, size: 1.0 }
  },
  'faerie-fire': {
    name: 'Faerie Fire',
    description: 'Luz mágica: Ataques contra o alvo têm vantagem se o atacante puder vê-lo.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'faerie-fire',
    removeOnCombatEnd: true,
    changes: [],
    visual: { kind: 'glow', color: '#bf00ff', intensity: 1.0, speed: 1.0, size: 1.4 }
  },
  'fly': {
    name: 'Fly',
    description: 'Deslocamento de voo de 60 pés (18 metros).',
    durationUnit: 'minutes',
    duration: 10,
    conditionId: 'flying',
    removeOnCombatEnd: false,
    changes: [
      { key: 'attributes.movement.fly', mode: 'override', value: 18, priority: 10 }
    ],
    visual: { kind: 'aura', color: '#87cefa', intensity: 0.6, speed: 1.5, size: 1.3 }
  },
  'pass-without-trace': {
    name: 'Pass without Trace',
    description: '+10 de bônus em testes de Furtividade (Stealth) e não pode ser rastreado.',
    durationUnit: 'hours',
    duration: 1,
    conditionId: 'pass-without-trace',
    removeOnCombatEnd: false,
    changes: [
      { key: 'skills.ste.bonus', mode: 'add', value: 10, priority: 10 }
    ],
    visual: { kind: 'aura', color: '#2e8b57', intensity: 0.7, speed: 0.8, size: 1.2 }
  },
  'barkskin': {
    name: 'Barkskin',
    description: 'Pele de Carvalho: A Classe de Armadura não pode ser menor que 16.',
    durationUnit: 'hours',
    duration: 1,
    conditionId: 'barkskin',
    removeOnCombatEnd: false,
    changes: [
      { key: 'attributes.da.base', mode: 'upgrade', value: 16, priority: 15 }
    ],
    visual: { kind: 'tint', color: '#8b4513', intensity: 0.6, speed: 1.0, size: 1.0 }
  },
  'heroism': {
    name: 'Heroism',
    description: 'Imune à condição Amedrontado (Frightened) e ganha Pontos de Vida Temporários.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'heroism',
    removeOnCombatEnd: true,
    changes: [
      { key: 'resources.health.temp', mode: 'add', value: 5, priority: 10 }
    ],
    visual: { kind: 'aura', color: '#ff69b4', intensity: 0.7, speed: 1.0, size: 1.2 }
  },
  'aid': {
    name: 'Aid',
    description: '+5 no HP Máximo e pontos de vida atuais.',
    durationUnit: 'hours',
    duration: 8,
    conditionId: 'aid',
    removeOnCombatEnd: false,
    changes: [
      { key: 'resources.health.bonus', mode: 'add', value: 5, priority: 10 }
    ],
    visual: { kind: 'aura', color: '#32cd32', intensity: 0.6, speed: 1.0, size: 1.2 }
  },
  'longstrider': {
    name: 'Longstrider',
    description: '+10 pés (+3 metros) de velocidade de caminhada.',
    durationUnit: 'hours',
    duration: 1,
    conditionId: 'longstrider',
    removeOnCombatEnd: false,
    changes: [
      { key: 'attributes.movement.walk', mode: 'add', value: 3, priority: 10 }
    ],
    visual: { kind: 'aura', color: '#00fa9a', intensity: 0.5, speed: 1.2, size: 1.1 }
  },
  'guidance': {
    name: 'Guidance',
    description: '+1d4 (+2.5) em um teste de perícia ou habilidade.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'guidance',
    removeOnCombatEnd: true,
    changes: [
      { key: 'attributes.prof.bonus', mode: 'add', value: 2.5, priority: 10 }
    ],
    visual: { kind: 'glow', color: '#ffdf00', intensity: 0.8, speed: 1.0, size: 1.2 }
  },
  'resistance': {
    name: 'Resistance',
    description: '+1d4 (+2.5) em uma salvaguarda.',
    durationUnit: 'minutes',
    duration: 1,
    conditionId: 'resistance-spell',
    removeOnCombatEnd: true,
    changes: [
      { key: 'saves.str.misc', mode: 'add', value: 2.5, priority: 10 },
      { key: 'saves.dex.misc', mode: 'add', value: 2.5, priority: 10 },
      { key: 'saves.con.misc', mode: 'add', value: 2.5, priority: 10 },
      { key: 'saves.int.misc', mode: 'add', value: 2.5, priority: 10 },
      { key: 'saves.wis.misc', mode: 'add', value: 2.5, priority: 10 },
      { key: 'saves.cha.misc', mode: 'add', value: 2.5, priority: 10 }
    ],
    visual: { kind: 'aura', color: '#ffffff', intensity: 0.7, speed: 1.0, size: 1.2 }
  },
  'silence': {
    name: 'Silence',
    description: 'Condição: Silenciado (Silenced). Nenhum som pode ser criado ou ouvido.',
    durationUnit: 'minutes',
    duration: 10,
    conditionId: 'silenced',
    removeOnCombatEnd: false,
    changes: [],
    visual: { kind: 'aura', color: '#191970', intensity: 0.6, speed: 0.5, size: 1.5 }
  },
  'death-ward': {
    name: 'Death Ward',
    description: 'Proteção contra a morte: a primeira vez que cair a 0 HP, cai a 1 HP em vez disso.',
    durationUnit: 'hours',
    duration: 8,
    conditionId: 'death-ward',
    removeOnCombatEnd: false,
    changes: [],
    visual: { kind: 'aura', color: '#ffd700', intensity: 0.7, speed: 0.8, size: 1.2 }
  },
  'foresight': {
    name: 'Foresight',
    description: 'Previsão: Vantagem em todas jogadas de ataque, testes e salvaguardas. Desvantagem contra.',
    durationUnit: 'hours',
    duration: 8,
    conditionId: 'foresight',
    removeOnCombatEnd: false,
    changes: [
      { key: 'attributes.attackBonus', mode: 'add', value: 4, priority: 10 },
      { key: 'attributes.da.bonus', mode: 'add', value: 4, priority: 10 }
    ],
    visual: { kind: 'aura', color: '#9370db', intensity: 0.9, speed: 1.5, size: 1.5 }
  },
  'true-seeing': {
    name: 'True Seeing',
    description: 'Visão Verdadeira: Enxerga no escuro, ilusões, formato original e plano etéreo.',
    durationUnit: 'hours',
    duration: 1,
    conditionId: 'true-seeing',
    removeOnCombatEnd: false,
    changes: [],
    visual: { kind: 'glow', color: '#00ffff', intensity: 0.9, speed: 1.0, size: 1.2 }
  },
  'stoneskin': {
    name: 'Stoneskin',
    description: 'Pele de Pedra: Resistência a dano não mágico de concussão, perfuração e corte.',
    durationUnit: 'hours',
    duration: 1,
    conditionId: 'stoneskin',
    removeOnCombatEnd: true,
    changes: [],
    visual: { kind: 'tint', color: '#708090', intensity: 0.7, speed: 1.0, size: 1.0 }
  },
  'spider-climb': {
    name: 'Spider Climb',
    description: 'Escalar como Aranha: Deslocamento de escalada igual ao deslocamento de caminhada.',
    durationUnit: 'hours',
    duration: 1,
    conditionId: 'spider-climb',
    removeOnCombatEnd: false,
    changes: [],
    visual: { kind: 'tint', color: '#2f4f4f', intensity: 0.5, speed: 1.0, size: 1.0 }
  },
  'water-breathing': {
    name: 'Water Breathing',
    description: 'Respiração Aquática: Capacidade de respirar debaixo d’água.',
    durationUnit: 'hours',
    duration: 24,
    conditionId: 'water-breathing',
    removeOnCombatEnd: false,
    changes: [],
    visual: { kind: 'aura', color: '#00bfff', intensity: 0.4, speed: 0.8, size: 1.1 }
  },
  'see-invisibility': {
    name: 'See Invisibility',
    description: 'Ver o Invisível: Enxerga criaturas e objetos invisíveis e o plano etéreo.',
    durationUnit: 'hours',
    duration: 1,
    conditionId: 'see-invisibility',
    removeOnCombatEnd: false,
    changes: [],
    visual: { kind: 'glow', color: '#00ced1', intensity: 0.7, speed: 1.0, size: 1.2 }
  }
};

// Aid adds 5 Hit Points per slot level above 1: one definition per level, only the cast one applies.
const AID_LEVELS = [2, 3, 4, 5, 6, 7, 8, 9].map((slotLevel) => {
  const value = 5 * (slotLevel - 1);
  return { ...DEFINITIONS.aid, name: slotLevel > 2 ? `Aid (${slotLevel})` : 'Aid', slotLevel,
    description: `+${value} no HP Máximo e pontos de vida atuais.`, changes: [{ ...DEFINITIONS.aid.changes[0], value }] };
});

export const SPELL_EFFECTS = Object.freeze({
  ...Object.fromEntries(Object.entries(DEFINITIONS).map(([code, definition]) => [code, [definition]])),
  aid: AID_LEVELS,
});

export const spellCode = (name) => String(name || '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
