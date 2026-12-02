// render.js — the canvas renderer. It draws exactly what the shot renderer draws,
// from the same config.js constants, so the game you play is the game in the shots.
// Every sprite is painted, never a flat circle: gradient washes, texture, highlights.

import { CARDS, LAYOUT, PALETTE, SAVE, VERBS } from './config.js';

const TAU = Math.PI * 2;

// A soft radial glow: bright at the centre, gone at the edge.
function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(5,7,10,0)");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function text(ctx, s, x, y, size, color, align, bold) {
  ctx.fillStyle = color;
  ctx.font = (bold ? "700 " : "400 ") + size + "px 'DejaVu Sans', sans-serif";
  ctx.textAlign = align || "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y);
}

function num(n) {
  return n.toLocaleString("en-US");
}

// ---- field pieces ------------------------------------------------------------

// A rock: light-on-dark. Bright rim on the lit side, shaded face, craters — never flat.
export function drawRock(ctx, rock) {
  glow(ctx, rock.x, rock.y, rock.r * 1.5, PALETTE.rockFace, 0.25);
  const g = ctx.createRadialGradient(
    rock.x - rock.r * 0.35, rock.y - rock.r * 0.4, rock.r * 0.1,
    rock.x, rock.y, rock.r
  );
  g.addColorStop(0, PALETTE.rockFace);
  g.addColorStop(1, PALETTE.rockDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(rock.x, rock.y, rock.r, 0, TAU);
  ctx.fill();
  // Bright rim, top-left lit.
  ctx.strokeStyle = PALETTE.rockRim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(rock.x, rock.y, rock.r - 1.5, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  // Craters.
  ctx.fillStyle = "rgba(20,26,32,0.85)";
  for (const c of rock.craters) {
    ctx.beginPath();
    ctx.arc(rock.x + c.dx, rock.y + c.dy, c.r, 0, TAU);
    ctx.fill();
  }
  // Highlight glint.
  ctx.fillStyle = "rgba(200,212,220,0.5)";
  ctx.beginPath();
  ctx.arc(rock.x - rock.r * 0.35, rock.y - rock.r * 0.4, rock.r * 0.16, 0, TAU);
  ctx.fill();
}

// The portal ring: a big bright cyan ring with a swirl inside. It reads as a ring,
// never a thin circle: thick band, glow, and inner arcs.
export function drawPortal(ctx, portal) {
  glow(ctx, portal.x, portal.y, portal.r * 1.6, PALETTE.cyan, 0.4);
  ctx.strokeStyle = PALETTE.cyan;
  ctx.lineWidth = portal.thick || 26;
  ctx.beginPath();
  ctx.arc(portal.x, portal.y, portal.r, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.cyanGlow;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(portal.x, portal.y, portal.r, 0, TAU);
  ctx.stroke();
  // Inner swirl: three arcs, so the ring has depth.
  ctx.strokeStyle = "rgba(125,243,255,0.8)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const a0 = i * 2.1 + 0.4;
    ctx.beginPath();
    ctx.arc(portal.x, portal.y, portal.r * 0.62, a0, a0 + 1.1);
    ctx.stroke();
  }
  // Dark heart, so the ring reads as a hole, not a disc.
  ctx.fillStyle = PALETTE.bgDeep;
  ctx.beginPath();
  ctx.arc(portal.x, portal.y, portal.r * 0.45, 0, TAU);
  ctx.fill();
}

// The comet: the BIGGEST in the family. Yellow fireball, glowing core, curved trail.
export function drawComet(ctx, comet, trail) {
  if (trail) {
    ctx.strokeStyle = "rgba(255,157,0,0.55)";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(trail.fromX, trail.fromY);
    ctx.quadraticCurveTo(trail.midX, trail.midY, comet.x, comet.y);
    ctx.stroke();
    // The bright near-comet half of the tail is the SAME curve, not a second
    // curve: the sub-curve from t=0.55 to 1, so the two strokes never fork.
    const t0 = 0.55;
    const sx = (1 - t0) * (1 - t0) * trail.fromX
      + 2 * (1 - t0) * t0 * trail.midX + t0 * t0 * comet.x;
    const sy = (1 - t0) * (1 - t0) * trail.fromY
      + 2 * (1 - t0) * t0 * trail.midY + t0 * t0 * comet.y;
    ctx.strokeStyle = "rgba(255,212,0,0.8)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(
      (1 - t0) * trail.midX + t0 * comet.x, (1 - t0) * trail.midY + t0 * comet.y,
      comet.x, comet.y
    );
    ctx.stroke();
  }
  glow(ctx, comet.x, comet.y, comet.glow, PALETTE.yellowDeep, 0.55);
  const g = ctx.createRadialGradient(
    comet.x - 8, comet.y - 10, 2, comet.x, comet.y, comet.core
  );
  g.addColorStop(0, "#FFF6C8");
  g.addColorStop(0.55, PALETTE.yellow);
  g.addColorStop(1, PALETTE.yellowDeep);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(comet.x, comet.y, comet.core, 0, TAU);
  ctx.fill();
}

// THE VOID KING as a creature: dark body, gold crown spikes, glowing cyan eyes,
// toothy grin, clawed arms. v26 proved the creature reads; v27 keeps it.
export function drawBoss(ctx, boss) {
  const { x, y, r } = boss;
  glow(ctx, x, y, r * 1.7, PALETTE.cyan, 0.16);
  // Claw arms, behind the body.
  ctx.strokeStyle = PALETTE.bossEdge;
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - r * 0.9, y + r * 0.1);
  ctx.quadraticCurveTo(x - r * 1.5, y + r * 0.5, x - r * 1.25, y + r * 0.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + r * 0.9, y + r * 0.1);
  ctx.quadraticCurveTo(x + r * 1.5, y + r * 0.5, x + r * 1.25, y + r * 0.95);
  ctx.stroke();
  // Claws: three gold talons per hand.
  ctx.fillStyle = PALETTE.gold;
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const cx = x + sx * r * 1.25 + (i - 1) * 10;
      const cy = y + r * 0.95 + (i === 1 ? 8 : 0);
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy);
      ctx.lineTo(cx, cy + 16);
      ctx.lineTo(cx + 6, cy);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Body: dark, graded, never flat — lifted just enough to read as a solid
  // form against the near-black field at thumbnail scale.
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, "#2A3540");
  g.addColorStop(1, PALETTE.bossBody);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.bossEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r - 1.5, 0, TAU);
  ctx.stroke();
  // Crown: five gold spikes.
  ctx.fillStyle = PALETTE.gold;
  for (let i = -2; i <= 2; i++) {
    const bx = x + i * r * 0.34;
    const by = y - r * 0.82 - Math.abs(i) * -6;
    const h = r * (0.42 - Math.abs(i) * 0.06);
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + 8);
    ctx.lineTo(bx, by - h);
    ctx.lineTo(bx + 13, by + 8);
    ctx.closePath();
    ctx.fill();
  }
  // Eyes: glowing cyan, with white glints. Big enough to read at thumbnail scale.
  for (const sx of [-1, 1]) {
    const ex = x + sx * r * 0.36;
    const ey = y - r * 0.18;
    glow(ctx, ex, ey, r * 0.3, PALETTE.bossEye, 0.7);
    ctx.fillStyle = PALETTE.bossEye;
    ctx.beginPath();
    ctx.ellipse(ex, ey, r * 0.17, r * 0.21, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(ex - 4, ey - 6, 4, 0, TAU);
    ctx.fill();
  }
  // Toothy grin.
  ctx.fillStyle = PALETTE.bossTooth;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.5, y + r * 0.28);
  ctx.quadraticCurveTo(x, y + r * 0.62, x + r * 0.5, y + r * 0.28);
  ctx.quadraticCurveTo(x, y + r * 0.48, x - r * 0.5, y + r * 0.28);
  ctx.fill();
  ctx.fillStyle = PALETTE.bossBody;
  for (let i = 0; i < 5; i++) {
    const tx = x - r * 0.4 + i * r * 0.2;
    ctx.beginPath();
    ctx.moveTo(tx - 7, y + r * 0.3);
    ctx.lineTo(tx, y + r * 0.46);
    ctx.lineTo(tx + 7, y + r * 0.3);
    ctx.closePath();
    ctx.fill();
  }
}

