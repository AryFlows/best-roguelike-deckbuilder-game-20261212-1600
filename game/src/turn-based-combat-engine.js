// Verdigris Vault — turn-based combat engine and run state machine.
// Pure logic, no DOM: the same functions drive the browser game and the
// headless balance simulator. Energy, Block, draw/discard piles, enemy
// intents, statuses (Rust, Sap, Overgrow, Thorns) all resolve here.

import {
  CARD_BY_ID, makeCardInstance, cardEffects, starterDeck, rollRewardCardIds,
} from './deckbuilding-card-pool.js';
import {
  makeFoe, chooseEnemyIntent, intentHitDamage, rollEncounter, FOE_TYPES,
} from './enemy-intents-and-foes.js';
import {
  generateRunMap, findMapNode, reachableNodeIds, makeSeededRng, MAP_FLOORS,
} from './roguelike-run-map.js';
import {
  rollRelicOffer, rollPotion, rollEvent, battleGoldReward, RELIC_BY_ID,
} from './relics-synergy-and-rewards.js';

export function createRun(seed) {
  const rng = makeSeededRng(seed);
  const run = {
    seed, rng, screen: 'title',
    map: generateRunMap(rng),
    currentNodeId: null, visited: [], floor: 0,
    hp: 85, maxHp: 85, gold: 99,
    deck: starterDeck(), relics: [], potions: [null, null],
    combat: null, reward: null, shop: null, event: null,
    restUsed: false, removeReturn: null, showDeck: false,
    log: [], floaters: [], banner: '',
    stats: { turns: 0, cardsPlayed: 0, battlesWon: 0, goldEarned: 0 },
    result: null,
  };
  gainRelic(run, 'brasskey', true);
  run.potions[0] = 'tonic';
  return run;
}

export function pushLog(run, line) {
  run.log.push(line);
  if (run.log.length > 7) run.log.shift();
}

export function addFloater(run, side, text, kind) {
  run.floaters.push({ id: Math.random().toString(36).slice(2), side, text, kind });
}

export function gainRelic(run, relicId, silent = false) {
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'mossheart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  if (!silent) pushLog(run, `Relic gained: ${RELIC_BY_ID[relicId].name}.`);
}

export function healHero(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

function shuffleInPlace(rng, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---- travelling the run map -------------------------------------------

export function availableNodeIds(run) {
  return reachableNodeIds(run.map, run.currentNodeId);
}

export function enterNode(run, nodeId) {
  const node = findMapNode(run.map, nodeId);
  if (!node) return false;
  run.currentNodeId = nodeId;
  run.floor = node.floor;
  if (!run.visited.includes(nodeId)) run.visited.push(nodeId);
  run.floaters = [];
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(run, node.kind);
  } else if (node.kind === 'rest') {
    run.screen = 'rest'; run.restUsed = false;
    run.banner = 'Rest Site — tend your wounds, sharpen your deck';
  } else if (node.kind === 'shop') {
    openShop(run);
  } else if (node.kind === 'event') {
    run.event = rollEvent(run.rng);
    run.screen = 'event';
    run.banner = run.event.title;
  } else if (node.kind === 'treasure') {
    const relicId = rollRelicOffer(run.rng, run.relics);
    const gold = 30 + Math.floor(run.rng() * 30);
    run.gold += gold; run.stats.goldEarned += gold;
    run.reward = { gold, cards: [], relicId, potionId: null, treasure: true };
    gainRelic(run, relicId);
    run.screen = 'reward';
    run.banner = 'Treasure! A relic for the road ahead';
  }
  return true;
}

export function backToMap(run) {
  run.combat = null; run.reward = null; run.shop = null; run.event = null;
  run.screen = 'map';
  run.banner = `Floor ${run.floor} cleared — choose your next room`;
}

// ---- combat setup ------------------------------------------------------

export function startCombat(run, kind) {
  const foeIds = rollEncounter(run.floor, run.rng, kind);
  const foes = foeIds.map((id) => makeFoe(id, run.rng, run.floor));
  const drawPile = shuffleInPlace(run.rng, run.deck.slice());
  const combat = {
    kind, foes, drawPile, hand: [], discard: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 0,
    heroBlock: 0, strength: 0, dex: 0, thorns: 0, heroRust: 0, heroSap: 0,
    powers: { energyPerTurn: 0, blockPerTurn: 0, healPerTurn: 0, drawPerTurn: 0 },
    playedThisTurn: 0, drawnThisTurn: 0, firstAttackUsed: false,
    rainChainUsed: false, over: false,
  };
  run.combat = combat;
  run.screen = 'combat';
  run.log = [];
  if (run.relics.includes('brasskey')) combat.heroBlock += 6;
  if (run.relics.includes('ironbark')) combat.thorns += 3;
  if (run.relics.includes('thorncrown')) for (const f of foes) f.overgrow += 2;
  // Innate cards (upgraded Photosynthesis) open in hand.
  const innate = drawPile.filter((c) => cardEffects(c).innate);
  for (const card of innate) {
    drawPile.splice(drawPile.indexOf(card), 1);
    combat.hand.push(card);
  }
  run.banner = kind === 'boss' ? 'THE CONSERVATOR awakens'
    : kind === 'elite' ? 'Elite automaton — a relic awaits'
    : `Floor ${run.floor} — automaton plants approach`;
  pushLog(run, `${foes.map((f) => f.name).join(' + ')} block${foes.length > 1 ? '' : 's'} the path.`);
  beginPlayerTurn(run, true);
}

export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffleInPlace(run.rng, c.discard);
      c.discard = [];
      pushLog(run, 'Discard pile shuffled into the draw pile.');
    }
    c.hand.push(c.drawPile.pop());
    c.drawnThisTurn += 1;
  }
  if (run.relics.includes('rainchain') && c.drawnThisTurn >= 3 && !c.rainChainUsed) {
    c.rainChainUsed = true;
    c.heroBlock += 4;
    pushLog(run, 'Rain Chain: +4 Block.');
  }
}

