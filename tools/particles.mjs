// Particle and effect sprites with colour and alpha only, written under src/sprites/<group>/
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, p1, p2, p3, p4, n1, n2, n3, n4, n5 } from './lib.mjs'
import { range, clamp, random } from './pixels.mjs'
import { N, TAU, soft, field, section, sprite, drawn, writeSprites } from './sprite-lib.mjs'

const [t1, t2, t3, t4] = ramps.teal
const heat = [r1, r2, r3, a2, a3, a4, white], cold = [b1, b2, b3, b4, b5, b6, white], fel = [gr1, gr2, gr3, gr4, white]
const violet = [p1, p1, p2, p3, p4, white]

section('fire')
{
  // Noise scrolls up by whole tiles, which is what makes the loops close
  const flame = (seed, ramp, { wide = 0.62, tall = 0.95, rough = 1.3, bend = 0.9 } = {}) => {
    const n = field(seed, [5, 3], 3), sway = field(seed + 1, [2, 2], 1)
    return (u, v, t, x, y) => {
      const up = (1 - v) / 2 / tall
      if (up > 1) return null
      const lean = (sway(5, y + t * N) - 0.5) * up * bend, w = wide * Math.sqrt(clamp(up * 9 + 0.25, 0, 1)) * (1 - up) ** 0.75
      const i = 1 - Math.abs(u + lean) / Math.max(0.02, w) + (n(x, y + t * N) - 0.5) * rough * (0.25 + up) - up * 0.25
      return [ramp, 0.1 + i * 0.95, i * 3 * clamp((1 - up) * 6, 0, 1)]
    }
  }
  const loop = { frames: 8, fps: 12, blend: 'add', anchor: 'bottom' }
  sprite('flame', loop, flame(301, heat))
  sprite('flame_wide', loop, flame(303, heat, { wide: 0.9, tall: 0.7, rough: 1.6 }))
  sprite('flame_torch', loop, flame(305, heat, { wide: 0.3, tall: 0.72, rough: 0.9 }))
  sprite('flame_candle', loop, flame(307, [r2, a2, a3, a4, white], { wide: 0.13, tall: 0.42, rough: 0.3, bend: 0.2 }))
  sprite('flame_blue', loop, flame(309, cold))
  sprite('flame_green', loop, flame(311, fel))
  const n = field(313, 4, 3)
  sprite('fireball', { frames: 8, fps: 12, blend: 'add' }, (u, v, t, x, y) => {
    const d = Math.hypot(u, v), i = 1.05 - d * 1.35 + (n(x + t * N, y + t * N) - 0.5) * 1.1 * d
    return [heat, 0.1 + i, i * 2.6 * soft(d * 1.02)]
  })
  const burst = field(315, 5, 4)
  sprite('explosion', { frames: 12, fps: 15, loop: false }, (u, v, t, x, y) => {
    const d = Math.hypot(u, v), r = 0.36 + 0.62 * (1 - (1 - t) ** 3), k = burst(x, y)
    const i = 1 - d / r + (k - 0.5) * 0.9
    if (i <= 0) return null
    const hot = clamp(1.02 - t * 1.7 + i * 0.5, 0, 1), fade = clamp((1.2 - t) * 2.6 - (1 - k) * t * 1.1, 0, 1)
    return hot > 0.3 ? [heat, hot + i * 0.25 - 0.1, i * 5 * fade * soft(d - 0.1)] : [[ink, g1, g2, g3], 0.35 + i * 0.5 - (u + v) * 0.3, i * 3 * fade * soft(d - 0.1)]
  })
  const motes = range(0, 16).map(i => {
    const q = random(317 + i)
    return { x: 8 + q() * 48, y: q() * N, sway: 2 + q() * 5, phase: q() }
  })
  drawn('embers', { frames: 8, fps: 8, blend: 'add' }, (pen, _, t) => {
    for (const { x, y, sway, phase } of motes) {
      const life = (t + phase) % 1, px = Math.round(x + Math.sin((life + phase) * TAU) * sway), py = Math.round(58 - life * 52 - (y % 6))
      pen.set(px, py, life < 0.35 ? a4 : life < 0.7 ? a2 : r2, Math.sin(life * Math.PI) * 1.2)
      if (life < 0.5) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pen.set(px + dx, py + dy, a2, 0.3)
    }
  })
}

