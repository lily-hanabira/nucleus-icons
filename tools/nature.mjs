// Sky, weather, plant and horizon sprites, written under src/sprites/<group>/
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from './lib.mjs'
import { range, mod, mix, clamp, random, dither } from './pixels.mjs'
import { N, TAU, soft, field, section, sprite, drawn, writeSprites } from './sprite-lib.mjs'

const [t1, t2, t3, t4] = ramps.teal
const browns = [ink, n1, n2, n3], leafy = [ink, gr1, gr2, gr3, gr4]

section('sky')
{
  const sun = (r, ramp, rim, spread = 1) => (u, v) => {
    const d = Math.hypot(u, v)
    return d < r ? [ramp, 1 - (d / r) ** 2 * 0.6, 1] : [rim, 1 - d, soft((d - r) / (1 - r)) ** 1.5 * 0.75 * spread]
  }
  sprite('sun', { blend: 'add' }, sun(0.34, [a4, white], [a3, a4, white]))
  sprite('sun_low', { blend: 'add' }, sun(0.46, [r3, a2, a3, a4], [r2, r3, a2, a3]))
  sprite('sun_pale', { blend: 'add' }, sun(0.28, [b6, white], [g5, g6, white], 0.8))
  sprite('sun_dust', { blend: 'add' }, sun(0.4, [a2, a3], [a1, a2, n3], 0.9))

  // Eight phases from new to waning crescent, with the dark side left clear for the sky
  const sea = field(511, 4, 3), pits = range(0, 9).map(i => {
    const q = random(513 + i * 5)
    return { x: (q() - 0.5) * 1.3, y: (q() - 0.5) * 1.3, r: 0.06 + q() * 0.12 }
  })
  const moon = ramp => (u, v, t, x, y, f) => {
    const d = Math.hypot(u, v) / 0.72
    if (d > 1) return null
    const phase = f / 8, edge = Math.cos(phase * TAU) * Math.sqrt(Math.max(0, 1 - (v / 0.72) ** 2)) * 0.72
    const lit = phase < 0.5 ? u - edge : -u - edge
    const pit = pits.reduce((s, p) => {
      const e = Math.hypot(u - p.x, v - p.y) / p.r
      return s + (e < 1 ? -0.2 : e < 1.3 ? 0.12 : 0)
    }, 0)
    return [ramp, 0.75 - Math.max(0, sea(x, y) - 0.5) * 1.8 + pit - d ** 4 * 0.25, f === 0 ? 0.12 : clamp(lit * 9 + 0.2, 0.06, 1)]
  }
  sprite('moon', { frames: 8 }, moon([g3, g4, g5, g6, white]))
  sprite('moon_harvest', {}, (u, v, t, x, y) => moon([a1, a2, a3, a4])(u, v, t, x, y, 4))
  sprite('planet_ringed', {}, (u, v, t, x, y) => {
    const a = u * 0.95 + v * 0.3, b = v * 0.95 - u * 0.3, ring = Math.hypot(a, b * 4.2), d = Math.hypot(u, v) / 0.46
    if (ring > 0.62 && ring < 0.97 && (b > 0 || d > 1)) return ring > 0.8 && ring < 0.83 ? null : [[n2, n3, n4, n5], (ring - 0.6) * 2, 0.9]
    return d < 1 ? [[p1, n1, n2, n3, n4, n5], 0.75 + Math.sin(b * 26 + sea(x, y) * 3) * 0.14 - (u + v) * 0.75 - d ** 3 * 0.2, 1] : null
  })

  const star = (pen, x, y, c, size) => {
    pen.set(x, y, c, 1)
    if (size > 0.8) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pen.set(x + dx, y + dy, c, 0.35)
  }
  const stars = (seed, count) => pen => {
    const q = random(seed)
    for (const _ of range(0, count)) {
      const size = q(), x = Math.floor(q() * N), y = Math.floor(q() * N), hue = q()
      if (size < 0.6) pen.set(x, y, g4, 0.3 + size * 0.6)
      else star(pen, x, y, hue > 0.85 ? a4 : hue > 0.65 ? b5 : white, size)
    }
  }
  drawn('star_field', { blend: 'add', anchor: 'tile' }, stars(517, 34))
  const band = field(518, 3, 4)
  sprite('nebula', { blend: 'add', anchor: 'tile' }, (u, v, t, x, y) => {
    const i = clamp((band(x, y) - 0.42) * 2.6, 0, 1)
    return [[b1, p1, p2, k1, k2], i, i * 0.55]
  })
  sprite('meteor', { blend: 'add' }, (u, v) => {
    const a = (u - v) * 0.7, b = (u + v) * 0.7, tail = clamp((0.95 - a) / 1.6, 0, 1), w = 0.015 + (1 - tail) * 0.05
    const i = a > -0.65 && a < 0.95 ? soft(Math.abs(b) / w) * tail ** 1.5 : 0, head = soft(Math.hypot(u + 0.45, v - 0.45) * 7)
    return [[b3, b4, b5, white], i + head, i * 0.9 + head]
  })
  const fold = field(521, [2, 1], 2), fine = field(522, [16, 1], 2)
  sprite('aurora', { frames: 8, fps: 4, blend: 'add', anchor: 'horizon' }, (u, v, t, x, y) => {
    const base = 0.35 + Math.sin((x / N + t) * TAU) * 0.14 + (fold(x, 0) - 0.5) * 0.5, up = (base - v) / 1.15
    const i = up > 0 ? (1 - up) ** 1.6 * clamp(up * 12, 0, 1) : 0
    return [[p2, t2, t3, gr3, gr4], 1 - up * 1.1, i * (0.35 + fine(x + t * N, 0) * 0.7) * soft((Math.abs(v) - 0.7) * 3.4)]
  })
  sprite('rainbow', { blend: 'add', anchor: 'bottom' }, (u, v) => {
    const d = Math.hypot(u, (1 - v) * 0.5), i = (0.95 - d) / 0.2
    return i > 0 && i < 1 ? [[r2, a2, a4, gr3, b4, p2], i, 0.45 * Math.sin(i * Math.PI) ** 0.5 * clamp((1 - v) * 1.5, 0.1, 1)] : null
  })

  // Clouds are heaps of discs on a flat base, lit from the top left. The frames are variants
  const cloud = (seed, ramp, { flat = 0.32, wide = 0.6, tall = 0.5, dense = 1, dark = 0 } = {}) => {
    const heaps = range(0, 4).map(f => {
      const q = random(seed + f * 13)
      return range(0, 9).map(i => {
        const x = (i / 8 - 0.5) * 2 * wide + (q() - 0.5) * 0.1, lift = 1 - (x / wide) ** 2
        return { x, y: flat - 0.1 - q() * tall * lift, r: 0.13 + lift * 0.16 + q() * 0.07 }
      })
    })
    const n = field(seed + 3, 5, 4)
    return { frames: 4, at: (u, v, t, x, y, f) => {
      let d = -1, lit = 0
      for (const p of heaps[f]) {
        const e = 1 - Math.hypot(u - p.x, v - p.y) / p.r
        if (e > d) {
          d = e
          lit = -(u - p.x + (v - p.y) * 1.4) / p.r
        }
      }
      const i = d + (n(x + f * 17, y) - 0.5) * 0.9, base = clamp((flat + 0.06 - v) * 9, 0, 1)
      return [ramp, 0.66 + lit * 0.24 - (v + 0.3) * 0.45 - dark + (n(x, y + 9) - 0.5) * 0.5, clamp(i * 2.6, 0, 1) * base * dense * soft((Math.abs(u) - 0.8) * 5)]
    } }
  }
  const clouds = (name, ...rest) => {
    const { frames, at } = cloud(...rest)
    sprite(name, { frames }, at)
  }
  clouds('cloud_small', 531, [b4, b5, b6, white], { wide: 0.42, tall: 0.22 })
  clouds('cloud_cumulus', 541, [b4, b5, b6, white, white], { wide: 0.62, tall: 0.75 })
  clouds('cloud_storm', 551, [ink, g1, g2, g3, g4], { wide: 0.66, tall: 0.6 })
  clouds('cloud_dusk', 561, [p1, p2, k1, r3, a3, a4], { wide: 0.62, tall: 0.5 })
  const wisp = field(571, [2, 9], 4)
  sprite('cloud_wisp', { frames: 4 }, (u, v, t, x, y, f) => {
    const i = (wisp(x + f * 16, y + f * 21 + Math.sin(x * 0.07) * 4) - 0.42) * 2.4
    return [[b5, b6, white], 0.5 + i, i * 0.8 * soft((Math.hypot(u, v * 1.7) - 0.35) * 1.6)]
  })
  // Flat layers to stretch over the sky as a plane and scroll
  const layer = (seed, ramp, level, gain) => {
    const n = field(seed, 3, 4)
    return (u, v, t, x, y) => {
      const i = (n(x, y) - level) * gain
      return [ramp, 0.7 + (n(x + 2, y + 2) - n(x - 2, y - 2)) * 2 - i * 0.25, i]
    }
  }
  const drift = { anchor: 'tile', scroll: [0.01, 0.004] }
  sprite('cloud_layer', drift, layer(581, [b5, b6, white], 0.5, 3.4))
  sprite('cloud_layer_storm', { ...drift, scroll: [0.025, 0.01] }, layer(583, [ink, g1, g2, g3, g4], 0.3, 5))
  drawn('birds', { frames: 4, fps: 6 }, (pen, _, t, f) => {
    for (const [x, y, k] of [[14, 20, 0], [26, 14, 1], [38, 22, 2], [50, 17, 3], [31, 31, 1]]) {
      const up = [2, 1, -1, 1][(f + k) % 4]
      for (const [dx, dy] of [[0, 0], [1, -Math.sign(up)], [2, -up], [3, -up]]) for (const s of [-1, 1]) pen.set(x + dx * s, y + dy, ink, 0.9)
    }
  })
}

