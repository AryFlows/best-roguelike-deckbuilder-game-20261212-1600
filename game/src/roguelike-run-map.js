// Verdigris Vault — the branching roguelike run map.
// Fifteen floors of rooms climb the conservatory: battles, elites, rest
// sites, shops, events and treasure, ending at the boss. Each run's map
// is grown from the seed, so the road ahead differs every descent.

export const MAP_FLOORS = 15;

export const NODE_KINDS = {
  battle: { label: 'Battle', glyph: 'sword', hue: 8 },
  elite: { label: 'Elite', glyph: 'skull', hue: 350 },
  rest: { label: 'Rest Site', glyph: 'campfire', hue: 35 },
  shop: { label: 'Shop', glyph: 'coin', hue: 45 },
  event: { label: 'Event', glyph: 'question', hue: 275 },
  treasure: { label: 'Treasure', glyph: 'chest', hue: 42 },
  boss: { label: 'BOSS', glyph: 'crown', hue: 170 },
};

// Deterministic seeded RNG (mulberry32) shared by the whole run.
export function makeSeededRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeedText(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickNodeKind(floor, rng) {
  if (floor === 1) return 'battle';
  if (floor === MAP_FLOORS - 1) return 'rest';
  if (floor === 8) return rng() < 0.6 ? 'treasure' : 'rest';
  const roll = rng();
  if (floor >= 5 && roll < 0.13) return 'elite';
  if (roll < 0.24) return 'event';
  if (roll < 0.34) return 'rest';
  if (roll < 0.43) return 'shop';
  if (roll < 0.48) return 'treasure';
  return 'battle';
}

// Grow the map: rows of nodes with edges to the floor above. Every node
// is reachable, every path ends at the boss — no dead ends, ever.
export function generateRunMap(rng) {
  const floors = [];
  for (let floor = 1; floor <= MAP_FLOORS; floor++) {
    if (floor === MAP_FLOORS) {
      floors.push([{ id: 'f15n0', floor, col: 0, kind: 'boss', next: [] }]);
      continue;
    }
    const width = floor === 1 ? 3 : 3 + Math.floor(rng() * 2);
    const row = [];
    for (let col = 0; col < width; col++) {
      row.push({
        id: `f${floor}n${col}`, floor, col,
        kind: pickNodeKind(floor, rng), next: [],
      });
    }
    // Guarantee variety: a mid-map floor always offers a non-battle.
    if (floor > 2 && floor < MAP_FLOORS - 1 && row.every((n) => n.kind === 'battle')) {
      row[Math.floor(rng() * row.length)].kind = rng() < 0.5 ? 'event' : 'rest';
    }
    floors.push(row);
  }
  // Wire edges: each node links to 1–2 nodes above near its column;
  // then repair any orphan above so all rooms can be reached.
  for (let f = 0; f < floors.length - 1; f++) {
    const row = floors[f];
    const above = floors[f + 1];
    for (const node of row) {
      const frac = row.length === 1 ? 0.5 : node.col / (row.length - 1);
      const center = Math.round(frac * (above.length - 1));
      const targets = new Set([above[center].id]);
      if (rng() < 0.55) {
        const side = center + (rng() < 0.5 ? -1 : 1);
        if (side >= 0 && side < above.length) targets.add(above[side].id);
      }
      node.next = [...targets];
    }
    for (const up of above) {
      const reached = row.some((n) => n.next.includes(up.id));
      if (!reached) {
        const nearest = row.reduce((best, n) =>
          Math.abs(n.col - up.col) < Math.abs(best.col - up.col) ? n : best, row[0]);
        nearest.next.push(up.id);
      }
    }
  }
  return floors;
}

export function findMapNode(map, nodeId) {
  for (const row of map) {
    for (const node of row) if (node.id === nodeId) return node;
  }
  return null;
}

// Node ids the player may travel to next from the current position.
export function reachableNodeIds(map, currentNodeId) {
  if (!currentNodeId) return map[0].map((n) => n.id);
  const node = findMapNode(map, currentNodeId);
  return node ? node.next.slice() : [];
}

export function countMapKinds(map) {
  const counts = {};
  for (const row of map) {
    for (const node of row) counts[node.kind] = (counts[node.kind] || 0) + 1;
  }
  return counts;
}
