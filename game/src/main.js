// Verdigris Vault — boot, mouse/keyboard input and screenshot staging.
// Click a card, then click its target; number keys play cards, E ends
// the turn. ?seed=N fixes the run; ?shot=combat|map|reward|boss stages
// a rich mid-run state for the entry screenshots (real renders).

import { CARD_BY_ID, makeCardInstance } from './deckbuilding-card-pool.js';
import { makeFoe, chooseEnemyIntent } from './enemy-intents-and-foes.js';
import { hashSeedText } from './roguelike-run-map.js';
import {
  createRun, enterNode, playCardSpendEnergy, endPlayerTurn, usePotion,
  offerCardRewardChoice, restHeal, restUpgradeCard, removeCardFromDeck,
  shopBuyCard, shopBuyRelic, shopBuyPotion, resolveEventChoice,
  backToMap, gainRelic, startCombat, pushLog,
} from './turn-based-combat-engine.js';
import { renderGameScreen } from './render-cards-and-screens.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const seed = seedParam == null ? 20261212
  : /^\d+$/.test(seedParam) ? Number(seedParam) : hashSeedText(seedParam);

let run = createRun(seed);
const ui = { selected: null, restMode: null, shopRemove: false, showHelp: false };

function fitStageToWindow() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStageToWindow);
fitStageToWindow();

// Tiny WebAudio bleeps, generated in code — no sound files shipped.
let audioCtx = null;
function playBleep(freq, dur = 0.09, type = 'triangle') {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch { /* sound is optional garnish */ }
}

function render() {
  stage.innerHTML = renderGameScreen(run, ui);
}

function tryPlayHandCard(index, targetUid = null) {
  const card = run.combat && run.combat.hand[index];
  if (!card) return;
  const def = CARD_BY_ID[card.id];
  if (def.cost > run.combat.energy) { playBleep(160, 0.12, 'square'); return; }
  if (def.target === 'enemy' && targetUid == null && run.combat.foes.length > 1) {
    ui.selected = ui.selected === index ? null : index;
    playBleep(520);
    render();
    return;
  }
  ui.selected = null;
  if (playCardSpendEnergy(run, index, targetUid)) {
    playBleep(def.type === 'attack' ? 300 : 640, 0.11);
  }
  render();
}

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'start') { run.screen = 'map'; run.banner = 'Floor 1 — choose your first room'; playBleep(660); }
  else if (action === 'help') ui.showHelp = true;
  else if (action === 'close-help') ui.showHelp = false;
  else if (action === 'restart') { run = createRun(seed + 1); ui.selected = null; run.screen = 'map'; }
  else if (action === 'deck') run.showDeck = !run.showDeck;
  else if (action === 'node') { enterNode(run, el.dataset.id); playBleep(580); }
  else if (action === 'card') { tryPlayHandCard(Number(el.dataset.index)); return; }
  else if (action === 'foe') {
    if (ui.selected != null) { tryPlayHandCard(ui.selected, Number(el.dataset.uid)); return; }
  } else if (action === 'end-turn') { ui.selected = null; endPlayerTurn(run); playBleep(240, 0.14); }
  else if (action === 'potion') { usePotion(run, Number(el.dataset.slot)); playBleep(880); }
  else if (action === 'reward-card') { offerCardRewardChoice(run, el.dataset.id); playBleep(740); }
  else if (action === 'reward-skip') offerCardRewardChoice(run, null);
  else if (action === 'rest-heal') restHeal(run);
  else if (action === 'rest-mode-upgrade') { ui.restMode = 'upgrade'; run.banner = 'Choose a card to upgrade'; }
  else if (action === 'rest-mode-remove') { ui.restMode = 'remove'; run.banner = 'Choose a card to remove'; }
  else if (action === 'rest-back') ui.restMode = null;
  else if (action === 'rest-upgrade') { ui.restMode = null; restUpgradeCard(run, Number(el.dataset.uid)); }
  else if (action === 'rest-remove') {
    const removed = removeCardFromDeck(run, Number(el.dataset.uid));
    ui.restMode = null;
    if (removed && run.relics.includes('glassbell') && !run.glassBellUsed) {
      run.glassBellUsed = true;
      run.banner = 'Glass Bell rings — card removed free, now rest';
    } else if (removed) backToMap(run);
  } else if (action === 'shop-card') { shopBuyCard(run, Number(el.dataset.index)); playBleep(980); }
  else if (action === 'shop-relic') { shopBuyRelic(run, Number(el.dataset.index)); playBleep(980); }
  else if (action === 'shop-potion') shopBuyPotion(run);
  else if (action === 'shop-remove') ui.shopRemove = true;
  else if (action === 'shop-back') ui.shopRemove = false;
  else if (action === 'shop-remove-card') {
    if (removeCardFromDeck(run, Number(el.dataset.uid))) {
      run.gold -= run.shop.removePrice;
      run.shop.removeUsed = true;
    }
    ui.shopRemove = false;
  } else if (action === 'shop-leave') backToMap(run);
  else if (action === 'event-choice') resolveEventChoice(run, Number(el.dataset.index));
  else if (action === 'remove-card') { removeCardFromDeck(run, Number(el.dataset.uid)); backToMap(run); }
  render();
});

addEventListener('keydown', (event) => {
  if (run.screen === 'combat') {
    if (/^[1-9]$/.test(event.key)) { tryPlayHandCard(Number(event.key) - 1); return; }
    if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
      event.preventDefault();
      ui.selected = null;
      endPlayerTurn(run);
      render();
      return;
    }
  }
  if (event.key === 'd' || event.key === 'D') { run.showDeck = !run.showDeck; render(); }
  if (event.key === 'Escape') { ui.selected = null; run.showDeck = false; ui.showHelp = false; render(); }
});

