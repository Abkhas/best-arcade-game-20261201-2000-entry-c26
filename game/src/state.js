// state.js — the run's state and its score. The ledger is the authority: every point
// the game awards lands in exactly one ledger row, and the rows sum to the score.

import { LEDGER, SAVE } from './config.js';

// A fresh run starts from the frozen save's shape, at wave 1 with nothing banked.
export function freshState() {
  return {
    "wave": 1,
    "waveTotal": SAVE.waveTotal,
    "score": 0,
    "best": SAVE.best,
    "runs": SAVE.runs,
    "lives": SAVE.lives,
    "shards": 0,
    "hull": 100,
    "portals": 0,
    "portalsMax": SAVE.portalsMax,
    "chain": 0,
    "mult": 1,
    "bossHp": SAVE.bossMax,
    "bossMax": SAVE.bossMax,
    "timer": 60,
    "ledger": {
      "SLINGSHOT CHAIN": 0,
      "STAR SHARDS": 0,
      "PORTAL CHAIN": 0,
      "PERFECT PORTALS": 0,
      "WAVE CLEARS": 0,
      "BOSS DAMAGE": 0,
      "FLARE DODGES": 0
    },
    "over": false,
    "overReason": ""
  };
}

// The frozen save as the game-over screen shows it: the wave-12 state, mid-chain.
export function frozenSave() {
  const ledger = {};
  for (const row of LEDGER) ledger[row.label] = row.value;
  return {
    "wave": SAVE.wave,
    "waveTotal": SAVE.waveTotal,
    "waveName": SAVE.waveName,
    "score": SAVE.score,
    "best": SAVE.best,
    "runs": SAVE.runs,
    "lives": SAVE.lives,
    "shards": SAVE.shards,
    "hull": SAVE.hull,
    "portals": SAVE.portals,
    "portalsMax": SAVE.portalsMax,
    "chain": SAVE.chain,
    "mult": SAVE.mult,
    "bossHp": SAVE.bossHp,
    "bossMax": SAVE.bossMax,
    "timer": SAVE.timer,
    "ledger": ledger,
    "over": true,
    "overReason": "PORTAL COLLAPSED"
  };
}

// Award points to one ledger row. The score is always the rows' sum, never a separate tally.
export function award(state, label, points) {
  state.ledger[label] += points;
  state.score = ledgerSum(state);
  return state.score;
}

export function ledgerSum(state) {
  let total = 0;
  for (const label of Object.keys(state.ledger)) total += state.ledger[label];
  return total;
}

// A wave clear banks the wave bonus and refills one portal slot.
export function clearWave(state) {
  award(state, "WAVE CLEARS", 13200);
  if (state.portals < state.portalsMax) state.portals += 1;
  state.wave += 1;
  state.timer = 60;
  return state.wave;
}

// Losing a life. At zero lives the run is over; the reason names what ended it.
export function loseLife(state, reason) {
  state.lives -= 1;
  if (state.lives <= 0) {
    state.over = true;
    state.overReason = reason;
  }
  return state.lives;
}
