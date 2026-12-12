// Verdigris Vault — rendering: cards, enemy intents, the run map, HUD.
// All art is inline SVG drawn in code (brass gears, leaves, glass), so
// the game ships zero image files and every screenshot is a real render.

import {
  CARD_BY_ID, cardDisplayName, cardDisplayText, describeSynergyTags,
} from './deckbuilding-card-pool.js';
import { INTENT_KINDS, intentBadgeText, bossPhaseLabel } from './enemy-intents-and-foes.js';
import { NODE_KINDS, MAP_FLOORS } from './roguelike-run-map.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relics-synergy-and-rewards.js';
import { availableNodeIds } from './turn-based-combat-engine.js';

const GLYPH_PATHS = {
  sword: '<path d="M5 19 L15 9 M14 4 l6 6 -3 1 -4 -4 z M4 15 l5 5 M3 21 l3 -3" />',
  swords: '<path d="M4 4 l11 11 M20 4 L9 15 M4 20 l4 -4 M20 20 l-4 -4" />',
  shield: '<path d="M12 3 l7 3 v6 c0 5 -3 7 -7 9 c-4 -2 -7 -4 -7 -9 V6 z" />',
  sprout: '<path d="M12 21 v-8 M12 13 c0 -5 -4 -7 -8 -7 c0 5 3 7 8 7 M12 11 c0 -5 4 -7 8 -7 c0 5 -3 7 -8 7" />',
  droplet: '<path d="M12 3 c4 6 7 9.5 7 13 a7 7 0 1 1 -14 0 c0 -3.5 3 -7 7 -13 z" />',
  gear: '<circle cx="12" cy="12" r="3.4" /><path d="M12 2 v4 M12 18 v4 M2 12 h4 M18 12 h4 M5 5 l3 3 M16 16 l3 3 M19 5 l-3 3 M8 16 l-3 3" />',
  bell: '<path d="M6 17 v-6 a6 6 0 0 1 12 0 v6 l2 3 H4 z M10 21 a2 2 0 0 0 4 0" />',
  warning: '<path d="M12 3 L22 20 H2 z M12 10 v5 M12 17.6 v.4" />',
  wrench: '<path d="M15 4 a5 5 0 0 0 -5 7 L4 17 l3 3 6 -6 a5 5 0 0 0 7 -5 l-4 4 -3 -1 -1 -3 z" />',
  skull: '<path d="M5 11 a7 7 0 0 1 14 0 c0 4 -2 5 -2 8 H7 c0 -3 -2 -4 -2 -8 z" /><circle cx="9" cy="12" r="1.6" fill="currentColor" /><circle cx="15" cy="12" r="1.6" fill="currentColor" />',
  campfire: '<path d="M12 3 c3 4 6 6.5 6 10 a6 6 0 1 1 -12 0 c0 -3.5 3 -6 6 -10 z M4 21 l16 -3 M4 18 l16 3" />',
  coin: '<circle cx="12" cy="12" r="9" /><path d="M12 6 v12 M15 8.5 c-.6 -1 -1.7 -1.5 -3 -1.5 c-1.8 0 -3 1 -3 2.3 c0 3.4 6 1.6 6 4.4 c0 1.3 -1.3 2.3 -3 2.3 c-1.4 0 -2.6 -.6 -3.2 -1.7" />',
  question: '<path d="M8 9 a4 4 0 1 1 6 3 c-1.4 .8 -2 1.4 -2 3.4 M12 19.4 v.4" />',
  chest: '<path d="M4 10 h16 v9 H4 z M4 10 a8 5 0 0 1 16 0 M10 10 v4 h4 v-4" />',
  crown: '<path d="M3 18 L5 7 l5 5 2 -7 2 7 5 -5 2 11 z M4 21 h16" />',
  key: '<circle cx="8" cy="14" r="5" /><path d="M12 10 L20 3 M16 6 l3 3 M13.5 8.5 l2.5 2.5" />',
  sun: '<circle cx="12" cy="12" r="4.5" /><path d="M12 2 v3 M12 19 v3 M2 12 h3 M19 12 h3 M4.5 4.5 l2 2 M17.5 17.5 l2 2 M19.5 4.5 l-2 2 M6.5 17.5 l-2 2" />',
  pouch: '<path d="M8 5 h8 l-1.5 3 a7 7 0 1 1 -5 0 z M8.5 8 h7" />',
  bee: '<ellipse cx="12" cy="14" rx="5.5" ry="6.5" /><path d="M7 12 h10 M7.4 16 h9.2 M9 8 C6 4 3 5 4 8 c.8 2.4 4 2 5 0 M15 8 c3 -4 6 -3 5 0 c-.8 2.4 -4 2 -5 0" />',
  flask: '<path d="M10 3 h4 M11 3 v6 l-5 9 a2.4 2.4 0 0 0 2 3.6 h8 a2.4 2.4 0 0 0 2 -3.6 l-5 -9 V3 M8.5 15 h7" />',
  glove: '<path d="M8 21 v-9 M8 12 V6 a1.8 1.8 0 0 1 3.6 0 V5 a1.8 1.8 0 0 1 3.6 0 v1 a1.8 1.8 0 0 1 3.4 1 l1 5 c.6 4 -1.6 9 -5.6 9 z" />',
  heart: '<path d="M12 20 C6 15.5 3.5 12.4 3.5 9.2 A4.6 4.6 0 0 1 12 6.6 a4.6 4.6 0 0 1 8.5 2.6 c0 3.2 -2.5 6.3 -8.5 10.8 z" />',
  owl: '<circle cx="9" cy="10" r="3" /><circle cx="15" cy="10" r="3" /><path d="M5 5 c-1.4 5 -.6 13 7 15 c7.6 -2 8.4 -10 7 -15 M12 13 l-1.6 2.4 h3.2 z" />',
  coil: '<path d="M5 6 a7 3.4 0 0 1 14 0 a7 3.4 0 0 1 -14 0 M5 12 a7 3.4 0 0 0 14 0 M5 18 a7 3.4 0 0 0 14 0" />',
  roots: '<path d="M12 3 v7 M12 10 c-4 0 -7 3 -8 8 M12 10 c0 5 -1 8 -3 11 M12 10 c4 0 7 3 8 8 M12 10 c0 5 1 8 3 11" />',
  moth: '<path d="M12 5 v14 M12 8 C8 3 3 4 4 8.5 C4.8 12 9 11.4 12 10 M12 8 c4 -5 9 -4 8 .5 C19.2 12 15 11.4 12 10 M12 13 c-4 4 -8 3 -7.6 -.4 C4.7 9.6 9.4 10.4 12 11.4 M12 13 c4 4 8 3 7.6 -.4 C19.3 9.6 14.6 10.4 12 11.4" />',
  pot: '<path d="M5 10 h14 l-1.6 10 H6.6 z M4 10 h16 M9 6 c1 -2 5 -2 6 0" />',
  drop: '<path d="M12 3 c4 6 7 9.5 7 13 a7 7 0 1 1 -14 0 c0 -3.5 3 -7 7 -13 z" />',
  bolt: '<path d="M13 2 L4 14 h6 l-1 8 9 -12 h-6 z" />',
  leaf: '<path d="M5 19 C5 10 11 4 20 4 c0 9 -6 15 -15 15 M5 19 C8 14 12 10 17 7" />',
  book: '<path d="M5 4 h13 a1 1 0 0 1 1 1 v15 H6 a1 1 0 0 1 -1 -1 z M5 17 a1 1 0 0 1 1 -1 h13" />',
  upgrade: '<path d="M12 20 V6 M5 12 l7 -7 7 7" />',
  remove: '<circle cx="12" cy="12" r="9" /><path d="M6 6 l12 12" />',
  star: '<path d="M12 3 l2.7 5.8 6.3.8 -4.6 4.3 1.2 6.2 L12 17.2 6.4 20.1 7.6 13.9 3 9.6 l6.3 -.8 z" />',
};