section('weather')
{
  // Tiles to scroll over the view or wrap round the camera. scroll is in tiles a second, down and right positive
  const fall = (seed, count, scroll, draw, extra) => [{ anchor: 'tile', scroll, ...extra }, pen => {
    const q = random(seed)
    for (const _ of range(0, count)) draw(pen, Math.floor(q() * N), Math.floor(q() * N), q)
  }]
  const streak = (len, lean, c) => (pen, x, y, q) => {
    const l = len * (0.6 + q() * 0.6), a = 0.35 + q() * 0.5
    for (const k of range(0, Math.ceil(l))) pen.set(x - Math.round(k * lean), y + k, c, a * (0.3 + (k / l) * 0.7))
  }
  drawn('rain', ...fall(601, 26, [-0.2, 2], streak(13, 0.1, b5)))
  drawn('rain_heavy', ...fall(603, 60, [-0.75, 2.5], streak(20, 0.3, b5)))
  drawn('rain_warm', ...fall(605, 34, [0, 2.2], streak(17, 0, t4)))
  const flakes = (big) => (pen, x, y, q) => {
    const a = 0.5 + q() * 0.5
    pen.set(x, y, white, a)
    if (q() < big) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1]]) pen.set(x + dx, y + dy, white, a * 0.8)
  }
  drawn('snow_fall', ...fall(607, 30, [0.06, 0.25], flakes(0.3)))
  drawn('snow_blizzard', ...fall(609, 90, [1.4, 0.7], (pen, x, y, q) => { for (const k of range(0, 2 + Math.floor(q() * 5))) pen.set(x + k, y + (k >> 1), k % 3 ? b6 : white, 0.8 - k * 0.1) }))
  drawn('ash_fall', ...fall(611, 34, [0.05, 0.12], (pen, x, y, q) => {
    const hot = q() > 0.85
    pen.set(x, y, hot ? a2 : g3, 0.9)
    if (q() > 0.5) pen.set(x + 1, y, hot ? r2 : g2, 0.7)
  }))
  drawn('pollen', ...fall(613, 20, [0.04, -0.03], (pen, x, y, q) => pen.set(x, y, a4, 0.3 + q() * 0.6), { blend: 'add' }))
  const haze = field(615, [2, 4], 3), gust = field(616, [2, 14], 3)
  sprite('fog', { anchor: 'tile', scroll: [0.02, 0] }, (u, v, t, x, y) => [[g5, g6], 0.5, (haze(x, y) - 0.3) * 1.1])
  sprite('fog_bank', { anchor: 'horizon', scroll: [0.015, 0] }, (u, v, t, x, y) => [[g4, g5, g6], haze(x, y), (haze(x, y) + 0.2) * soft(Math.abs(v - 0.1) * 1.15)])
  sprite('sand_blown', { anchor: 'tile', scroll: [1.6, 0.1] }, (u, v, t, x, y) => [[n3, n4, n5], gust(x, y), (gust(x, y) - 0.45) * 2.6])
  sprite('rain_curtain', { anchor: 'horizon' }, (u, v, t, x, y) => [[g3, g4], 0.5, field(617, [12, 1], 2)(x + (y >> 2), 0) * 0.6 * soft((Math.abs(v) - 0.5) * 2)])
  const bolt = f => pen => {
    const q = random(621 + f * 7), walk = (x, y, end, w, a, forks) => {
      let cx = x, dir = (q() - 0.5) * 2
      for (const j of range(y, end)) {
        if (q() > 0.6) dir = (q() - 0.5) * 3.4
        cx = clamp(cx + dir, 5, 58)
        const px = Math.round(cx)
        for (const i of range(0, w)) pen.set(px + i, j, white, a)
        for (const i of [1, 2, 3]) for (const s of [-i, w - 1 + i]) pen.set(px + s, j, b4, a * (0.45 - i * 0.12))
        if (forks && q() > 0.9) walk(px, j, Math.min(62, j + 8 + Math.floor(q() * 16)), 1, 0.6, false)
      }
    }
    walk(24 + q() * 16, 0, 64, 2, 1, true)
  }
  drawn('lightning_bolt', { frames: 4, blend: 'add', anchor: 'bottom' }, (pen, q, t, f) => bolt(f)(pen))
  // Single drops and flakes for real particles
  drawn('raindrop', {}, pen => { for (const j of range(8, 56)) for (const i of [31, 32]) pen.set(i, j, i === 31 ? b6 : b5, (j - 6) / 50) })
  sprite('snowflake', { frames: 4 }, (u, v, t, x, y, f) => {
    const d = Math.hypot(u, v) / 0.85, third = TAU / 6, a = Math.abs(mod(Math.atan2(v, u) + third / 2, third) - third / 2), along = d * Math.cos(a), off = d * Math.sin(a)
    const arm = along < 1 && off < 0.05, twig = [0.42, 0.66, 0.85].slice(0, f + 1).some(s => Math.abs(along - off * 0.9 - s) < 0.05 && off < 0.3 * (1.15 - s)), heart = f % 2 ? Math.abs(along - 0.26) < 0.04 : along < 0.18
    return arm || twig || heart ? [[b5, b6, white], 0.9 - d * 0.6, 1] : null
  })
  sprite('hailstone', {}, (u, v) => {
    const d = Math.hypot(u * 1.05, v) / 0.4
    return d < 1 ? [[b4, b5, b6, white], 0.75 - (u + v) * 1.1 - d * 0.1, 0.95] : null
  })
  // Leaves and petals turn over as they fall
  const tumble = (ramp, long, wide, notch = 0) => (u, v, t) => {
    const a = 0.6 + Math.sin(t * TAU) * 0.9, flip = Math.cos(t * TAU), x = (u * Math.cos(a) + v * Math.sin(a)) / long, y = (v * Math.cos(a) - u * Math.sin(a)) / (wide * Math.max(0.16, Math.abs(flip)))
    const edge = 1 - x * x - (notch && x > 0.6 ? (1 - Math.min(1, Math.abs(y) * 3)) * notch : 0)
    if (Math.abs(x) > 1 || Math.abs(y) > edge) return null
    return [ramp, (flip > 0 ? 0.75 : 0.35) - y * 0.22 - (Math.abs(y) < 0.14 ? 0.25 : 0), 1]
  }
  const turn = { frames: 8, fps: 8, blend: 'cutout' }
  sprite('leaf_green', turn, tumble([gr1, gr2, gr3, gr4], 0.62, 0.34))
  sprite('leaf_autumn', turn, tumble([r1, r2, a2, a3], 0.6, 0.42))
  sprite('petal', turn, tumble([k1, k2, k3, white], 0.44, 0.36, 0.5))
  const gale = field(631, [2, 1], 2)
  sprite('wind_streak', {}, (u, v, t, x) => {
    const i = [[-0.35, 0.9], [0.05, 1], [0.42, 0.7]].reduce((s, [c, k]) => s + soft(Math.abs(v - c - (gale(x + c * 40, 0) - 0.5) * 0.5) / 0.05) * k, 0)
    return [[b6, white], 1, i * soft(Math.abs(u) * 1.05) * 0.6]
  })
}

