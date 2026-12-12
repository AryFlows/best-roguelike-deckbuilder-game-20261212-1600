// Verdigris Vault — automaton-plant foes and their telegraphed intents.
// Every enemy always shows what it will do next: attack for N, defend,
// buff, debuff, summon or charge a heavy blow. Planning around the
// intent badge above each foe is the heart of turn-based combat here.

export const INTENT_KINDS = {
  attack: { label: 'Attack', glyph: 'sword' },
  multi: { label: 'Flurry', glyph: 'swords' },
  defend: { label: 'Defend', glyph: 'shield' },
  buff: { label: 'Fertilize', glyph: 'sprout' },
  debuff: { label: 'Sap you', glyph: 'droplet' },
  rust: { label: 'Rust you', glyph: 'gear' },
  summon: { label: 'Summon', glyph: 'bell' },
  charge: { label: 'Charging', glyph: 'warning' },
  heal: { label: 'Repair', glyph: 'wrench' },
};

// shape drives the SVG portrait; hue tints the brass-and-leaf body.
export const FOE_TYPES = {
  sproutbot: { name: 'Sprout-Bot', hp: [24, 30], shape: 'sprout', hue: 110, tier: 'normal',
    moves: [['attack', 7], ['attack', 6], ['defend', 6], ['buff', 2]] },
  roseTurret: { name: 'Rose Turret', hp: [30, 38], shape: 'rose', hue: 345, tier: 'normal',
    moves: [['multi', 3, 3], ['attack', 9], ['defend', 8]] },
  hedgePup: { name: 'Hedge Pup', hp: [20, 26], shape: 'hedge', hue: 130, tier: 'normal',
    moves: [['attack', 8], ['attack', 5], ['buff', 2], ['attack', 10]] },
  kettleImp: { name: 'Kettle Imp', hp: [26, 34], shape: 'kettle', hue: 25, tier: 'normal',
    moves: [['debuff', 2], ['attack', 8], ['attack', 11], ['defend', 7]] },
  vineSerpent: { name: 'Vine Serpent', hp: [38, 46], shape: 'serpent', hue: 150, tier: 'normal',
    moves: [['attack', 10], ['rust', 2], ['multi', 4, 2], ['attack', 12]] },
  mossGolem: { name: 'Moss Golem', hp: [52, 62], shape: 'golem', hue: 95, tier: 'normal',
    moves: [['charge', 0], ['attack', 16], ['defend', 12], ['attack', 11]] },
  orchidWitch: { name: 'Orchid Witch', hp: [36, 44], shape: 'orchid', hue: 290, tier: 'normal',
    moves: [['debuff', 3], ['attack', 10], ['heal', 10], ['multi', 3, 3]] },
  beeDrone: { name: 'Bee Drone', hp: [16, 20], shape: 'bee', hue: 48, tier: 'normal',
    moves: [['attack', 6], ['attack', 6], ['buff', 1]] },
  sundew: { name: 'Sundew Snare', hp: [34, 42], shape: 'sundew', hue: 330, tier: 'normal',
    moves: [['rust', 2], ['attack', 10], ['defend', 10], ['attack', 12]] },
  wateringWraith: { name: 'Watering Wraith', hp: [40, 48], shape: 'wraith', hue: 200, tier: 'normal',
    moves: [['attack', 11], ['debuff', 2], ['multi', 5, 2], ['heal', 10]] },

  // Elites: bigger, meaner patterns, guaranteed relic on victory.
  topiaryKnight: { name: 'Topiary Knight', hp: [80, 92], shape: 'knight', hue: 140, tier: 'elite',
    moves: [['attack', 13], ['defend', 12], ['multi', 6, 2], ['buff', 3], ['attack', 16]] },
  greenhouseOgre: { name: 'Greenhouse Ogre', hp: [96, 108], shape: 'ogre', hue: 80, tier: 'elite',
    moves: [['charge', 0], ['attack', 22], ['summon', 0], ['attack', 14], ['defend', 14]] },
  belladonna: { name: 'Belladonna Diva', hp: [74, 86], shape: 'diva', hue: 275, tier: 'elite',
    moves: [['debuff', 3], ['multi', 5, 3], ['rust', 3], ['attack', 15], ['heal', 12]] },

  // The boss at the top of the run map, three intent phases by health.
  conservator: { name: 'THE CONSERVATOR', hp: [178, 178], shape: 'boss', hue: 170, tier: 'boss',
    moves: [['attack', 15], ['summon', 0], ['multi', 6, 3], ['defend', 16], ['debuff', 3]],
    phase2: [['charge', 0], ['attack', 26], ['rust', 3], ['multi', 7, 3], ['buff', 4]],
    phase3: [['attack', 19], ['multi', 7, 3], ['heal', 18], ['attack', 22], ['debuff', 4]] },
};

