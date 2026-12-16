// Scenes: 512 x 512 layered desktops written under src/scenes as indexed PNG sheets and a scene.json.
// The middle 427 x 240 is always on screen, the rest is bleed for other aspect ratios.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { white, gr3, a4, a2, a3, n4 } from './lib.mjs'
import { range, mod, clamp, mix, random, noise } from './pixels.mjs'
import { SIZE, PHASES, CLOCK, LAMPS, paint, develop, cover, orb, puffs, cloud, streaks, mountains, hill, blades, flowers, tree, tower, window, lit, shimmer, skyLayers, cloudLayer } from './scene-lib.mjs'
import { atlas } from '../scripts/lib/palette.js'
import { encodeIndexedPng } from '../scripts/lib/png.js'

const bump = (x, at, width) => Math.exp(-(((x - at) / width) ** 2))
const scenes = {}

// The keep on its hill, rolling green country and blue mountains
scenes.bastion = () => {
  const back = paint(), front = paint(), glow = paint(), horizon = 300, rnd = random(8)
  mountains(back, 305, [[70, 108, 0.75], [430, 128, 0.78], [0, 80, 0.6], [140, 84, 0.7], [505, 96, 0.7], [352, 84, 0.62]], 61, { snow: 34 })
  mountains(back, 312, [[30, 40, 0.3], [190, 48, 0.28], [310, 40, 0.25], [470, 46, 0.3]], 83, { mat: 'ridge', fade: 0.5 })
  const downs = x => 292 + 9 * Math.sin(x / 47 + 1) + 5 * Math.sin(x / 21)
  hill(back, downs, 15, { light: 0.6, fall: 0.003 })
  for (const i of range(0, 34)) {
    const x = Math.floor(rnd() * SIZE), y = Math.round(downs(x) + rnd() * 6)
    if (Math.abs(x - 256) > 80) tree(back, x, y, 3 + (i % 2), i)
  }

  hill(front, x => 314 - 46 * bump(x, 256, 92) + 3 * Math.sin(x / 18), 21, { light: 0.74, fall: 0.004 })
  // Curtain wall, side towers, then the keep
  front.rect(206, 238, 100, 34, 'stone', (i, j) => 0.66 - i * 0.0022 - (j % 5 === 4 || (i + Math.floor(j / 5) * 5) % 10 === 0 ? 0.1 : 0) - (j === 0 ? 0.2 : 0))
  for (const i of range(0, 100)) if (i % 8 < 5) front.rect(206 + i, 233, 1, 5, 'stone', (_, j) => (j === 0 ? 0.85 : 0.68))
  tower(front, 196, 218, 22, 54)
  tower(front, 294, 218, 22, 54)
  tower(front, 236, 188, 40, 84, 4)
  // Orb on the keep, as on the Bastion icon
  front.rect(255, 173, 2, 9, 'stone', 0.5)
  for (const j of range(-6, 7)) for (const i of range(-6, 7)) if (i * i + j * j < 40) front.set(256 + i, 168 + j, 'gold', 0.62 - (i + j) * 0.07)
  const panes = [[243, 204], [255, 204], [267, 204], [249, 222], [261, 222], [205, 232], [303, 232], [226, 248], [284, 248]]
  for (const [x, y] of panes) {
    window(front, x, y)
    lit(glow, x, y)
  }
  // Gate with a blue door
  for (const j of range(0, 26)) for (const i of range(-9, 10)) {
    const r = Math.hypot(i, Math.min(0, j - 9))
    if (r < 9.5) front.set(256 + i, 246 + j, r > 7 ? 'stone' : 'blue', r > 7 ? 0.9 - (i + 9) * 0.02 : i % 4 === 0 ? 0.25 : 0.68 - i * 0.02)
  }
  hill(front, x => 408 - 56 * bump(x, -30, 130) - 66 * bump(x, 540, 130) + 4 * Math.sin(x / 23), 33, { light: 0.7, fall: 0.0035, tuft: 0.3 })
  // Path winding down from the gate
  for (const y of range(272, SIZE)) {
    const d = y - 272, mid = 256 + Math.sin(d / 34) * (6 + d * 0.22), half = 4 + d * 0.085
    for (const x of range(Math.floor(mid - half), Math.ceil(mid + half))) {
      const e = (x - mid) / half
      if (Math.abs(e) > 0.82 && (x * 7 + y * 3) % 5 < 2) continue
      front.set(x, y, 'path', 0.72 - e * 0.16 - (Math.abs(e) > 0.8 ? 0.25 : 0) + (rnd() - 0.5) * 0.3)
    }
  }
  for (const [i, [x, y, s]] of [[168, 302, 6], [150, 309, 8], [346, 303, 7], [366, 311, 9], [128, 322, 10], [395, 322, 8]].entries()) tree(front, x, y, s, i + 40)
  blades(front, 5, 2600, 290, 512)
  flowers(front, 6, 520, 318, 512, ['gold', 'snow', 'petal'])
  for (const [i, [x, y, s]] of [[62, 372, 13], [452, 366, 15]].entries()) tree(front, x, y, s, i + 70)

  const flags = range(0, 4).map(f => {
    const c = paint(122, 22)
    for (const ox of [10, 108]) {
      c.rect(ox, 2, 1, 20, 'stone', 0.4)
      for (const i of range(1, 13)) {
        const a = i / 2.4 - (f * Math.PI) / 2, sway = Math.round(Math.sin(a) * Math.min(1.4, i / 5))
        for (const j of range(0, 7)) if (i < 11 || j < 2 || j > 4) c.set(ox + i, 3 + j + sway, 'blue', 0.75 - Math.cos(a) * 0.25)
      }
    }
    return c
  })
  const fireflies = range(0, 6).map(f => {
    const c = paint(SIZE, 150), q = random(90)
    for (const i of range(0, 46)) {
      const x = Math.floor(q() * SIZE), y = Math.floor(q() * 146), on = mod(f + i, 6)
      if (on < 4) c.set(x + on, y - (on >> 1), on === 1 || on === 2 ? a4 : gr3)
    }
    return c
  })
  return [
    ...skyLayers(horizon, 11, { moon: { from: [20, 290], to: [330, 290], top: 162 }, sun: { from: [20, 296], to: [420, 296], top: 164 } }),
    cloudLayer('clouds_far', [0.35, 0], c => streaks(c, 41, 90, 215, 0.52)),
    cloudLayer('clouds_near', [0.9, 0], c => {
      for (const [x, y, s] of [[60, 168, 1.5], [330, 146, 1.9], [450, 206, 0.9], [196, 122, 1], [250, 60, 1.6], [90, 40, 1.1]]) cloud(c, x, y, s)
    }),
    { name: 'mountains', phased: true, cells: [back] },
    { name: 'flags', phased: true, cells: flags, x: 196, y: 190, fps: 3 },
    { name: 'castle', phased: true, cells: [front] },
    { name: 'windows', cells: [glow], opacity: LAMPS },
    { name: 'beacon', cells: [0.8, 1, 1.2, 1].map(k => orb(2, 22, () => white, a4, k)), x: 232, y: 144, fps: 1, opacity: LAMPS },
    { name: 'fireflies', cells: fireflies, y: 300, fps: 1.5, opacity: [[4, 1], [5, 0], [20, 0], [21.5, 1]] },
  ]
}