// A flare streak: bright line with a small label beside it, never over the streak.
// The moment shot hides the label, because its burst rays cross it.
function drawFlare(ctx, f, showLabel = true) {
  const g = ctx.createLinearGradient(f.x1, f.y1, f.x2, f.y2);
  g.addColorStop(0, "rgba(255,90,78,0)");
  g.addColorStop(1, PALETTE.red);
  ctx.strokeStyle = g;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(f.x1, f.y1);
  ctx.lineTo(f.x2, f.y2);
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(f.x2, f.y2, 6, 0, TAU);
  ctx.fill();
  if (showLabel) text(ctx, "FLARE 5s", f.labelX, f.labelY, 18, PALETTE.red, "left", true);
}

// ---- HUD ---------------------------------------------------------------------

// One hierarchy, big key numbers, few stats. The score is the biggest thing on screen;
// the headline is a SMALL label, never a banner (the v26 lesson).
export function drawHud(ctx, save) {
  // Top band.
  text(ctx, "SCORE", 48, 26, 15, PALETTE.dim, "left", true);
  text(ctx, num(save.score), 48, 66, 46, PALETTE.gold, "left", true);
  text(ctx, VERBS.headline, 640, 42, 22, PALETTE.cyan, "center", true);
  text(ctx, "WAVE " + save.wave + " OF " + save.waveTotal, 1232, 32, 22, PALETTE.white, "right", true);
  const timerText = typeof save.timer === "number"
    ? "0:" + String(Math.max(0, Math.ceil(save.timer))).padStart(2, "0")
    : save.timer;
  text(ctx, timerText, 1232, 64, 30, PALETTE.white, "right", true);
  // Bottom band: one row, one hierarchy.
  const y = 692;
  text(ctx, "LIVES " + save.lives, 48, y, 26, PALETTE.white, "left", true);
  text(ctx, "SHARDS " + save.shards, 210, y, 26, PALETTE.white, "left", true);
  text(ctx, "HULL " + save.hull + "%", 400, y, 26, PALETTE.white, "left", true);
  text(ctx, "PORTALS " + save.portals + "/" + save.portalsMax, 575, y, 26, PALETTE.white, "left", true);
  text(ctx, "CHAIN " + num(save.chain), 800, y, 26, PALETTE.gold, "left", true);
  text(ctx, "×" + save.mult, 1015, y, 30, PALETTE.gold, "left", true);
  // Boss pips: filled gold for HP left, dim for HP lost.
  text(ctx, "BOSS", 1092, y, 26, PALETTE.white, "left", true);
  for (let i = 0; i < save.bossMax; i++) {
    ctx.fillStyle = i < save.bossHp ? PALETTE.gold : "#33424E";
    ctx.fillRect(1168 + i * 11, y - 18, 8, 18);
  }
}

