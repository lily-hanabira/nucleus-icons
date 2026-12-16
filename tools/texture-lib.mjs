// Texture painter: turns light and height functions into colour, height, roughness, emissive, metalness and alpha
// maps, with building blocks for stone, brick, leaves, grass and cracks. See textures.mjs for how they are used.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { ramps, ink, g1, g2, g3, g4, g5, g6, gr1, gr2, gr3, n1, n2, n3, n4, n5 } from './lib.mjs'
import { range, mod, clamp, mix, random, dither, noise } from './pixels.mjs'
import { atlas } from '../scripts/lib/palette.js'
import { encodeIndexedPng, encodeGreyPng } from '../scripts/lib/png.js'
import { materials } from './materials.mjs'

export const N = 64
const groups = {}
let group = null
export const section = name => { group = groups[name] ??= {} }

const stretch = list => {
  const low = list.reduce((m, v) => Math.min(m, v), Infinity), high = list.reduce((m, v) => Math.max(m, v), -Infinity)
  return high - low < 1e-6 ? list.map(() => 0.5) : list.map(v => (v - low) / (high - low))
}
// 16 steps like the sprites, dithered where the cover changes slowly
const steps = (v, x, y) => dither(range(0, 16), clamp(v, 0, 1) * 15, x, y) / 15
// Holes take the colour of their nearest edge, so filtering does not bring up a fringe
const bleed = (px, alpha, w = N, h = N) => {
  let edge = [...alpha.keys()].filter(i => alpha[i])
  const done = Uint8Array.from(alpha, v => (v ? 1 : 0))
  while (edge.length) {
    const next = []
    for (const i of edge) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const j = mod(Math.floor(i / w) + dy, h) * w + mod((i % w) + dx, w)
      if (done[j]) continue
      done[j] = 1
      px[j] = px[i]
      next.push(j)
    }
    edge = next
  }
}

// Paint a texture. after may set single pixels on top, as hex colours or through a ramp.
// surface describes the shape where the light does not: height replaces it, cut is how deep a pixel is scored from 0 to 1,
// over gives the rise and roughness of the pixels set by after, glow maps a pixel to its emissive colour,
// rough replaces the roughness of the material, and alpha makes the texture see-through
export const tex = (name, ramp, value, after, surface = {}) => {
  const px = Array(N * N), light = new Float32Array(N * N), top = new Uint8Array(N * N)
  const set = (x, y, c) => {
    const i = mod(y, N) * N + mod(x, N)
    px[i] = c
    top[i] = 1
  }
  for (const i of light.keys()) {
    const x = i % N, y = Math.floor(i / N)
    light[i] = clamp(value(x, y), 0, 1)
    px[i] = dither(ramp, light[i] * (ramp.length - 1), x, y)
  }
  after?.(set)

  const [base, depth, { metal = 0, pool = 0, vary = 1, glow: strength = 0, alpha: mode } = {}] = materials[name]
  const shape = surface.height ?? value.height, over = { rise: 0.12, ...after?.over, ...surface.over }
  const pick = (v, c, x, y) => (typeof v === 'function' ? v(c, x, y) : v)
  const raw = Float32Array.from(light, (v, i) => {
    const x = i % N, y = Math.floor(i / N)
    return (shape ? shape(x, y) : v) - (surface.cut?.(x, y) ?? 0) * 0.5
  })
  // Stretch to the full range first, so that a rise means the same on every texture
  const height = stretch(stretch(raw).map((h, i) => Math.max(pool, top[i] ? h + pick(over.rise, px[i], i % N, Math.floor(i / N)) : h)))
  const floor = height.reduce((m, v) => Math.min(m, v), 1)
  const rough = height.map((h, i) => {
    const own = surface.rough?.(i % N, Math.floor(i / N)) ?? (top[i] ? pick(over.rough, px[i], i % N, Math.floor(i / N)) : undefined)
    if (pool && h <= floor + 0.001 && own === undefined) return 0.06
    // Hollows hold dust, worn high points are smoother
    return clamp((own ?? base) + vary * ((0.5 - h) * 0.14 + (0.5 - light[i]) * 0.08), 0.03, 1)
  })
  const info = { depth, metalness: metal, glow: strength }
  let alpha = null
  if (mode) {
    alpha = Float32Array.from(light, (_, i) => steps(surface.alpha(i % N, Math.floor(i / N)), i % N, Math.floor(i / N)))
    info.alpha = mode
    bleed(px, alpha)
  }
  const emissive = px.map((c, i) => (alpha && !alpha[i] ? null : surface.glow?.(c, top[i] === 1) ?? null))
  group[name] = { px, height, rough, emissive, alpha, info }
}