section('smoke')
{
  // A puff billows out, then breaks up where its noise is thin
  const puff = (seed, ramp, { most = 0.85, light = 0.5, dense = 1.2 } = {}) => {
    const n = field(seed, 4, 4)
    const body = (u, v, t, x, y) => 1 - Math.hypot(u, v) / (0.34 + t * 0.5) + (n(x - t * 6, y + t * 10) - 0.5) * 1.25
    return (u, v, t, x, y) => {
      const i = body(u, v, t, x, y), slope = body(u + 0.1, v + 0.1, t, x + 3, y + 3) - body(u - 0.1, v - 0.1, t, x - 3, y - 3)
      return [ramp, light + slope * 0.4 + i * 0.1, clamp(i * dense * 2, 0, 1) * most * (1 - t) ** 0.7 * clamp(t * 6 + 0.5, 0, 1) * soft((Math.hypot(u, v) - 0.7) * 3.4)]
    }
  }
  const life = { frames: 8, fps: 8, loop: false }
  sprite('smoke_white', life, puff(331, [g3, g4, g5, g6, white]))
  sprite('smoke_grey', life, puff(333, [g1, g2, g3, g4, g5]))
  sprite('smoke_black', life, puff(335, [ink, ink, g1, g2], { most: 0.95 }))
  sprite('smoke_toxic', life, puff(337, [gr1, gr2, gr3, gr4], { most: 0.75 }))
  sprite('smoke_magic', life, puff(339, [p1, p2, p3, p4], { most: 0.75 }))
  sprite('steam', life, puff(341, [g5, g6, white], { most: 0.45, light: 0.7, dense: 0.7 }))
  sprite('dust', life, puff(343, [n2, n3, n4, n5], { most: 0.6, dense: 0.8 }))
  const n = field(345, [3, 2], 3), drift = field(346, [1, 2], 1)
  sprite('smoke_column', { frames: 8, fps: 8, anchor: 'bottom' }, (u, v, t, x, y) => {
    const up = (1 - v) / 2, c = (drift(3, y + t * N) - 0.5) * up * 1.1, w = 0.12 + up * 0.5
    const i = 1 - Math.abs(u - c) / w + (n(x, y + t * N) - 0.5) * 1.3
    return [[g1, g2, g3, g4, g5], 0.45 + up * 0.3 - (u - c) * 0.6, i * 0.8 * clamp((1 - up) * 2.2, 0, 1) * soft((Math.abs(u) - 0.8) * 5)]
  })
}