// ---- shots -------------------------------------------------------------------

function paintField(ctx, world, layout, showLabels = true) {
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.h);
  // Two faint nebula washes, so the black has depth but never noise.
  glow(ctx, 300, 200, 340, "#0A2530", 0.5);
  glow(ctx, 1000, 520, 360, "#0A1E2A", 0.45);
  for (const s of world.stars) {
    ctx.globalAlpha = s.tw;
    ctx.fillStyle = PALETTE.white;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const rock of world.rocks) drawRock(ctx, rock);
  for (const f of world.flares) drawFlare(ctx, f, showLabels);
}

export function renderCover(ctx, world) {
  const c = LAYOUT.cover;
  paintField(ctx, world, c);
  drawPortal(ctx, c.portal);
  drawComet(ctx, c.comet, c.trail);
  drawBoss(ctx, c.boss);
  text(ctx, VERBS.portalHint, c.collapseLabel.x, c.collapseLabel.y, 20, PALETTE.cyan, "center", true);
  drawHud(ctx, SAVE);
}

// The live play screen: the same field, but the comet and the portal are live.
export function renderPlay(ctx, world, live, cometPos, portalLive, bossHp) {
  const c = LAYOUT.cover;
  paintField(ctx, world, c);
  if (portalLive) drawPortal(ctx, portalLive);
  drawComet(ctx, { "x": cometPos.x, "y": cometPos.y, "core": c.comet.core, "glow": c.comet.glow }, null);
  drawBoss(ctx, { "x": c.boss.x, "y": c.boss.y, "r": c.boss.r });
  const hudState = {
    "score": live.score,
    "wave": live.wave,
    "waveTotal": live.waveTotal,
    "timer": live.timer,
    "lives": live.lives,
    "shards": live.shards,
    "hull": live.hull,
    "portals": live.portals,
    "portalsMax": live.portalsMax,
    "chain": live.chain,
    "mult": live.mult,
    "bossHp": bossHp,
    "bossMax": live.bossMax
  };
  drawHud(ctx, hudState);
}