function beginPlayerTurn(run, firstTurn = false) {
  const c = run.combat;
  c.turn += 1;
  run.stats.turns += 1;
  c.playedThisTurn = 0;
  c.drawnThisTurn = 0;
  c.rainChainUsed = false;
  if (!firstTurn) {
    c.heroBlock = run.relics.includes('copperroots')
      ? Math.ceil(c.heroBlock / 2) : 0;
  }
  c.energy = c.maxEnergy + c.powers.energyPerTurn;
  if (firstTurn && run.relics.includes('sunlens')) c.energy += 1;
  if (c.powers.blockPerTurn) c.heroBlock += c.powers.blockPerTurn;
  if (c.powers.healPerTurn) healHero(run, c.powers.healPerTurn);
  if (run.relics.includes('emberpot') && c.foes.length) {
    const foe = c.foes[Math.floor(run.rng() * c.foes.length)];
    damageFoe(run, foe, 3, true);
    pushLog(run, `Ember Pot scorches ${foe.name} for 3.`);
  }
  let draw = 5 + c.powers.drawPerTurn;
  if (firstTurn && run.relics.includes('seedpouch')) draw += 1;
  drawCards(run, draw);
  for (const foe of c.foes) chooseEnemyIntent(foe, run.rng);
}

// ---- damage plumbing ---------------------------------------------------

// Returns unblocked damage dealt. IgnoresBlock for Overgrow ticks.
export function damageFoe(run, foe, amount, ignoresBlock = false) {
  if (foe.hp <= 0 || amount <= 0) return 0;
  let remaining = amount;
  if (!ignoresBlock && foe.block > 0) {
    const absorbed = Math.min(foe.block, remaining);
    foe.block -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) addFloater(run, foe.uid, `Block −${absorbed}`, 'block');
  }
  foe.hp -= remaining;
  foe.flash = 1;
  if (remaining > 0) addFloater(run, foe.uid, `−${remaining}`, 'damage');
  if (foe.hp <= 0) pushLog(run, `${foe.name} is pruned!`);
  return remaining;
}

export function damageHero(run, amount) {
  const c = run.combat;
  let remaining = amount;
  if (c && c.heroBlock > 0) {
    const absorbed = Math.min(c.heroBlock, remaining);
    c.heroBlock -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) addFloater(run, 'hero', `Block −${absorbed}`, 'block');
  }
  run.hp -= remaining;
  if (remaining > 0) addFloater(run, 'hero', `−${remaining}`, 'hurt');
  return remaining;
}

