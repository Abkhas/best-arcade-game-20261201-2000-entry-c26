// physics.js — the slingshot. The comet is dragged back from a planet, released, and
// gravity bends its path. Everything here is pure math: no DOM, no canvas, so the sim
// can step the exact same code the browser runs.

import { clamp } from './config.js';

// Gravity wells. Each planet pulls the comet; the boss pulls hardest.
export const WELLS = [
  { "x": 210, "y": 300, "mass": 900 },
  { "x": 620, "y": 570, "mass": 800 },
  { "x": 1090, "y": 545, "mass": 1000 },
  { "x": 560, "y": 150, "mass": 700 },
  { "x": 1050, "y": 190, "mass": 1600 }
];

// One physics step (dt in seconds). pos/vel are {x, y}. Returns nothing; mutates vel.
export function stepBody(pos, vel, dt) {
  for (const w of WELLS) {
    const dx = w.x - pos.x;
    const dy = w.y - pos.y;
    const d2 = dx * dx + dy * dy;
    const d = Math.sqrt(d2);
    if (d < 24) continue;
    const pull = (w.mass / d2) * dt;
    vel.x += (dx / d) * pull * 60;
    vel.y += (dy / d) * pull * 60;
  }
  pos.x += vel.x * dt;
  pos.y += vel.y * dt;
  vel.x *= 0.998;
  vel.y *= 0.998;
}

// A slingshot launch: drag vector (from release point back to the anchor) becomes velocity.
// The launch is capped so one wild drag cannot teleport the comet off the field.
export function launchVelocity(anchorX, anchorY, releaseX, releaseY) {
  const vx = clamp((anchorX - releaseX) * 3.2, -640, 640);
  const vy = clamp((anchorY - releaseY) * 3.2, -640, 640);
  return { "x": vx, "y": vy };
}

// How close a pass is, in degrees off the perfect line through a portal's centre.
// 0 is dead centre; 10 or less is PERFECT (the portal doubles the multiplier).
export function passAngle(cometX, cometY, portalX, portalY, dirX, dirY) {
  const dx = portalX - cometX;
  const dy = portalY - cometY;
  const len = Math.hypot(dx, dy);
  if (len < 1) return 0;
  const dot = (dx / len) * dirX + (dy / len) * dirY;
  const clamped = dot > 1 ? 1 : dot < -1 ? -1 : dot;
  return Math.acos(clamped) * (180 / Math.PI);
}

// Is the comet inside a circle (portal ring, rock, boss)? Used for collisions.
export function insideCircle(px, py, cx, cy, r) {
  return Math.hypot(px - cx, py - cy) <= r;
}

// A rock hit costs hull. Rocks are light-on-dark and big, so a hit is always readable.
export function rockHit(hull, dmg) {
  return Math.max(0, hull - dmg);
}