export function renderMoment(ctx, world) {
  const m = LAYOUT.moment;
  paintField(ctx, world, m, false);
  // Burst rays around the ring.
  for (let i = 0; i < m.burstRays; i++) {
    const a = (i / m.burstRays) * TAU;
    ctx.strokeStyle = "rgba(0,229,255,0.5)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(m.portal.x + Math.cos(a) * (m.portal.r + 14), m.portal.y + Math.sin(a) * (m.portal.r + 14));
    ctx.lineTo(m.portal.x + Math.cos(a) * (m.portal.r + 62), m.portal.y + Math.sin(a) * (m.portal.r + 62));
    ctx.stroke();
  }
  drawPortal(ctx, m.portal);
  drawComet(ctx, m.comet, null);
  drawBoss(ctx, m.boss);
  // Gold coins along a jittered arc, never a neat necklace.
  const rnd = (n) => {
    let s = m.coinSeed;
    const out = [];
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      out.push(s / 2147483647);
    }
    return out;
  };
  const j = rnd(m.coins);
  for (let i = 0; i < m.coins; i++) {
    const a = Math.PI * (0.15 + (i / m.coins) * 0.7);
    const rr = 210 + (j[i] - 0.5) * 46;
    const cx = m.portal.x + Math.cos(a) * rr;
    const cy = m.portal.y - Math.sin(a) * rr * 0.7;
    glow(ctx, cx, cy, 16, PALETTE.gold, 0.5);
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, TAU);
    ctx.fill();
  }
  text(ctx, VERBS.moment, 640, m.labelY, 34, PALETTE.gold, "center", true);
  drawHud(ctx, SAVE);
}

export function renderPick(ctx, world) {
  paintField(ctx, world, LAYOUT.cover);
  ctx.fillStyle = "rgba(3,4,5,0.72)";
  ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.h);
  text(ctx, "CHOOSE A PORTAL UPGRADE", 640, LAYOUT.pick.headerY, 24, PALETTE.white, "center", true);
  for (let i = 0; i < CARDS.length; i++) {
    const card = CARDS[i];
    const x = LAYOUT.pick.cardX[i] - LAYOUT.pick.cardW / 2;
    const y = LAYOUT.pick.cardsY;
    const w = LAYOUT.pick.cardW;
    const h = LAYOUT.pick.cardH;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    // Portal glyph, centred on the card: a cyan ring with a gold comet dot
    // inside, so the glyph reads as the verb, not a plain circle.
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 70, 34, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(x + w / 2 - 8, y + 78, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#FFF6C8";
    ctx.beginPath();
    ctx.arc(x + w / 2 - 11, y + 75, 3, 0, TAU);
    ctx.fill();
    text(ctx, card.name, x + w / 2, y + 158, 28, PALETTE.white, "center", true);
    text(ctx, card.cost + " SHARDS", x + w / 2, y + 205, 26, PALETTE.gold, "center", true);
    // Effect, wrapped to three lines.
    const words = card.effect.split(" ");
    const lines = ["", "", ""];
    let li = 0;
    for (const word of words) {
      if ((lines[li] + " " + word).trim().length > 24 && li < 2) li++;
      lines[li] = (lines[li] + " " + word).trim();
    }
    for (let k = 0; k < 3; k++) {
      if (lines[k]) text(ctx, lines[k], x + w / 2, y + 252 + k * 30, 19, PALETTE.dim, "center", false);
    }
    text(ctx, "[P] PICK", x + w / 2, y + h - 28, 20, PALETTE.cyan, "center", true);
  }
  // Set bonus with gold diamond ornaments.
  const by = LAYOUT.pick.bonusY;
  text(ctx, VERBS.setBonus, 640, by, 26, PALETTE.gold, "center", true);
  for (const sx of [-1, 1]) {
    ctx.fillStyle = PALETTE.gold;
    ctx.save();
    ctx.translate(640 + sx * 360, by - 8);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }
  drawHud(ctx, SAVE);
}

export function renderOver(ctx, world, save, ledger, withoutPortal) {
  paintField(ctx, world, LAYOUT.cover);
  ctx.fillStyle = "rgba(3,4,5,0.78)";
  ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.h);
  const p = LAYOUT.over.panel;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.strokeRect(p.x, p.y, p.w, p.h);
  text(ctx, VERBS.gameOver, 640, p.y + 68, 34, PALETTE.gold, "center", true);
  text(ctx, "FINAL SCORE", 640, p.y + 112, 18, PALETTE.dim, "center", true);
  text(ctx, num(save.score), 640, p.y + 158, 54, PALETTE.gold, "center", true);
  let y = LAYOUT.over.ledgerY;
  for (const row of ledger) {
    text(ctx, row.label, 330, y, 22, PALETTE.white, "left", false);
    text(ctx, num(row.value), 950, y, 22, PALETTE.white, "right", true);
    y += LAYOUT.over.ledgerRow;
  }
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(330, y + 6);
  ctx.lineTo(950, y + 6);
  ctx.stroke();
  text(ctx, "WITHOUT PORTAL: " + num(withoutPortal), 640, LAYOUT.over.withoutY, 28, PALETTE.cyan, "center", true);
  text(ctx, "PORTALS " + save.portals + "/" + save.portalsMax + " CHAINED", 640, LAYOUT.over.chainedY, 22, PALETTE.dim, "center", false);
}