// A lighthouse on its headland above open sea
scenes.lighthouse = () => {
  const horizon = 268, water = paint(), land = paint(), glow = paint(), rnd = random(19)
  mountains(water, horizon, [[40, 20, 0.2], [96, 13, 0.16], [0, 16, 0.2]], 27, { fade: 0.5 })
  // Sea in perspective: waves stretch and spread toward the viewer
  const swell = noise(SIZE, 71, 16, 3), patch = noise(SIZE, 74, 5, 2)
  for (const y of range(horizon, SIZE)) {
    const d = (y - horizon) / (SIZE - horizon), zoom = 0.56 + d * 3.5, row = 260 * Math.log(1 + d * 9)
    for (const x of range(0, SIZE)) {
      const wave = swell(256 + (x - 256) / zoom, row)
      water.set(x, y, 'water', 0.86 - Math.min(0.5, d * 1.5) + (wave - 0.5) * 0.62 + (patch(x, row) - 0.5) * 0.2 + (wave > 0.7 ? 0.22 : 0))
    }
  }

  // Headland: turf over a sheer rock face that steps down to the water
  const strata = noise(SIZE, 92, 10, 4)
  const top = x => 250 - 10 * Math.sin((x - 280) / 70) + 2 * Math.sin(x / 9) + Math.max(0, 300 - x) * 0.55
  const foot = x => 318 + Math.max(0, x - 300) * 0.34 + (strata(x * 2, 9) - 0.5) * 16
  for (const x of range(262, SIZE)) {
    const a = Math.round(top(x)), b = Math.round(foot(x) - Math.max(0, 276 - x) ** 1.5 * 0.5), turf = 7 + Math.round(strata(x * 3, 80) * 12)
    for (const y of range(a, b)) {
      const face = strata(x * 2.2, y * 0.8), crack = strata(x * 4, y * 0.5) > 0.66
      if (y < a + turf) land.set(x, y, 'grass', 0.8 - (y - a) * 0.035 + (face - 0.5) * 0.3)
      else land.set(x, y, 'rock', 0.62 + (face - 0.5) * 1.25 - (y - a) * 0.0022 - (crack ? 0.25 : 0) - (y - a - turf < 3 ? 0.3 : 0))
    }
    for (const j of range(0, 4)) if (strata(x * 5, 200 + j * 9) > 0.36) land.set(x, b + j, 'foam', 0.9 - j * 0.2)
  }
  blades(land, 12, 500, 236, 275)
  // Beach sweeping across the foreground. The surf is a layer of its own
  const shore = x => 362 + 26 * Math.sin((x - 60) / 118) + x * 0.1, grain = noise(SIZE, 55, 20, 3)
  for (const x of range(0, SIZE)) for (const y of range(Math.round(shore(x)), SIZE)) {
    const d = y - shore(x)
    land.set(x, y, 'sand', (d < 7 ? 0.28 : 0.6 + Math.min(0.12, d * 0.002)) + (grain(x, y * 2.4) - 0.5) * 0.5)
  }
  for (const _ of range(0, 130)) {
    const x = Math.floor(rnd() * SIZE), y = Math.floor(mix(390, 508, rnd()))
    if (land.get(x, y) !== 'sand') continue
    land.rect(x, y, 2, 1, 'sand', i => 1 - i * 0.15)
    land.set(x + 1, y + 1, 'sand', 0.1)
  }
  for (const [x, y, w] of [[300, 338, 12], [326, 350, 17], [284, 330, 7], [438, 410, 22], [474, 422, 28], [412, 424, 12], [80, 440, 14], [100, 447, 9]]) {
    const dry = y > 390
    for (const j of range(-w, Math.round(w * 0.4))) for (const i of range(-w, w)) {
      const u = i / w, v = j / (w * 0.8)
      if (v > 0.45 || u * u + v * v > 1 + (strata(x * 5 + i * 5, y * 3 + j * 5) - 0.5) * 0.5) continue
      land.set(x + i, y + j, 'rock', 0.52 - u * 0.4 - v * 0.42 + (strata(x + i * 6, y + j * 6) - 0.5) * 0.6)
    }
    for (const i of range(-w, w)) land.set(x + i, y + Math.round(w * 0.36), dry ? 'sand' : 'foam', dry ? 0.1 : 0.8)
  }
  // Dune grass framing the bottom corners
  hill(land, x => 486 + 60 * bump(x, 256, 150) - 40 * bump(x, 0, 90) - 30 * bump(x, 512, 80), 77, { light: 0.62, fall: 0.006, tuft: 0.4 })
  blades(land, 14, 1600, 440, 512)

  // Keeper's cottage
  land.rect(392, 228, 38, 20, 'sail', (i, j) => 0.8 - i * 0.006 - (j > 17 ? 0.3 : 0))
  for (const j of range(0, 13)) land.rect(400 - j, 216 + j, 22 + j * 2, 1, 'red', i => 0.74 - j * 0.012 - ((i + (j >> 1) * 3) % 6 === 0 || j % 3 === 2 ? 0.2 : 0))
  land.rect(416, 207, 6, 12, 'red', i => 0.5 - i * 0.07)
  land.rect(408, 235, 6, 13, 'blue', i => 0.7 - i * 0.07)

  // Tapering shaft in red and white bands, then gallery, lantern and cap
  const cx = 336, feet = 250, head = 160
  for (const y of range(head, feet)) {
    const t = (y - head) / (feet - head), half = 8 + t * 6, band = Math.floor(t * 5) % 2
    for (const x of range(Math.round(cx - half), Math.round(cx + half))) {
      const u = (x - cx) / half
      land.set(x, y, band ? 'red' : 'sail', band ? 0.62 - u * 0.42 : 0.82 - Math.max(0, u + 0.15) * 0.75)
    }
  }
  land.rect(cx - 16, feet - 3, 32, 5, 'stone', i => 0.85 - i * 0.02)
  land.rect(cx - 13, head - 3, 26, 3, 'stone', (i, j) => (j === 2 ? 0.2 : 0.8) - i * 0.015)
  land.rect(cx - 13, head - 8, 26, 1, 'stone', 0.45)
  for (const i of range(0, 6)) land.rect(cx - 13 + i * 5, head - 8, 1, 5, 'stone', 0.35)
  land.rect(cx - 6, head - 15, 12, 12, 'blue', i => (i % 4 === 0 ? 0 : 0.95 - i * 0.04))
  land.rect(cx - 2, head - 13, 4, 9, 'gold', 0.8)
  for (const j of range(0, 7)) land.rect(cx - 2 - j, head - 22 + j, 4 + j * 2, 1, 'red', i => 0.72 - i * 0.045)
  land.rect(cx - 1, head - 24, 2, 2, 'red', 0.4)
  for (const [x, y, w] of [[397, 235, 6], [419, 235, 6], [cx - 2, 168, 4], [cx - 2, 204, 4], [cx - 2, 226, 4]]) {
    land.rect(x, y, w, 6, 'blue', 0.05)
    lit(glow, x, y, w, 6)
  }

  const boat = paint(34, 34)
  for (const j of range(0, 22)) {
    const w = Math.round(j * 0.55)
    boat.rect(16, 2 + j, w, 1, 'sail', i => 0.6 - i * 0.02)
    boat.rect(15 - Math.round(w * 0.8), 4 + j, Math.round(w * 0.8), 1, 'sail', 0.95)
  }
  boat.rect(15, 0, 1, 27, 'wood', 0.5)
  for (const j of range(0, 5)) boat.rect(4 + j, 27 + j, 26 - j * 2, 1, j === 1 ? 'sail' : 'red', 0.5 - j * 0.06)
  for (const i of range(0, 26)) if (i % 3) boat.set(4 + i, 32, 'foam', 0.8)

  // Lamp beam in twelve positions, brightest when it faces the viewer
  const beam = range(0, 12).map(f => {
    const c = paint(SIZE, 150), turn = (f / 12) * Math.PI * 2, dir = Math.cos(turn), toward = Math.sin(turn), ly = head - 79
    c.each((x, y) => {
      const dx = x + 0.5 - cx, dy = y + 0.5 - ly, d = Math.hypot(dx, dy), flare = 12 + 8 * toward
      if (d < flare && cover((1 - d / flare) * 1.3, x, y)) c.set(x, y, d < 4 ? white : a4)
      if (dx * dir <= 0 || Math.abs(dir) < 0.2 || c.get(x, y)) return
      const far = Math.abs(dx), reach = far / (310 * Math.abs(dir)), half = 3 + far * (0.12 - 0.05 * Math.abs(dir)), edge = Math.abs(dy) / half
      if (edge < 1 && reach < 1 && cover((1 - reach) * (1 - edge * edge) * (0.5 + 0.16 * toward), x, y)) c.set(x, y, reach < 0.25 ? a4 : n4)
    })
    return c
  })
  const surf = [0, 1, 3, 4, 3, 1].map(wash => {
    const c = paint(SIZE, 120)
    for (const x of range(0, SIZE)) for (const [off, thick, v] of [[1, 3, 1], [-8, 2, 0.6], [-19, 1, 0.45]]) {
      if (strata(x * 3, off * 30 + 70) < 0.3) continue
      const y = Math.round(shore(x) + off + wash * (off > 0 ? 1 : 1.5) + (strata(x * 4, 10 + off) - 0.5) * 8)
      for (const j of range(0, thick)) c.set(x, y - j - 310, 'foam', v - j * 0.2)
    }
    return c
  })
  // Glitter under the sun. The layer follows the sun along the horizon
  const glitter = range(0, 4).map(f => {
    const c = paint(90, 100), q = random(31)
    for (const i of range(0, 150)) {
      const t = q(), w = 2 + Math.floor(q() * (3 + t * 7)), x = Math.round(45 + (q() - 0.5) * (14 + t * 52) - w / 2), v = q() * 0.5 + 0.5
      if (mod(i + f, 4) < 3) c.rect(x, Math.floor(t * 98), w, 1, 'glint', v)
    }
    return c
  })
  return [
    ...skyLayers(horizon, 23, { moon: { from: [470, 280], to: [20, 280], top: 160 }, sun: { from: [440, 276], to: [92, 282], top: 162 } }),
    cloudLayer('clouds_far', [-0.3, 0], c => streaks(c, 57, 100, 250, 0.5)),
    cloudLayer('clouds_near', [-0.8, 0], c => {
      for (const [x, y, s] of [[120, 176, 1.7], [30, 220, 0.9], [420, 130, 1.5], [230, 232, 0.7], [270, 84, 1.3], [60, 60, 1.5]]) cloud(c, x, y, s)
    }),
    { name: 'sea', phased: true, cells: [water] },
    { name: 'shimmer', phased: true, cells: shimmer(horizon, 420, 17, 170), y: horizon, fps: 1.25 },
    { name: 'glitter', phased: true, cells: glitter, y: horizon, fps: 2, arc: { rise: 5.75, set: 19.75, from: [395, horizon], to: [47, horizon], top: horizon } },
    { name: 'boat', phased: true, cells: [boat], arc: { rise: 6, set: 20.5, from: [60, 258], to: [222, 258], top: 258 } },
    { name: 'headland', phased: true, cells: [land] },
    { name: 'surf', phased: true, cells: surf, y: 310, fps: 1.5 },
    { name: 'windows', cells: [glow], opacity: LAMPS },
    { name: 'beam', cells: beam, y: 70, fps: 2, opacity: [[5, 1], [6.25, 0], [18.5, 0], [20, 1]] },
  ]
}

