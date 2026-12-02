// sim.js — headless logic test. Run: node src/sim.js (from game/).
// No network, no files, no DOM: it steps the same modules the browser runs and
// asserts the ledger, the portal, the wormhole, burst/lock, the boss and 600 frames.

import { LEDGER, SAVE, WITHOUT_PORTAL, mulberry32 } from './config.js';
import { freshState, frozenSave, award, ledgerSum, clearWave, loseLife } from './state.js';
import { makeWorld } from './world.js';
import { launchVelocity, passAngle, insideCircle, rockHit, stepBody } from './physics.js';
import { openPortal, portalPass, portalCollapse, wormhole, burst, orbitLock, canAfford } from './portal.js';
import { freshBoss, tickBoss, hitBoss, throwFlare, dodgeFlare, devour, PHASES } from './boss.js';
import { keyFor, freshDrag, dragStart, dragMove, dragEnd, affordableVerb } from './input.js';
import { PROOF_LINES, ledgerText, verbLine, overTitle } from './dossier.js';

let passed = 0;
let total = 0;

function check(name, cond) {
  total++;
  if (cond) {
    passed++;
  } else {
    console.error("FAIL: " + name);
  }
}

function eq(name, a, b) {
  check(name + " (got " + a + ", want " + b + ")", a === b);
}

// ---- the ledger ---------------------------------------------------------------

const ledgerTotal = LEDGER.reduce((n, row) => n + row.value, 0);
eq("ledger sums to the frozen score", ledgerTotal, SAVE.score);
eq("ledger sums to 126,300", ledgerTotal, 126300);
eq("without-portal is score minus portal chain", SAVE.score - 19700, WITHOUT_PORTAL);
eq("without-portal is 106,600", WITHOUT_PORTAL, 106600);
eq("ledger has 7 rows", LEDGER.length, 7);
for (const row of LEDGER) check("ledger row " + row.label + " is positive", row.value > 0);

const frozen = frozenSave();
eq("frozen save score", frozen.score, 126300);
eq("frozen save wave", frozen.wave, 12);
eq("frozen save wave name", frozen.waveName, "PORTAL");
eq("frozen save best", frozen.best, 131700);
eq("frozen save runs", frozen.runs, 64);
eq("frozen save lives", frozen.lives, 5);
eq("frozen save shards", frozen.shards, 81);
eq("frozen save hull", frozen.hull, 76);
eq("frozen save portals", frozen.portals, 2);
eq("frozen save chain", frozen.chain, 19700);
eq("frozen save mult", frozen.mult, 23);
eq("frozen save boss hp", frozen.bossHp, 4);
eq("frozen save boss max", frozen.bossMax, 9);
eq("frozen save timer", frozen.timer, "0:56");
eq("frozen ledger sums to score", ledgerSum(frozen), 126300);
eq("frozen save is game over", frozen.over, true);

// ---- the portal verb ----------------------------------------------------------

const s1 = freshState();
s1.shards = 20;
const p1 = openPortal(s1, 820, 380, false);
check("portal opens with 10 shards", p1 !== null);
eq("portal costs 10 shards", s1.shards, 10);
eq("portal counts one slot", s1.portals, 1);
eq("portal lives 3s by default", p1.openFor, 3);
const pLong = openPortal(s1, 820, 380, true);
eq("longer portal lives 5s", pLong.openFor, 5);
eq("second portal costs 10 more", s1.shards, 0);

const s2 = freshState();
s2.shards = 5;
eq("portal refuses with 5 shards", openPortal(s2, 820, 380, false), null);
eq("refusal spends nothing", s2.shards, 5);
const s3 = freshState();
s3.shards = 50;
s3.portals = 3;
eq("portal refuses at max slots", openPortal(s3, 820, 380, false), null);
eq("max-slot refusal spends nothing", s3.shards, 50);

