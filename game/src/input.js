// input.js — controls. Drag back from the comet to aim, release to slingshot.
// P opens a portal, W a wormhole, B bursts, O locks the orbit. One key, one verb,
// no chords, no menus: the game answers on the same frame you press.

import { COSTS } from './config.js';

// Key map. P / W / B / O are all distinct — no two verbs share a key.
export const KEYS = {
  "p": "portal",
  "w": "wormhole",
  "b": "burst",
  "o": "lock"
};

export function keyFor(code) {
  return KEYS[code.toLowerCase()] ?? null;
}

// The drag state: where the pointer went down, where it is now, whether it is held.
export function freshDrag() {
  return { "down": false, "ax": 0, "ay": 0, "x": 0, "y": 0 };
}

export function dragStart(drag, x, y) {
  drag.down = true;
  drag.ax = x;
  drag.ay = y;
  drag.x = x;
  drag.y = y;
  return drag;
}

export function dragMove(drag, x, y) {
  if (!drag.down) return drag;
  drag.x = x;
  drag.y = y;
  return drag;
}

export function dragEnd(drag) {
  drag.down = false;
  return { "ax": drag.ax, "ay": drag.ay, "rx": drag.x, "ry": drag.y };
}

// A press is legal only when the player can pay for it. The HUD shows the price;
// a press you cannot afford does nothing, and costs nothing.
export function affordableVerb(state, verb) {
  return state.shards >= COSTS[verb];
}