export function glyphSvg(name) {
  const path = GLYPH_PATHS[name] || GLYPH_PATHS.leaf;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

// Pick a card-art glyph from its strongest effect.
function cardArtGlyph(def) {
  if (def.type === 'power') return 'star';
  if (def.fx.overgrow || def.fx.multiplyOvergrow) return 'leaf';
  if (def.fx.rust) return 'gear';
  if (def.fx.sap) return 'droplet';
  if (def.fx.thorns) return 'sprout';
  if (def.fx.heal) return 'heart';
  if (def.fx.energy) return 'sun';
  if (def.fx.draw) return 'book';
  if (def.fx.block) return 'shield';
  if (def.fx.hits) return 'swords';
  return 'sword';
}

export function renderCardHtml(instance, opts = {}) {
  const def = CARD_BY_ID[instance.id];
  const size = opts.size || '';
  const classes = ['card', `rarity-${def.rarity}`, size,
    opts.selected ? 'selected' : '', opts.unplayable ? 'unplayable' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const data = opts.data || '';
  return `<div class="${classes}"${style} ${data} title="${def.name}">
    <div class="card-cost">${def.cost}</div>
    <div class="card-name">${cardDisplayName(instance)}</div>
    <div class="card-art" style="background:
      radial-gradient(circle at 30% 25%, hsl(${def.hue} 75% 62%), hsl(${def.hue} 70% 34%))">
      ${glyphSvg(cardArtGlyph(def))}</div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${cardDisplayText(instance)}</div>
    <div class="card-tags">${describeSynergyTags(instance)}</div>
  </div>`;
}

// ---- SVG portraits: brass-and-leaf automatons ---------------------------

function eyesSvg(x1, x2, y, angry = true) {
  const brow = angry
    ? `<path d="M${x1 - 9} ${y - 13} l17 6 M${x2 + 9} ${y - 13} l-17 6"
        stroke="#2c2110" stroke-width="4" stroke-linecap="round"/>` : '';
  return `${brow}<circle cx="${x1}" cy="${y}" r="6.5" fill="#fff"/>
    <circle cx="${x2}" cy="${y}" r="6.5" fill="#fff"/>
    <circle cx="${x1}" cy="${y + 1}" r="3.2" fill="#201408"/>
    <circle cx="${x2}" cy="${y + 1}" r="3.2" fill="#201408"/>`;
}

export function heroPortraitSvg() {
  return `<svg viewBox="0 0 200 200">
    <ellipse cx="100" cy="186" rx="58" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M62 178 L74 108 h52 l12 70 z" fill="#2e7d4f"/>
    <path d="M74 108 h52 l4 26 H70 z" fill="#d9a441"/>
    <circle cx="100" cy="122" r="9" fill="#ffe9a8" stroke="#7a5510" stroke-width="3"/>
    <path d="M66 116 C44 104 34 84 40 62 L58 70 C56 88 62 100 74 106 z" fill="#1f6b43"/>
    <path d="M134 116 C156 104 166 84 160 62 L142 70 C144 88 138 100 126 106 z" fill="#1f6b43"/>
    <path d="M158 40 l10 64 M150 38 l26 6 -8 12 -20 -6 z" fill="#c9d4d8" stroke="#5a6a70" stroke-width="2.5"/>
    <path d="M30 96 a30 34 0 0 1 34 -30 l4 62 a30 20 0 0 1 -38 -32z" fill="#14584a" stroke="#d9a441" stroke-width="4"/>
    <path d="M47 78 c-8 -12 2 -24 14 -24 c1 12 -5 22 -14 24z" fill="#7ad6a0"/>
    <circle cx="100" cy="66" r="34" fill="#f2c894"/>
    <path d="M64 66 a36 36 0 0 1 72 0 l0 -6 a36 30 0 0 0 -72 0z" fill="#b8862f"/>
    <path d="M64 62 h72 v10 H64z" fill="#d9a441"/>
    <path d="M100 30 c-4 -18 10 -28 26 -26 c-1 16 -11 26 -26 26z" fill="#3fae6a"/>
    <path d="M100 32 C92 16 78 12 66 18 c6 13 19 19 34 14z" fill="#2e9e5b"/>
    ${eyesSvg(86, 114, 74, false)}
    <path d="M88 92 q12 8 24 0" stroke="#8a4b12" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="74" cy="86" r="6" fill="#f0a080" opacity=".75"/>
    <circle cx="126" cy="86" r="6" fill="#f0a080" opacity=".75"/>
  </svg>`;
}

export function foePortraitSvg(shape, hue) {
  const body = `hsl(${hue} 55% 46%)`;
  const dark = `hsl(${hue} 60% 30%)`;
  const light = `hsl(${hue} 75% 66%)`;
  const brass = '#d9a441';
  const base = `<ellipse cx="100" cy="186" rx="56" ry="10" fill="rgba(0,0,0,.35)"/>`;
  const pot = `<path d="M64 138 h72 l-8 44 H72z" fill="#a85f32"/>
    <rect x="58" y="128" width="84" height="15" rx="5" fill="#c97a45"/>`;
  const gear = (cx, cy, r) => `<g stroke="${brass}" stroke-width="5" fill="none">
    <circle cx="${cx}" cy="${cy}" r="${r}"/>
    <path d="M${cx} ${cy - r - 7} v9 M${cx} ${cy + r - 2} v9 M${cx - r - 7} ${cy} h9 M${cx + r - 2} ${cy} h9"/></g>`;
  let art = '';
  if (shape === 'sprout' || shape === 'hedge' || shape === 'golem' || shape === 'ogre') {
    const r = shape === 'golem' || shape === 'ogre' ? 58 : 46;
    art = `${pot}<circle cx="100" cy="${128 - r + 14}" r="${r}" fill="${body}"/>
      <circle cx="${100 - r + 16}" cy="${128 - r + 30}" r="${r * 0.55}" fill="${dark}"/>
      <circle cx="${100 + r - 16}" cy="${128 - r + 30}" r="${r * 0.55}" fill="${light}"/>
      <path d="M100 ${128 - 2 * r + 16} c-4 -20 10 -32 28 -30 c-1 18 -12 30 -28 30z" fill="#3fae6a"/>
      ${gear(100, 128 - r + 44, 13)}
      ${eyesSvg(82, 118, 128 - r + 6)}
      <path d="M84 ${128 - r + 28} q16 -10 32 0" stroke="#201408" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  } else if (shape === 'rose' || shape === 'orchid' || shape === 'diva' || shape === 'sundew') {
    const petals = [0, 60, 120, 180, 240, 300].map((a) =>
      `<ellipse cx="100" cy="52" rx="21" ry="34" fill="${light}"
        transform="rotate(${a} 100 86)"/>`).join('');
    art = `${pot}<path d="M100 132 C94 112 106 104 100 88" stroke="#2e7d4f" stroke-width="9" fill="none"/>
      ${petals}<circle cx="100" cy="86" r="30" fill="${body}"/>
      ${eyesSvg(88, 112, 82)}
      <path d="M88 100 q12 -8 24 0" stroke="#201408" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      ${gear(100, 122, 10)}`;
  } else if (shape === 'bee') {
    art = `<ellipse cx="100" cy="112" rx="46" ry="52" fill="${light}"/>
      <path d="M58 96 h84 M56 120 h88 M64 144 h72" stroke="#2c2110" stroke-width="11"/>
      <ellipse cx="52" cy="62" rx="30" ry="15" fill="#dff4ff" opacity=".85" transform="rotate(-28 52 62)"/>
      <ellipse cx="148" cy="62" rx="30" ry="15" fill="#dff4ff" opacity=".85" transform="rotate(28 148 62)"/>
      <path d="M100 164 l-7 20 h14z" fill="#2c2110"/>
      ${eyesSvg(84, 116, 84)}`;
  } else if (shape === 'serpent') {
    art = `<path d="M40 178 C40 130 150 150 148 104 C146 66 84 78 92 44"
        stroke="${body}" stroke-width="30" fill="none" stroke-linecap="round"/>
      <circle cx="96" cy="40" r="27" fill="${light}"/>
      <path d="M118 34 l26 8 -24 10z" fill="${dark}"/>
      <path d="M140 46 l18 -4 M140 46 l16 6" stroke="#e23b2e" stroke-width="4" stroke-linecap="round"/>
      ${eyesSvg(86, 106, 36)}
      ${gear(70, 150, 12)}`;
  } else if (shape === 'kettle' || shape === 'wraith') {
    art = `<path d="M58 176 L70 84 a30 30 0 0 1 60 0 l12 92z" fill="${body}" opacity="${shape === 'wraith' ? 0.88 : 1}"/>
      <path d="M70 96 C44 88 34 70 40 54 L62 66 C60 78 64 86 72 90z" fill="${dark}"/>
      <path d="M130 96 C156 88 166 70 160 54 L138 66 C140 78 136 86 128 90z" fill="${dark}"/>
      <rect x="82" y="44" width="36" height="14" rx="6" fill="${brass}"/>
      ${gear(100, 132, 15)}${eyesSvg(84, 116, 92)}
      <path d="M84 112 q16 -10 32 0" stroke="#201408" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  } else if (shape === 'knight') {
    art = `<path d="M62 182 L72 104 h56 l10 78z" fill="${dark}"/>
      <path d="M72 104 h56 l3 24 H69z" fill="${brass}"/>
      <circle cx="100" cy="66" r="40" fill="${body}"/>
      <circle cx="70" cy="48" r="24" fill="${light}"/><circle cx="130" cy="48" r="24" fill="${dark}"/>
      <path d="M100 26 c-3 -16 9 -25 23 -23 c-1 14 -10 23 -23 23z" fill="#3fae6a"/>
      <path d="M150 30 l8 78 M142 28 l24 6 -7 12 -19 -6z" fill="#c9d4d8" stroke="#5a6a70" stroke-width="2.5"/>
      ${eyesSvg(84, 116, 66)}${gear(100, 142, 13)}`;
  } else { // boss: the Conservator — glass dome, crown of gears, great shears
    art = `<path d="M52 184 L64 108 h72 l12 76z" fill="${dark}"/>
      <path d="M64 108 h72 l4 28 H60z" fill="${brass}"/>
      <circle cx="100" cy="140" r="17" fill="#ffe9a8" stroke="#7a5510" stroke-width="4"/>
      <path d="M44 96 a56 62 0 0 1 112 0 l0 12 H44z" fill="rgba(190,240,230,.4)"
        stroke="#bfe3d4" stroke-width="4"/>
      <circle cx="100" cy="72" r="34" fill="${body}"/>
      <circle cx="72" cy="54" r="20" fill="${light}"/><circle cx="128" cy="54" r="20" fill="${dark}"/>
      ${eyesSvg(84, 116, 70)}
      <path d="M82 92 q18 -12 36 0" stroke="#201408" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${gear(52, 34, 14)}${gear(148, 34, 14)}${gear(100, 18, 12)}
      <path d="M160 66 l26 -34 M186 32 l-6 22 M160 66 l30 4" stroke="#c9d4d8" stroke-width="7" stroke-linecap="round"/>
      <path d="M40 66 L14 32 M14 32 l6 22 M40 66 L10 70" stroke="#c9d4d8" stroke-width="7" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 200 200">${base}${art}</svg>`;
}

// ---- shared HUD ----------------------------------------------------------

function hpBarHtml(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div></div>`;
}

export function renderHudBar(run) {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic-icon" title="${r.name} — ${r.text}">${glyphSvg(r.glyph)}</div>`;
  }).join('');
  const potions = run.potions.map((id, i) => id
    ? `<div class="potion-slot full" data-action="potion" data-slot="${i}"
        title="${POTION_BY_ID[id].name} — ${POTION_BY_ID[id].text}">${glyphSvg(POTION_BY_ID[id].glyph)}</div>`
    : '<div class="potion-slot" title="Empty potion slot">·</div>').join('');
  return `<div class="hud-bar">
    <div class="hud-title">Verdigris Vault</div>
    <div class="hud-chip hp">${glyphSvg('heart')} ${Math.max(0, run.hp)}/${run.maxHp} ${hpBarHtml(run.hp, run.maxHp)}</div>
    <div class="hud-chip gold">${glyphSvg('coin')} ${run.gold} gold</div>
    <div class="hud-chip">${glyphSvg('sprout')} Floor ${Math.max(1, run.floor)}/${MAP_FLOORS}</div>
    <button class="deck-button" data-action="deck">Deck (${run.deck.length})</button>
    <div class="relic-row">${relics}${potions}</div>
  </div>`;
}

function bannerHtml(run) {
  return run.banner ? `<div class="banner"><span>${run.banner}</span></div>` : '';
}

function statusChipsHtml(items) {
  const chips = items.filter(([, n]) => n > 0).map(([kind, n, label, glyph]) =>
    `<span class="status-chip status-${kind}">${glyphSvg(glyph)} ${label} ${n}</span>`).join('');
  return `<div class="status-row">${chips}</div>`;
}

function floatersHtml(run, side) {
  return run.floaters.filter((f) => f.side === side)
    .map((f, i) => `<div class="floater ${f.kind}" style="top:${18 + i * 13}%">${f.text}</div>`)
    .join('');
}

// ---- title ---------------------------------------------------------------

export function renderTitleScreen(run, ui) {
  const help = ui.showHelp ? `<div class="overlay-shade"></div>
    <div class="panel"><h2>How to play — deckbuilding roguelike runs</h2>
    <div class="howto-grid">
      <div><b>Climb the map.</b> 15 floors of branching rooms: battles, elites,
        rest sites, shops, events, treasure — the boss waits at the top.</div>
      <div><b>Read the intents.</b> Every enemy badge shows its next move:
        Attack 12, Defend, Sap you, Summon. Plan your turn around it.</div>
      <div><b>Spend Energy.</b> You get 3 Energy each turn. Click a card,
        then click its target. Keys 1–9 play cards, E ends the turn.</div>
      <div><b>Build your deck.</b> After battles pick 1 of 3 cards (or skip).
        Rest to heal, upgrade or remove cards. Thin decks win runs.</div>
      <div><b>Statuses stack.</b> Rust: +50% damage taken. Sap: −25% damage
        dealt. Overgrow: poison damage each turn. Thorns bites attackers.</div>
      <div><b>Synergy pays.</b> Seed Overgrow, then Bitter Harvest. Stack
        Fertilizer, then Thousand Cuts. Relics bend the rules of the run.</div>
    </div>
    <div class="row"><button class="big-button" data-action="close-help">Got it</button></div></div>` : '';
  return `<div class="title-screen">
    <div class="title-kicker">A roguelike deckbuilder run</div>
    <h1 class="title-name">Verdigris Vault</h1>
    <div class="title-sub">Prune the Clockwork Conservatory — 15 floors, one deck, no mercy for weeds</div>
    <div class="title-heroes">
      <div class="portrait">${foePortraitSvg('rose', 345)}</div>
      <div class="portrait">${heroPortraitSvg()}</div>
      <div class="portrait">${foePortraitSvg('sprout', 110)}</div>
    </div>
    <div class="title-buttons">
      <button class="big-button" data-action="start">Start Run</button>
      <button class="big-button secondary" data-action="help">How to Play</button>
    </div>
    <div class="feature-chips">
      <span class="feature-chip">38-card pool · synergy builds</span>
      <span class="feature-chip">Branching run map</span>
      <span class="feature-chip">Enemy intents</span>
      <span class="feature-chip">16 relics</span>
      <span class="feature-chip">Elites + boss phases</span>
    </div>
    <div class="seed-line">Seed ${run.seed} · same seed, same conservatory · add ?seed=N to the address</div>
  </div>${help}`;
}

// ---- combat --------------------------------------------------------------

export function renderCombatScreen(run, ui) {
  const c = run.combat;
  const selectedDef = ui.selected != null && c.hand[ui.selected]
    ? CARD_BY_ID[c.hand[ui.selected].id] : null;
  const targeting = selectedDef && selectedDef.target === 'enemy';
  const foeLeft = (i, n) => n === 1 ? 830 : n === 2 ? 640 + i * 330 : 520 + i * 252;
  const foes = c.foes.map((foe, i) => {
    const intent = foe.intent;
    const calm = intent && ['defend', 'buff', 'heal'].includes(intent.kind);
    const charge = intent && intent.kind === 'charge';
    return `<div class="combatant foe ${foe.tier === 'boss' ? 'boss' : ''} ${targeting ? 'targetable' : ''}"
        style="left:${foeLeft(i, c.foes.length)}px" data-action="foe" data-uid="${foe.uid}">
      ${intent ? `<div class="intent-badge ${calm ? 'calm' : ''} ${charge ? 'charge' : ''}">
        ${glyphSvg(INTENT_KINDS[intent.kind].glyph)} ${intentBadgeText(foe)}</div>` : ''}
      <div class="portrait">${foePortraitSvg(foe.shape, foe.hue)}</div>
      <div class="combatant-name">${foe.name}</div>
      ${foe.tier === 'boss' ? `<div class="phase-label">${bossPhaseLabel(foe)}</div>` : ''}
      <div class="foe-hp">${hpBarHtml(foe.hp, foe.maxHp)}
        <div class="foe-hp-text">${Math.max(0, foe.hp)} / ${foe.maxHp} HP</div></div>
      ${statusChipsHtml([
        ['block', foe.block, 'Block', 'shield'], ['rust', foe.rust, 'Rust', 'gear'],
        ['sap', foe.sap, 'Sap', 'droplet'], ['overgrow', foe.overgrow, 'Overgrow', 'leaf'],
        ['strength', foe.strength, 'Fertilizer', 'sprout'],
      ])}
      ${floatersHtml(run, foe.uid)}
    </div>`;
  }).join('');
  const hand = c.hand.map((card, i) => {
    const def = CARD_BY_ID[card.id];
    const tilt = (i - (c.hand.length - 1) / 2) * 3.2;
    const lift = Math.abs(i - (c.hand.length - 1) / 2) * 5;
    return renderCardHtml(card, {
      selected: ui.selected === i,
      unplayable: def.cost > c.energy,
      style: `transform: rotate(${tilt}deg) translateY(${lift}px); z-index:${i + 1}`,
      data: `data-action="card" data-index="${i}"`,
    });
  }).join('');
  const log = run.log.slice(-4).map((line) => `<div>${line}</div>`).join('');
  return `${renderHudBar(run)}${bannerHtml(run)}
  <div class="battlefield"><div class="ground"></div>
    <div class="combatant hero">
      <div class="portrait">${heroPortraitSvg()}</div>
      <div class="combatant-name">You — Gardener-Knight</div>
      <div class="foe-hp">${hpBarHtml(run.hp, run.maxHp)}
        <div class="foe-hp-text">${Math.max(0, run.hp)} / ${run.maxHp} HP</div></div>
      ${statusChipsHtml([
        ['block', c.heroBlock, 'Block', 'shield'], ['strength', c.strength, 'Fertilizer', 'sprout'],
        ['dex', c.dex, 'Dexterity', 'leaf'], ['thorns', c.thorns, 'Thorns', 'sprout'],
        ['rust', c.heroRust, 'Rust', 'gear'], ['sap', c.heroSap, 'Sap', 'droplet'],
      ])}
      ${floatersHtml(run, 'hero')}
    </div>
    ${foes}
  </div>
  <div class="combat-log">${log}</div>
  <div class="hand-zone">
    <div class="energy-orb"><div><div class="energy-num">${c.energy}/${c.maxEnergy}</div>
      <div class="energy-label">ENERGY</div></div></div>
    <div class="pile draw"><div class="pile-stack">${c.drawPile.length}</div>
      <div class="pile-label">Draw pile</div></div>
    <div class="hand">${hand}</div>
    <div class="pile discard"><div class="pile-stack">${c.discard.length}</div>
      <div class="pile-label">Discard</div></div>
    <div class="pile exhaust"><div class="pile-stack">${c.exhaustPile.length}</div>
      <div class="pile-label">Exhaust</div></div>
    <div class="turn-label">Turn ${c.turn} · Floor ${run.floor}</div>
    <button class="end-turn" data-action="end-turn">End Turn ▸</button>
  </div>`;
}

// ---- branching run map -----------------------------------------------------

function mapNodePosition(map, node) {
  const row = map[node.floor - 1];
  const jitter = node.floor % 2 === 0 ? 3.4 : -3.4;
  const x = row.length === 1 ? 50
    : 16 + (node.col / (row.length - 1)) * 68 + jitter;
  const y = 95.5 - (node.floor - 1) * (89 / (MAP_FLOORS - 1));
  return { x, y };
}

export function renderRunMapScreen(run) {
  const available = new Set(availableNodeIds(run));
  const byId = {};
  for (const row of run.map) for (const node of row) byId[node.id] = node;
  let edges = '';
  for (const row of run.map) {
    for (const node of row) {
      const from = mapNodePosition(run.map, node);
      for (const nextId of node.next) {
        const to = mapNodePosition(run.map, byId[nextId]);
        const walked = run.visited.includes(node.id) && run.visited.includes(nextId);
        edges += `<line x1="${from.x}%" y1="${from.y}%" x2="${to.x}%" y2="${to.y}%"
          stroke="${walked ? '#ffd76a' : 'rgba(255,233,168,.4)'}"
          stroke-width="${walked ? 4.5 : 2.5}" stroke-dasharray="${walked ? '' : '6 6'}"/>`;
      }
    }
  }
  let nodes = '';
  for (const row of run.map) {
    for (const node of row) {
      const pos = mapNodePosition(run.map, node);
      const meta = NODE_KINDS[node.kind];
      const isAvailable = available.has(node.id);
      const isCurrent = run.currentNodeId === node.id;
      const visited = run.visited.includes(node.id) && !isCurrent;
      nodes += `<div class="map-node ${node.kind === 'boss' ? 'boss-node' : ''}
          ${visited ? 'visited' : ''} ${isCurrent ? 'current' : ''}
          ${isAvailable ? 'available' : ''}"
          style="left:${pos.x}%; top:${pos.y}%;
            background: radial-gradient(circle at 35% 30%,
              hsl(${meta.hue} 80% 62%), hsl(${meta.hue} 70% 36%))"
          ${isAvailable ? `data-action="node" data-id="${node.id}"` : ''}
          title="Floor ${node.floor} — ${meta.label}">
          ${glyphSvg(meta.glyph)}
          ${node.kind === 'boss'
            ? `<span class="node-label">${meta.label}</span>` : ''}
        </div>`;
    }
  }
  const legend = Object.values(NODE_KINDS).map((meta) =>
    `<div class="legend-row"><span class="legend-dot"
      style="background: hsl(${meta.hue} 70% 42%)">${glyphSvg(meta.glyph)}</span>${meta.label}</div>`).join('');
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic-icon" title="${r.name} — ${r.text}">${glyphSvg(r.glyph)}</div>`;
  }).join('');
  return `${renderHudBar(run)}
  <div class="map-layout">
    <div class="map-sidebar">
      <h2>The Conservatory</h2>
      <div class="floor-line">Floor ${Math.max(0, run.floor)} of ${MAP_FLOORS} — pick a glowing room</div>
      <div class="side-stat"><span>Health</span><span>${Math.max(0, run.hp)} / ${run.maxHp}</span></div>
      <div class="side-stat"><span>Gold</span><span>${run.gold}</span></div>
      <div class="side-stat"><span>Deck size</span><span>${run.deck.length} cards</span></div>
      <div class="side-stat"><span>Relics</span><span>${run.relics.length}</span></div>
      <div class="side-stat"><span>Battles won</span><span>${run.stats.battlesWon}</span></div>
      <div class="legend"><h3>ROOMS AHEAD</h3>${legend}</div>
      <div class="side-relics">${relics}</div>
    </div>
    <div class="map-field">
      <svg class="edges">${edges}</svg>${nodes}
    </div>
  </div>`;
}