// Paint a part of something built: every pixel says what it is made of, and the light comes from its height.
// at returns [ramp, tone, height, { rough, metal, glow, alpha }] with everything from 0 to 1 and glow as a colour.
// soft is how far light travels inside, as in skin, and strand how much it shines like hair.
// fit tells how to lay it: tile both ways, strip along its length, face for one whole side of a thing, or globe right
// round a ball. size is [width, height] where 64 x 64 is too small. rim makes it see-through in the middle and thick where
// the surface turns away, as air is round a planet, or with a minus the other way about. night lets it glow only in the dark.
// unlit is for what is only light, as stars and fire are: no lamp falls on it
export const part = (name, [base, depth, { metal = 0, vary = 1, glow: strength = 0, alpha: mode, fit, lift = 0.5, soft, strand, size = [N, N], rim, night, unlit } = {}], at) => {
  const [w, h] = size, spots = range(0, w * h), cells = spots.map(i => {
    const [ramp, tone, high = 0.5, extra = {}] = at(i % w, Math.floor(i / w))
    return { ramp, tone, high, ...extra }
  })
  const near = (x, y) => cells[(fit === 'face' || fit === 'globe' ? clamp(y, 0, h - 1) : mod(y, h)) * w + (fit === 'face' ? clamp(x, 0, w - 1) : mod(x, w))].high
  const height = stretch(Float32Array.from(cells, c => c.high))
  const light = cells.map((c, i) => {
    const x = i % w, y = Math.floor(i / w)
    return clamp(c.tone + clamp(near(x + 1, y + 1) - near(x - 1, y - 1), -0.7, 0.7) * lift, 0, 1)
  })
  const px = cells.map((c, i) => dither(c.ramp, light[i] * (c.ramp.length - 1), i % w, Math.floor(i / w)))
  const rough = Float32Array.from(cells, (c, i) => clamp((c.rough ?? base) + vary * ((0.5 - height[i]) * 0.1 + (0.5 - light[i]) * 0.06), 0.03, 1))
  const info = { depth, metalness: metal, glow: strength }
  const metalness = cells.some(c => c.metal !== undefined) ? Float32Array.from(cells, c => c.metal ?? metal) : null
  const alpha = mode ? Float32Array.from(cells, (c, i) => (mode === 'cutout' ? ((c.alpha ?? 1) > 0.5 ? 1 : 0) : steps(c.alpha ?? 1, i % w, Math.floor(i / w)))) : null
  if (mode) {
    info.alpha = mode
    if (alpha.some(v => v)) bleed(px, alpha, w, h)
  }
  for (const [key, value] of Object.entries({ fit, soft, strand, rim, night, unlit })) if (value) info[key] = value
  if (w !== N || h !== N) info.size = size
  if (group[name]) throw new Error(`${name} is painted twice`)
  group[name] = { px, height, rough, metalness, emissive: cells.map((c, i) => (alpha && !alpha[i] ? null : c.glow ?? null)), alpha, info }
}

