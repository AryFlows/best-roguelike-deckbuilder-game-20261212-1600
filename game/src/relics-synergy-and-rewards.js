// Verdigris Vault — relics, potions, events and reward offers.
// Relics are the run's build-defining passives: each one bends a rule
// (energy, draw, block, gold, healing) so two runs never play the same.

export const RELICS = [
  { id: 'brasskey', name: 'Brass Key', glyph: 'key', hue: 42,
    text: 'Start each combat with 6 Block.' },
  { id: 'sunlens', name: 'Sun Lens', glyph: 'sun', hue: 48,
    text: 'Gain 1 extra Energy on your first turn.' },
  { id: 'seedpouch', name: 'Seed Pouch', glyph: 'pouch', hue: 90,
    text: 'Draw 1 extra card on your first turn.' },
  { id: 'ironbark', name: 'Ironbark Charm', glyph: 'shield', hue: 30,
    text: 'Start each combat with 3 Thorns.' },
  { id: 'goldenbee', name: 'Golden Bee', glyph: 'bee', hue: 45,
    text: 'Earn 40% more gold from battles.' },
  { id: 'dewflask', name: 'Dew Flask', glyph: 'flask', hue: 195,
    text: 'Heal 4 HP after every battle.' },
  { id: 'prunersglove', name: "Pruner's Glove", glyph: 'glove', hue: 150,
    text: 'Your first attack each combat deals +6 damage.' },
  { id: 'mossheart', name: 'Moss Heart', glyph: 'heart', hue: 130,
    text: 'Raise max HP by 12 and heal 12.' },
  { id: 'clockworkowl', name: 'Clockwork Owl', glyph: 'owl', hue: 260,
    text: 'Card rewards offer 4 choices instead of 3.' },
  { id: 'verdigriscoil', name: 'Verdigris Coil', glyph: 'coil', hue: 170,
    text: 'Gain 1 Energy whenever you play a Power.' },
  { id: 'thorncrown', name: 'Thorn Crown', glyph: 'crown', hue: 340,
    text: 'Enemies start combat with 2 Overgrow.' },
  { id: 'glassbell', name: 'Glass Bell', glyph: 'bell', hue: 210,
    text: 'Rest sites also let you remove a card for free.' },
  { id: 'copperroots', name: 'Copper Roots', glyph: 'roots', hue: 20,
    text: 'Block no longer expires at half — keep half, rounded up.' },
  { id: 'moonmoth', name: 'Moon Moth', glyph: 'moth', hue: 280,
    text: 'Shop prices are 25% lower.' },
  { id: 'emberpot', name: 'Ember Pot', glyph: 'pot', hue: 12,
    text: 'At the start of your turn, deal 3 damage to a random enemy.' },
  { id: 'rainchain', name: 'Rain Chain', glyph: 'drop', hue: 200,
    text: 'Whenever you draw 3+ cards in a turn, gain 4 Block.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function rollRelicOffer(rng, ownedIds) {
  const pool = RELICS.filter((r) => !ownedIds.includes(r.id));
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)].id;
}

export const POTIONS = [
  { id: 'tonic', name: 'Sap Tonic', glyph: 'flask', hue: 120,
    text: 'Heal 14 HP.' },
  { id: 'spark', name: 'Spark Phial', glyph: 'bolt', hue: 50,
    text: 'Gain 2 Energy this turn.' },
  { id: 'acid', name: 'Acid Vial', glyph: 'droplet', hue: 95,
    text: 'Deal 12 damage to ALL enemies.' },
  { id: 'bark', name: 'Bark Brew', glyph: 'shield', hue: 35,
    text: 'Gain 14 Block.' },
];

export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

export function rollPotion(rng) {
  return POTIONS[Math.floor(rng() * POTIONS.length)].id;
}

// Event rooms: a short scene with risk/reward choices. Each choice is
// resolved by the engine through its `effect` tag.
export const EVENTS = [
  { id: 'fountain', title: 'The Verdigris Fountain',
    body: 'Green water burbles from a brass lion. It smells of rain and pennies. ' +
      'Something glints at the bottom of the basin.',
    choices: [
      { label: 'Drink deep', detail: 'Heal 18 HP', effect: 'heal18' },
      { label: 'Fish for the glint', detail: 'Gain 60 gold, lose 6 HP', effect: 'goldForHp' },
      { label: 'Bottle some water', detail: 'Gain a random potion', effect: 'potion' },
    ] },
  { id: 'shrine', title: 'Shrine of the First Gardener',
    body: 'A stone gardener kneels forever, shears raised. Fresh cuttings ' +
      'litter the altar — someone still tends this place.',
    choices: [
      { label: 'Offer a cutting', detail: 'Remove a card from your deck', effect: 'removeCard' },
      { label: 'Pray for strength', detail: 'Upgrade a random card', effect: 'upgradeRandom' },
      { label: 'Take the offerings', detail: 'Gain 45 gold', effect: 'gold45' },
    ] },
  { id: 'greenhouse', title: 'The Cracked Greenhouse',
    body: 'Inside, a single impossible flower blooms in seven colors. ' +
      'Its perfume makes your sword-arm tingle.',
    choices: [
      { label: 'Breathe it in', detail: '+6 max HP, heal 6', effect: 'maxHp' },
      { label: 'Harvest a petal', detail: 'Gain a rare card', effect: 'rareCard' },
      { label: 'Back away slowly', detail: 'Nothing happens', effect: 'nothing' },
    ] },
  { id: 'automaton', title: 'The Sleeping Automaton',
    body: 'A brass gardener slumps over its wheelbarrow, key unwound. ' +
      'Its chest cavity rattles with loose gears — and maybe treasure.',
    choices: [
      { label: 'Wind its key', detail: 'It gifts you a relic', effect: 'relic' },
      { label: 'Strip it for parts', detail: 'Gain 70 gold, lose 8 HP', effect: 'goldForHp2' },
      { label: 'Let it sleep', detail: 'Heal 8 HP', effect: 'heal8' },
    ] },
  { id: 'maze', title: 'Hedge Maze Shortcut',
    body: 'A gap in the hedge breathes warm air. Scratched into the ' +
      'gravel: "SHORTCUT. PROBABLY."',
    choices: [
      { label: 'Take the shortcut', detail: 'Gain 50 gold, lose 5 HP', effect: 'goldForHp3' },
      { label: 'Study the hedge', detail: 'Upgrade a random card', effect: 'upgradeRandom' },
      { label: 'Stay on the path', detail: 'Nothing happens', effect: 'nothing' },
    ] },
  { id: 'beehive', title: 'The Clockwork Beehive',
    body: 'Brass bees hum a perfect chord around a hive of spun glass. ' +
      'The honey inside glows faintly gold.',
    choices: [
      { label: 'Harvest honey', detail: 'Heal 14 HP, gain 30 gold', effect: 'honey' },
      { label: 'Trade a flower', detail: 'Gain a random potion and 20 gold', effect: 'potionGold' },
      { label: 'Admire from afar', detail: 'Nothing happens', effect: 'nothing' },
    ] },
];

export function rollEvent(rng) {
  return EVENTS[Math.floor(rng() * EVENTS.length)];
}

// Gold a battle pays out, scaled by depth and relics.
export function battleGoldReward(floor, kind, rng, ownedRelics) {
  let gold = 12 + floor * 2 + Math.floor(rng() * 9);
  if (kind === 'elite') gold += 35;
  if (ownedRelics.includes('goldenbee')) gold = Math.round(gold * 1.4);
  return gold;
}