function attackDamage(run, base, foe) {
  const c = run.combat;
  let dmg = base + c.strength;
  if (c.heroSap > 0) dmg = Math.floor(dmg * 0.75);
  if (foe && foe.rust > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

// ---- playing cards -----------------------------------------------------

export function canPlayCard(run, handIndex) {
  const c = run.combat;
  if (!c || c.over) return false;
  const card = c.hand[handIndex];
  if (!card) return false;
  return CARD_BY_ID[card.id].cost <= c.energy;
}

// Play a card from hand. targetUid picks the foe for single-target cards.
export function playCardSpendEnergy(run, handIndex, targetUid = null) {
  const c = run.combat;
  if (!canPlayCard(run, handIndex)) return false;
  const card = c.hand[handIndex];
  const def = CARD_BY_ID[card.id];
  const fx = cardEffects(card);
  c.energy -= def.cost;
  c.hand.splice(handIndex, 1);
  c.playedThisTurn += 1;
  run.stats.cardsPlayed += 1;
  run.floaters = [];

  const living = c.foes.filter((f) => f.hp > 0);
  let targets = [];
  if (def.target === 'enemy') {
    const chosen = living.find((f) => f.uid === targetUid) || living[0];
    if (chosen) targets = [chosen];
  } else if (def.target === 'all') {
    targets = living;
  }

  let totalUnblocked = 0;
  if (fx.dmg) {
    for (const foe of targets) {
      let base = fx.dmg;
      if (fx.perOvergrow) base += fx.perOvergrow * foe.overgrow;
      if (fx.doubleVsRust && foe.rust > 0) base *= 2;
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && foe.hp > 0; h++) {
        let dmg = attackDamage(run, base, foe);
        if (def.type === 'attack' && !c.firstAttackUsed
            && run.relics.includes('prunersglove')) dmg += 6;
        totalUnblocked += damageFoe(run, foe, dmg);
      }
      if (def.type === 'attack') c.firstAttackUsed = true;
    }
    pushLog(run, `${def.name} hits ${targets.map((t) => t.name).join(', ') || 'nothing'}.`);
  }
  for (const foe of targets) {
    if (foe.hp <= 0) continue;
    if (fx.rust) foe.rust += fx.rust;
    if (fx.sap) foe.sap += fx.sap;
    if (fx.overgrow) foe.overgrow += fx.overgrow;
    if (fx.multiplyOvergrow) foe.overgrow *= fx.multiplyOvergrow;
    if (fx.tickOvergrow && foe.overgrow > 0) damageFoe(run, foe, foe.overgrow, true);
  }
  if (fx.block) {
    let block = fx.block + c.dex;
    if (fx.perPlayed) block += fx.perPlayed * (c.playedThisTurn - 1);
    c.heroBlock += block;
    addFloater(run, 'hero', `+${block} Block`, 'block');
  }
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.strength) c.strength += fx.strength;
  if (fx.dex) c.dex += fx.dex;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { const healed = healHero(run, fx.heal); addFloater(run, 'hero', `+${healed} HP`, 'heal'); }
  if (fx.gold) { run.gold += fx.gold; run.stats.goldEarned += fx.gold; }
  if (fx.lifesteal && totalUnblocked > 0) healHero(run, totalUnblocked);
  if (fx.energyPerTurn) c.powers.energyPerTurn += fx.energyPerTurn;
  if (fx.blockPerTurn) c.powers.blockPerTurn += fx.blockPerTurn;
  if (fx.healPerTurn) c.powers.healPerTurn += fx.healPerTurn;
  if (fx.drawPerTurn) c.powers.drawPerTurn += fx.drawPerTurn;
  if (def.type === 'power' && run.relics.includes('verdigriscoil')) c.energy += 1;
  if (fx.draw) drawCards(run, fx.draw);

  if (def.type === 'power' || fx.exhaust) c.exhaustPile.push(card);
  else c.discard.push(card);
  c.foes = c.foes.filter((f) => f.hp > 0);
  checkCombatEnd(run);
  return true;
}

export function usePotion(run, slot) {
  const potionId = run.potions[slot];
  if (!potionId) return false;
  run.potions[slot] = null;
  run.floaters = [];
  const c = run.combat;
  if (potionId === 'tonic') healHero(run, 14);
  if (potionId === 'spark' && c) c.energy += 2;
  if (potionId === 'bark' && c) c.heroBlock += 14;
  if (potionId === 'acid' && c) {
    for (const foe of c.foes.slice()) damageFoe(run, foe, 12);
    c.foes = c.foes.filter((f) => f.hp > 0);
    checkCombatEnd(run);
  }
  pushLog(run, 'Potion used.');
  return true;
}

// ---- enemy phase --------------------------------------------------------

export function endPlayerTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  run.floaters = [];
  const retained = [];
  for (const card of c.hand) {
    if (cardEffects(card).retain) retained.push(card);
    else c.discard.push(card);
  }
  c.hand = retained;
  resolveEnemyIntents(run);
  if (run.hp <= 0) { loseRun(run); return; }
  if (!c.foes.length) { checkCombatEnd(run); return; }
  beginPlayerTurn(run);
}

