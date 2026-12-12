# Verdigris Vault — Prune the Clockwork Conservatory

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/AryFlows/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/AryFlows/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser. You are a gardener-knight
climbing a brass-and-glass conservatory whose automaton plants have gone
rogue. Fifteen floors of branching rooms, one deck that you build card by
card, and THE CONSERVATOR waiting at the top with its great shears.

## How to play

Open `game/index.html` through any static server. Click **Start Run**, pick
a glowing room on the run map, and fight turn-based battles: you have
3 Energy per turn, a hand of 5 cards, and every enemy telegraphs its next
move in an intent badge (Attack 11, Flurry 3×3, Defend, Sap you, Summon,
Charging…). Click a card, then click its target; keys 1–9 play cards and
E (or Space) ends the turn. `?seed=N` fixes the run — same seed, same
conservatory.

## Deckbuilding, roguelike runs, synergy, risk/reward

- **38-card pool** across attack / skill / power and common / uncommon /
  rare, with upgrades at rest sites and a 10-card starter deck.
- **Statuses that combine into plans:** Rust (+50% damage taken), Sap
  (−25% damage dealt), Overgrow (poison ticks), Thorns, Fertilizer
  (strength) and Dexterity — seed Overgrow, then cash in Bitter Harvest.
- **Branching run map:** battles, elites, rest sites (heal / upgrade /
  remove), shops, risk/reward events, treasure, and a three-phase boss.
- **Deckbuilding choices everywhere:** pick 1 of 3 reward cards or skip,
  buy and remove cards at the Mole Merchant, thin your deck to draw your
  best cards more often.
- **16 relics** that bend the rules (extra Energy, free card removal,
  Overgrow on every enemy…), potions, gold, and win/lose run summaries.
- Original art and sound, all generated in code: inline SVG automaton
  plants, cream cards with rarity borders, WebAudio bleeps. No network,
  no libraries, no image files.