section('flora')
{
  // Billboards. They stand on the bottom edge and every pixel is either solid or clear
  const info = { blend: 'cutout', anchor: 'bottom' }
  const crown = (ramp, trunk, heap, { base = 63, top = 34, width = 6, lean = 0, ...look } = {}) => pen => {
    pen.limb(32, base, 32 + lean, top, width, width * 0.6, trunk)
    pen.limb(30, base, 27, base, 2, 1, trunk)
    pen.limb(34, base, 37, base, 2, 1, trunk)
    pen.limb(32 + lean * 0.6, top + 8, 20 + lean, top - 6, 3, 1, trunk)
    pen.limb(32 + lean * 0.6, top + 6, 44 + lean, top - 8, 3, 1, trunk)
    for (const [i, [x, y, rx, ry]] of heap.entries()) pen.blob(x + lean, y, rx, ry, ramp, { seed: 701 + i * 3, ...look })
  }
  const round = [[32, 26, 22, 14], [18, 29, 13, 9], [46, 30, 13, 9], [26, 15, 14, 10], [40, 16, 13, 10]]
  drawn('tree_oak', info, crown(leafy, browns, round))
  drawn('tree_autumn', info, crown([r1, r2, a2, a3, a4], browns, round))
  drawn('tree_blossom', info, crown([p1, k1, k2, k3, white], [ink, n1, n1], [[30, 24, 20, 11], [15, 29, 11, 7], [47, 28, 13, 8], [38, 13, 13, 8], [22, 15, 12, 8]], { lean: 2, width: 5 }))
  drawn('tree_birch', info, pen => {
    crown([gr1, gr2, gr3, gr4, a4], [g2, g4, white], [[32, 20, 13, 13], [24, 32, 9, 8], [41, 31, 9, 8], [33, 10, 8, 7]], { width: 4, top: 22 })(pen)
    for (const [x, y] of [[30, 60], [32, 55], [30, 50], [32, 45], [31, 41]]) for (const i of [0, 1]) pen.set(x + i, y, ink)
  })
  const pine = (ramp, snow) => pen => {
    const n = field(721, 12, 2)
    pen.limb(32, 63, 32, 50, 5, 4, browns)
    for (const y of range(2, 56)) {
      const tier = (y - 2) % 11, half = 1 + (y - 2) * 0.28 + tier * 0.75
      for (const x of range(Math.ceil(32 - half), Math.ceil(32 + half))) {
        const u = (x - 32) / half
        if (Math.abs(u) > 0.8 && n(x, y) < 0.45) continue
        const lit = 0.55 - u * 0.3 - tier * 0.035 + (n(x, y) - 0.5) * 0.9
        pen.set(x, y, snow && tier < 5 - Math.abs(u) * 2 + n(y, x) * 3 ? dither([b5, b6, white], (1 - u) * 1.2, x, y) : dither(ramp, clamp(lit, 0, 1) * (ramp.length - 1), x, y))
      }
    }
  }
  drawn('tree_pine', info, pine([ink, gr1, gr1, gr2, gr3]))
  drawn('tree_pine_snow', info, pine([ink, t1, gr1, gr2], true))
  drawn('tree_cypress', info, pen => {
    pen.limb(32, 63, 32, 54, 4, 3, browns)
    pen.blob(32, 32, 8, 26, [ink, gr1, gr1, gr2, gr3], { seed: 731, ragged: 0.22, clump: 0.6, cells: 12 })
  })
  const frond = (pen, x, y, a, len, ramp, droop = 0.05) => {
    let px = x, py = y, dy = Math.sin(a)
    const dx = Math.cos(a)
    for (const k of range(0, len)) {
      px += dx
      py += dy
      dy += droop
      const w = Math.round(Math.sin((k / len) * Math.PI) * 3.4) + 1
      for (const i of range(0, w)) if ((k + i) % 4) pen.set(Math.round(px - dx * i * 0.4), Math.round(py + i), dither(ramp, (1 - i / w) * (ramp.length - 1) * (dy < 0.3 ? 1 : 0.75), k, i))
    }
  }
  drawn('tree_palm', info, pen => {
    for (const k of range(0, 44)) {
      const x = 27 + Math.sin(k / 26) * 7, w = k < 4 ? 5 : 3
      for (const i of range(0, w)) pen.set(Math.round(x + i), 63 - k, k % 4 === 0 ? n1 : i === 0 ? n4 : i === w - 1 ? n1 : n3)
    }
    for (const a of [-2.9, -2.5, -2, -1.3, -0.8, -0.35, 0.05, 3.1]) frond(pen, 35, 19, a, 25, [gr1, gr2, gr3, gr4], 0.062)
    for (const [x, y] of [[32, 21], [36, 22], [34, 24]]) for (const [dx, dy, c] of [[0, 0, n3], [1, 0, n2], [0, 1, n2], [1, 1, n1]]) pen.set(x + dx, y + dy, c)
  })
  drawn('tree_acacia', info, pen => {
    pen.limb(32, 63, 30, 38, 4, 3, browns)
    for (const [x, y] of [[12, 22], [24, 20], [40, 19], [52, 23]]) pen.limb(31, 40, x, y, 3, 1, browns)
    for (const [i, [x, y, rx]] of [[30, 17, 22], [13, 22, 11], [50, 22, 12], [36, 12, 13]].entries()) pen.blob(x, y, rx, 5, [ink, gr1, gr2, gr3, n3], { seed: 741 + i, ragged: 0.4 })
  })
  const bare = (pen, q, x, y, a, len, w) => {
    const nx = x + Math.cos(a) * len, ny = y + Math.sin(a) * len
    pen.limb(x, y, nx, ny, w, Math.max(1, w * 0.7), [ink, g1, n1, g3])
    if (len > 5) for (const s of [-1, 1]) bare(pen, q, nx, ny, a + s * (0.3 + q() * 0.4), len * (0.62 + q() * 0.16), Math.max(1, w * 0.65))
  }
  drawn('tree_dead', info, (pen, q) => bare(pen, q, 32, 63, -Math.PI / 2, 19, 5))
  drawn('tree_jungle', info, pen => {
    crown([ink, gr1, gr2, gr3, gr4], browns, [[32, 18, 26, 9], [17, 25, 14, 7], [48, 25, 14, 7], [34, 10, 16, 7]], { width: 5, top: 24 })(pen)
    for (const [x, len] of [[12, 22], [20, 14], [45, 17], [54, 26]]) for (const k of range(0, len)) pen.set(x + (k % 7 === 3 ? 1 : 0), 27 + k, k % 4 ? gr1 : gr2)
    pen.limb(32, 52, 24, 63, 2, 2, browns)
    pen.limb(33, 52, 41, 63, 2, 2, browns)
  })
  drawn('bamboo', info, (pen, q) => {
    for (const [x, top] of [[14, 8], [23, 2], [33, 5], [42, 0], [51, 10]]) {
      const lean = (q() - 0.5) * 5
      for (const y of range(top, 64)) for (const i of range(0, 3)) pen.set(Math.round(x + lean * (1 - y / 64)) + i, y, (y + x) % 11 === 0 ? gr1 : [gr4, gr3, gr2][i])
      for (const _ of range(0, 7)) {
        const y = top + 2 + q() * 32, s = q() > 0.5 ? 1 : -1, bx = x + lean * (1 - y / 64) + 1
        for (const k of range(0, 8)) for (const j of range(0, k > 1 && k < 6 ? 2 : 1)) pen.set(Math.round(bx + s * (k + 2)), Math.round(y + k * 0.5 + j), j ? gr1 : gr3)
      }
    }
  })
  const tuft = (ramp, count, tall, spread, bend = 10) => (pen, q) => {
    for (const k of range(0, count)) {
      const x = 32 + (q() - 0.5) * spread, h = tall * (0.5 + q() * 0.5), b = (q() - 0.5) * bend + (x - 32) * 0.35, tone = q()
      for (const j of range(0, Math.ceil(h))) {
        const s = j / h, px = Math.round(x + b * s * s)
        pen.set(px, 63 - j, dither(ramp, (0.15 + s * 0.6 + tone * 0.25) * (ramp.length - 1), px, j))
        if (s < 0.45) pen.set(px + 1, 63 - j, ramp[k % 2])
      }
    }
  }
  drawn('grass_tuft', info, tuft([gr1, gr2, gr3, gr4], 34, 30, 34))
  drawn('grass_tuft_dry', info, tuft([n1, n2, n3, n4], 34, 32, 34))
  drawn('grass_tuft_frost', info, tuft([t1, t2, b5, white], 28, 22, 34))
  drawn('reeds', info, (pen, q) => {
    tuft([gr1, gr1, gr2, gr3], 20, 46, 30, 6)(pen, q)
    for (const [x, top] of [[22, 12], [30, 5], [38, 15], [44, 9]]) {
      for (const y of range(top, 63)) pen.set(x, y, n2)
      for (const y of range(top + 4, top + 15)) for (const i of [-1, 0, 1]) pen.set(x + i, y, [n2, n1, ink][i + 1])
    }
  })
  drawn('fern', info, pen => { for (const a of [-2.7, -2.3, -1.9, -1.57, -1.2, -0.85, -0.45]) frond(pen, 32, 60, a, 28, [gr1, gr2, gr3, gr4], 0.026) })
  drawn('bush', info, pen => { for (const [i, [x, y, rx, ry]] of [[32, 48, 22, 13], [18, 53, 11, 9], [47, 53, 12, 9]].entries()) pen.blob(x, y, rx, ry, leafy, { seed: 761 + i }) })
  drawn('bush_dry', info, (pen, q) => { for (const k of range(0, 9)) bare(pen, q, 32, 63, -2.7 + k * 0.29, 12 + q() * 4, 1) })
  const flower = (heads, ramp) => (pen, q) => {
    tuft([gr1, gr2, gr3], 26, 20, 36)(pen, q)
    for (const [x, y, c] of heads) {
      for (const j of range(y, 63)) pen.set(x, j, gr2)
      for (const [dx, dy] of [[-1, -1], [0, -2], [1, -1], [-2, 0], [2, 0], [-1, 1], [0, 2], [1, 1], [0, -1], [-1, 0], [1, 0], [0, 1]]) pen.set(x + dx, y + dy, ramp[(c + (dx + dy > 0 ? 1 : 0)) % ramp.length])
      pen.set(x, y, a3)
    }
  }
  drawn('flowers_meadow', info, flower([[17, 40, 0], [26, 32, 2], [34, 42, 4], [42, 34, 0], [49, 43, 2]], [white, g5, r3, r2, b4, b3]))
  drawn('heather', info, (pen, q) => {
    tuft([gr1, gr1, gr2], 24, 18, 44)(pen, q)
    for (const _ of range(0, 26)) {
      const x = Math.round(32 + (q() - 0.5) * 46), top = 34 + Math.round(q() * 14)
      for (const j of range(0, 12)) pen.set(x + (j % 2), top + j, [p3, k2, k1, p2][(j + x) % 4])
    }
  })
  drawn('cactus', info, pen => {
    const arm = (x, y0, y1, w) => {
      for (const y of range(y0, y1)) for (const i of range(0, w)) {
        if ((y === y0 || y === y1 - 1) && (i === 0 || i === w - 1)) continue
        pen.set(x + i, y, i % 3 === 2 ? gr1 : i < w / 2 ? gr3 : gr2)
        if ((y + i) % 5 === 0 && i % 3 === 0) pen.set(x + i, y, n5)
      }
    }
    arm(27, 8, 64, 10)
    arm(13, 22, 42, 6)
    arm(13, 37, 43, 15)
    arm(45, 16, 35, 6)
    arm(36, 30, 36, 15)
  })
  drawn('agave', info, pen => {
    for (const a of [-3, -2.6, -2.2, -1.85, -1.3, -0.95, -0.5, -0.12]) for (const k of range(0, 30)) {
      const w = (1 - k / 30) * 5, x = 32 + Math.cos(a) * k, y = 60 + Math.sin(a) * k
      for (const i of range(0, Math.ceil(w))) pen.set(Math.round(x - Math.sin(a) * (i - w / 2)), Math.round(y + Math.cos(a) * (i - w / 2)), k > 27 ? n1 : [t1, t2, gr3, t3, t4][Math.min(4, Math.floor((i / w) * 5))])
    }
  })
  drawn('mushroom', info, pen => {
    for (const [x, y, r] of [[26, 38, 15], [47, 51, 8]]) {
      pen.limb(x, 63, x, y, r * 0.45, r * 0.35, [n2, n4, n5])
      for (const j of range(-r, 1)) for (const i of range(-r, r + 1)) if ((i / r) ** 2 + (j / (r * 0.75)) ** 2 < 1) pen.set(x + i, y + j, dither([r1, r2, r2, r3], clamp(0.6 - i / r * 0.4 - j / r * 0.3, 0, 1) * 3, x + i, y + j))
      for (const [i, j] of [[-0.45, -0.3], [0.1, -0.5], [0.5, -0.2], [-0.05, -0.15]]) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) pen.set(Math.round(x + i * r) + dx, Math.round(y + j * r) + dy, white)
    }
  })
  const rock = (ramp, cap) => pen => {
    for (const [i, [x, y, rx, ry]] of [[30, 48, 22, 16], [49, 56, 12, 9], [14, 57, 10, 7]].entries()) {
      pen.blob(x, y, rx, ry, ramp, { seed: 781 + i * 2, ragged: 0.2, clump: 0.7, cells: 5, light: 0.5 })
      if (cap) pen.blob(x - 1, y - ry * 0.62, rx * 0.72, ry * 0.34, cap, { seed: 791 + i, ragged: 0.3, light: 0.75 })
    }
  }
  drawn('rock', info, rock([ink, g1, g2, g3, g4]))
  drawn('rock_mossy', info, rock([ink, g1, g2, g3, g4], [gr1, gr2, gr3]))
  drawn('rock_snowy', info, rock([ink, g1, g2, g3], [b5, b6, white]))
  drawn('rock_red', info, rock([r1, n1, a1, n2, n3]))
}