section('light')
{
  const glow = (ramp, core = 0.12) => (u, v) => {
    const d = Math.hypot(u, v)
    return [ramp, 1 - d * 1.15 + core, (1 - Math.min(1, d)) ** 2 * 1.1]
  }
  const add = { blend: 'add' }
  sprite('glow_white', add, glow([g5, g6, white]))
  sprite('glow_warm', add, glow([a1, a2, a3, a4, white]))
  sprite('glow_cool', add, glow([b2, b3, b4, b5, b6, white]))
  sprite('glow_red', add, glow([r1, r2, r3, a4]))
  sprite('glow_green', add, glow([gr1, gr2, gr3, gr4, white]))
  sprite('glow_violet', add, glow([p1, p2, p3, p4, white]))
  sprite('halo', add, (u, v) => {
    const d = Math.hypot(u, v), ring = soft(Math.abs(d - 0.74) / 0.18)
    return [[r3, a3, a4, white, b5, b4], clamp((0.9 - d) / 0.32, 0, 1), ring * 0.55]
  })
  const beam = (a, b, k) => Math.exp(-Math.abs(a) * k) * Math.max(0, 1 - Math.abs(b)) ** 2
  sprite('flare_star', add, (u, v) => {
    const d = Math.hypot(u, v), i = beam(u, v, 26) + beam(v, u, 26) + 0.5 * (beam((u + v) * 0.7, (u - v) * 0.9, 30) + beam((u - v) * 0.7, (u + v) * 0.9, 30)) + soft(d * 3.2)
    return [[b4, b5, b6, white], i * 1.4, i * 1.15 * soft((d - 0.86) * 7)]
  })
  sprite('flare_streak', add, (u, v) => {
    const i = beam(v, u, 18) + soft(Math.hypot(u * 2.6, v * 5)) * 0.6
    return [[b3, b4, b5, white], i * 1.3, i]
  })
  // The ghosts a camera lens leaves in a line through the sun, as variants
  const ghosts = [[b4, 0.75, 0], [gr3, 0.5, 6], [p3, 0.62, 6], [a3, 0.34, 0]]
  sprite('flare_ghost', { frames: 4, ...add }, (u, v, t, x, y, f) => {
    const [c, r, sides] = ghosts[f], a = Math.atan2(v, u), d = Math.hypot(u, v) * (sides ? Math.cos(((a / TAU * sides + 100.5) % 1 - 0.5) * TAU / sides) / Math.cos(Math.PI / sides) : 1) / r
    return d < 1 ? [[c], 0, 0.14 + (d > 0.86 ? 0.22 : d * 0.12)] : null
  })
  sprite('light_cone', add, (u, v, t, x, y) => {
    const down = (v + 1) / 2, w = 0.08 + down * 0.8
    return [[a3, a4, white], 0.9 - down, soft(Math.abs(u) / w) * (1 - down) ** 1.2 * 0.8 * clamp(down * 12, 0, 1)]
  })
  const bars = field(361, [9, 1], 2)
  sprite('light_shafts', add, (u, v, t, x, y) => {
    const down = (v + 1) / 2, s = x - y * 0.45, i = clamp((bars(s * 0.8, 0) - 0.42) * 3, 0, 1)
    return [[a4, n5, white], i, i * 0.5 * (1 - down) ** 0.8 * clamp(down * 7, 0, 1) * soft((Math.abs(u) - 0.5) * 2)]
  })
  sprite('spark', add, (u, v) => {
    const i = soft(Math.hypot(u * 1.3, v * 14)) + soft(Math.hypot((u - 0.35) * 5, v * 9)) * 0.7
    return [[r2, a2, a3, a4, white], i * 1.2, i * 1.4]
  })
  const rays = range(0, 26).map(i => {
    const q = random(363 + i * 7)
    return { a: q() * TAU, speed: 0.45 + q() * 0.55, len: 2 + q() * 4 }
  })
  drawn('sparks_burst', { frames: 8, fps: 15, loop: false, ...add }, (pen, _, t) => {
    for (const { a, speed, len } of rays) {
      const reach = speed * 29 * (1 - (1 - t) ** 2) + 1
      for (const k of range(0, Math.ceil(len))) {
        const d = Math.max(0, reach - k), x = 32 + Math.cos(a) * d, y = 32 + Math.sin(a) * d * 0.9 + t * t * 8
        pen.set(Math.round(x), Math.round(y), t < 0.3 ? white : k === 0 ? a4 : t < 0.7 ? a3 : a2, (1 - k / len) * clamp((1.15 - t) * 1.6, 0, 1))
      }
    }
    if (t < 0.4) for (const y of range(22, 43)) for (const x of range(22, 43)) pen.set(x, y, t < 0.2 ? white : a4, soft(Math.hypot(x - 32, y - 32) / (10 - t * 18)) * 1.2)
  })
  sprite('sparkle', { frames: 8, fps: 12, ...add }, (u, v, t) => {
    const k = 0.15 + Math.sin(t * Math.PI) ** 2 * 0.8, d = Math.hypot(u, v)
    const i = beam(u / k, v / k, 9) + beam(v / k, u / k, 9) + soft(d / k * 2.6)
    return [[a3, a4, white], i * 1.3, i * 1.1 * soft((d - 0.86) * 7)]
  })
  sprite('firefly', { frames: 8, fps: 6, ...add }, (u, v, t) => {
    const d = Math.hypot(u, v), k = 0.35 + 0.65 * Math.sin(t * Math.PI) ** 2
    return [[gr3, gr4, a4, white], 1 - d * 2.6, (soft(d * 5) * 1.2 + soft(d * 1.7) * 0.45) * k]
  })
  // An arc between the left and right edges, so a chain of them joins up
  const jag = range(0, 6).map(f => field(371 + f, [6, 1], 3))
  sprite('electric_arc', { frames: 6, fps: 15, ...add, anchor: 'horizon' }, (u, v, t, x, y, f) => {
    const c = (jag[f](x, 0) - 0.5) * 0.9 * Math.sin(((x + 0.5) / N) * Math.PI), d = Math.abs(v - c)
    const i = Math.exp(-d * 22) + Math.exp(-d * 5) * 0.28
    return [[p2, b4, b5, white], i * 1.2, i * 1.25 * soft((Math.abs(v) - 0.75) * 4.5)]
  })
}