// A sky all round, as the six sides of a cube: right, left and up, and below them down, front and back, seen from within.
// at gets a direction and returns a colour, or nothing for the dark. glow is how bright it is, and crisp keeps points sharp
export const sky = (name, side, { glow = 1, crisp }, at) => {
  const w = side * 3, h = side * 2, emissive = new Array(w * h)
  for (const i of range(0, w * h)) {
    const x = i % w, y = Math.floor(i / w), u = (((x % side) + 0.5) / side) * 2 - 1, v = (((y % side) + 0.5) / side) * 2 - 1, k = Math.floor(x / side) + Math.floor(y / side) * 3, far = Math.hypot(u, v, 1)
    emissive[i] = at([[1, -v, -u], [-1, -v, u], [u, 1, v], [u, -1, -v], [u, -v, 1], [-u, -v, -1]][k].map(c => c / far), x, y) ?? null
  }
  group[name] = { emissive, only: true, info: { fit: 'cube', size: [w, h], glow, ...(crisp && { crisp }) } }
}

// Carry a height along with a light function
export const shaped = (fn, height) => Object.assign(fn, { height })

// Building blocks. All of them wrap at 64, and multiplying a noise coordinate by a whole number keeps that true
export const field = (seed, cells = 4, octaves = 4) => {
  const f = noise(N, seed, cells, octaves)
  const cache = new Float32Array(N * N)
  for (const y of range(0, N)) for (const x of range(0, N)) cache[y * N + x] = f(x, y)
  return (x, y) => cache[mod(Math.round(y), N) * N + mod(Math.round(x), N)]
}
// Light a height field from the top left
export const relief = (height, { base = 0.5, slope = 1.6, depth = 0.5 } = {}) => shaped((x, y) =>
  base + (height(x + 1, y + 1) - height(x - 1, y - 1)) * slope + (height(x, y) - 0.5) * depth, height)