section('horizon')
{
  // A strip 256 wide to wrap round the world behind everything. Clear above the skyline, solid to the bottom edge.
  // Each range is [height, roughness, ramp, options], listed from the far one to the near one
  const W = 256, strip = { width: W, height: N, anchor: 'horizon' }
  const skyline = (name, seed, layers) => {
    const tops = layers.map(([base, rough, , { cells = 4, octaves = 5, shape } = {}], i) => {
      const n = field(seed + i * 11, [cells, 1], octaves, W)
      return range(0, W).map(x => N - base - (shape ? shape(x, n) : n(x, 0) - 0.5) * rough)
    })
    const grit = field(seed + 7, [24, 24], 3, W)
    sprite(name, strip, (u, v, t, x, y) => {
      for (const i of range(0, layers.length).reverse()) {
        const top = tops[i][x], [, , ramp, { snow, bands, speck = 0.35 } = {}] = layers[i]
        if (y < top) continue
        const face = tops[i][(x + 2) % W] - tops[i][(x + W - 2) % W], down = (y - top) / N
        // A slope that falls away to the right is turned from the light
        const lit = 0.62 - clamp(face * 0.12, -0.35, 0.35) - down * 0.3 + (grit(x, y) - 0.5) * speck * 2 + (bands ? Math.sin(y * bands + grit(x, 0) * 2) * 0.16 : 0)
        const capped = snow !== undefined && y < snow + (grit(x, 3) - 0.5) * 16
        return [capped ? [b4, b5, b6, white] : ramp, capped ? lit + 0.25 : lit, 1]
      }
      return null
    })
  }
  const ridge = (x, n) => 0.5 - Math.abs(n(x, 0) - 0.5) * 3.2
  const pines = k => (x, n) => n(x, 0) - 0.5 + (1 - Math.abs(mod(x, 8) - 4) / 4) * k + (x >> 3) % 3 * k * 0.3
  skyline('horizon_alps', 801, [[34, 44, [b2, b3, b4, b5], { shape: ridge, cells: 5, snow: 30 }], [17, 24, [b1, g1, g2, g3], { shape: ridge, cells: 7 }], [8, 10, [ink, gr1, gr1, gr2], { shape: pines(0.6) }]])
  skyline('horizon_hills', 811, [[20, 18, [b3, b4, b5], { octaves: 2, cells: 3 }], [13, 14, [t1, gr2, t2, gr3], { octaves: 2, cells: 4 }], [6, 8, [gr1, gr2, gr3, gr4], { octaves: 3, cells: 5 }]])
  skyline('horizon_dunes', 821, [[16, 22, [n2, n3, n4], { octaves: 2, cells: 4, speck: 0.15 }], [8, 14, [n2, n3, n4, n5], { octaves: 2, cells: 5, speck: 0.15 }]])
  const mesa = (x, n) => clamp((n(x, 0) - 0.5) * 7, -0.35, 0.5) + n(x, 5) * 0.1
  skyline('horizon_mesas', 831, [[24, 26, [p1, r1, r3, a2], { shape: mesa, cells: 10, octaves: 2, bands: 0.9 }], [9, 14, [r1, a1, a2, n3], { shape: mesa, cells: 13, octaves: 2, bands: 1.2 }]])
  skyline('horizon_forest', 841, [[20, 14, [b1, t1, t2], { octaves: 2, shape: pines(0.35) }], [11, 14, [ink, gr1, gr1, gr2], { shape: pines(0.5) }]])
  const domes = (x, n) => n(x, 0) - 0.5 + Math.sqrt(1 - ((mod(x, 16) - 8) / 8.5) ** 2) * 0.5
  skyline('horizon_jungle', 851, [[28, 26, [t1, t2, t3], { cells: 5, octaves: 2 }], [14, 12, [gr1, t1, gr2, gr3], { shape: domes }], [7, 8, [ink, gr1, gr2, gr3], { shape: (x, n) => domes(x + 7, n) }]])
  const isle = (x, n) => clamp(n(x, 0) - 0.55, 0, 1) * 3
  skyline('horizon_islands', 861, [[3, 34, [b2, b3, b4], { shape: isle, cells: 4, octaves: 3 }], [2, 18, [t1, gr2, gr3], { shape: isle, cells: 6, octaves: 3 }], [2, 0, [b2, b3, b4], { speck: 0.6 }]])
  skyline('horizon_ice', 871, [[22, 34, [b3, b4, b5, b6], { shape: ridge, cells: 6, snow: 40 }], [8, 12, [b4, b5, b6, white], { shape: mesa, cells: 8, octaves: 2 }]])
  const cone = (x, n) => clamp(0.95 - Math.abs(x - 96) / 62, -0.2, 0.72) + (n(x, 0) - 0.5) * 0.22
  skyline('horizon_volcano', 881, [[18, 50, [ink, g1, g1, g2], { shape: cone, cells: 8, speck: 0.5 }], [8, 16, [ink, ink, g1, g2], { shape: ridge, cells: 8 }]])
  const towers = seed => {
    const q = random(seed), blocks = []
    while (blocks.length < W) {
      const h = q() ** 1.8, w = 5 + Math.floor(q() * 9)
      for (const _ of range(0, w)) blocks.push(h)
    }
    return x => blocks[x]
  }
  skyline('horizon_city', 891, [[12, 34, [b2, g3, b4], { shape: towers(893), speck: 0.1 }], [7, 26, [ink, g1, g2, g3], { shape: towers(895), speck: 0.15 }]])
}

writeSprites()