const s4 = freshState();
s4.mult = 11;
const pass = portalPass(s4, 4, true);
eq("perfect pass doubles the multiplier", pass.after, 22);
eq("perfect pass banks portal chain", s4.ledger["PORTAL CHAIN"], 19700);
eq("perfect pass banks perfect portals", s4.ledger["PERFECT PORTALS"], 15600);
const s5 = freshState();
s5.mult = 11;
const wide = portalPass(s5, 24, false);
eq("wide pass keeps the multiplier", wide.after, 11);
eq("wide pass still banks the chain", s5.ledger["PORTAL CHAIN"], 19700);
eq("wide pass banks no perfect", s5.ledger["PERFECT PORTALS"], 0);

const s6 = freshState();
s6.hull = 76;
eq("collapse outside costs nothing", portalCollapse(s6, false), 76);
eq("collapse inside costs 10 hull", portalCollapse(s6, true), 66);

// ---- wormhole, burst, lock ----------------------------------------------------

const s7 = freshState();
s7.shards = 20;
s7.mult = 4;
const rock = { "gone": false };
eq("wormhole pays 500 x mult", wormhole(s7, rock), 2000);
eq("wormhole costs 5 shards", s7.shards, 15);
eq("wormhole removes the rock", rock.gone, true);
eq("wormhole on a gone rock refuses", wormhole(s7, rock), null);
const s8 = freshState();
s8.shards = 4;
eq("wormhole refuses with 4 shards", wormhole(s8, { "gone": false }), null);

const s9 = freshState();
s9.shards = 20;
eq("burst spends 10", burst(s9), true);
eq("burst leaves 10 shards", s9.shards, 10);
s9.shards = 9;
eq("burst refuses with 9 shards", burst(s9), false);
const s10 = freshState();
s10.shards = 5;
eq("lock spends 5", orbitLock(s10), true);
eq("lock leaves 0 shards", s10.shards, 0);
eq("lock refuses at 0", orbitLock(s10), false);
check("canAfford portal at 10", canAfford({ "shards": 10 }, "portal"));
check("cannot afford portal at 9", !canAfford({ "shards": 9 }, "portal"));

// ---- boss ---------------------------------------------------------------------

const boss = freshBoss(9);
eq("boss starts at full hp", boss.hp, 9);
eq("boss starts in WAKE", boss.phase, "WAKE");
eq("boss has four phases", PHASES.length, 4);
let ev = "";
for (let i = 0; i < 8; i++) ev = tickBoss(boss, freshState(), 1);
eq("boss wakes into SWEEP after 8s", ev, "SWEEP");
eq("boss phase is SWEEP", boss.phase, "SWEEP");
for (let i = 0; i < 12; i++) ev = tickBoss(boss, freshState(), 1);
eq("boss sweeps into DEVOUR after 12s", ev, "DEVOUR");
for (let i = 0; i < 10; i++) ev = tickBoss(boss, freshState(), 1);
eq("boss devours into RAGE after 10s", ev, "RAGE");

const s11 = freshState();
const boss2 = freshBoss(9);
eq("boss hit leaves 8 hp", hitBoss(boss2, s11, 1), 8);
eq("boss hit banks damage", s11.ledger["BOSS DAMAGE"], 10800);
for (let i = 0; i < 8; i++) hitBoss(boss2, s11, 1);
eq("boss dies at 0 hp", boss2.hp, 0);
eq("dead boss takes no more damage", hitBoss(boss2, s11, 1), 0);
const flare = throwFlare(boss2);
eq("flare warns 5s", flare.warn, 5);
const s12 = freshState();
eq("dodging a flare banks 7500", dodgeFlare(s12), 7500);
const s13 = freshState();
s13.lives = 1;
eq("devour at 1 life ends the run", devour(s13), 0);
eq("devour reason is honest", s13.overReason, "EATEN BY THE VOID KING");

// ---- state --------------------------------------------------------------------

const s14 = freshState();
eq("fresh run starts at wave 1", s14.wave, 1);
eq("fresh run starts with 5 lives", s14.lives, 5);
eq("fresh run starts at 0 score", s14.score, 0);
award(s14, "SLINGSHOT CHAIN", 33400);
eq("award lands in the ledger", s14.ledger["SLINGSHOT CHAIN"], 33400);
eq("score is the ledger sum", s14.score, 33400);
eq("clearWave banks 13200", clearWave(s14), 2);
eq("clearWave refills a portal slot", s14.portals, 1);
const s15 = freshState();
eq("loseLife drops to 4", loseLife(s15, "X"), 4);
check("run is not over at 4 lives", !s15.over);