export function resolveEnemyIntents(run) {
  const c = run.combat;
  // Overgrow ticks before the foes act — poison-style damage over time.
  for (const foe of c.foes.slice()) {
    if (foe.overgrow > 0) {
      damageFoe(run, foe, foe.overgrow, true);
      pushLog(run, `Overgrow chokes ${foe.name} for ${foe.overgrow}.`);
      foe.overgrow -= 1;
    }
  }
  c.foes = c.foes.filter((f) => f.hp > 0);
  for (const foe of c.foes.slice()) {
    if (run.hp <= 0) break;
    const it = foe.intent;
    if (!it) continue;
    foe.block = 0;
    if (it.kind === 'attack' || it.kind === 'multi') {
      const hits = it.kind === 'multi' ? it.hits : 1;
      for (let h = 0; h < hits && run.hp > 0; h++) {
        let dmg = intentHitDamage(foe);
        if (c.heroRust > 0) dmg = Math.floor(dmg * 1.5);
        damageHero(run, dmg);
        if (c.thorns > 0) damageFoe(run, foe, c.thorns, true);
      }
      pushLog(run, `${foe.name} attacks for ${intentHitDamage(foe)}${hits > 1 ? `×${hits}` : ''}.`);
    } else if (it.kind === 'defend') {
      foe.block += it.amount;
      pushLog(run, `${foe.name} gains ${it.amount} Block.`);
    } else if (it.kind === 'buff') {
      foe.strength += it.amount;
      pushLog(run, `${foe.name} fertilizes itself (+${it.amount} strength).`);
    } else if (it.kind === 'debuff') {
      c.heroSap += it.amount;
      pushLog(run, `${foe.name} saps you (${it.amount} Sap).`);
    } else if (it.kind === 'rust') {
      c.heroRust += it.amount;
      pushLog(run, `${foe.name} rusts your armor (${it.amount} Rust).`);
    } else if (it.kind === 'heal') {
      const ally = c.foes.reduce((a, b) => (a.hp < b.hp ? a : b), foe);
      ally.hp = Math.min(ally.maxHp, ally.hp + it.amount);
      pushLog(run, `${foe.name} repairs ${ally.name} for ${it.amount}.`);
    } else if (it.kind === 'summon') {
      if (c.foes.length < 3) {
        const helper = makeFoe(run.rng() < 0.5 ? 'beeDrone' : 'sproutbot', run.rng, run.floor);
        chooseEnemyIntent(helper, run.rng);
        c.foes.push(helper);
        pushLog(run, `${foe.name} summons a ${helper.name}!`);
      }
    } else if (it.kind === 'charge') {
      pushLog(run, `${foe.name} is charging a heavy blow…`);
    }
    if (foe.rust > 0) foe.rust -= 1;
    if (foe.sap > 0) foe.sap -= 1;
  }
  c.foes = c.foes.filter((f) => f.hp > 0);
  if (c.heroRust > 0) c.heroRust -= 1;
  if (c.heroSap > 0) c.heroSap -= 1;
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over || c.foes.length > 0) return false;
  c.over = true;
  run.stats.battlesWon += 1;
  if (c.kind === 'boss') {
    run.screen = 'win';
    run.result = { won: true, floor: MAP_FLOORS };
    run.banner = 'The Conservatory blooms free again';
    return true;
  }
  const gold = battleGoldReward(run.floor, c.kind, run.rng, run.relics);
  run.gold += gold;
  run.stats.goldEarned += gold;
  healHero(run, 3); // a breather between rooms keeps runs alive
  if (run.relics.includes('dewflask')) healHero(run, 4);
  const choices = run.relics.includes('clockworkowl') ? 4 : 3;
  const cards = rollRewardCardIds(run.rng, choices, c.kind === 'elite');
  let relicId = null;
  if (c.kind === 'elite') {
    relicId = rollRelicOffer(run.rng, run.relics);
    gainRelic(run, relicId);
  }
  let potionId = null;
  if (run.rng() < 0.35) {
    potionId = rollPotion(run.rng);
    const slot = run.potions.indexOf(null);
    if (slot >= 0) run.potions[slot] = potionId; else potionId = null;
  }
  run.reward = { gold, cards, relicId, potionId, treasure: false };
  run.screen = 'reward';
  run.banner = c.kind === 'elite' ? 'Elite pruned! Choose your reward'
    : 'Victory! Choose 1 card for your deck';
  return true;
}

function loseRun(run) {
  run.screen = 'lose';
  run.result = { won: false, floor: run.floor };
  run.banner = 'The conservatory claims another gardener';
}