// Moss that creeps over whatever is already painted, thickest where the field is high
export const mossy = { rise: c => (c === gr1 ? 0.06 : 0.14), rough: 0.98 }
export const creep = (seed, start, at = () => 0) => Object.assign(set => {
  const m = field(seed, 6, 4), tuft = random(seed + 1)
  for (const y of range(0, N)) for (const x of range(0, N)) {
    const v = m(x, y) + at(x, y) - start + (tuft() - 0.5) * 0.12
    if (v > 0) set(x, y, dither([gr1, gr1, gr2, gr3], 0.4 + v * 9 + tuft() * 0.7, x, y))
  }
}, { over: mossy })
export const near = d => mod(d + N / 2, N) - N / 2
// Jittered cells. Gives the nearest cell: its id, the offset from its centre in cell sizes, and the gap to the next one
export const cells = (seed, cols, rows, { jitter = 0.7, shift = 0 } = {}) => {
  const rnd = random(seed), w = N / cols, h = N / rows
  const pts = range(0, cols * rows).map(i => {
    const row = Math.floor(i / cols)
    return { id: rnd(), x: ((i % cols) + 0.5 + (row % 2) * shift + (rnd() - 0.5) * jitter) * w, y: (row + 0.5 + (rnd() - 0.5) * jitter) * h }
  })
  return (x, y) => {
    let one = null, two = null
    for (const p of pts) {
      const u = near(x - p.x) / w, v = near(y - p.y) / h, d = Math.hypot(u, v)
      if (!one || d < one.d) {
        two = one
        one = { id: p.id, u, v, d }
      } else if (!two || d < two.d) two = { d }
    }
    return { ...one, gap: two.d - one.d }
  }
}
// Rounded stones sitting in a darker bed
export const stones = (seed, cols, rows, { gap = 0.12, tone = 0.3, round = 0.45, bed = 0.05, grain = 0.2, ...rest } = {}) => {
  const at = cells(seed, cols, rows, rest), rough = field(seed + 9, 8, 3)
  return shaped((x, y) => {
    const c = at(x, y)
    if (c.gap < gap) return bed + rough(x, y) * 0.16
    return 0.6 + (c.id - 0.5) * tone - (c.u + c.v) * round - (c.gap < gap * 2 ? 0.12 : 0) + (rough(x * 2, y * 2) - 0.5) * grain
  }, (x, y) => {
    // A dome that rises steeply from the bed and flattens on top
    const c = at(x, y), dome = clamp((c.gap - gap) / 0.5, 0, 1)
    return c.gap < gap ? rough(x, y) * 0.16 : 0.3 + Math.sqrt(dome) * 0.6 + (c.id - 0.5) * 0.16 + (rough(x * 2, y * 2) - 0.5) * grain * 0.3
  })
}
// Courses of blocks. rows lists the block widths of each course, which must add up to 64, with a start offset
export const courses = (height, rows, { mortar = 0.05, tone = 0.2, edge = 0.16, grain = 0.25, seed = 1, join = 1 } = {}) => {
  const rough = field(seed, 8, 4), rnd = random(seed + 4)
  const laid = rows.map(([offset, ...widths]) => {
    let x = 0
    return { offset, blocks: widths.map(w => ({ x: (x += w) - w, w, id: rnd() })) }
  })
  const at = (x, y) => {
    const row = laid[Math.floor(mod(y, N) / height) % laid.length], j = mod(y, height), px = mod(x - row.offset, N)
    const b = row.blocks.find(q => px >= q.x && px < q.x + q.w), i = px - b.x
    const right = b.w - join, bottom = height - join
    return { id: b.id, gap: i >= right || j >= bottom, rim: i === 0 || j === 0 ? 1 : i === right - 1 || j === bottom - 1 ? -1 : 0 }
  }
  return shaped((x, y) => {
    const b = at(x, y)
    if (b.gap) return mortar + rough(x * 2, y * 2) * 0.12
    return 0.55 + (b.id - 0.5) * tone + b.rim * edge + (rough(x, y) - 0.5) * grain
  }, (x, y) => {
    const b = at(x, y)
    return b.gap ? rough(x * 2, y * 2) * 0.12 : (b.rim ? 0.68 : 0.82) + (b.id - 0.5) * 0.14 + (rough(x, y) - 0.5) * grain * 0.6
  })
}
// Overlapping leaves or scales stamped at random, returned as a light field
export const leaves = (seed, { count = 150, size = 7, wide = 0.4, low = 0.1, high = 0.85, vein = true } = {}) => {
  const rnd = random(seed), out = new Float32Array(N * N).fill(low * 0.4), rise = new Float32Array(N * N)
  for (const k of range(0, count)) {
    const cx = rnd() * N, cy = rnd() * N, a = rnd() * Math.PI * 2, len = size * (0.75 + rnd() * 0.5), tone = mix(low, high, k / count), ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(len)
    for (const j of range(-R, R + 1)) for (const i of range(-R, R + 1)) {
      const u = (i * ca + j * sa) / len, v = (-i * sa + j * ca) / (len * wide)
      if (Math.abs(u) >= 1 || Math.abs(v) > 1 - u * u) continue
      const sunny = v * (ca - sa) < 0, rim = Math.abs(v) > 1 - u * u - 0.35
      const at = mod(Math.round(cy + j), N) * N + mod(Math.round(cx + i), N)
      out[at] = tone + (sunny ? 0.1 : -0.12) + (rim ? (sunny ? 0.14 : -0.2) : 0) - (vein && Math.abs(v) < 0.16 ? 0.16 : 0)
      // Later leaves lie on top, and each one arches up to its midrib
      rise[at] = 0.15 + (k / count) * 0.65 + (1 - Math.abs(v)) * 0.14 - u * u * 0.08
    }
  }
  return shaped((x, y) => out[mod(y, N) * N + mod(x, N)], (x, y) => rise[mod(y, N) * N + mod(x, N)])
}
// Short blades of grass rooted at random, light at the tip
export const turf = (seed, { count = 520, tall = 7, lean = 0.5, base = 0.28, patch = 0.3 } = {}) => {
  const rnd = random(seed), soil = field(seed + 2, 3, 3), out = new Float32Array(N * N), rise = new Float32Array(N * N)
  for (const i of out.keys()) {
    out[i] = base + (soil(i % N, Math.floor(i / N)) - 0.5) * patch
    rise[i] = soil(i % N, Math.floor(i / N)) * 0.2
  }
  for (const k of range(0, count)) {
    // Rooted from top to bottom so nearer blades overlap the ones behind
    const x = rnd() * N, y = (k / count) * N, len = tall * (0.5 + rnd() * 0.6), bend = (rnd() - 0.5) * 2 * lean, tone = (rnd() - 0.5) * 0.24 + (soil(x, y) - 0.5) * patch
    for (const j of range(0, Math.ceil(len))) {
      const t = j / len
      const at = mod(Math.round(y - j), N) * N + mod(Math.round(x + bend * j * t), N)
      out[at] = base + 0.05 + t * 0.5 + tone
      rise[at] = 0.2 + t * 0.7 * (len / tall)
    }
  }
  return shaped((x, y) => out[mod(y, N) * N + mod(x, N)], (x, y) => rise[mod(y, N) * N + mod(x, N)])
}
// Wandering cracks, 1 on the line and falling to 0 beside it
export const cracks = (seed, cols, rows, width = 0.06) => {
  const at = cells(seed, cols, rows, { jitter: 0.95 }), bend = field(seed + 5, 5, 3)
  return (x, y) => clamp(1 - at(x + (bend(x, y) - 0.5) * 9, y + (bend(y, x) - 0.5) * 9).gap / width, 0, 1)
}
export const scatter = (seed, count, draw) => {
  const rnd = random(seed)
  for (const i of range(0, count)) draw(Math.floor(rnd() * N), Math.floor(rnd() * N), rnd, i)
}
// A sum takes the height of the first part that has one
export const add = (...parts) => shaped((x, y) => parts.reduce((sum, p) => sum + (typeof p === 'function' ? p(x, y) : p), 0), parts.find(p => p.height)?.height)
export const scale = (f, k) => shaped((x, y) => f(x, y) * k, f.height)
export const level = () => 0.5
export const tau = (Math.PI * 2) / N