// Cherry blossom over a mountain lake
scenes.blossom = () => {
  const horizon = 276, far = paint(), lake = paint(), near = paint(), canopy = paint(), rnd = random(44)
  mountains(far, horizon, [[214, 148, 0.78], [120, 60, 0.5], [320, 62, 0.45]], 137, { snow: 62 })
  mountains(far, horizon, [[20, 40, 0.3], [90, 26, 0.24], [400, 46, 0.3], [490, 40, 0.24]], 149, { mat: 'ridge', fade: 0.5 })

  // Still water: the far shore upside down, broken into rows that sway more toward the viewer
  const ripple = noise(SIZE, 63, 9, 3)
  for (const y of range(horizon, SIZE)) {
    const d = y - horizon, sway = Math.round(Math.sin(y * 1.9) * Math.min(5, d / 18) + (ripple(y * 7, 3) - 0.5) * Math.min(12, d / 8)), sy = horizon - 1 - d
    for (const x of range(0, SIZE)) {
      const sx = clamp(x + sway, 0, SIZE - 1), m = far.get(sx, sy), streak = ripple(x * 0.6, y * 5)
      if (m && streak < 0.62) lake.set(x, y, m, far.light(sx, sy) - 0.16 + (streak - 0.5) * 0.2)
      else lake.set(x, y, 'water', 0.92 - Math.min(0.62, d / 260) + (streak - 0.5) * 0.4)
    }
  }

  // Torii standing in the shallows, and its reflection
  const torii = (c, x, y, flip) => {
    const beam = (i, j, w, h, v) => {
      for (const jj of range(0, h)) {
        const yy = flip ? y + 1 - j - jj : y + j + jj, shift = flip ? Math.round(Math.sin(yy * 1.3)) : 0
        for (const ii of range(0, w)) if (!flip || (yy * 3 + (ii >> 2)) % 7 > 1) c.set(x + i + ii + shift, yy, 'red', v - (ii / w) * 0.24 - (flip ? 0.22 : 0))
      }
    }
    beam(-25, -56, 6, 56, 0.8)
    beam(19, -56, 6, 56, 0.72)
    beam(-32, -44, 64, 5, 0.7)
    beam(-3, -56, 6, 12, 0.6)
    beam(-36, -60, 72, 5, 0.75)
    for (const i of range(0, 10)) {
      beam(-33 - i, -62 - (i >> 2), 2, 6, 0.8)
      beam(31 + i, -62 - (i >> 2), 2, 6, 0.6)
    }
    beam(-32, -63, 64, 3, 0.1)
    if (!flip) for (const q of [-27, 17]) c.rect(x + q, y - 2, 10, 3, 'stone', i => 0.4 - i * 0.02)
  }
  torii(lake, 128, 338, true)
  torii(near, 128, 338, false)
  for (const q of [-22, 22]) near.rect(128 + q - 8, 339, 16, 1, 'foam', 0.6)

  // Knoll on the right with a bank of stones along the waterline
  const bank = x => 512 - 158 / (1 + Math.exp(-(x - 292) / 22)) - Math.max(0, x - 330) * 0.14 + 3 * Math.sin(x / 13)
  hill(near, x => (x < 206 ? SIZE : bank(x)), 201, { light: 0.74, fall: 0.0034 })
  hill(near, x => 452 + x * 0.22 + 4 * Math.sin(x / 17), 207, { light: 0.66, fall: 0.005, tuft: 0.34 })
  for (const _ of range(0, 70)) {
    const x = Math.floor(mix(226, 330, rnd())), y = Math.round(bank(x)) + Math.floor(rnd() * 4), w = 3 + Math.floor(rnd() * 5)
    for (const j of range(-w, w)) for (const i of range(-w, w)) if ((i / w) ** 2 + (j / (w * 0.7)) ** 2 < 1) near.set(x + i, y + j, 'stone', 0.56 - ((i + j * 1.4) / w) * 0.24)
  }
  blades(near, 15, 1900, 340, 512)
  flowers(near, 16, 160, 380, 512, ['petal', 'snow'])
  for (const _ of range(0, 420)) {
    const x = Math.round(400 + (rnd() + rnd() - 1) * 130), y = Math.floor(mix(348, 440, rnd()))
    if (near.get(x, y) === 'grass') near.set(x, y, 'petal', 0.45 + rnd() * 0.5)
  }

  // Trunk and limbs as tapering strokes through a list of points
  const limb = (pts, w0, w1) => {
    for (const k of range(0, pts.length - 1)) {
      const [ax, ay] = pts[k], [bx, by] = pts[k + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2)
      for (const s of range(0, n)) {
        const w = mix(w0, w1, (k + s / n) / (pts.length - 1)), x = mix(ax, bx, s / n), y = mix(ay, by, s / n), R = Math.ceil(w)
        for (const j of range(-R, R + 1)) for (const i of range(-R, R + 1)) {
          if (i * i + j * j > w * w) continue
          const X = Math.round(x + i), Y = Math.round(y + j), bark = (X * 3 + Y * 2 + ((Y >> 2) % 3) * 2) % 7 === 0
          near.set(X, Y, 'wood', 0.5 - (i / Math.max(1, w)) * 0.36 - (bark ? 0.2 : 0))
        }
      }
    }
  }
  limb([[404, 366], [386, 373]], 6, 2)
  limb([[430, 366], [448, 375]], 6, 2)
  limb([[418, 366], [410, 330], [416, 296], [402, 262], [392, 236]], 13, 7)
  limb([[404, 272], [374, 244], [336, 226], [300, 222]], 7, 2)
  limb([[412, 290], [446, 252], [484, 228]], 7, 3)
  limb([[394, 244], [384, 206], [360, 176]], 6, 3)
  limb([[396, 240], [424, 200], [440, 160]], 6, 3)

  // Blossom in clusters, the shaded ones first
  const tuft = (cx, cy, R, gain) => {
    const n = Math.round(R * 0.9)
    const discs = range(0, n).map(i => {
      const a = i * 2.4, q = Math.sqrt((i + 0.5) / n) * R
      return [cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.68, R * (0.2 + rnd() * 0.14)]
    })
    puffs(canopy, discs, 'bloom', { flat: false, gain, rnd, speck: 0.34 })
  }
  const clusters = [[392, 150, 50], [450, 176, 46], [340, 190, 38], [486, 222, 34], [306, 220, 24], [370, 108, 44], [436, 110, 52], [500, 140, 44], [330, 140, 34], [478, 70, 50], [398, 56, 44], [512, 30, 40]]
  for (const [x, y, R] of clusters) tuft(x + 3, y + 9, R, 0.62)
  for (const [x, y, R] of clusters) tuft(x - 3, y - 4, R * 0.82, 1)
  for (const [x, y, R] of [[284, 226, 11], [362, 214, 16], [412, 214, 15], [456, 224, 14]]) tuft(x, y, R, 0.95)

  // Stone lantern on the bank
  const L = 338, B = 366
  const slab = (x, y, w, h, v) => near.rect(x, y, w, h, 'stone', (i, j) => v - (i / w) * 0.32 + (j === 0 ? 0.14 : 0))
  slab(L - 9, B - 4, 18, 5, 0.6)
  slab(L - 3, B - 19, 6, 15, 0.62)
  slab(L - 8, B - 23, 16, 4, 0.66)
  slab(L - 6, B - 33, 12, 10, 0.6)
  near.rect(L - 3, B - 31, 6, 7, 'stone', 0)
  for (const j of range(0, 5)) slab(L - 4 - j * 2, B - 38 + j, 8 + j * 4, 1, 0.74)
  slab(L - 2, B - 42, 4, 4, 0.7)
  const lamp = [0.9, 1, 0.94, 1.06].map((k, f) => {
    const c = paint(64, 64)
    c.each((x, y) => {
      const d = Math.hypot(x - 31.5, y - 31.5)
      if (d < 31 && cover((1 - d / 31) ** 1.6 * 0.5 * k, x, y)) c.set(x, y, d < 15 ? a3 : a2)
    })
    c.rect(29, 28, 6, 7, a3)
    c.rect(30, 29, 4, 5, a4)
    c.rect(31, 30 + (f % 2), 2, 3, white)
    return c
  })

  const petals = (seed, count, big) => {
    const c = paint(), q = random(seed)
    for (const i of range(0, count)) {
      const x = Math.floor(q() * 508), y = Math.floor(q() * 508)
      c.set(x, y, 'petal', 0.95)
      c.set(x + 1, y + (i % 2), 'petal', 0.7)
      if (!big) continue
      c.set(x + (i % 2), y + 1, 'petal', 0.8)
      c.set(x + 2, y + 1, 'petal', 0.35)
    }
    return c
  }
  return [
    ...skyLayers(horizon, 37, { moon: { from: [20, 290], to: [270, 290], top: 162 }, sun: { from: [10, 296], to: [270, 296], top: 162 } }),
    cloudLayer('clouds', [0.45, 0], c => {
      streaks(c, 88, 110, 258, 0.5)
      for (const [x, y, s] of [[40, 150, 1.2], [290, 120, 1.5], [430, 200, 1], [130, 70, 1.4]]) cloud(c, x, y, s)
    }),
    { name: 'mountain', phased: true, cells: [far] },
    { name: 'lake', phased: true, cells: [lake] },
    { name: 'shimmer', phased: true, cells: shimmer(horizon, 430, 29, 130), y: horizon, fps: 1 },
    { name: 'petals_far', phased: true, cells: [petals(3, 44, false)], drift: [-3, 4] },
    { name: 'shore', phased: true, cells: [near] },
    { name: 'canopy', phased: true, cells: [canopy] },
    { name: 'lantern', cells: lamp, x: L - 32, y: B - 60, fps: 2, opacity: LAMPS },
    { name: 'petals_near', phased: true, cells: [petals(5, 26, true)], drift: [-6, 8] },
  ]
}

