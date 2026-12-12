// Verdigris Vault — the deckbuilding card pool.
// Every card is data: cost, type, rarity, target, synergy tags and an
// effect bundle the combat engine resolves. Upgraded copies (name+) swap
// in their upFx numbers, so rest-site upgrades are real deckbuilding.

export const CARD_POOL = [
  // ---- starter deck cards ---------------------------------------------
  { id: 'prune', name: 'Pruning Strike', cost: 1, type: 'attack', rarity: 'starter',
    target: 'enemy', tags: ['damage'], hue: 8,
    text: 'Deal 6 damage.', upText: 'Deal 9 damage.',
    fx: { dmg: 6 }, upFx: { dmg: 9 } },
  { id: 'trellis', name: 'Brass Trellis', cost: 1, type: 'skill', rarity: 'starter',
    target: 'self', tags: ['block'], hue: 42,
    text: 'Gain 5 Block.', upText: 'Gain 8 Block.',
    fx: { block: 5 }, upFx: { block: 8 } },
  { id: 'shears', name: 'Hedge Shears', cost: 2, type: 'attack', rarity: 'starter',
    target: 'enemy', tags: ['damage', 'rust'], hue: 16,
    text: 'Deal 9 damage. Apply 1 Rust.', upText: 'Deal 12 damage. Apply 2 Rust.',
    fx: { dmg: 9, rust: 1 }, upFx: { dmg: 12, rust: 2 } },
  { id: 'watering', name: 'Watering Round', cost: 1, type: 'skill', rarity: 'starter',
    target: 'self', tags: ['draw', 'block'], hue: 190,
    text: 'Gain 4 Block. Draw 1 card.', upText: 'Gain 6 Block. Draw 2 cards.',
    fx: { block: 4, draw: 1 }, upFx: { block: 6, draw: 2 } },

  // ---- common attacks --------------------------------------------------
  { id: 'snip', name: 'Quick Snip', cost: 0, type: 'attack', rarity: 'common',
    target: 'enemy', tags: ['damage', 'free'], hue: 95,
    text: 'Deal 4 damage.', upText: 'Deal 6 damage.',
    fx: { dmg: 4 }, upFx: { dmg: 6 } },
  { id: 'twinblades', name: 'Twin Secateurs', cost: 1, type: 'attack', rarity: 'common',
    target: 'enemy', tags: ['damage', 'multi-hit'], hue: 350,
    text: 'Deal 4 damage twice.', upText: 'Deal 5 damage twice.',
    fx: { dmg: 4, hits: 2 }, upFx: { dmg: 5, hits: 2 } },
  { id: 'spray', name: 'Pesticide Spray', cost: 1, type: 'attack', rarity: 'common',
    target: 'all', tags: ['aoe', 'sap'], hue: 130,
    text: 'Deal 5 damage to ALL enemies. Apply 1 Sap to all.',
    upText: 'Deal 7 damage to ALL enemies. Apply 1 Sap to all.',
    fx: { dmg: 5, sap: 1 }, upFx: { dmg: 7, sap: 1 } },
  { id: 'seedshot', name: 'Seed Shot', cost: 1, type: 'attack', rarity: 'common',
    target: 'enemy', tags: ['overgrow'], hue: 80,
    text: 'Deal 5 damage. Apply 3 Overgrow.', upText: 'Deal 7 damage. Apply 4 Overgrow.',
    fx: { dmg: 5, overgrow: 3 }, upFx: { dmg: 7, overgrow: 4 } },
  { id: 'rustyrake', name: 'Rusty Rake', cost: 1, type: 'attack', rarity: 'common',
    target: 'enemy', tags: ['rust'], hue: 24,
    text: 'Deal 7 damage. Apply 2 Rust.', upText: 'Deal 9 damage. Apply 3 Rust.',
    fx: { dmg: 7, rust: 2 }, upFx: { dmg: 9, rust: 3 } },
  { id: 'sapling', name: 'Sapling Slam', cost: 2, type: 'attack', rarity: 'common',
    target: 'enemy', tags: ['damage', 'block'], hue: 110,
    text: 'Deal 11 damage. Gain 5 Block.', upText: 'Deal 14 damage. Gain 7 Block.',
    fx: { dmg: 11, block: 5 }, upFx: { dmg: 14, block: 7 } },
  { id: 'wheelbarrow', name: 'Wheelbarrow Charge', cost: 2, type: 'attack', rarity: 'common',
    target: 'all', tags: ['aoe'], hue: 30,
    text: 'Deal 9 damage to ALL enemies.', upText: 'Deal 12 damage to ALL enemies.',
    fx: { dmg: 9 }, upFx: { dmg: 12 } },
  { id: 'thornwhip', name: 'Thorn Whip', cost: 1, type: 'attack', rarity: 'common',
    target: 'enemy', tags: ['thorns', 'damage'], hue: 150,
    text: 'Deal 6 damage. Gain 2 Thorns.', upText: 'Deal 8 damage. Gain 3 Thorns.',
    fx: { dmg: 6, thorns: 2 }, upFx: { dmg: 8, thorns: 3 } },

  // ---- common skills ---------------------------------------------------
  { id: 'glassdome', name: 'Glass Dome', cost: 1, type: 'skill', rarity: 'common',
    target: 'self', tags: ['block'], hue: 200,
    text: 'Gain 8 Block.', upText: 'Gain 11 Block.',
    fx: { block: 8 }, upFx: { block: 11 } },
  { id: 'compost', name: 'Compost Heap', cost: 1, type: 'skill', rarity: 'common',
    target: 'self', tags: ['draw'], hue: 60,
    text: 'Draw 2 cards.', upText: 'Draw 3 cards.',
    fx: { draw: 2 }, upFx: { draw: 3 } },
  { id: 'sunbeam', name: 'Sunbeam', cost: 0, type: 'skill', rarity: 'common',
    target: 'self', tags: ['energy', 'exhaust'], hue: 48,
    text: 'Gain 1 Energy. Exhaust.', upText: 'Gain 2 Energy. Exhaust.',
    fx: { energy: 1, exhaust: true }, upFx: { energy: 2, exhaust: true } },
  { id: 'mulch', name: 'Thick Mulch', cost: 2, type: 'skill', rarity: 'common',
    target: 'self', tags: ['block', 'retain'], hue: 35,
    text: 'Gain 13 Block. Retain.', upText: 'Gain 17 Block. Retain.',
    fx: { block: 13, retain: true }, upFx: { block: 17, retain: true } },
  { id: 'rainbarrel', name: 'Rain Barrel', cost: 1, type: 'skill', rarity: 'common',
    target: 'self', tags: ['block', 'heal'], hue: 205,
    text: 'Gain 6 Block. Heal 3 HP.', upText: 'Gain 8 Block. Heal 5 HP.',
    fx: { block: 6, heal: 3 }, upFx: { block: 8, heal: 5 } },
  { id: 'sapdrench', name: 'Sap Drench', cost: 1, type: 'skill', rarity: 'common',
    target: 'enemy', tags: ['sap'], hue: 170,
    text: 'Apply 3 Sap. Draw 1 card.', upText: 'Apply 4 Sap. Draw 1 card.',
    fx: { sap: 3, draw: 1 }, upFx: { sap: 4, draw: 1 } },
  { id: 'vinebind', name: 'Vine Bind', cost: 1, type: 'skill', rarity: 'common',
    target: 'enemy', tags: ['rust', 'sap'], hue: 140,
    text: 'Apply 2 Rust and 2 Sap.', upText: 'Apply 3 Rust and 2 Sap.',
    fx: { rust: 2, sap: 2 }, upFx: { rust: 3, sap: 2 } },

  // ---- uncommon ---------------------------------------------------------
  { id: 'fertilizer', name: 'Fertilizer', cost: 1, type: 'power', rarity: 'uncommon',
    target: 'self', tags: ['strength', 'scaling'], hue: 90,
    text: 'Gain 2 Fertilizer (attacks deal +2).', upText: 'Gain 3 Fertilizer (attacks deal +3).',
    fx: { strength: 2 }, upFx: { strength: 3 } },
  { id: 'topiary', name: 'Topiary Form', cost: 1, type: 'power', rarity: 'uncommon',
    target: 'self', tags: ['dexterity', 'block'], hue: 160,
    text: 'Gain 2 Dexterity (Block cards give +2).', upText: 'Gain 3 Dexterity.',
    fx: { dex: 2 }, upFx: { dex: 3 } },
  { id: 'briarwall', name: 'Briar Wall', cost: 2, type: 'power', rarity: 'uncommon',
    target: 'self', tags: ['thorns', 'block'], hue: 125,
    text: 'Gain 4 Thorns and 6 Block.', upText: 'Gain 6 Thorns and 8 Block.',
    fx: { thorns: 4, block: 6 }, upFx: { thorns: 6, block: 8 } },
  { id: 'harvest', name: 'Bitter Harvest', cost: 1, type: 'attack', rarity: 'uncommon',
    target: 'enemy', tags: ['overgrow', 'payoff'], hue: 70,
    text: 'Deal 5 damage, +3 per Overgrow on the target.',
    upText: 'Deal 7 damage, +4 per Overgrow on the target.',
    fx: { dmg: 5, perOvergrow: 3 }, upFx: { dmg: 7, perOvergrow: 4 } },
  { id: 'canopy', name: 'Canopy Guard', cost: 1, type: 'skill', rarity: 'uncommon',
    target: 'self', tags: ['block', 'synergy'], hue: 145,
    text: 'Gain 4 Block, +2 per card played this turn.',
    upText: 'Gain 6 Block, +3 per card played this turn.',
    fx: { block: 4, perPlayed: 2 }, upFx: { block: 6, perPlayed: 3 } },
  { id: 'photosynth', name: 'Photosynthesis', cost: 2, type: 'power', rarity: 'uncommon',
    target: 'self', tags: ['energy', 'scaling'], hue: 55,
    text: 'At the start of each turn, gain 1 Energy.', upText: 'Innate. Each turn, gain 1 Energy.',
    fx: { energyPerTurn: 1 }, upFx: { energyPerTurn: 1, innate: true } },
  { id: 'graft', name: 'Grafting Knife', cost: 1, type: 'attack', rarity: 'uncommon',
    target: 'enemy', tags: ['heal', 'damage'], hue: 340,
    text: 'Deal 8 damage. Heal HP equal to unblocked damage.',
    upText: 'Deal 11 damage. Heal HP equal to unblocked damage.',
    fx: { dmg: 8, lifesteal: true }, upFx: { dmg: 11, lifesteal: true } },
  { id: 'pollinate', name: 'Pollinate', cost: 0, type: 'skill', rarity: 'uncommon',
    target: 'self', tags: ['draw', 'energy'], hue: 45,
    text: 'Draw 1 card. Gain 1 Energy. Exhaust.', upText: 'Draw 2 cards. Gain 1 Energy. Exhaust.',
    fx: { draw: 1, energy: 1, exhaust: true }, upFx: { draw: 2, energy: 1, exhaust: true } },
  { id: 'hedgemaze', name: 'Hedge Maze', cost: 2, type: 'skill', rarity: 'uncommon',
    target: 'self', tags: ['block', 'draw'], hue: 135,
    text: 'Gain 10 Block. Draw 2 cards.', upText: 'Gain 13 Block. Draw 2 cards.',
    fx: { block: 10, draw: 2 }, upFx: { block: 13, draw: 2 } },
  { id: 'acidrain', name: 'Acid Rain', cost: 2, type: 'attack', rarity: 'uncommon',
    target: 'all', tags: ['aoe', 'rust'], hue: 185,
    text: 'Deal 7 damage to ALL enemies. Apply 2 Rust to all.',
    upText: 'Deal 9 damage to ALL enemies. Apply 3 Rust to all.',
    fx: { dmg: 7, rust: 2 }, upFx: { dmg: 9, rust: 3 } },
  { id: 'overgrowth', name: 'Wild Overgrowth', cost: 1, type: 'skill', rarity: 'uncommon',
    target: 'all', tags: ['overgrow', 'aoe'], hue: 100,
    text: 'Apply 4 Overgrow to ALL enemies.', upText: 'Apply 6 Overgrow to ALL enemies.',
    fx: { overgrow: 4 }, upFx: { overgrow: 6 } },
  { id: 'secondbloom', name: 'Second Bloom', cost: 1, type: 'skill', rarity: 'uncommon',
    target: 'self', tags: ['heal', 'exhaust'], hue: 320,
    text: 'Heal 8 HP. Exhaust.', upText: 'Heal 12 HP. Exhaust.',
    fx: { heal: 8, exhaust: true }, upFx: { heal: 12, exhaust: true } },

  // ---- rare -------------------------------------------------------------
  { id: 'guillotine', name: 'Pruning Guillotine', cost: 3, type: 'attack', rarity: 'rare',
    target: 'enemy', tags: ['damage', 'finisher'], hue: 0,
    text: 'Deal 24 damage. Double against Rusted enemies.',
    upText: 'Deal 30 damage. Double against Rusted enemies.',
    fx: { dmg: 24, doubleVsRust: true }, upFx: { dmg: 30, doubleVsRust: true } },
  { id: 'verdigrisheart', name: 'Verdigris Heart', cost: 2, type: 'power', rarity: 'rare',
    target: 'self', tags: ['scaling', 'block'], hue: 175,
    text: 'At the start of each turn, gain 6 Block.', upText: 'Each turn, gain 9 Block.',
    fx: { blockPerTurn: 6 }, upFx: { blockPerTurn: 9 } },
  { id: 'thousandcuts', name: 'Thousand Cuts', cost: 2, type: 'attack', rarity: 'rare',
    target: 'enemy', tags: ['multi-hit', 'strength'], hue: 355,
    text: 'Deal 3 damage 5 times.', upText: 'Deal 4 damage 5 times.',
    fx: { dmg: 3, hits: 5 }, upFx: { dmg: 4, hits: 5 } },
  { id: 'bloomdoom', name: 'Bloom of Doom', cost: 2, type: 'skill', rarity: 'rare',
    target: 'all', tags: ['overgrow', 'payoff'], hue: 285,
    text: 'Double every enemy\u2019s Overgrow, then it ticks now.',
    upText: 'Triple every enemy\u2019s Overgrow, then it ticks now.',
    fx: { multiplyOvergrow: 2, tickOvergrow: true },
    upFx: { multiplyOvergrow: 3, tickOvergrow: true } },
  { id: 'goldenapple', name: 'Golden Apple', cost: 1, type: 'skill', rarity: 'rare',
    target: 'self', tags: ['gold', 'draw'], hue: 40,
    text: 'Gain 25 gold. Draw 2 cards. Exhaust.', upText: 'Gain 40 gold. Draw 2 cards. Exhaust.',
    fx: { gold: 25, draw: 2, exhaust: true }, upFx: { gold: 40, draw: 2, exhaust: true } },
  { id: 'ancientoak', name: 'Ancient Oak', cost: 3, type: 'power', rarity: 'rare',
    target: 'self', tags: ['strength', 'dexterity', 'scaling'], hue: 115,
    text: 'Gain 3 Fertilizer and 3 Dexterity.', upText: 'Gain 4 Fertilizer and 4 Dexterity.',
    fx: { strength: 3, dex: 3 }, upFx: { strength: 4, dex: 4 } },
  { id: 'stormglass', name: 'Storm Glass', cost: 2, type: 'attack', rarity: 'rare',
    target: 'all', tags: ['aoe', 'draw'], hue: 215,
    text: 'Deal 14 damage to ALL enemies. Draw 1 card.',
    upText: 'Deal 18 damage to ALL enemies. Draw 2 cards.',
    fx: { dmg: 14, draw: 1 }, upFx: { dmg: 18, draw: 2 } },
  { id: 'evergreen', name: 'Evergreen Pact', cost: 1, type: 'power', rarity: 'rare',
    target: 'self', tags: ['heal', 'scaling'], hue: 155,
    text: 'At the start of each turn, heal 3 HP and draw 1 extra card.',
    upText: 'Each turn, heal 4 HP and draw 1 extra card.',
    fx: { healPerTurn: 3, drawPerTurn: 1 }, upFx: { healPerTurn: 4, drawPerTurn: 1 } },
];