// ---- reward / rest / shop / event choices ----------------------------------

export function renderRewardScreen(run) {
  const reward = run.reward;
  const loot = [`<span class="loot-chip">${glyphSvg('coin')} +${reward.gold} gold</span>`];
  if (reward.relicId) {
    const r = RELIC_BY_ID[reward.relicId];
    loot.push(`<span class="loot-chip">${glyphSvg(r.glyph)} Relic: ${r.name}</span>`);
  }
  if (reward.potionId) {
    loot.push(`<span class="loot-chip">${glyphSvg('flask')} ${POTION_BY_ID[reward.potionId].name}</span>`);
  }
  const cards = reward.cards.map((id) => {
    const instance = { uid: 0, id, upgraded: false };
    return `<div class="card-choice" data-action="reward-card" data-id="${id}">
      ${renderCardHtml(instance, { size: 'big' })}
      <div class="choice-rarity">${CARD_BY_ID[id].rarity} · add to deck</div></div>`;
  }).join('');
  return `${renderHudBar(run)}${bannerHtml(run)}
  <div class="choice-screen">
    <div class="reward-loot">${loot.join('')}</div>
    ${reward.cards.length
      ? `<div class="card-choices">${cards}</div>
         <div class="skip-row"><button class="big-button secondary"
           data-action="reward-skip">Skip — keep the deck thin</button></div>`
      : `<div class="skip-row"><button class="big-button"
           data-action="reward-skip">Back to the map ▸</button></div>`}
  </div>`;
}

