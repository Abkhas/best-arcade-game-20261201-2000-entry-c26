// portal.js — the verb. PORTAL is the one sharp rule: open a ring, fly through it,
// teleport across the field, and the multiplier doubles for that pass. Everything else
// (wormhole, burst, lock) is priced support, never the point of the game.

import { COSTS } from './config.js';
import { award } from './state.js';

// A portal: where it is, how big, how long it stays open (3s, or 5s with LONGER PORTAL).
export function openPortal(state, x, y, longPortal) {
  if (state.shards < COSTS.portal) return null;
  if (state.portals >= state.portalsMax) return null;
  state.shards -= COSTS.portal;
  state.portals += 1;
  return {
    "x": x,
    "y": y,
    "r": 150,
    "openFor": longPortal ? 5 : 3,
    "age": 0
  };
}

// The portal pass: the comet crosses the ring. A perfect pass (within 10 degrees of the
// ring's centre line) doubles the multiplier; any pass banks the chain winnings.
export function portalPass(state, angleDeg, perfect) {
  const before = state.mult;
  if (perfect) {
    state.mult = before * 2;
    award(state, "PERFECT PORTALS", 15600);
  }
  award(state, "PORTAL CHAIN", 19700);
  state.chain += 19700;
  return { "before": before, "after": state.mult, "perfect": perfect, "angle": angleDeg };
}

// A portal that collapses with the comet inside costs hull. The clock is always on screen.
export function portalCollapse(state, cometInside) {
  if (!cometInside) return state.hull;
  state.hull = Math.max(0, state.hull - 10);
  return state.hull;
}

// WORMHOLE: pull the nearest rock into the void. +500 times the multiplier, once per rock.
export function wormhole(state, rock) {
  if (state.shards < COSTS.wormhole) return null;
  if (!rock || rock.gone) return null;
  state.shards -= COSTS.wormhole;
  rock.gone = true;
  const points = 500 * state.mult;
  award(state, "STAR SHARDS", points);
  return points;
}

// BURST: a shockwave that clears nearby rocks. Priced, background, family default.
export function burst(state) {
  if (state.shards < COSTS.burst) return false;
  state.shards -= COSTS.burst;
  return true;
}

// ORBIT LOCK: freeze the orbit rings for one pass. Priced, background, family default.
export function orbitLock(state) {
  if (state.shards < COSTS.lock) return false;
  state.shards -= COSTS.lock;
  return true;
}

// Can the player afford it? Refusals are silent and cheap: no shards spent, no state changed.
export function canAfford(state, kind) {
  return state.shards >= COSTS[kind];
}