// ---- rewards, rest, shop, events: deckbuilding choices ------------------

export function offerCardRewardChoice(run, cardId) {
  if (cardId) {
    run.deck.push(makeCardInstance(cardId));
    pushLog(run, `${CARD_BY_ID[cardId].name} added to your deck.`);
  }
  backToMap(run);
}

export function restHeal(run) {
  const healed = healHero(run, Math.round(run.maxHp * 0.3));
  pushLog(run, `You rest among the ferns (+${healed} HP).`);
  backToMap(run);
}

export function restUpgradeCard(run, uid) {
  const card = run.deck.find((c) => c.uid === uid && !c.upgraded);
  if (!card) return false;
  card.upgraded = true;
  pushLog(run, `${CARD_BY_ID[card.id].name} upgraded.`);
  backToMap(run);
  return true;
}

export function removeCardFromDeck(run, uid) {
  const index = run.deck.findIndex((c) => c.uid === uid);
  if (index < 0 || run.deck.length <= 5) return false;
  const [gone] = run.deck.splice(index, 1);
  pushLog(run, `${CARD_BY_ID[gone.id].name} removed from your deck.`);
  return true;
}

export function openShop(run) {
  const discount = run.relics.includes('moonmoth') ? 0.75 : 1;
  const priceFor = (rarity) => Math.round(
    (rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55) * discount);
  const cardIds = rollRewardCardIds(run.rng, 3, true);
  const relicIds = [];
  while (relicIds.length < 2) {
    const id = rollRelicOffer(run.rng, [...run.relics, ...relicIds]);
    if (!id) break;
    relicIds.push(id);
  }
  run.shop = {
    cards: cardIds.map((id) => ({ id, price: priceFor(CARD_BY_ID[id].rarity), sold: false })),
    relics: relicIds.map((id) => ({ id, price: Math.round(160 * discount), sold: false })),
    removePrice: Math.round(75 * discount), removeUsed: false,
    potion: { id: rollPotion(run.rng), price: Math.round(45 * discount), sold: false },
  };
  run.screen = 'shop';
  run.banner = 'The Mole Merchant — cards, relics, card removal';
}

export function shopBuyCard(run, index) {
  const item = run.shop.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push(makeCardInstance(item.id));
  return true;
}

export function shopBuyRelic(run, index) {
  const item = run.shop.relics[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  gainRelic(run, item.id);
  return true;
}

export function shopBuyPotion(run) {
  const item = run.shop.potion;
  const slot = run.potions.indexOf(null);
  if (!item || item.sold || slot < 0 || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.potions[slot] = item.id;
  return true;
}

export function resolveEventChoice(run, choiceIndex) {
  const choice = run.event.choices[choiceIndex];
  if (!choice) return;
  const fx = choice.effect;
  if (fx === 'heal18') healHero(run, 18);
  else if (fx === 'heal8') healHero(run, 8);
  else if (fx === 'goldForHp') { run.gold += 60; run.hp -= 6; }
  else if (fx === 'goldForHp2') { run.gold += 70; run.hp -= 8; }
  else if (fx === 'goldForHp3') { run.gold += 50; run.hp -= 5; }
  else if (fx === 'gold45') run.gold += 45;
  else if (fx === 'honey') { healHero(run, 14); run.gold += 30; }
  else if (fx === 'maxHp') { run.maxHp += 6; healHero(run, 6); }
  else if (fx === 'potion' || fx === 'potionGold') {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) run.potions[slot] = rollPotion(run.rng);
    if (fx === 'potionGold') run.gold += 20;
  } else if (fx === 'rareCard') {
    const rares = Object.values(CARD_BY_ID).filter((c) => c.rarity === 'rare');
    const pick = rares[Math.floor(run.rng() * rares.length)];
    run.deck.push(makeCardInstance(pick.id));
    pushLog(run, `${pick.name} added to your deck.`);
  } else if (fx === 'relic') {
    gainRelic(run, rollRelicOffer(run.rng, run.relics));
  } else if (fx === 'upgradeRandom') {
    const plain = run.deck.filter((c) => !c.upgraded);
    if (plain.length) plain[Math.floor(run.rng() * plain.length)].upgraded = true;
  } else if (fx === 'removeCard') {
    run.removeReturn = 'map';
    run.screen = 'remove';
    run.banner = 'Choose a card to remove from your deck';
    return;
  }
  if (run.hp <= 0) { loseRun(run); return; }
  backToMap(run);
}

export function foeTypeName(typeId) {
  return FOE_TYPES[typeId].name;
}
