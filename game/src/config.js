// VOID PORTAL (Voidsling v27) — single source of truth.
// Every number the game, the canvas renderer and the Pillow shot renderer use lives here,
// so the three can never disagree. The object literals below are strict JSON (double quotes,
// no trailing commas) so the shot renderer can read them straight out of this file.

// The frozen save state. Every number is new across the family (see the brief's lists).
export const SAVE = {
  "wave": 12,
  "waveTotal": 12,
  "waveName": "PORTAL",
  "score": 126300,
  "best": 131700,
  "runs": 64,
  "lives": 5,
  "shards": 81,
  "hull": 76,
  "portals": 2,
  "portalsMax": 3,
  "chain": 19700,
  "mult": 23,
  "bossHp": 4,
  "bossMax": 9,
  "timer": "0:56"
};

// The ledger. It must sum exactly to SAVE.score (126,300). Verified before rendering.
export const LEDGER = [
  { "label": "SLINGSHOT CHAIN", "value": 33400 },
  { "label": "STAR SHARDS", "value": 26100 },
  { "label": "PORTAL CHAIN", "value": 19700 },
  { "label": "PERFECT PORTALS", "value": 15600 },
  { "label": "WAVE CLEARS", "value": 13200 },
  { "label": "BOSS DAMAGE", "value": 10800 },
  { "label": "FLARE DODGES", "value": 7500 }
];

// Without the portal verb the score would have been 126,300 - 19,700 = 106,600.
export const WITHOUT_PORTAL = 106600;

// Palette: near-black field, bright cyan portal, big yellow comet, gold score.
// No lime (v25), no molten orange (v12), no amber/teal (v26), no navy, no violet.
export const PALETTE = {
  "bg": "#05070A",
  "bgDeep": "#030405",
  "panel": "#0B1218",
  "panelEdge": "#1E2C36",
  "cyan": "#00E5FF",
  "cyanDeep": "#0090A8",
  "cyanGlow": "#7DF3FF",
  "yellow": "#FFD400",
  "yellowDeep": "#FF9D00",
  "gold": "#FFC94D",
  "goldDeep": "#C78F1F",
  "white": "#F2F7FA",
  "dim": "#8FA3B0",
  "rockFace": "#4A5A66",
  "rockDark": "#2A343D",
  "rockRim": "#C8D4DC",
  "bossBody": "#1A222B",
  "bossEdge": "#46586A",
  "bossEye": "#00E5FF",
  "bossTooth": "#F2F7FA",
  "red": "#FF5A4E"
};

// Prices. Keys P / W / B / O are all distinct.
export const COSTS = {
  "portal": 10,
  "wormhole": 5,
  "burst": 10,
  "lock": 5,
  "cardCheaper": 15,
  "cardSlot": 20,
  "cardLonger": 10
};

// The verbs, in the player's words. The cover must make PORTAL readable in ten seconds.
export const VERBS = {
  "headline": "PORTAL ×2 — TELEPORT AND DOUBLE",
  "portalHint": "PORTAL CLOSES IN 3s",
  "moment": "PORTAL! ×11 → ×23",
  "gameOver": "GAME OVER — PORTAL COLLAPSED",
  "setBonus": "TWO PORTAL CARDS — ONE PORTAL IS FREE"
};

// Layout. Canvas is 1280×720. Top band 0..72, bottom band 648..720, field 72..648.
// The field holds FEW LARGE BRIGHT elements: comet, portal ring, boss, 4 rocks, a handful
// of stars. Nothing small and dim scatters the eye (the v26 lesson).
export const LAYOUT = {
  "w": 1280,
  "h": 720,
  "topBand": 72,
  "bottomBand": 648,
  "cover": {
    "comet": { "x": 720, "y": 380, "core": 38, "glow": 105 },
    "trail": { "fromX": 170, "fromY": 565, "midX": 430, "midY": 545, "samples": 64 },
    "portal": { "x": 820, "y": 380, "r": 150, "thick": 26 },
    "boss": { "x": 1050, "y": 190, "r": 105 },
    "rocks": [
      { "x": 210, "y": 300, "r": 62 },
      { "x": 620, "y": 570, "r": 55 },
      { "x": 1090, "y": 545, "r": 68 },
      { "x": 560, "y": 150, "r": 42 }
    ],
    "stars": 36,
    "seed": 2701,
    "flares": [
      { "x1": 120, "y1": 96, "x2": 240, "y2": 210, "labelX": 150, "labelY": 92 },
      { "x1": 900, "y1": 96, "x2": 800, "y2": 200, "labelX": 700, "labelY": 215 }
    ],
    "collapseLabel": { "x": 820, "y": 566 }
  },
  "moment": {
    "comet": { "x": 745, "y": 380, "core": 38, "glow": 105 },
    "portal": { "x": 820, "y": 380, "r": 150, "thick": 26 },
    "boss": { "x": 1050, "y": 190, "r": 105 },
    "rocks": [
      { "x": 210, "y": 300, "r": 62 },
      { "x": 620, "y": 570, "r": 55 },
      { "x": 1090, "y": 545, "r": 68 },
      { "x": 250, "y": 140, "r": 42 }
    ],
    "stars": 36,
    "seed": 2701,
    "burstRays": 12,
    "coins": 12,
    "coinSeed": 77,
    "labelY": 108
  },
  "pick": {
    "headerY": 108,
    "cardsY": 150,
    "cardW": 340,
    "cardH": 380,
    "cardX": [280, 640, 1000],
    "bonusY": 592
  },
  "over": {
    "panel": { "x": 250, "y": 80, "w": 780, "h": 520 },
    "titleY": 148,
    "scoreY": 218,
    "ledgerY": 282,
    "ledgerRow": 30,
    "withoutY": 532,
    "chainedY": 568
  }
};

// The three pick cards. Set bonus: two portal cards make one portal free.
export const CARDS = [
  {
    "name": "CHEAPER PORTAL",
    "cost": 15,
    "effect": "PORTALS COST 10 → 5. OPEN MORE, PAY LESS."
  },
  {
    "name": "+1 PORTAL SLOT",
    "cost": 20,
    "effect": "CARRY 4 PORTALS A RUN, NOT 3. CHAIN FURTHER."
  },
  {
    "name": "LONGER PORTAL",
    "cost": 10,
    "effect": "PORTALS STAY OPEN 5s, NOT 3s. NO RUSHED PASS."
  }
];

// Deterministic RNG (mulberry32). The Pillow renderer uses the same draws.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Small vector helpers shared by physics and the sim.
export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
export function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}