// A layer sheet has one column per animation frame and, when phased, one row per phase
const out = new URL('../src/scenes/', import.meta.url)
for (const [name, build] of Object.entries(scenes)) {
  const dir = new URL(`${name}/`, out)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const layers = build().map(({ name: layer, cells, phased = false, x = 0, y = 0, fps = 0, ...rest }) => {
    const { w, h } = cells[0], rows = phased ? PHASES.length : 1, width = w * cells.length
    const sheet = new Uint8Array(width * h * rows)
    for (const row of range(0, rows)) for (const [f, cell] of cells.entries()) {
      const px = develop(cell, row)
      for (const j of range(0, h)) sheet.set(px.subarray(j * w, (j + 1) * w), (row * h + j) * width + f * w)
    }
    writeFileSync(new URL(`${layer}.png`, dir), encodeIndexedPng(sheet, width, h * rows, atlas))
    return { name: layer, x, y, w, h, frames: cells.length, fps, phased, ...rest }
  })
  // One line per layer keeps the file easy to tune by hand
  const body = layers.map(l => `    ${JSON.stringify(l)}`).join(',\n')
  writeFileSync(new URL('scene.json', dir), `{\n  "phases": ${JSON.stringify(PHASES)},\n  "clock": ${JSON.stringify(CLOCK)},\n  "layers": [\n${body}\n  ]\n}\n`)
  console.log(`${name}: ${layers.length} layers`)
}