let nextFoeUid = 1;

export function makeFoe(typeId, rng, floorScale = 0) {
  const def = FOE_TYPES[typeId];
  const base = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1));
  const scaled = def.tier === 'boss' ? base
    : Math.round(base * (1 + floorScale * 0.028));
  return {
    uid: nextFoeUid++, typeId, name: def.name, shape: def.shape, hue: def.hue,
    tier: def.tier, hp: scaled, maxHp: scaled, block: 0,
    rust: 0, sap: 0, overgrow: 0, strength: 0, thorns: 0,
    moveIndex: Math.floor(rng() * def.moves.length),
    intent: null, flash: 0,
  };
}

// Which move list a foe uses right now (boss phases by remaining health).
export function foeMoveList(foe) {
  const def = FOE_TYPES[foe.typeId];
  if (def.tier !== 'boss') return def.moves;
  const frac = foe.hp / foe.maxHp;
  if (frac <= 0.33) return def.phase3;
  if (frac <= 0.66) return def.phase2;
  return def.moves;
}

export function bossPhaseLabel(foe) {
  if (foe.tier !== 'boss') return '';
  const frac = foe.hp / foe.maxHp;
  if (frac <= 0.33) return 'Phase III — Overdrive';
  if (frac <= 0.66) return 'Phase II — Pruning Protocol';
  return 'Phase I — Caretaker';
}

// Roll and store the foe's next intent. Sap weakens attacks, Fertilizer
// (strength) feeds them; the badge shows the true incoming number.
export function chooseEnemyIntent(foe, rng) {
  const moves = foeMoveList(foe);
  const move = moves[foe.moveIndex % moves.length];
  foe.moveIndex += 1;
  const [kind, amount, hits] = move;
  foe.intent = { kind, amount: amount || 0, hits: hits || 1 };
  return foe.intent;
}

// The exact damage one hit of this intent will deal right now.
export function intentHitDamage(foe) {
  if (!foe.intent) return 0;
  let dmg = foe.intent.amount + foe.strength;
  if (foe.sap > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

export function intentBadgeText(foe) {
  const it = foe.intent;
  if (!it) return '';
  const meta = INTENT_KINDS[it.kind];
  if (it.kind === 'attack') return `${meta.label} ${intentHitDamage(foe)}`;
  if (it.kind === 'multi') return `${meta.label} ${intentHitDamage(foe)}×${it.hits}`;
  if (it.kind === 'defend') return `${meta.label} +${it.amount}`;
  if (it.kind === 'buff') return `${meta.label} +${it.amount}`;
  if (it.kind === 'debuff') return `Sap you ${it.amount}`;
  if (it.kind === 'rust') return `Rust you ${it.amount}`;
  if (it.kind === 'heal') return `${meta.label} ${it.amount}`;
  if (it.kind === 'summon') return 'Summon help';
  if (it.kind === 'charge') return 'Charging…';
  return meta.label;
}

// Encounter tables by depth: early floors gentle, late floors spicy.
export function rollEncounter(floor, rng, kind) {
  if (kind === 'boss') return ['conservator'];
  if (kind === 'elite') {
    const elites = ['topiaryKnight', 'greenhouseOgre', 'belladonna'];
    return [elites[Math.floor(rng() * elites.length)]];
  }
  const early = [['sproutbot'], ['hedgePup', 'beeDrone'], ['roseTurret'], ['kettleImp', 'sproutbot']];
  const mid = [['vineSerpent'], ['orchidWitch', 'beeDrone'], ['sundew', 'hedgePup'],
    ['roseTurret', 'roseTurret'], ['mossGolem'], ['wateringWraith', 'sproutbot']];
  const late = [['mossGolem', 'beeDrone'], ['vineSerpent', 'orchidWitch'],
    ['wateringWraith', 'sundew'], ['roseTurret', 'kettleImp', 'beeDrone'],
    ['mossGolem', 'hedgePup'], ['orchidWitch', 'vineSerpent']];
  const table = floor <= 4 ? early : floor <= 9 ? mid : late;
  return table[Math.floor(rng() * table.length)].slice();
}