export function renderRestScreen(run, ui) {
  if (ui.restMode === 'upgrade' || ui.restMode === 'remove') {
    const upgrading = ui.restMode === 'upgrade';
    const cards = run.deck
      .filter((c) => !upgrading || !c.upgraded)
      .map((c) => renderCardHtml(c, {
        size: 'mini',
        data: `data-action="${upgrading ? 'rest-upgrade' : 'rest-remove'}" data-uid="${c.uid}"`,
      })).join('');
    return `${renderHudBar(run)}${bannerHtml(run)}
    <div class="choice-screen">
      <div class="deck-grid">${cards}</div>
      <div class="skip-row"><button class="big-button secondary"
        data-action="rest-back">← Back</button></div>
    </div>`;
  }
  const healAmount = Math.round(run.maxHp * 0.3);
  const glassBell = run.relics.includes('glassbell');
  return `${renderHudBar(run)}${bannerHtml(run)}
  <div class="choice-screen">
    <div class="option-cards">
      <div class="option-card" data-action="rest-heal">${glyphSvg('campfire')}
        <h3>Rest &amp; Heal</h3><p>Recover ${healAmount} HP (30% of max) among the ferns.</p></div>
      <div class="option-card" data-action="rest-mode-upgrade">${glyphSvg('upgrade')}
        <h3>Upgrade a Card</h3><p>Sharpen one card in your deck into its + version.</p></div>
      <div class="option-card" data-action="rest-mode-remove">${glyphSvg('remove')}
        <h3>Remove a Card</h3><p>Prune one card from your deck${glassBell ? ' — free with the Glass Bell, then still rest' : ''}. Thin decks draw their best cards.</p></div>
    </div>
  </div>`;
}