export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((c) => [c.id, c]));

// A card instance in a deck: { uid, id, upgraded } — uid keeps copies apart.
let nextCardUid = 1;
export function makeCardInstance(cardId, upgraded = false) {
  return { uid: nextCardUid++, id: cardId, upgraded: !!upgraded };
}

export function cardDefinition(instance) {
  return CARD_BY_ID[instance.id];
}

// Resolved numbers for an instance, upgraded values folded in.
export function cardEffects(instance) {
  const def = CARD_BY_ID[instance.id];
  return instance.upgraded ? { ...def.fx, ...def.upFx } : { ...def.fx };
}

export function cardDisplayName(instance) {
  const def = CARD_BY_ID[instance.id];
  return instance.upgraded ? def.name + '+' : def.name;
}

export function cardDisplayText(instance) {
  const def = CARD_BY_ID[instance.id];
  return instance.upgraded ? def.upText : def.text;
}

// The 10-card starter deck every run begins with.
export function starterDeck() {
  const ids = ['prune', 'prune', 'prune', 'prune', 'trellis', 'trellis',
    'trellis', 'shears', 'shears', 'watering'];
  return ids.map((id) => makeCardInstance(id));
}

// Weighted reward roll: mostly commons, uncommons often, rares as a treat.
export function rollRewardCardIds(rng, count, eliteBonus = false) {
  const picked = [];
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    const roll = rng();
    const rarity = roll < (eliteBonus ? 0.34 : 0.12) ? 'rare'
      : roll < 0.52 ? 'uncommon' : 'common';
    const pool = CARD_POOL.filter((c) => c.rarity === rarity);
    const choice = pool[Math.floor(rng() * pool.length)];
    if (!picked.includes(choice.id)) picked.push(choice.id);
  }
  return picked;
}

export function describeSynergyTags(instance) {
  return CARD_BY_ID[instance.id].tags.join(' · ');
}