// ---- screenshot staging: rich, honest mid-run states ---------------------

function stageMidRunDeck() {
  for (const id of ['seedshot', 'twinblades', 'glassdome', 'fertilizer',
    'spray', 'harvest', 'canopy', 'acidrain']) {
    run.deck.push(makeCardInstance(id));
  }
  run.deck[0].upgraded = true;
  run.deck[4].upgraded = true;
}

function stageCombatShot() {
  stageMidRunDeck();
  for (const id of ['ironbark', 'thorncrown', 'goldenbee', 'sunlens']) gainRelic(run, id, true);
  run.floor = 6; run.hp = 58; run.gold = 187;
  run.potions = ['acid', 'bark'];
  startCombat(run, 'battle');
  const c = run.combat;
  const rose = makeFoe('roseTurret', run.rng, 6);
  const serpent = makeFoe('vineSerpent', run.rng, 6);
  const bee = makeFoe('beeDrone', run.rng, 6);
  rose.hp = 26; rose.maxHp = 38; rose.overgrow = 4; rose.rust = 2;
  serpent.hp = 39; serpent.maxHp = 46; serpent.sap = 2; serpent.block = 6;
  bee.hp = 14; bee.maxHp = 20;
  rose.intent = { kind: 'multi', amount: 3, hits: 3 };
  serpent.intent = { kind: 'attack', amount: 11, hits: 1 };
  bee.intent = { kind: 'buff', amount: 1, hits: 1 };
  c.foes = [rose, serpent, bee];
  c.hand = ['twinblades', 'seedshot', 'glassdome', 'fertilizer', 'spray']
    .map((id) => makeCardInstance(id));
  c.hand[0].upgraded = true;
  c.drawPile = run.deck.slice(0, 11);
  c.discard = run.deck.slice(11, 17);
  c.exhaustPile = [makeCardInstance('sunbeam')];
  c.energy = 3; c.turn = 3; c.heroBlock = 9; c.strength = 1; c.thorns = 3;
  run.banner = 'Floor 6 — read the intents, spend your Energy';
  run.log = ['Seed Shot planted 4 Overgrow on Rose Turret.',
    'Vine Serpent coils behind 6 Block.', 'Your turn — 3 Energy, 5 cards in hand.'];
  run.floaters = [{ id: 'shot1', side: rose.uid, text: '−12', kind: 'damage' }];
  ui.selected = 0;
}

function stageMapShot() {
  stageMidRunDeck();
  for (const id of ['ironbark', 'goldenbee', 'dewflask']) gainRelic(run, id, true);
  run.hp = 52; run.gold = 214; run.stats.battlesWon = 5;
  let node = run.map[0][1];
  run.visited = [node.id];
  while (node.floor < 7) {
    const options = node.next.map((id) => run.map.flat().find((n) => n.id === id));
    options.sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
    node = options[0];
    run.visited.push(node.id);
  }
  run.currentNodeId = node.id;
  run.floor = node.floor;
  run.screen = 'map';
  run.banner = '';
}

function stageRewardShot() {
  stageMidRunDeck();
  for (const id of ['ironbark', 'clockworkowl']) gainRelic(run, id, true);
  run.floor = 5; run.hp = 61; run.gold = 143;
  run.reward = {
    gold: 64, relicId: null, potionId: 'spark', treasure: false,
    cards: ['harvest', 'briarwall', 'guillotine'],
  };
  run.screen = 'reward';
  run.banner = 'Victory! Choose 1 card for your deck';
}

function stageBossShot() {
  stageMidRunDeck();
  for (const id of ['ironbark', 'thorncrown', 'verdigriscoil', 'dewflask', 'prunersglove']) {
    gainRelic(run, id, true);
  }
  run.floor = 15; run.hp = 41; run.maxHp = 87; run.gold = 96;
  run.potions = ['tonic', null];
  startCombat(run, 'boss');
  const c = run.combat;
  const boss = c.foes[0];
  boss.hp = 104; boss.overgrow = 6; boss.rust = 2; boss.strength = 2;
  boss.intent = { kind: 'charge', amount: 0, hits: 1 };
  const bee = makeFoe('beeDrone', run.rng, 15);
  bee.hp = 18; bee.maxHp = 22;
  bee.intent = { kind: 'attack', amount: 6, hits: 1 };
  c.foes = [boss, bee];
  c.hand = ['harvest', 'canopy', 'twinblades', 'mulch', 'acidrain']
    .map((id) => makeCardInstance(id));
  c.hand[0].upgraded = true;
  c.drawPile = run.deck.slice(0, 9);
  c.discard = run.deck.slice(9, 16);
  c.exhaustPile = [makeCardInstance('photosynth')];
  c.energy = 3; c.turn = 6; c.heroBlock = 12; c.strength = 2; c.dex = 2; c.thorns = 4;
  run.banner = 'Boss fight — floor 15 of 15';
  run.log = ['Overgrow chokes THE CONSERVATOR for 6.',
    'The boss is charging a heavy blow…', 'Block up, or finish it first?'];
  run.floaters = [{ id: 'shot2', side: boss.uid, text: '−18', kind: 'damage' }];
  ui.selected = 0;
  pushLog(run, 'Bitter Harvest is ready: +4 per Overgrow.');
}

const shot = params.get('shot');
if (shot) {
  document.body.classList.add('shot-mode');
  if (shot === 'combat') stageCombatShot();
  else if (shot === 'map') stageMapShot();
  else if (shot === 'reward') stageRewardShot();
  else if (shot === 'boss') stageBossShot();
}
render();