export function renderShopScreen(run, ui) {
  const cardItems = run.shop.cards.map((item, i) => {
    const instance = { uid: 0, id: item.id, upgraded: false };
    const cant = run.gold < item.price;
    return `<div class="card-choice ${item.sold ? 'sold-veil' : ''}"
        data-action="shop-card" data-index="${i}">
      ${renderCardHtml(instance, { size: 'mini' })}
      <div class="price-tag ${cant ? 'cant' : ''}">${item.sold ? 'SOLD' : `${item.price} gold`}</div></div>`;
  }).join('');
  const relicItems = run.shop.relics.map((item, i) => {
    const r = RELIC_BY_ID[item.id];
    const cant = run.gold < item.price;
    return `<div class="option-card ${item.sold ? 'sold-veil' : ''}" style="width:210px"
        data-action="shop-relic" data-index="${i}">${glyphSvg(r.glyph)}
      <h3>${r.name}</h3><p>${r.text}</p>
      <div class="price-tag ${cant ? 'cant' : ''}" style="color:#8a4b12">${item.sold ? 'SOLD' : `${item.price} gold`}</div></div>`;
  }).join('');
  if (ui.shopRemove) {
    const cards = run.deck.map((c) => renderCardHtml(c, {
      size: 'mini', data: `data-action="shop-remove-card" data-uid="${c.uid}"`,
    })).join('');
    return `${renderHudBar(run)}${bannerHtml(run)}
    <div class="choice-screen"><div class="deck-grid">${cards}</div>
      <div class="skip-row"><button class="big-button secondary"
        data-action="shop-back">← Back to shop</button></div></div>`;
  }
  return `${renderHudBar(run)}${bannerHtml(run)}
  <div class="choice-screen">
    <div class="shop-row">${cardItems}${relicItems}</div>
    <div class="skip-row">
      <button class="big-button secondary" data-action="shop-remove"
        ${run.shop.removeUsed || run.gold < run.shop.removePrice ? 'disabled style="opacity:.45"' : ''}>
        Remove a card — ${run.shop.removePrice} gold</button>
      <button class="big-button secondary" data-action="shop-potion"
        ${run.shop.potion.sold || run.gold < run.shop.potion.price ? 'disabled style="opacity:.45"' : ''}>
        ${POTION_BY_ID[run.shop.potion.id].name} — ${run.shop.potion.price} gold</button>
      <button class="big-button" data-action="shop-leave">Leave shop ▸</button>
    </div>
  </div>`;
}