section('magic')
{
  const swirl = (u, v, t, arms, twist) => Math.sin(Math.atan2(v, u) * arms + Math.log(Math.hypot(u, v) + 0.05) * twist + t * TAU) * 0.5 + 0.5
  // A dark core, a thin ring of bent light and a disc of matter falling in
  sprite('black_hole', { frames: 8, fps: 10 }, (u, v, t) => {
    const d = Math.hypot(u, v), e = Math.hypot(u, v * 1.12)
    if (d < 0.27) return [[ink], 0, 1]
    if (d < 0.33) return [[a4, white], swirl(u, v, t, 2, 5), 1]
    const arm = swirl(u, v, t, 2, 5), fall = soft((e - 0.33) / 0.64), i = fall * (0.35 + arm * 0.85)
    return [[ink, p1, p2, r3, a3, a4, white], i * 1.05, clamp(fall * (0.55 + arm) * 1.5, 0, 1)]
  })
  sprite('portal', { frames: 8, fps: 10 }, (u, v, t) => {
    const d = Math.hypot(u * 1.45, v * 1.04)
    if (d > 1) return null
    const arm = swirl(u * 1.45, v, t, 3, 4), rim = soft(Math.abs(d - 0.86) / 0.14)
    return [[p1, b1, b2, t3, t4, white], 0.1 + arm * 0.4 * d + rim * 0.7, Math.max(rim, d < 0.86 ? 0.95 : 0)]
  })
  const n = field(391, 4, 3)
  sprite('energy_orb', { frames: 8, fps: 12, blend: 'add' }, (u, v, t, x, y) => {
    const d = Math.hypot(u, v), vein = Math.exp(-Math.abs(n(x + t * N, y) + n(x, y - t * N) - 1) * 14)
    const i = soft(d * 2.4) + (d < 0.72 ? vein * 0.6 + 0.12 : 0) + soft(Math.abs(d - 0.7) / 0.12) * 0.55 + soft(d) * 0.2
    return [cold, i, i]
  })
  sprite('shockwave', { frames: 8, fps: 15, loop: false, blend: 'add' }, (u, v, t) => {
    const r = 0.1 + t * 0.8, d = Math.hypot(u, v), i = d < r ? soft((r - d) / (0.1 + t * 0.25)) : soft((d - r) / 0.06)
    return [[b3, b4, b5, white], i, i * (1 - t) ** 0.8]
  })
  sprite('shield', { blend: 'add' }, (u, v, t, x, y) => {
    const d = Math.hypot(u, v) / 0.94
    if (d > 1) return null
    const hex = Math.abs(Math.sin(x * 0.55) * Math.sin(y * 0.48 + (Math.floor(x / 6) % 2) * 1.57)) < 0.12 ? 0.16 : 0
    return [[b3, b4, b5, white], d ** 4 + soft(Math.hypot(u + 0.4, v + 0.45) * 3) * 0.8, d ** 5 * 0.85 + 0.05 + hex * d + soft(Math.hypot(u + 0.4, v + 0.45) * 3) * 0.6]
  })
  // A drawn circle to lay flat on the ground
  sprite('rune_circle', { blend: 'add' }, (u, v) => {
    const d = Math.hypot(u, v), a = Math.atan2(v, u), on = (r, w) => Math.abs(d - r) < w
    // Two squares set across each other
    const star = range(0, 8).some(s => Math.abs(u * Math.cos((s / 8) * TAU) + v * Math.sin((s / 8) * TAU) - 0.455) < 0.018 && d < 0.64)
    const marks = d > 0.7 && d < 0.84 && Math.sin(a * 24) * Math.sin(a * 7 + 1) > 0.25
    const i = on(0.92, 0.022) || on(0.65, 0.018) || star || marks ? 1 : 0
    return [[p2, p3, p4], i ? 0.8 : 0.2, i ? 0.95 : soft(Math.abs(d - 0.78) / 0.24) * 0.3 * soft((d - 0.95) * 20)]
  })
  const orbit = range(0, 14).map(i => i / 14)
  drawn('stardust', { frames: 8, fps: 10, blend: 'add' }, (pen, _, t) => {
    for (const [i, o] of orbit.entries()) {
      const a = (o + t / 14 * 2) * TAU * 2, r = 5 + ((i * 11) % 23), x = Math.round(32 + Math.cos(a) * r), y = Math.round(32 + Math.sin(a) * r), k = Math.sin((t + o * 3) * TAU) * 0.5 + 0.5
      pen.set(x, y, white, 0.3 + k * 0.7)
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pen.set(x + dx, y + dy, [p4, b5, a4][i % 3], k * 0.6)
    }
  })
}