// ---- physics ------------------------------------------------------------------

const v = launchVelocity(400, 390, 300, 490);
check("launch velocity points back up", v.x > 0 && v.y < 0);
check("launch velocity is capped", Math.abs(v.x) <= 640 && Math.abs(v.y) <= 640);
eq("near-centre pass is under 2 degrees", passAngle(400, 390, 820, 380, 1, 0) < 2, true);
check("wide pass is a wide angle", passAngle(400, 390, 820, 380, 0, 1) > 45);
check("inside circle detects the ring", insideCircle(820, 380, 820, 380, 150));
check("outside circle misses the ring", !insideCircle(200, 200, 820, 380, 150));
eq("rock hit costs hull", rockHit(76, 15), 61);
eq("rock hit floors at 0", rockHit(5, 15), 0);

// 600 frames: the comet flies, gravity bends it, nothing explodes, nothing NaNs.
const pos = { "x": 400, "y": 390 };
const vel = { "x": 320, "y": -240 };
let finite = true;
for (let i = 0; i < 600; i++) {
  stepBody(pos, vel, 1 / 60);
  if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y) || !Number.isFinite(vel.x) || !Number.isFinite(vel.y)) finite = false;
}
check("600 frames stay finite", finite);
check("600 frames move the comet", pos.x !== 400 || pos.y !== 390);

// ---- world --------------------------------------------------------------------

const world = makeWorld(2701);
eq("world has 36 stars", world.stars.length, 36);
eq("world has 4 rocks", world.rocks.length, 4);
eq("world has 2 flares", world.flares.length, 2);
check("every rock has 5 craters", world.rocks.every((r) => r.craters.length === 5));
const world2 = makeWorld(2701);
eq("same seed draws the same stars", world2.stars[0].x, world.stars[0].x);
eq("same seed draws the same rocks", world2.rocks[1].x, world.rocks[1].x);
const rndA = mulberry32(2701);
const rndB = mulberry32(2701);
eq("mulberry32 is deterministic", rndA(), rndB());

// ---- input --------------------------------------------------------------------

eq("P is portal", keyFor("p"), "portal");
eq("W is wormhole", keyFor("w"), "wormhole");
eq("B is burst", keyFor("b"), "burst");
eq("O is lock", keyFor("o"), "lock");
eq("Q is nothing", keyFor("q"), null);
const drag = freshDrag();
dragStart(drag, 400, 390);
dragMove(drag, 300, 490);
const rel = dragEnd(drag);
eq("drag release keeps the anchor", rel.ax, 400);
eq("drag release keeps the release", rel.rx, 300);
check("affordable verb at exact cost", affordableVerb({ "shards": 10 }, "portal"));
check("unaffordable verb below cost", !affordableVerb({ "shards": 9 }, "portal"));

// ---- dossier proof ------------------------------------------------------------

const lines = ledgerText();
eq("ledger text has 8 lines", lines.length, 8);
check("ledger text names PORTAL CHAIN", lines.some((l) => l.includes("PORTAL CHAIN")));
check("ledger text names the total", lines[7].includes("126,300"));
// The proof lines must carry the full ledger, so the dossier text alone proves the sum.
const proof = PROOF_LINES.join(" ");
for (const row of LEDGER) {
  check("proof names " + row.label,
    proof.includes(row.label + " " + row.value.toLocaleString("en-US")));
}
check("proof names the total", proof.includes("TOTAL 126,300"));
check("proof names portals chained", proof.includes("PORTALS 2/3 CHAINED"));
eq("verb line is the headline", verbLine(), "PORTAL ×2 — TELEPORT AND DOUBLE");
eq("game-over title names the collapse", overTitle(), "GAME OVER — PORTAL COLLAPSED");

// ---- verdict ------------------------------------------------------------------

console.log("sim: " + passed + "/" + total + " passed");
if (passed !== total) {
  console.error("sim: FAILED");
  process.exit(1);
}
