// main.js — the game itself. A canvas slingshot: drag back, release, gravity bends the
// path, and the portal is the escape. The loop is fixed-step so a run plays the same
// on every machine; the sim steps the same code headlessly.

import { LAYOUT, SAVE } from './config.js';
import { freshState, frozenSave, ledgerSum } from './state.js';
import { makeWorld } from './world.js';
import { launchVelocity, stepBody } from './physics.js';
import { openPortal, portalPass, wormhole, burst, orbitLock } from './portal.js';
import { freshBoss, tickBoss, hitBoss, throwFlare, dodgeFlare } from './boss.js';
import { freshDrag, dragStart, dragMove, dragEnd, keyFor, affordableVerb } from './input.js';
import { renderCover, renderPick, renderOver, renderMoment, renderPlay } from './render.js';
import { LEDGER, WITHOUT_PORTAL } from './config.js';

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// The live run and the frozen save the shots show. The shots are renders of the
// frozen save; the live run starts fresh and plays toward it.
const state = freshState();
const save = frozenSave();
const world = makeWorld(LAYOUT.cover.seed);
const worldMoment = makeWorld(LAYOUT.cover.seed, LAYOUT.moment.rocks);
const boss = freshBoss(SAVE.bossMax);
const drag = freshDrag();

const comet = { "x": LAYOUT.cover.comet.x, "y": LAYOUT.cover.comet.y };
const vel = { "x": 0, "y": 0 };
let portal = null;
let screen = "cover";
let longPortal = false;

function frame(dt) {
  if (screen !== "play") return;
  stepBody(comet, vel, dt);
  if (portal) {
    portal.age += dt;
    if (portal.age >= portal.openFor) {
      portal = null;
    }
  }
  const ev = tickBoss(boss, state, dt);
  if (ev === "SWEEP") throwFlare(boss);
  state.timer -= dt;
  if (state.timer <= 0) state.timer = 60;
  if (comet.x < -60 || comet.x > 1340 || comet.y < -60 || comet.y > 780) {
    comet.x = LAYOUT.cover.comet.x;
    comet.y = LAYOUT.cover.comet.y;
    vel.x = 0;
    vel.y = 0;
  }
}

function draw() {
  ctx.clearRect(0, 0, LAYOUT.w, LAYOUT.h);
  if (screen === "cover") renderCover(ctx, world);
  else if (screen === "pick") renderPick(ctx, world);
  else if (screen === "over") renderOver(ctx, world, save, LEDGER, WITHOUT_PORTAL);
  else if (screen === "moment") renderMoment(ctx, worldMoment);
  else renderPlay(ctx, world, state, comet, portal, boss.hp);
}

canvas.addEventListener("pointerdown", (e) => {
  const r = canvas.getBoundingClientRect();
  dragStart(drag, e.clientX - r.left, e.clientY - r.top);
});

canvas.addEventListener("pointermove", (e) => {
  const r = canvas.getBoundingClientRect();
  dragMove(drag, e.clientX - r.left, e.clientY - r.top);
});

canvas.addEventListener("pointerup", () => {
  const d = dragEnd(drag);
  const v = launchVelocity(d.ax, d.ay, d.rx, d.ry);
  vel.x = v.x;
  vel.y = v.y;
  screen = "play";
});

document.addEventListener("keydown", (e) => {
  const verb = keyFor(e.key);
  if (!verb) return;
  if (!affordableVerb(state, verb)) return;
  if (verb === "portal") {
    portal = openPortal(state, comet.x + 220, comet.y, longPortal);
  } else if (verb === "wormhole") {
    const rock = world.rocks.find((rk) => !rk.gone);
    if (rock) wormhole(state, rock);
  } else if (verb === "burst") {
    burst(state);
  } else if (verb === "lock") {
    orbitLock(state);
  }
});

// Portal pass check, every frame the comet is near the ring.
function portalCheck() {
  if (!portal) return;
  const d = Math.hypot(comet.x - portal.x, comet.y - portal.y);
  if (d < portal.r * 0.5) {
    const perfect = d < portal.r * 0.12;
    portalPass(state, perfect ? 4 : 24, perfect);
    comet.x = 1280 - comet.x;
    comet.y = 720 - comet.y;
    portal = null;
  }
}

// Boss hit check: a slingshot pass through the King damages him.
function bossCheck() {
  const d = Math.hypot(comet.x - LAYOUT.cover.boss.x, comet.y - LAYOUT.cover.boss.y);
  if (d < LAYOUT.cover.boss.r + 20 && Math.hypot(vel.x, vel.y) > 200) {
    hitBoss(boss, state, 1);
    vel.x = -vel.x * 0.6;
    vel.y = -vel.y * 0.6;
  }
}

let last = 0;
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  last = t;
  frame(dt);
  portalCheck();
  bossCheck();
  if (state.over) screen = "over";
  draw();
  requestAnimationFrame(loop);
}

// The cover is the first thing the player sees: the frozen save, the portal, the King.
screen = "cover";
draw();
requestAnimationFrame(loop);

// Exposed for the headless sim: the same step functions, no DOM needed.
export { state, boss, comet, vel, portalCheck, bossCheck, ledgerSum };