section('water')
{
  const drops = range(0, 34).map(i => {
    const q = random(401 + i * 3)
    return { x: (q() - 0.5) * 60, up: 22 + q() * 32, size: q() }
  })
  drawn('splash', { frames: 8, fps: 14, loop: false, anchor: 'bottom' }, (pen, _, t) => {
    for (const { x, up, size } of drops) {
      const s = t + 0.06, px = Math.round(32 + x * s), py = Math.round(62 - up * 4 * s * (1.05 - s))
      const c = size > 0.6 ? white : b6, a = clamp((1.2 - t) * 2, 0, 1)
      pen.set(px, py, c, a)
      pen.set(px, py + 1, b5, a * 0.8)
      if (size > 0.35) pen.set(px + 1, py + 1, b4, a * 0.8)
      if (t < 0.45) for (const k of range(2, 5)) pen.set(px, py + k, b5, a * (0.6 - k * 0.1))
    }
    for (const x of range(4, 60)) if (Math.abs(x - 32) < 8 + t * 20) pen.set(x, 62, x % 3 ? b5 : white, (1 - t) * 0.8)
  })
  sprite('ripple', { frames: 8, fps: 8, loop: false }, (u, v, t) => {
    const d = Math.hypot(u, v), ring = r => (r > 0.04 ? soft(Math.abs(d - r) / 0.07) : 0), i = ring(0.08 + t * 0.8) + ring(t * 0.8 - 0.18) * 0.6
    return [[b4, b5, white], 0.5 - (u + v) * 0.5, i * (1 - t) ** 0.7 * 0.9]
  })
  sprite('bubble', {}, (u, v) => {
    const d = Math.hypot(u, v) / 0.8, shine = soft(Math.hypot(u + 0.32, v + 0.36) * 5)
    return d < 1 ? [[b4, b5, b6, white], 0.4 + shine + d ** 6 * 0.3 - (u + v) * 0.2, 0.08 + d ** 5 * 0.7 + shine] : null
  })
  sprite('droplet', {}, (u, v) => {
    const w = v < 0.1 ? Math.max(0, (v + 0.75) / 0.85) ** 1.4 * 0.36 : Math.sqrt(Math.max(0, 1 - ((v - 0.1) / 0.42) ** 2)) * 0.36
    const d = Math.abs(u) / Math.max(0.001, w)
    return d < 1 && w > 0 ? [[b2, b3, b4, b5, white], 0.5 - u * 1.6 + (d > 0.8 ? -0.1 : 0) + soft(Math.hypot(u + 0.12, v - 0.05) * 7), 0.85] : null
  })
  const froth = field(405, 7, 3)
  sprite('foam', { anchor: 'tile', scroll: [0.02, 0.05] }, (u, v, t, x, y) => {
    const i = 1 - Math.abs(froth(x, y) - 0.5) * 9
    return i > 0 ? [[b5, b6, white], i, i * 0.9] : null
  })
}

