// Invented content in the shape an addon gives (scripts/addon-content.mjs). No real book is quoted here.
(globalThis.SRD5E_ADDON_CONTENT ??= []).push({
  "coreSources": {
    "Test Book": true
  },
  "featureIdentifiers": {
    "barbarian:own-brutal-strike": "brutal-strike",
    "barbarian:own-extra-attack": "extra-attack",
    "barbarian:own-persistent-rage": "persistent-rage",
    "barbarian:own-rage": "rage",
    "barbarian:own-weapon-mastery": "weapon-mastery",
    "bard:own-extra-attack": "extra-attack",
    "cleric:own-channel-divinity": "channel-divinity",
    "cleric:own-divine-order": "divine-order",
    "cleric:own-sear-undead": "sear-undead",
    "druid:own-archdruid": "archdruid",
    "druid:own-natural-recovery": "natural-recovery",
    "druid:own-primal-order": "primal-order",
    "druid:own-wild-shape": "wild-shape",
    "fighter:own-extra-attack": "extra-attack",
    "fighter:own-second-wind": "second-wind",
    "fighter:own-studied-attacks": "studied-attacks",
    "fighter:own-tactical-master": "tactical-master",
    "fighter:own-two-extra-attacks": "two-extra-attacks",
    "fighter:own-weapon-mastery": "weapon-mastery",
    "monk:own-deflect-attacks": "deflect-attacks",
    "monk:own-evasion": "evasion",
    "monk:own-extra-attack": "extra-attack",
    "monk:own-martial-arts": "martial-arts",
    "paladin:own-aura-expansion": "aura-expansion",
    "paladin:own-aura-of-protection": "aura-of-protection",
    "paladin:own-channel-divinity": "channel-divinity",
    "paladin:own-extra-attack": "extra-attack",
    "paladin:own-radiant-strikes": "radiant-strikes",
    "paladin:own-weapon-mastery": "weapon-mastery",
    "ranger:own-extra-attack": "extra-attack",
    "ranger:own-roving": "roving",
    "ranger:own-weapon-mastery": "weapon-mastery",
    "rogue:own-elusive": "elusive",
    "rogue:own-evasion": "evasion",
    "rogue:own-steady-aim": "steady-aim",
    "rogue:own-uncanny-dodge": "uncanny-dodge",
    "rogue:own-weapon-mastery": "weapon-mastery",
    "sorcerer:own-draconic-resilience": "draconic-resilience",
    "sorcerer:own-innate-sorcery": "innate-sorcery",
    "warlock:own-eldritch-master": "eldritch-master",
    "warlock:own-magical-cunning": "magical-cunning",
    "wizard:own-empowered-evocation": "empowered-evocation",
    "wizard:own-overchannel": "overchannel",
    "fighter:own-critical": "improved-critical"
  },
  "weaponIdentifiers": {
    "own-quarterstaff": "quarterstaff",
    "own-maul": "maul",
    "own-club": "club",
    "own-sling": "sling"
  },
  "featIdentifiers": {
    "own-dueling": "own-one-hand",
    "own-archery": "archery",
    "own-unarmed-fighting": "own-fists",
    "own-defense": "defense",
    "own-alert": "alert"
  },
  "spellNames": {
    "own mark": "Hunter's Mark",
    "own charm": "Magic Weapon"
  },
  "weaponSpells": {
    "own blade": { "steps": [[3, 1], [5, 2], [7, 3]], "die": "d4", "damageTypes": ["Fire", "Cold"], "concentration": true }
  },
  "featRules": {
    "own-one-hand": { "oneHandedDamage": 2 },
    "own-throw": { "thrownDamage": 2 },
    "own-fists": { "unarmedDice": { "held": "d6", "free": "d8" } }
  },
  "initiativeBonuses": {
    "ranger:own-ambush": {
      "level": 3,
      "ability": "wis"
    }
  },
  "spellDamageBonuses": {
    "warlock:own-glow": {
      "level": 6,
      "types": [
        "fire",
        "radiant"
      ],
      "ability": "cha",
      "label": "Own Glow"
    }
  },
  "featurePools": {
    "fighter:own-dice": {
      "steps": [
        [
          3,
          4
        ],
        [
          7,
          5
        ]
      ],
      "recovery": "sr"
    }
  },
  "resistances": {
    "warlock:own-glow": "radiant"
  },
  "startingEquipment": {
    "own-kite": {
      "id": "own-kite",
      "name": "Own Kite",
      "type": "gear",
      "source": "Test Book"
    }
  },
  "backgroundPackages": {
    "own-wanderer": {
      "A": {
        "gp": 7,
        "items": [
          [
            "own-kite",
            2
          ],
          "dagger"
        ]
      },
      "B": {
        "gp": 50,
        "items": []
      }
    }
  },
  "subclassFeatures": {
    "fighter:test-champion": [
      "own-dice",
      "own-finish",
      "improved-critical"
    ],
    "warlock:test-patron": [
      "own-form"
    ]
  },
  "subclassSpells": {
    "cleric:test-domain": {
      "3": [
        "Bless",
        "Aid"
      ],
      "5": [
        "Beacon of Hope"
      ]
    }
  },
  "misfiledFeatures": {
    "own-form": true
  },
  "speciesHealing": {
    "skyborn": {
      "name": "Warm Touch",
      "die": 4
    }
  },
  "speciesBodies": {
    "skyborn": "aasimar"
  },
  "initiativeAdvantage": {
    "rogue:own-strike": true
  }
});
