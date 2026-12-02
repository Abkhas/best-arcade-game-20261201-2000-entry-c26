// VOID PORTAL — the hand-in program (Node 22, standard library only).
//
// What it does, in order:
//   1. Copies this repo's game/ and screenshots/ into the output directory.
//   2. Asks the vendored make.fun library to build the dossier from that output.
//   3. Writes the dossier as dossier.json, mode 0644, byte for byte as built.
//
// The scorer runs the same vendored library on what you hand in and requires the
// dossier to match, so this program never edits the dossier — it only writes what
// buildDossier returns. Run it locally with MAKEFUN_OUTPUT_DIR set:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Run it twice into two directories and the two dossier.json files must be identical:
// the dossier is deterministic, and a run that is not byte-identical is a broken run.

import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output directory, fresh: game/ and screenshots/ copied whole, nothing else kept.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps for this bounty (gate.json): the text cap shapes the bytes, the
// rest refuse an entry the scorer would refuse — more than 4 screenshots, one over
// 256 KiB, more than 993 files in game/ or 48 MiB of game files, a path over 1000 bytes.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

let dossier;
try {
  dossier = buildDossier(out, caps);
} catch (err) {
  // buildDossier stops at the first thing it refuses. Its message names the cap or
  // the rule; print it and exit 1 so a bad entry never looks like a good one.
  console.error('main.ts: no dossier.json written: ' + err.message);
  process.exit(1);
}

// Write the bytes as built, then pin the mode: the grader reads dossier.json as 0644.
const dossierPath = join(out, 'dossier.json');
writeFileSync(dossierPath, dossier);
chmodSync(dossierPath, 0o644);
console.log('main.ts: dossier.json written, ' + dossier.length + ' bytes');