section('decal')
{
  // Laid flat on a surface. The shadow stands in for real ones under trees and characters
  sprite('shadow_blob', {}, (u, v) => [[ink], 0, soft(Math.hypot(u, v) * 1.05) * 0.65])
  const n = field(421, 5, 4)
  sprite('scorch', {}, (u, v, t, x, y) => {
    const d = Math.hypot(u, v), streak = field(422, [16, 1], 1)((Math.atan2(v, u) / TAU) * N, 0)
    return [[ink, ink, g1], d, (1 - d * 1.1 + (n(x, y) - 0.5) * 0.5 + (streak - 0.5) * 0.7) * 1.8 * soft((d - 0.7) * 3.4)]
  })
  sprite('puddle', {}, (u, v, t, x, y) => {
    const i = 1 - Math.hypot(u, v * 1.4) * 1.35 + (n(x, y) - 0.5) * 0.9, d = Math.hypot(u, v)
    return i > 0 && d < 0.95 ? [[ink, b1, b2, b4, b6], 0.25 + (i < 0.07 ? 0.5 : 0) + (n(x, y * 3) > 0.62 ? 0.3 : 0), 0.45 + i * 0.8] : null
  })
  drawn('crack_decal', {}, pen => {
    const q = random(425)
    for (const k of range(0, 7)) {
      let a = (k / 7) * TAU + q() * 0.6, x = 32, y = 32
      for (const i of range(0, 13 + Math.floor(q() * 11))) {
        a += (q() - 0.5) * 0.9
        x += Math.cos(a) * 1.3
        y += Math.sin(a) * 1.3
        const px = Math.round(x), py = Math.round(y), fade = 1 - i / 28
        pen.set(px, py, ink, fade)
        pen.set(px + 1, py + 1, g4, fade * 0.4)
        if (i < 5) pen.set(px + 1, py, ink, 0.7)
      }
    }
  })
  drawn('footprints', { anchor: 'tile' }, pen => {
    for (const [x, y] of [[22, 8], [38, 40]]) {
      for (const j of range(0, 14)) for (const i of range(0, 6)) {
        const heel = j > 9, w = heel ? 1.9 : j === 9 ? 1.5 : 2.6 - (j < 2 ? 1.2 - j * 0.6 : 0)
        if (Math.abs(i - 2.5) <= w) pen.set(x + i, y + j, ink, i + j < 4 ? 0.65 : 0.4)
      }
    }
  })
  drawn('tyre_tracks', { anchor: 'tile' }, pen => {
    for (const y of range(0, N)) for (const left of [12, 44]) for (const i of range(0, 8)) if ((y + (i < 4 ? i : 8 - i)) % 4 < 2) pen.set(left + i, y, ink, 0.45)
  })
  drawn('cobweb', {}, pen => {
    // Hangs from the top left corner
    const spokes = [0.02, 0.3, 0.62, 0.95, 1.27, 1.55]
    const line = (x0, y0, x1, y1, a) => {
      const len = Math.ceil(Math.hypot(x1 - x0, y1 - y0))
      for (const k of range(0, len + 1)) pen.set(Math.round(x0 + ((x1 - x0) * k) / len), Math.round(y0 + ((y1 - y0) * k) / len), g6, a)
    }
    for (const a of spokes) line(1, 1, 1 + Math.cos(a) * 58, 1 + Math.sin(a) * 58, 0.75)
    for (const r of [10, 19, 29, 40, 52]) for (const i of range(0, spokes.length - 1)) {
      const a = spokes[i], b = spokes[i + 1], m = (a + b) / 2, at = (q, k) => [1 + Math.cos(q) * k, 1 + Math.sin(q) * k]
      line(...at(a, r), ...at(m, r * 0.88), 0.55)
      line(...at(m, r * 0.88), ...at(b, r), 0.55)
    }
  })
}

writeSprites()