export const greys = [ink, g1, g2, g3, g4], pale = [g2, g3, g4, g5, g6], browns = [ink, n1, n2, n3], tans = [n1, n2, n3, n4, n5]

// Write every section painted so far, replacing what was there
export function writeTextures() {
  const indexOf = new Map(atlas.slice(1).map(([r, g, b], i) => ['#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join(''), i + 1]))
  const out = new URL('../src/textures/', import.meta.url)
  const surfaces = {}
  rmSync(out, { recursive: true, force: true })
  for (const [name, textures] of Object.entries(groups)) {
    const dir = new URL(`${name}/`, out)
    mkdirSync(dir, { recursive: true })
    for (const [id, { px, height, rough, emissive, alpha, metalness, info, only }] of Object.entries(textures)) {
      const size = info.size ?? [N, N], lights = () => encodeIndexedPng(Uint8Array.from(emissive, c => indexOf.get(c) ?? 0), ...size, atlas, { opaque: true })
      surfaces[id] = info
      if (only) {
        writeFileSync(new URL(`${id}.png`, dir), lights())
        continue
      }
      const data = Uint8Array.from(px, c => indexOf.get(c))
      if (data.includes(0)) throw new Error(`${id} uses a colour outside the palette`)
      const grey = list => Uint8Array.from(list, v => Math.round(v * 255))
      writeFileSync(new URL(`${id}.png`, dir), encodeIndexedPng(data, ...size, atlas))
      writeFileSync(new URL(`${id}_height.png`, dir), encodeGreyPng(grey(height), ...size))
      writeFileSync(new URL(`${id}_roughness.png`, dir), encodeGreyPng(grey(rough), ...size))
      if (metalness) writeFileSync(new URL(`${id}_metalness.png`, dir), encodeGreyPng(grey(metalness), ...size))
      if (alpha) writeFileSync(new URL(`${id}_alpha.png`, dir), encodeGreyPng(grey(alpha), ...size))
      // Index 0 is written as opaque black here, meaning no light
      writeFileSync(new URL(`${id}_emissive.png`, dir), lights())
    }
    console.log(`${name}: ${Object.keys(textures).length} textures`)
  }
  const lines = Object.entries(surfaces).map(([id, info]) => `  ${JSON.stringify(id)}: ${JSON.stringify(info)}`)
  writeFileSync(new URL('surfaces.json', out), `{\n${lines.join(',\n')}\n}\n`)
}
