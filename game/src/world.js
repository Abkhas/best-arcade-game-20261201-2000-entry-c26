// world.js — the field, generated from one seed. The same seed draws the same field in
// the browser and in the shot renderer, so the game you play is the game in the shots.

import { LAYOUT, mulberry32 } from './config.js';

// Stars: a handful only (36), small and dim, so the field stays bold, not scattered.
export function makeStars(seed, count) {
  const rnd = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      "x": 60 + rnd() * 1160,
      "y": 90 + rnd() * 540,
      "r": 1 + rnd() * 1.8,
      "tw": 0.35 + rnd() * 0.65
    });
  }
  return stars;
}

// Rocks: few, LARGE, light-on-dark. Each rock gets crater seeds so no rock is a flat disc.
// `list` lets the moment shot move one rock clear of its label; same seed, same craters.
export function makeRocks(seed, list) {
  const rnd = mulberry32(seed + 101);
  return (list ?? LAYOUT.cover.rocks).map((rock, i) => {
    const craters = [];
    for (let c = 0; c < 5; c++) {
      craters.push({
        "dx": (rnd() - 0.5) * rock.r * 1.1,
        "dy": (rnd() - 0.5) * rock.r * 1.1,
        "r": rock.r * (0.12 + rnd() * 0.16)
      });
    }
    return { "id": i, "x": rock.x, "y": rock.y, "r": rock.r, "craters": craters };
  });
}

// Flares: two incoming streaks with a 5s warning. They are the second threat.
export function makeFlares() {
  return LAYOUT.cover.flares.map((f, i) => ({
    "id": i,
    "x1": f.x1,
    "y1": f.y1,
    "x2": f.x2,
    "y2": f.y2,
    "labelX": f.labelX,
    "labelY": f.labelY,
    "warn": 5
  }));
}

// The whole field for a shot or a run: stars, rocks, flares, one seed.
// The moment shot passes LAYOUT.moment.rocks so rock D clears the moment label.
export function makeWorld(seed, rocks) {
  return {
    "stars": makeStars(seed, LAYOUT.cover.stars),
    "rocks": makeRocks(seed, rocks),
    "flares": makeFlares()
  };
}
