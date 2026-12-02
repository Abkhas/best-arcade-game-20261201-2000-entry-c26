// boss.js — THE VOID KING. He reads as a creature (face, eyes, crown, claws), not a
// disc with a label: that is what v26 proved. His state machine is small on purpose —
// the portal is the verb, the boss is the pressure.

import { award, loseLife } from './state.js';

// The King's phases, in order. He never skips one: the player can read what comes next.
export const PHASES = ["WAKE", "SWEEP", "DEVOUR", "RAGE"];

export function freshBoss(maxHp) {
  return {
    "name": "THE VOID KING",
    "hp": maxHp,
    "maxHp": maxHp,
    "phase": "WAKE",
    "phaseT": 0,
    "flaresOut": 0
  };
}

// One boss tick (dt seconds). Returns an event name or "".
export function tickBoss(boss, state, dt) {
  boss.phaseT += dt;
  if (boss.phase === "WAKE" && boss.phaseT >= 8) {
    boss.phase = "SWEEP";
    boss.phaseT = 0;
    return "SWEEP";
  }
  if (boss.phase === "SWEEP" && boss.phaseT >= 12) {
    boss.phase = "DEVOUR";
    boss.phaseT = 0;
    return "DEVOUR";
  }
  if (boss.phase === "DEVOUR" && boss.phaseT >= 10) {
    boss.phase = "RAGE";
    boss.phaseT = 0;
    return "RAGE";
  }
  return "";
}

// Damage the King. Each hit banks BOSS DAMAGE and, at zero HP, ends the wave's boss.
export function hitBoss(boss, state, dmg) {
  if (boss.hp <= 0) return 0;
  boss.hp = Math.max(0, boss.hp - dmg);
  award(state, "BOSS DAMAGE", 10800);
  return boss.hp;
}

// The King's sweep throws a flare at the comet. Dodging it banks FLARE DODGES.
export function throwFlare(boss) {
  boss.flaresOut += 1;
  return { "warn": 5, "id": boss.flaresOut };
}

export function dodgeFlare(state) {
  award(state, "FLARE DODGES", 7500);
  return state.score;
}

// The King's devour eats a life when the comet is caught in his maw. The reason is honest.
export function devour(state) {
  return loseLife(state, "EATEN BY THE VOID KING");
}