export function renderEventScreen(run) {
  const event = run.event;
  const choices = event.choices.map((choice, i) =>
    `<button class="event-choice" data-action="event-choice" data-index="${i}">
      <b>${choice.label}</b><span>${choice.detail}</span></button>`).join('');
  return `${renderHudBar(run)}${bannerHtml(run)}
  <div class="choice-screen">
    <div class="panel event-panel" style="position:relative; left:auto; top:auto; transform:none">
      <h2>${event.title}</h2><p>${event.body}</p>${choices}
    </div>
  </div>`;
}

export function renderRemoveScreen(run) {
  const cards = run.deck.map((c) => renderCardHtml(c, {
    size: 'mini', data: `data-action="remove-card" data-uid="${c.uid}"`,
  })).join('');
  return `${renderHudBar(run)}${bannerHtml(run)}
  <div class="choice-screen"><div class="deck-grid">${cards}</div></div>`;
}

// ---- deck overlay & end screens ----------------------------------------------

export function renderDeckOverlay(run) {
  if (!run.showDeck) return '';
  const sorted = run.deck.slice().sort((a, b) =>
    CARD_BY_ID[a.id].cost - CARD_BY_ID[b.id].cost
    || CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
  const cards = sorted.map((c) => renderCardHtml(c, { size: 'mini' })).join('');
  return `<div class="overlay-shade" data-action="deck"></div>
  <div class="deck-overlay"><h2>Your deck — ${run.deck.length} cards
    <button class="deck-button" style="float:right" data-action="deck">Close ✕</button></h2>
    <div class="deck-list">${cards}</div></div>`;
}

export function renderEndScreen(run) {
  const won = run.screen === 'win';
  const relicNames = run.relics.map((id) => RELIC_BY_ID[id].name).join(' · ');
  return `<div class="end-screen">
    <div class="title-kicker">${won ? 'Run complete' : 'Run ended'}</div>
    <h1 class="end-title ${won ? '' : 'lose'}">${won ? 'The Vault Blooms Free' : 'Pruned at Floor ' + run.floor}</h1>
    <div class="title-sub">${run.banner}</div>
    <div class="end-stats">
      <div class="stat-box"><div class="stat-num">${run.floor}/${MAP_FLOORS}</div><div class="stat-label">Floors</div></div>
      <div class="stat-box"><div class="stat-num">${run.deck.length}</div><div class="stat-label">Deck cards</div></div>
      <div class="stat-box"><div class="stat-num">${run.relics.length}</div><div class="stat-label">Relics</div></div>
      <div class="stat-box"><div class="stat-num">${run.stats.battlesWon}</div><div class="stat-label">Battles won</div></div>
      <div class="stat-box"><div class="stat-num">${run.stats.turns}</div><div class="stat-label">Turns</div></div>
      <div class="stat-box"><div class="stat-num">${run.seed}</div><div class="stat-label">Seed</div></div>
    </div>
    <div class="seed-line" style="max-width:900px">${relicNames}</div>
    <div class="title-buttons" style="margin-top:20px">
      <button class="big-button" data-action="restart">New Run</button>
      <button class="big-button secondary" data-action="deck">View Final Deck</button>
    </div>
  </div>`;
}

export function renderGameScreen(run, ui) {
  let html = '<div class="glass-arches"></div>';
  if (run.screen === 'title') html += renderTitleScreen(run, ui);
  else if (run.screen === 'map') html += renderRunMapScreen(run);
  else if (run.screen === 'combat') html += renderCombatScreen(run, ui);
  else if (run.screen === 'reward') html += renderRewardScreen(run);
  else if (run.screen === 'rest') html += renderRestScreen(run, ui);
  else if (run.screen === 'shop') html += renderShopScreen(run, ui);
  else if (run.screen === 'event') html += renderEventScreen(run);
  else if (run.screen === 'remove') html += renderRemoveScreen(run);
  else if (run.screen === 'win' || run.screen === 'lose') html += renderEndScreen(run);
  html += renderDeckOverlay(run);
  return html;
}
