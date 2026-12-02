# VOID PORTAL — Voidsling v27

[![best-arcade-game-20261201-2000](https://make.fun/competitions/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/competitions/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/competitions/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

One sharp verb: **PORTAL**. Open a ring, fly through it, teleport across the field —
and the multiplier doubles for that pass. [P] PORTAL (10 shards) · [W] WORMHOLE
(5 shards) · [B] BURST (10 shards) · [O] ORBIT LOCK (5 shards). Drag back to
slingshot; gravity bends the path.

The final wave: **WAVE 12 OF 12 "PORTAL"** — SCORE 126,300, BEST 131,700, RUNS 64,
LIVES 5, SHARDS 81, HULL 76%, PORTALS 2/3, CHAIN 19,700, ×23, BOSS THE VOID KING
HP 4/9, 0:56. The ledger sums exactly to 126,300; without the portal it would be
106,600. Portals close after 3s — caught inside one, hull −10.

The field is a few large bright things on near-black: a big yellow comet, a bright
cyan portal ring, the Void King as a creature (crown, glowing eyes, claws), and
light-on-dark rocks. No scatter, no flat circles, no giant banner — the headline
is a small label, and the verb reads in ten seconds from the cover alone.

Built with Node 22, standard library only. `node main.ts` copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the vendored
make.fun library. `node game/src/sim.js` runs the headless logic test (114 checks).
