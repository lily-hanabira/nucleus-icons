// Turns the recipes in src/props.json and src/places.json into triangles.
// Metres, with y up and the front of a thing toward +z. A part stands on its at point and turns around it.
// A triangle is { p, n, t, texture, double }: three positions, normals and texture coordinates, where 1 is one tile.
import { tileSpan } from './surface-policy.js'
import { gridOf } from './skirt.js'
import { add, nudge } from './bones.js'
import { flesh, holder } from './flesh.js'
import { hull } from './hull.js'
import { ear } from './ear.js'
import { visage } from './visage.js'
import { pressed } from './bindings.js'
import { spread } from './bedding.js'
import { SKIES, atHour, burning, darkness, seedOf } from './daylight.js'
import { drawn } from './cable.js'
import { accompanied, arranged } from './performer.js'
import { CABLES, PLUGS, TYPES } from './ports.js'
import { onAir, screened, screensOf } from './screens.js'
import { wiringOf } from './wiring.js'
import { aboard, boardingOf, doorAt, groundUnder, moodAt, momentOf, placeOf, posed, seatOn, settled, speedOf } from './rig.js'

const rad = Math.PI / 180
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const size = v => Math.hypot(...v)
const unit = v => {
  const d = size(v) || 1
  return v.map(c => c / d)
}

// Around z, then x, then y, in degrees
const spun = (a, b, angle) => [a * Math.cos(angle * rad) - b * Math.sin(angle * rad), a * Math.sin(angle * rad) + b * Math.cos(angle * rad)]
const turned = ([x0, y0, z0], [ax = 0, ay = 0, az = 0] = []) => {
  const [x1, y1] = spun(x0, y0, az), [y, z1] = spun(y1, z0, ax), [z, x] = spun(z1, x1, ay)
  return [x, y, z]
}
export const moved = (triangles, { at = [0, 0, 0], turn = [0, 0, 0], scale = 1 }) => triangles.map(({ p, n, ...rest }) => ({
  ...rest,
  p: p.map(v => turned(v.map(c => c * scale), turn).map((c, i) => c + at[i])),
  n: n.map(v => turned(v, turn)),
}))

// hair_blonde@beard_full is the first texture cut to the shape of the second
export const plain = name => name.split('@')
// Textures by plain name, and on demand the ones cut out of two
export const wardrobe = textures => new Proxy(textures, {
  get(all, name) {
    if (typeof name !== 'string' || all[name] || !name.includes('@')) return all[name]
    const [own, shape] = name.split('@'), texture = all[own], cut = all[shape]
    if (!texture || !cut) return undefined
    // A finer shape has the texture repeat under it
    const [w, h] = texture.surface.size ?? [64, 64], size = cut.surface.size ?? [64, 64], [W, H] = size, spread = map => {
      const n = map.length / (w * h), out = new map.constructor(W * H * n)
      for (const i of out.keys()) out[i] = map[(((Math.floor(i / n / W) % h) * w) + (Math.floor(i / n) % W) % w) * n + (i % n)]
      return out
    }
    const maps = W === w && H === h ? texture.maps : Object.fromEntries(Object.entries(texture.maps).map(([k, map]) => [k, map && spread(map)]))
    all[name] = { maps: { ...maps, alpha: cut.maps.alpha }, surface: { ...texture.surface, size, fit: cut.surface.fit, alpha: cut.surface.alpha } }
    return all[name]
  },
})
const fitOf = (fits, name) => fits[plain(name).at(-1)]

// How often a texture repeats over a surface of w by h metres. A strip fills the height and a face fills both
const repeats = (part, fit, w, h, texture = part.texture) => {
  if (part.repeat) return part.repeat
  if (fit === 'face' || fit === 'globe') return [1, 1]
  if (fit === 'strip') return [w / h, 1]
  const tile = part.crop || part.view ? part.tile ?? 1 : tileSpan(texture, part.tile ?? 1, fit)
  return [w / tile, h / tile]
}

// Each side with the axes its texture runs along: right and down, as seen from outside
const SIDES = {
  front: [[0, 1], [1, -1], [2, 1]],
  back: [[0, -1], [1, -1], [2, -1]],
  right: [[2, -1], [1, -1], [0, 1]],
  left: [[2, 1], [1, -1], [0, -1]],
  top: [[0, 1], [2, 1], [1, 1]],
  bottom: [[0, 1], [2, -1], [1, -1]],
}
const AXES = { x: 0, y: 1, z: 2 }

function quad(corners, uvs, texture, double, normals) {
  const out = []
  for (const list of [[0, 1, 2], [0, 2, 3]]) {
    const p = list.map(i => corners[i]), flat = cross(sub(p[1], p[0]), sub(p[2], p[0]))
    if (size(flat) < 1e-9) continue
    out.push({ p, n: normals ? list.map(i => normals[i]) : Array(3).fill(unit(flat)), t: list.map(i => uvs[i]), texture, double })
  }
  return out
}

// A box, or with taper a top that is smaller than the base: 1, 0 makes a roof with a ridge. crop gives a side one area of the
// texture, as [left, top, right, bottom] from 0 to 1, so that a single picture can wrap a whole carton
// A box with its edges cut back by bevel metres: a flat strip along each edge and a triangle at each corner, 44 triangles
// for 12, so that a post or a plank catches the light along its edges as worked wood does
function bevelled(part, fits) {
  const { size: dims, taper = [1, 1], faces = {}, crop = {} } = part, b = Math.min(part.bevel, Math.min(...dims) * 0.45), out = [], mid = [0, dims[1] / 2, 0]
  const corner = s => [(s[0] * dims[0] * (s[1] > 0 ? taper[0] : 1)) / 2, (s[1] * dims[1]) / 2 + dims[1] / 2, (s[2] * dims[2] * (s[1] > 0 ? taper[1] : 1)) / 2]
  const pulled = (s, c) => corner(s).map((v, i) => (i === c ? v : v - s[i] * b))
  const sideOf = (c, sign) => Object.keys(SIDES).find(side => SIDES[side][2][0] === c && SIDES[side][2][1] === sign)
  const put = (side, points) => {
    const texture = side in faces ? faces[side] : part.texture, [[a, sa], [bb, sb]] = SIDES[side]
    if (!texture) return
    const spin = texture === part.texture && AXES[part.along] === bb, [w, h] = spin ? [dims[bb], dims[a]] : [dims[a], dims[bb]], [ru, rv] = repeats(part, part.fit ?? fitOf(fits, texture), w, h, texture), [x0, y0, x1, y1] = crop[side] ?? [0, 0, ru, rv]
    const uv = q => { const across = ((q[a] - mid[a]) * sa) / dims[a] + 0.5, down = ((q[bb] - mid[bb]) * sb) / dims[bb] + 0.5; return spin ? [down * ru, (1 - across) * rv] : [x0 + across * (x1 - x0), y0 + down * (y1 - y0)] }
    for (const list of points.length > 3 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]]) {
      let q = list.map(i => points[i]), flat = cross(sub(q[1], q[0]), sub(q[2], q[0]))
      if (size(flat) < 1e-12) continue
      if (sub(q[0].map((v, i) => (v + q[1][i] + q[2][i]) / 3), mid).reduce((sum, v, i) => sum + v * flat[i], 0) < 0) q = [q[0], q[2], q[1]], flat = flat.map(v => -v)
      out.push({ p: q, n: Array(3).fill(unit(flat)), t: q.map(uv), texture, double: part.double })
    }
  }
  const signs = [-1, 1]
  for (const c of [0, 1, 2]) {
    const [u, v] = [0, 1, 2].filter(i => i !== c), at = (sc, su, sv) => { const s = [0, 0, 0]; s[c] = sc; s[u] = su; s[v] = sv; return s }
    for (const sc of signs) put(sideOf(c, sc), [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([su, sv]) => pulled(at(sc, su, sv), c)))
    // The strips along the edges that run this way, each between the two sides it joins
    for (const su of signs) for (const sv of signs) put(sideOf(u, su), [pulled(at(-1, su, sv), u), pulled(at(1, su, sv), u), pulled(at(1, su, sv), v), pulled(at(-1, su, sv), v)])
  }
  for (const sx of signs) for (const sy of signs) for (const sz of signs) put(sideOf(1, sy), [0, 1, 2].map(c => pulled([sx, sy, sz], c)))
  return out
}
function box(part, fits) {
  if (part.bevel > 0) return bevelled(part, fits)
  const { size: dims, taper = [1, 1], faces = {}, crop = {} } = part, out = []
  for (const [side, [[a, sa], [b, sb], [c, sc]]] of Object.entries(SIDES)) {
    const texture = side in faces ? faces[side] : part.texture
    if (!texture) continue
    // The grain belongs to the main texture, not to a picture on one side
    const spin = texture === part.texture && AXES[part.along] === b, [w, h] = spin ? [dims[b], dims[a]] : [dims[a], dims[b]], [ru, rv] = repeats(part, part.fit ?? fitOf(fits, texture), w, h, texture)
    const corners = [], uvs = []
    for (const [i, j] of [[0, 1], [1, 1], [1, 0], [0, 0]]) {
      const v = [0, 0, 0]
      v[a] = (i - 0.5) * sa * dims[a]
      v[b] = (j - 0.5) * sb * dims[b]
      v[c] = 0.5 * sc * dims[c]
      const s = v[1] > 0 ? [taper[0], 1, taper[1]] : [1, 1, 1]
      const spot = v.map((value, k) => value * s[k]), across = (spot[a] * sa) / dims[a] + 0.5, down = (spot[b] * sb) / dims[b] + 0.5
      corners.push([spot[0], spot[1] + dims[1] / 2, spot[2]])
      const [x0, y0, x1, y1] = crop[side] ?? [0, 0, ru, rv]
      uvs.push(spin ? [down * ru, (1 - across) * rv] : [x0 + across * (x1 - x0), y0 + down * (y1 - y0)])
    }
    out.push(...quad(corners, uvs, texture, part.double))
  }
  return out
}

// A flat sheet facing +z
function panel(part, fits) {
  const [w, h] = part.size, spin = part.along === 'y', [ru, rv] = repeats(part, part.fit ?? fitOf(fits, part.texture), spin ? h : w, spin ? w : h)
  const uvs = spin ? [[ru, 0], [ru, rv], [0, rv], [0, 0]] : [[0, rv], [ru, rv], [ru, 0], [0, 0]]
  return quad([[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]], uvs, part.texture, part.double)
}

// An outline of [radius, height] points from the bottom up, spun round the y axis. arc is how far round it goes. A third
// number from 0 to 1 squares the outline off there, as on a carton shaped bottle
function lathe(part, fits) {
  const { profile, crop, sides = 12, arc = 360, focus = 1, view, snap = [], inside, facet, cap, open } = part, out = []
  const fit = part.fit ?? fitOf(fits, part.texture), spin = part.along === 'y'
  const steps = profile.slice(1).map((b, i) => Math.hypot(b[0] - profile[i][0], b[1] - profile[i][1])), length = steps.reduce((m, v) => m + v, 0)
  const round = Math.max(...profile.map(([r]) => r)) * arc * rad
  const raw = repeats(part, fit, spin ? length : round, spin ? round : length)
  // A whole number of tiles has to meet itself round the back
  const k = spin ? 1 : 0, [ru, rv] = part.repeat || arc < 360 ? raw : raw.map((v, i) => (i === k ? Math.max(1, Math.round(v)) : v))
  const lean = profile.slice(1).map((b, i) => unit([b[1] - profile[i][1], profile[i][0] - b[0]]))
  const soft = (i, j) => (lean[j] && lean[i][0] * lean[j][0] + lean[i][1] * lean[j][1] > 0.6 ? unit([lean[i][0] + lean[j][0], lean[i][1] + lean[j][1]]) : lean[i])
  const boxy = profile.some(([, , square]) => square), at = (r, y, a, square = 0) => {
    const s = Math.sin(a), c = Math.cos(a), k = square ? r * (1 + ((s ** 8 + c ** 8) ** -0.125 - 1) * square) : r
    return [s * k, y, c * k]
  }
  const turns = Array.from({ length: sides + 1 }, (_, i) => {
    const t = (i / sides) * 2 - 1
    // Even steps along a flat side, so that a label does not stretch toward the corners
    if (boxy) {
      const side = Math.round(t * 2)
      return side * 90 + Math.atan((t * 2 - side) * 2) / rad
    }
    return focus === 1 ? (t * arc) / 2 : (Math.sign(t) * Math.abs(t) ** focus * arc) / 2
  })
  // Sides land on the edges of every view, so that layers share their corners with the skin below
  for (const edge of snap) for (const a of [-edge, edge]) turns[turns.reduce((best, v, i) => (Math.abs(v - a) < Math.abs(turns[best] - a) ? i : best), 0)] = a
  const angle = i => turns[i] * rad
  const narrow = (!fit || fit === 'tile') && !part.repeat && !crop && !view && arc === 360 && raw[k] < 0.75 && tileSpan(part.texture, null) != null
  let along = 0
  for (const [i, step] of steps.entries()) {
    const [r0, y0, q0 = 0] = profile[i], [r1, y1, q1 = 0] = profile[i + 1], low = soft(i, i - 1), high = soft(i, i + 1), v0 = 1 - along / length, v1 = 1 - (along + step) / length
    along += step
    if (view && (y0 < view[1] - 1e-6 || y1 > view[2] + 1e-6)) continue
    for (const s of Array(sides).keys()) {
      if (view && (turns[s] < -view[0] / 2 - 1e-6 || turns[s + 1] > view[0] / 2 + 1e-6)) continue
      const a0 = angle(s), a1 = angle(s + 1), corners = [at(r0, y0, a0, q0), at(r0, y0, a1, q0), at(r1, y1, a1, q1), at(r1, y1, a0, q1)]
      const normals = facet ? undefined : [[low, a0, q0], [low, a1, q0], [high, a1, q1], [high, a0, q1]].map(([n, a, q]) => {
        const s = Math.sin(a), c = Math.cos(a), flat = Math.hypot(s ** 7, c ** 7)
        return q ? unit([(s + ((s ** 7) / flat - s) * q) * n[0], n[1], (c + ((c ** 7) / flat - c) * q) * n[0]]) : at(n[0], n[1], a)
      })
      // Small poles cannot fit even one repeat. Mirror a partial tile across
      // the back instead of squeezing the entire texture onto a thin shaft.
      const part0 = i => {
        const u = focus === 1 ? i / sides : turns[i] / arc + 0.5
        return narrow ? Math.min(u, 1 - u) * raw[k] : u
      }, across = i => turns[i] / view[0] + 0.5, down = y => (view[2] - y) / (view[2] - view[1])
      const uvs = view ? [[across(s), down(y0)], [across(s + 1), down(y0)], [across(s + 1), down(y1)], [across(s), down(y1)]] : [[s, v0], [s + 1, v0], [s + 1, v1], [s, v1]].map(([i, v]) => (crop ? [crop[0] + part0(i) * (crop[2] - crop[0]), crop[1] + v * (crop[3] - crop[1])] : spin ? [v * ru, part0(i) * rv] : [part0(i) * ru, v * rv]))
      const flip = list => (inside && list ? [...list].reverse() : list)
      out.push(...quad(flip(corners), flip(uvs), part.texture, part.double, inside && normals ? flip(normals).map(n => n.map(v => -v)) : normals))
    }
  }
  if (view || arc < 360 || open === 'both') return out
  for (const [[r, y, q], way] of [[profile[0], -1], [profile.at(-1), 1]]) {
    if (r < 1e-4 || open === (way < 0 ? 'bottom' : 'top')) continue
    const texture = cap ?? part.texture, scale = fitOf(fits, texture) === 'face' ? 2 * r : tileSpan(texture, part.tile ?? 1, fitOf(fits, texture))
    for (const s of Array(sides).keys()) {
      const rim = [at(r, y, angle(s), q), at(r, y, angle(s + 1), q)], p = way > 0 ? [[0, y, 0], ...rim] : [[0, y, 0], rim[1], rim[0]]
      out.push({ p, n: Array(3).fill([0, way, 0]), t: p.map(([x, , z]) => [x / scale + 0.5, (z * way) / scale + 0.5]), texture, double: part.double })
    }
  }
  return out
}

// A lock of hair, or a blade of grass: a strip along path, whose points are [x, y, z, width], arched across. Its back is
// turned to middle, or it faces out
function lock({ path, thick = 0.2, middle, out, tile = 0.11, lay = [0, 0], texture }) {
  const rows = path.map(([x, y, z, w], i) => {
    const p = [x, y, z], a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], ahead = unit(sub(b.slice(0, 3), a.slice(0, 3))), from = out ?? sub(p, middle ?? [0, 0, 0]), slant = from.reduce((sum, v, j) => sum + v * ahead[j], 0)
    const up = unit(from.map((v, j) => v - ahead[j] * slant)), side = cross(up, ahead)
    return [-1, -0.4, 0.4, 1].map(k => ({ p: p.map((v, j) => v + side[j] * k * w * 0.5 + up[j] * (1 - k * k) * w * thick), n: unit(up.map((v, j) => v + side[j] * k * 0.6)), u: lay[0] + (k * w * 0.5) / tile }))
  })
  let down = lay[1]
  return rows.slice(1).flatMap((row, i) => {
    const v0 = down, above = rows[i]
    down += size(sub(path[i + 1].slice(0, 3), path[i].slice(0, 3))) / tile
    return [0, 1, 2].flatMap(k => {
      const c = [row[k], row[k + 1], above[k + 1], above[k]]
      return quad(c.map(({ p }) => p), c.map(({ u }, j) => [u, j < 2 ? down : v0]), texture, true, c.map(({ n }) => n))
    })
  })
}

// A sealed bag full of air: size is width, height and how far it puffs out, flat along the seams at the top and bottom
function pillow({ size: [w, h, d], texture, crop = {}, coarse }) {
  const across = coarse ? 4 : 10, seam = 0.07, downs = coarse ? [0, seam, 0.3, 0.7, 1 - seam, 1] : [0, seam, 0.11, 0.2, 0.35, 0.5, 0.65, 0.8, 0.89, 1 - seam, 1], out = []
  const spot = (u, v, way) => {
    const down = Math.max(0, Math.min(1, (v - seam) / (1 - seam * 2))), full = Math.sin(Math.PI * down)
    const puff = Math.sin(Math.PI * Math.max(0, Math.min(1, u))) ** 0.7 * full ** 0.6 * (1 + 0.1 * Math.sin(u * 11 * way + v * 8) * Math.sin(v * 19))
    return [(u - 0.5) * w * (1 - 0.09 * full ** 0.6) * way, (1 - v) * h, (puff * d * way) / 2]
  }
  const normal = (u, v, way) => {
    const e = 0.03, a = sub(spot(u + e, v, way), spot(u - e, v, way)), b = sub(spot(u, Math.max(0, v - e), way), spot(u, Math.min(1, v + e), way))
    return unit(cross(a, b))
  }
  for (const [side, way] of [['front', 1], ['back', -1]]) {
    const [x0, y0, x1, y1] = crop[side] ?? [0, 0, 1, 1]
    for (const [j, top] of downs.slice(0, -1).entries()) for (const i of Array(across).keys()) {
      const list = [[i, downs[j + 1]], [i + 1, downs[j + 1]], [i + 1, top], [i, top]].map(([k, v]) => [k / across, v])
      out.push(...quad(list.map(([u, v]) => spot(u, v, way)), list.map(([u, v]) => [x0 + u * (x1 - x0), y0 + v * (y1 - y0)]), texture, false, list.map(([u, v]) => normal(u, v, way))))
    }
  }
  return out
}

// A skin over a grid of points, each row from left to right as seen from outside, and the rows from the top down
function sheet({ rows, texture, tile = 1, crop, double, facet, round }, fits) {
  const wide = rows[0].length, last = rows.length - 1, whole = crop || fitOf(fits, texture) === 'face', [x0, y0, x1, y1] = crop ?? [0, 0, 1, 1]
  const long = list => list.reduce((out, p, i) => [...out, i ? out[i - 1] + size(sub(p, list[i - 1])) : 0], []), across = rows.map(long), down = rows[0].map((_, j) => long(rows.map(row => row[j])))
  const at = (i, j) => rows[Math.max(0, Math.min(last, i))][round ? (j + wide - 1) % (wide - 1) : Math.max(0, Math.min(wide - 1, j))], normal = (i, j) => unit(cross(sub(at(i + 1, j), at(i - 1, j)), sub(at(i, j + 1), at(i, j - 1))))
  const uv = (i, j) => (whole ? [x0 + (j / (wide - 1)) * (x1 - x0), y0 + (i / last) * (y1 - y0)] : [across[i][j] / tile, down[j][i] / tile])
  return Array.from({ length: last }, (_, i) => Array.from({ length: wide - 1 }, (_, j) => {
    const c = [[i + 1, j], [i + 1, j + 1], [i, j + 1], [i, j]]
    return quad(c.map(([a, b]) => at(a, b)), c.map(([a, b]) => uv(a, b)), texture, double, facet ? undefined : c.map(([a, b]) => normal(a, b)))
  })).flat(2)
}

// A wall with holes in it, each [x, y, width, height] from the middle of its foot. The texture runs on past them, and the
// sides of a hole are as deep as the wall is thick, so a window has something to sit in
function wall({ size: [w, h], holes = [], thick = 0.3, texture, reveal = texture, inner, tile = 1 }) {
  const cuts = holes.map(([x, y, a, b]) => [x - a / 2, y, x + a / 2, y + b]), line = (list, top) => [...new Set([list[0], ...cuts.flatMap(top), list[1]])].sort((a, b) => a - b), xs = line([-w / 2, w / 2], c => [c[0], c[2]]), ys = line([0, h], c => [c[1], c[3]]), out = []
  const at = (x0, y0, x1, y1, z, name) => quad(z ? [[x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]] : [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], (z ? [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]).map(([x, y]) => [(x + w / 2) / tile, (h - y) / tile]), name)
  for (const [j, y1] of ys.slice(1).entries()) {
    const y0 = ys[j], solid = xs.slice(1).map((x1, i) => !cuts.some(c => c[0] <= xs[i] + 1e-6 && c[2] >= x1 - 1e-6 && c[1] <= y0 + 1e-6 && c[3] >= y1 - 1e-6))
    let from = null
    for (const [i, full] of [...solid, false].entries()) {
      if (full && from === null) from = i
      if (full || from === null) continue
      out.push(...at(xs[from], y0, xs[i], y1, 0, texture), ...(inner ? at(xs[from], y0, xs[i], y1, -thick, inner) : []))
      from = null
    }
  }
  for (const [x0, y0, x1, y1] of cuts) {
    const side = (a, b, long) => out.push(...quad([[...b, 0], [...a, 0], [...a, -thick], [...b, -thick]], [[0, 0], [long / tile, 0], [long / tile, thick / tile], [0, thick / tile]], reveal))
    side([x1, y0], [x0, y0], x1 - x0)
    side([x0, y1], [x1, y1], x1 - x0)
    side([x0, y0], [x0, y1], y1 - y0)
    side([x1, y1], [x1, y0], y1 - y0)
  }
  return out
}

// A skirt as it was cut. Its triangles know the numbers of their points, so that cloth.js can let them hang
function skirt({ cut, ...rest }, fits) {
  const { lines, cols } = gridOf(cut), ids = new Map(lines.flatMap((row, r) => row.map((p, c) => [p, r * cols + c % cols])))
  // The pattern goes round a whole number of times, and runs straight down from the waist
  const tile = tileSpan(rest.texture, rest.tile, fitOf(fits, rest.texture)), round = Math.max(2, Math.round(lines[Math.floor(lines.length / 2)].reduce((sum, p, i, row) => sum + (i ? size(sub(p, row[i - 1])) : 0), 0) / tile)), top = lines[0][0][1]
  return sheet({ ...rest, rows: lines }, fits).map(t => {
    const own = t.p.map(p => ids.get(p)), over = own.some(i => i % cols > cols / 2)
    return { ...t, ids: own, t: t.p.map((p, k) => [((over && own[k] % cols === 0 ? cols : own[k] % cols) / cols) * round, (top - p[1]) / tile]) }
  })
}

const shapes = { box, wall, sheet, skirt, pillow, panel, lathe, lock, flesh, visage, ear, hull: (part, fits) => hull(part, name => part.fit ?? fitOf(fits, name)) }
// Scale each axis on its own, so a ball becomes a head or a fish
const stretched = (triangles, by) => (by ? triangles.map(({ p, n, ...rest }) => ({ ...rest, p: p.map(v => v.map((c, i) => c * by[i])), n: n.map(v => unit(v.map((c, i) => c / by[i]))) })) : triangles)
// Bumps push a surface about, as a thumb does clay. Each is the middle, the reach and the push, three numbers apiece, and
// fades to nothing at its reach. Normals are worked out again from the new shape
const pushed = (v, bumps) => add(v, nudge(v, bumps))
const spot = (p, n) => [...p, ...n].map(v => Math.round(v * 1e4) + 0).join()
function sculpted(triangles, bumps, known) {
  if (!bumps) return triangles
  const sums = known ?? new Map()
  const moved = triangles.map(t => ({ ...t, p: t.p.map(v => pushed(v, bumps)), keys: t.p.map((v, i) => spot(v, t.n[i])) }))
  if (!known) for (const { p, keys } of moved) {
    const flat = cross(sub(p[1], p[0]), sub(p[2], p[0]))
    for (const key of keys) sums.set(key, (sums.get(key) ?? [0, 0, 0]).map((v, i) => v + flat[i]))
  }
  return Object.assign(moved.map(({ keys, ...t }) => ({ ...t, n: t.n.map((n, i) => (sums.has(keys[i]) ? unit(sums.get(keys[i])) : n)) })), { sums })
}
// Layers are more textures over the same shape, each lifted a little off the one below. A layer is the name of a texture,
// or { texture, view, lift }. view is how many degrees round the front it covers, and from what height up to what height
const LIFT = 0.0004
const asLayer = layer => (typeof layer === 'string' ? { texture: layer } : layer)
function dressed(part, fits) {
  const layers = (part.layers ?? []).map(asLayer), snap = [...new Set(layers.filter(l => l.view).map(l => l.view[0] / 2))], whole = { ...part, snap }
  const make = p => stretched(shapes[part.shape](p, fits), part.stretch), base = sculpted(make(whole), part.bumps)
  return [...base, ...layers.flatMap(({ texture, view, bridge, lift = 0 }, i) => {
    const { cap, faces, layers: _, tile, repeat, fit, along, ...rest } = whole, up = LIFT * (i + 1) + lift
    return sculpted(make({ ...rest, texture, view, bridge }), part.bumps, base.sums).map(t => ({ ...t, shadow: false, p: t.p.map((v, k) => v.map((c, j) => c + t.n[k][j] * up)) }))
  })]
}
// A part moves with its bone. One that bends has follow instead: an axis of its own, and the bones along it from low to
// high. A name that ends in _ is a pair, shared out over split metres from the right to the left. pulls are bones that take hold of a region: { bone, at, reach }.
// One that clings is held as the skin of the prop is at the same spot, for manes, collars and eyes
function jointed(triangles, { shape, bone, follow, pulls, cling }, hold) {
  // A face knows its own bones
  if (shape === 'visage') return triangles
  if (cling) return triangles.map(t => ({ ...t, weights: t.p.map(hold) }))
  if (!follow && !pulls) return bone ? triangles.map(t => ({ ...t, bone })) : triangles
  const held = v => {
    const stops = follow?.stops ?? [[bone, 0]], c = v[AXES[follow?.axis ?? 'y']], i = stops.findIndex(([, at]) => at > c)
    const k = i > 0 ? (c - stops[i - 1][1]) / (stops[i][1] - stops[i - 1][1]) : 0, left = follow?.split && Math.max(0, Math.min(1, 0.5 + v[0] / follow.split / 2))
    const mix = (i > 0 ? [[stops[i - 1][0], 1 - k], [stops[i][0], k]] : [[stops.at(i)[0], 1]]).flatMap(([name, share]) => (name.endsWith('_') ? [[`${name}r`, share * (1 - left)], [`${name}l`, share * left]] : [[name, share]]))
    return (pulls ?? []).reduce((list, { bone: name, at, reach, most = 1 }) => {
      const d = at.reduce((sum, p, j) => sum + ((v[j] - p) / reach[j]) ** 2, 0), w = d < 1 ? Math.min(most, (1 - d) * 2 * most) : 0
      return w ? [...list.map(([b, share]) => [b, share * (1 - w)]), [name, w]] : list
    }, mix)
  }
  return triangles.map(t => ({ ...t, weights: t.p.map(held) }))
}
// What goes with a foot gives way at its ball: toes is { at, over }, how far ahead that is and how far round it the bend reaches
const toed = (triangles, toes) => (toes ? triangles.map(t => {
  if (t.p.every(v => v[2] <= toes.at - toes.over) || !(t.weights ?? [[[t.bone ?? '']]]).some(w => w.some(([b]) => b.startsWith('foot_')))) return t
  return { ...t, weights: t.p.map((v, i) => (t.weights?.[i] ?? [[t.bone, 1]]).flatMap(([bone, w]) => {
    const t = bone.startsWith('foot_') ? Math.max(0, Math.min(1, 0.5 + (v[2] - toes.at) / toes.over / 2)) : 0
    // A steep last can put the ankle directly above the ball. Confine
    // the blend to the sole and vamp, leaving the ankle and shaft rigid.
    const rise=toes.smooth ? Math.max(0,Math.min(1,((v[1]-toes.height)/toes.size-.029)/.041)) : 0
    const k = toes.smooth ? t*t*(3-2*t)*(1-rise*rise*(3-2*rise)) : t
    return [...(k < 1 ? [[bone, w * (1 - k)]] : []), ...(k ? [[bone.replace('foot', 'toe'), w * k]] : [])]
  })) }
}) : triangles)
// fits: the fit of each texture by name, from surfaces.json or the manifest
export function build(all, fits, detail = 1) {
  // Small round things can do with fewer sides from far off, crisp packets with fewer folds, and people with larger facets
  const simple = p => (p.shape === 'flesh' ? { ...p, cell: p.cell * (detail < 0.4 ? 2.6 : 1.7) } : p.shape === 'visage' || p.shape === 'ear' ? { ...p, coarse: true } : p.bone || p.follow || p.cling ? p : p.shape === 'pillow' ? { ...p, coarse: detail < 0.8 } : p.shape === 'lathe' && Math.max(...p.profile.map(([r]) => r)) < 0.2 ? { ...p, sides: Math.max(5, Math.round((p.sides ?? 12) * detail)) } : p), parts = detail < 1 ? all.map(simple) : all
  const skin = parts.find(p => p.shape === 'flesh'), hold = skin && holder(skin)
  return parts.flatMap(given => {
    // Bedding is laid from its recipe, and a book is bound from its own
    const part = given.shape === 'cover' ? spread(given) : given
    if (part.shape === 'book') return moved(build(pressed(part), fits, detail), part).map(t => ({ ...t, ...(part.bone && { bone: part.bone }), room: part.room }))
    const tiled = (part.shape === 'sheet' || part.shape === 'wall') && !part.crop && !part.repeat
    const surface = tiled ? { ...part, tile: tileSpan(part.texture, part.tile, part.fit ?? fitOf(fits, part.texture)) } : part
    const own = dressed(surface, fits), put = toed( part.cling ? jointed(moved(own, part), part, hold) : moved(jointed(own, part), part), part.toes)
    const tagged = part.piece || part.lamp || part.room || part.when ? put.map(t => ({ ...t, piece: part.piece, lamp: part.lamp, room: part.room, when: part.when })) : put
    return part.shadow === false ? tagged.map(t => ({ ...t, shadow: false })) : tagged
  })
}
// Leave out triangles that land on a clear part of their texture, as most of a layer does
const seen = new WeakMap()
const shows = (alpha, t, [w, h] = [64, 64]) => {
  const [[x0, x1], [y0, y1]] = [w, h].map((n, k) => [Math.floor(Math.min(...t.map(c => c[k])) * n), Math.ceil(Math.max(...t.map(c => c[k])) * n)])
  if (x1 - x0 >= w || y1 - y0 >= h) return true
  for (const y of Array(Math.max(1, y1 - y0)).keys()) for (const x of Array(Math.max(1, x1 - x0)).keys()) if (alpha[((y0 + y) & (h - 1)) * w + ((x0 + x) & (w - 1))]) return true
  return false
}
export const trimmed = (triangles, textures) => triangles.filter(({ texture, t }) => {
  const alpha = textures[texture]?.maps.alpha
  if (!alpha) return true
  if (!seen.has(t)) seen.set(t, new Map())
  const known = seen.get(t)
  if (!known.has(texture)) known.set(texture, shows(alpha, t, textures[texture].surface.size))
  return known.get(texture)
})

// A prop as it stands, or at any moment: play is { move, action, mood, look, seconds } on top of its own pose
export const shown = ({ parts, rig }, fits, play) => {
  const skin = build(parts, fits)
  return rig ? posed(skin, rig, moodAt(rig, { ...rig.pose, ...play })) : skin
}
// Another paint for what wears car_paint_, and another livery for the sides of a truck
export const repainted = (triangles, { paint, livery } = {}) => (paint || livery ? triangles.map(t => (paint && t.texture.startsWith('car_paint_') ? { ...t, texture: `car_paint_${paint}` } : livery && t.texture.startsWith('livery_') ? { ...t, texture: `livery_${livery}` } : t)) : triangles)
// What a knock does to a body: { front, rear, right, left }, each from 0 to 1. The metal goes in, folds, and loses its lamps.
// Every part is pushed by the same rule wherever it is, so panels that met before the knock still meet after it
const halved = t => {
  const mid = (list, i) => list[i].map((v, k) => (v + list[(i + 1) % 3][k]) / 2), [p, n, uv] = [t.p, t.n, t.t].map(list => [...list, mid(list, 0), mid(list, 1), mid(list, 2)])
  return [[0, 3, 5], [3, 1, 4], [5, 4, 2], [3, 4, 5]].map(c => ({ ...t, p: c.map(i => p[i]), n: c.map(i => unit(n[i])), t: c.map(i => uv[i]) }))
}
const WHOLE = /^(wheel|axle|puff|steering|trailer)/, knocked = new WeakMap()
export function crumpled(triangles, damage) {
  if (!damage) return triangles
  const key = JSON.stringify(damage), known = knocked.get(triangles) ?? knocked.set(triangles, new Map()).get(triangles)
  if (known.has(key)) return known.get(key)
  const body = triangles.filter(t => !WHOLE.test(t.bone) && !/^(beam|plume)_/.test(t.texture)), edge = (k, pick, from) => body.reduce((m, t) => pick(m, t.p[0][k], t.p[1][k], t.p[2][k]), from)
  const hits = [['front', 2, 1], ['rear', 2, -1], ['right', 0, -1], ['left', 0, 1]].filter(([name]) => damage[name]).map(([name, k, way]) => ({ k, way, hard: damage[name], end: way > 0 ? edge(k, Math.max, -Infinity) : edge(k, Math.min, Infinity), reach: k ? 0.95 : 0.4 }))
  // How far into a knock a point is, from 0 at its border to 1 at the bumper. One on the side fades along the car too
  const share = ({ k, way, end, reach }, v) => Math.max(0, 1 - ((end - v[k]) * way) / reach) * (k ? 0.72 + 0.28 * Math.cos(v[0] * 2.1 - 0.8) : Math.max(0, 1 - (v[2] / 1.1) ** 2) * Math.max(0, 1 - ((v[1] - 0.6) / 0.6) ** 2))
  const pushed = v => hits.reduce((p, hit) => {
    const { k, way, hard } = hit, t = share(hit, v)
    if (!t) return p
    const fold = Math.sin(v[2] * 23 + v[0] * 7) * Math.cos(v[0] * 17 - v[1] * 11), deep = hard * t * (k ? 0.4 * t : 0.26)
    return p.map((c, i) => c - (i === k ? way * deep : 0) + (i === 1 ? fold * 0.07 * hard * Math.min(1, t * 2) * Math.min(1, v[1]) : i === k ? 0 : Math.sin(v[2] * 19 + v[1] * 15) * 0.02 * hard * t))
  }, v)
  const near = t => hits.some(hit => t.p.some(v => share(hit, v) > 0)), split = (t, n) => (n && near(t) && Math.max(...t.p.map((v, i) => size(sub(v, t.p[(i + 1) % 3])))) > 0.15 ? halved(t).flatMap(s => split(s, n - 1)) : [t])
  const out = triangles.flatMap(t => {
    if (WHOLE.test(t.bone) || !near(t)) return [t]
    if (/^beam_head/.test(t.texture)) return []
    return split(t, 3).map(s => {
      const p = s.p.map(pushed), flat = cross(sub(p[1], p[0]), sub(p[2], p[0])), broken = s.texture.startsWith('lamp_') && hits.some(hit => share(hit, s.p[0]) > 0.4)
      return { ...s, p, n: size(flat) > 1e-9 ? Array(3).fill(unit(flat)) : s.n, ...(broken && { lamp: undefined, texture: 'glass_cracked' }) }
    })
  })
  known.set(key, out)
  return out
}
// A vehicle with all who sit in it and all it carries. seats is { driver: person } and cargo { boot: prop }, each a name or
// { prop, play } or { prop, turn, at, scale, kilos }. Doors open for whoever gets in or out, the body leans under the load,
// and the driver turns the wheel and beeps the horn. skin(name) gives the triangles of a prop
const named = v => (typeof v === 'string' ? { prop: v } : v)
export function crewed({ prop, seats = {}, cargo = {}, ...spot }, props, skin, play = {}, seed = 0) {
  const { rig } = props[prop], t = play.every ? (play.seconds ?? 0) % play.every : play.seconds ?? 0, open = { ...play.open }, load = []
  const riders = Object.entries(seats).map(([seat, value], i) => {
    const who = named(value), own = props[who.prop].rig, mine = { ...own.pose, action: undefined, move: seat === 'driver' ? 'drive' : 'passenger', ...who.play }, boards = /^get_/.test(mine.move), now = Math.max(0, t - (mine.after ?? 0)), p = boards ? momentOf(own, mine.move, now) : 1, inside = mine.move === 'get_out' ? 1 - p : p
    const { door } = placeOf(rig, seat)
    if (boards) open[door] = Math.max(open[door] ?? 0, doorAt(inside))
    load.push([seat, 75 * Math.max(0, Math.min(1, inside * 3 - 1.6))])
    return { seat, who, own, mine: { ...mine, every: undefined, seconds: boards ? now : t + i * 1.7, seed: seed + i, how: { ...boardingOf(rig, seat), wheel: seat === 'driver' } } }
  })
  const held = Object.entries(cargo).map(([mount, value]) => ({ mount, ...named(value) }))
  for (const { mount, kilos = 60 } of held) load.push([mount, kilos])
  const now = moodAt(rig, { ...play, open, load }), { stance } = now
  return [
    ...posed(repainted(crumpled(skin(prop), spot.damage), spot), rig, now),
    ...riders.flatMap(({ seat, who, own, mine }) => {
      const drives = seat === 'driver' && mine.move === 'drive', point = mine.look && mine.look !== 'eye' ? mine.look : undefined
      return settled(posed(skin(who.prop), own, moodAt(own, { ...(drives && play.action === 'honk' && { action: 'honk' }), ...mine, look: point, ...(drives && { wheel: stance.steer * 3 }) })), aboard(rig, stance, seat, own))
    }),
    ...held.flatMap(({ mount, prop: name, at, turn, scale }) => settled(moved(skin(name), { at, turn, scale }), aboard(rig, stance, mount))),
  ]
}
// How high the land is. A place has humps: { at: [x, z], size: [w, d], high, soft }, such as kerbs and speed bumps
const landOf = (humps = []) => (x, z) => humps.reduce((top, { at, size: [w, d], high, soft = 0.12 }) => Math.max(top, high * Math.max(0, Math.min(1, (w / 2 - Math.abs(x - at[0])) / soft, (d / 2 - Math.abs(z - at[1])) / soft))), 0)
// Where a vehicle on a path is, which way its wheels point, and how far its trailer lags behind
const driven = (rig, spot, gone) => {
  const own = rig.axles.filter(a => a.on !== 'trailer'), far = rig.axles.filter(a => a.on === 'trailer'), [zf, zr] = [own[0].z, own.at(-1).z], way = (a, b) => Math.atan2(a[0] - b[0], a[1] - b[1]) / rad, near = a => ((a + 540) % 360) - 180
  const [head, tail] = [spot(gone), spot(gone - zf + zr)], heading = way(head, tail), [x, z] = [Math.sin(heading * rad), Math.cos(heading * rad)], at = [tail[0] - x * zr, tail[1] - z * zr]
  const steer = Math.max(-34, Math.min(34, near(way(spot(gone + 0.3), spot(gone - 0.3)) - heading)))
  if (!far.length) return { at, heading, steer, hitch: 0 }
  const pin = rig.hitch[2], long = pin - far.reduce((sum, a) => sum + a.z / far.length, 0)
  return { at, heading, steer, hitch: near(way([at[0] + x * pin, at[1] + z * pin], spot(gone - zf + pin - long)) - heading) }
}
// Drops what never shows, once
export const lean = (triangles, textures) => {
  if (!textures) return triangles
  const keep = new Set(trimmed(triangles, textures))
  return triangles.filter(t => keep.has(t))
}
// A place can have other places in it, such as a shop in a building and that building in a town: { place, at, turn }. This
// takes them all apart into one. wear swaps textures, so that one building does for a street: { brick_red: 'brick_white' }.
// Parts that say alone stay behind. bright turns its lamps up. What is in a room keeps to itself, and room on a spot makes one room of a whole place
const rewear = (p, wear) => {
  const swap = name => wear[name] ?? name
  return { ...p, texture: swap(p.texture), ...(p.cap && { cap: swap(p.cap) }), ...(p.reveal && { reveal: swap(p.reveal) }), ...(p.faces && { faces: Object.fromEntries(Object.entries(p.faces).map(([k, v]) => [k, v && swap(v)])) }) }
}
// swap puts another place where one with that name would go, however deep: { shop_cafe: 'shop_pharmacy' }
export function whole(place, places, swap = {}) {
  const spots = (place.props ?? []).map(s => (swap[s.place] ? { ...s, place: swap[s.place] } : s))
  if (!spots.some(s => s.place)) return place
  const out = { ...place, parts: [...place.parts], lamps: [...(place.lamps ?? [])], sprites: [...(place.sprites ?? [])], props: spots.filter(s => !s.place) }
  for (const [i, s] of spots.entries()) {
    if (!s.place) continue
    const inner = whole(places[s.place], places, { ...swap, ...s.swap }), yaw = s.turn?.[1] ?? 0, put = v => turned(v, [0, yaw, 0]).map((c, k) => c + s.at[k]), name = `${s.place}_${i}`, room = own => (own || s.room ? { room: own ? `${name}/${own}` : name } : {})
    const spun = t => (yaw || t ? { turn: [t?.[0] ?? 0, (t?.[1] ?? 0) + yaw, t?.[2] ?? 0] } : {}), flat = ([x, z]) => [0, 2].map(k => put([x, 0, z])[k])
    out.parts.push(...inner.parts.filter(p => !p.alone).map(p => ({ ...(s.wear ? rewear(p, s.wear) : p), at: put(p.at), ...spun(p.turn), ...room(p.room) })))
    out.lamps.push(...(inner.lamps ?? []).map(l => ({ ...l, power: l.power * (s.bright ?? 1), at: put(l.at), ...room(l.room) })))
    out.sprites.push(...(inner.sprites ?? []).map(p => ({ ...p, at: put(p.at) })))
    out.props.push(...inner.props.map(p => ({ ...p, at: put(p.at), ...spun(p.turn), ...room(p.room), ...((p.wear || s.wear) && { wear: { ...s.wear, ...p.wear } }), ...(p.path && { path: p.path.map(flat) }), ...(Array.isArray(p.play?.look) && { play: { ...p.play, look: put(p.play.look) } }) })))
  }
  return out
}
// A place is parts that belong to it and props at their spots. Gives a function from a moment to triangles,
// and with wardrobe(textures) at hand it carries less.
// A spot may say what its prop plays: { move, action, mood, look }, with look a point of the place or 'eye' for the viewer.
// path is a loop of [x, z] to go round at its own speed, or at pace metres a second for what has wheels, and riding is a prop to sit on, with a play of its own. For a vehicle there are paint,
// livery, seats, cargo and damage as well, as in crewed. playing on a person, player on an instrument and stool are as in accompanied.
// A spot with an id can have cables: { from, to, cable, long, through }, as in wiring.js. What comes back has the wiring of the
// place, and whatever is moved, cut or switched off there shows from then on.
// A prop with screens shows its demo, or says screen: 'off' or 'on'. What comes back has screens by the id of the spot, each as in
// screens.js, to turn on and draw on
// The triangles come with the lamps that burn, and at an hour also with the light of that hour, for stage to use. An hour
// counts in places that have one. when on a part or a lamp says what hours it keeps, as in daylight.js, and what has a room
// is lit by the lamps of that room and by nothing else but the sun
export function scene(place, props, fits, textures) {
  const made = new Map(), skin = (name, far = 0) => {
    const key = `${name} ${+far}`
    return made.get(key) ?? made.set(key, lean(build(props[name].parts, fits, props[name].rig ? [1, place.detail, 0.3][+far] : place.detail), textures)).get(key)
  }, all = place.props ?? [], wiring = (place.cables || all.some(s => s.in)) && wired(place, props).wiring
  // What sits in something else is where that puts it, unless the place says so already
  const spots = all.map(s => (s.in && !s.at ? { ...s, at: wiring.item(s.id).at, turn: wiring.item(s.id).turn } : s)), lively = ({ id, prop, screen, riding, playing, player }) => props[prop].rig || (props[prop].screens && (id || screen)) || riding || playing || player || (wiring && id), land = landOf(place.humps)
  const shows = new Map(spots.filter(s => props[s.prop].screens && (s.id || s.screen)).map((s, i) => {
    const screens = screensOf(props[s.prop], { state: s.screen })
    return [s, { id: s.id ?? `screen_${i}`, screens, list: Object.values(screens) }]
  }))
  let air = {}
  const roomed = (triangles, s, i) => (s.room || s.wear || triangles.some(t => t.room) ? triangles.map(t => ({ ...t, ...(s.wear?.[t.texture] && { texture: s.wear[t.texture] }), room: t.room ? `${i}:${t.room}` : s.room })) : triangles)
  const still = [...build(place.parts, fits), ...spots.flatMap((s, i) => (lively(s) ? [] : roomed(moved(skin(s.prop), s), s, i)))], seeds = new Map(), seed = name => seeds.get(name) ?? seeds.set(name, seedOf(name)).get(name)
  const lamps = [...(place.lamps ?? []), ...spots.flatMap((s, i) => (props[s.prop].lamps ?? []).map(l => ({ ...l, at: turned(l.at.map(v => v * (s.scale ?? 1)), s.turn).map((v, k) => v + s.at[k]), room: l.room ? `${i}:${l.room}` : s.room, seed: i })))]
  // What burns only at times, as it is at an hour
  const timed = still.filter(t => t.when), lasting = timed.length ? still.filter(t => !t.when) : still
  let known = {}
  const lit = hour => {
    if (known.hour !== hour || !known.list) known = { hour, list: [...lasting, ...timed.map(t => ({ ...t, glow: burning(t.when, hour, seed(t.room ?? '')) }))], lamps: lamps.map(l => ({ ...l, power: l.power * burning(l.when, hour, seed(l.room ?? l.seed ?? '')) })).filter(l => l.power > 0.01) }
    return known
  }
  const loops = new Map(spots.filter(s => s.path).map(s => {
    const legs = s.path.map((a, i) => [a, s.path[(i + 1) % s.path.length]]).map(([a, b]) => ({ a, b, long: Math.hypot(b[0] - a[0], b[1] - a[1]) })), whole = legs.reduce((sum, l) => sum + l.long, 0)
    const spot = d => {
      let left = ((d % whole) + whole) % whole
      const leg = legs.find(l => (left -= l.long) <= 0) ?? legs.at(-1), t = 1 + left / leg.long
      return [leg.a[0] + (leg.b[0] - leg.a[0]) * t, leg.a[1] + (leg.b[1] - leg.a[1]) * t]
    }
    return [s, spot]
  }))
  // Where detail is spared, so it is for whoever is further off than this
  const FAR = 9, parked = new Map()
  const live = (seconds, eye, hour, shone) => spots.flatMap((given, i) => {
    const item = wiring && given.id && wiring.items.get(given.id), s = item && !given.path ? { ...given, at: item.at, turn: item.turn } : given
    if (!lively(s)) return []
    const tier = at => {
      const far = place.detail < 1 ? Math.hypot(...sub(at, eye)) : 0
      return far > FAR * 2.4 ? 2 : far > FAR ? 1 : 0
    }
    // Nobody makes out who is in a room down the street
    if (place.detail < 1 && s.room && Math.hypot(...sub(s.at, eye)) > FAR * 3.4) return []
    if (parked.has(given)) return parked.get(given)
    if (!props[s.prop].rig && !s.riding) return unlit(roomed(moved(skin(s.prop, tier(s.at)), s), s, i), item, given)
    const { prop, riding, play, scale = 1, path } = s, { rig } = props[prop], mine = { ...(path && { move: { fish: 'swim', machine: 'fly', vehicle: 'drive' }[rig.kind] ?? 'walk' }), ...rig.pose, ...(riding && { move: 'ride' }), ...play }, moment = mine.exact ? seconds : seconds ? seconds + i * 1.37 : mine.seconds ?? i * 0.4, steed = riding && props[riding.prop].rig
    let { at, turn = [0, 0, 0] } = s
    if (rig.kind === 'vehicle') {
      const gone = path ? seconds * (s.pace ?? speedOf(rig, mine.move) * scale) + (s.from ?? 0) : 0, way = path ? driven(rig, loops.get(given), gone) : { at: [at[0], at[2]], heading: turn[1] }, spot = [way.at[0], at[1], way.at[1]]
      // After dark whoever drives puts the lamps on, and they light the road
      const night = hour !== undefined && s.seats?.driver && mine.move !== 'park' && darkness(hour) > 0.4, place0 = { at: spot, turn: [0, way.heading, 0], scale }, ends = [rig.axles[0].z + 0.9, rig.axles.at(-1).z - 0.9]
      if (night) shone.push({ at: turned([0, 0.9, ends[0] + 2.6], place0.turn).map((v, k) => v + spot[k]), color: '#fdf5d9', power: 1.5, reach: 1.9 }, { at: turned([0, 0.8, ends[1] - 0.5], place0.turn).map((v, k) => v + spot[k]), color: '#f04030', power: 0.5, reach: 0.8 })
      const out = roomed(moved(crewed(s, props, name => skin(name, name === prop ? 0 : Math.max(tier(spot), place.detail < 1 ? 1 : 0)), { ...(path && { spin: gone / rig.axles[0].r / rad }), steer: way.steer, hitch: way.hitch, ground: place.humps && groundUnder(rig, spot, way.heading, land), ...mine, ...(night && { lights: [...new Set([...(mine.lights ?? []), 'head', 'beam', 'tail'])] }), seconds: moment }, i), place0), s, i)
      // What stands empty looks the same the next time
      if (!path && mine.move === 'park' && !s.seats && !mine.action) parked.set(given, out)
      return out
    }
    if (path) {
      const spot = loops.get(given), gone = seconds * speedOf(steed ?? rig, steed ? riding.move : mine.move) * scale + (s.from ?? 0), [x0, z0] = spot(gone - 0.35), [x1, z1] = spot(gone + 0.35)
      at = [(x0 + x1) / 2, at[1], (z0 + z1) / 2]
      turn = [0, Math.atan2(x1 - x0, z1 - z0) / rad, 0]
    }
    const point = mine.look === 'eye' ? eye : mine.look, inner = point && turned(sub(point, at), [0, -turn[1], 0]).map(v => v / scale), heard = s.playing || s.player
    // Whoever plays walks along a path, and otherwise stands or sits as the instrument asks
    if (heard) {
      const all = accompanied(s, props, name => skin(name, tier(at)), { ...(path && { move: 'walk' }), ...play, look: inner, seconds: moment, seed: i }), tool = wiring?.items.get(s.playing?.id)
      if (tool) wiring.carry(tool.id, carried({ at, turn, scale }, all.held))
      return unlit(roomed(moved(all, { at, turn, scale }), s, i), item ?? tool, given)
    }
    const now = moodAt(rig, { ...mine, look: inner, seconds: moment, seed: i })
    const own = posed(skin(prop, tier(at)), rig, now)
    if (item && path) wiring.carry(item.id, { at, turn })
    if (!steed) return unlit(roomed(moved(own, { at, turn, scale }), s, i), item, given)
    const under = moodAt(steed, { ...riding, prop: undefined, seconds: moment })
    return moved([...posed(skin(riding.prop), steed, under), ...moved(own, { at: seatOn(steed, under.stance, rig, now.stance) })], { at, turn, scale })
  })
  // Without power a screen is dark. Only what is wired up needs any
  const unlit = (triangles, item, spot) => {
    const { dark = {} } = item?.made ?? {}, power = !item || wiring.live(item.id), list = shows.get(spot)?.list ?? [], how = { power, signal: !item || sent(item) }
    const swap = { ...(!power && dark), ...Object.fromEntries(list.map(s => [s.wears, s.shows(how)])) }
    Object.assign(air, onAir(list, how))
    return Object.keys(swap).length ? triangles.map(t => (swap[t.texture] ? { ...t, texture: swap[t.texture] } : t)) : triangles
  }
  // Whether something that is on is plugged into it to show. What has nowhere to plug it in has its own picture
  const sent = ({ id, ports }) => {
    const ins = Object.keys(ports).filter(k => TYPES[ports[k].type].picture && ports[k].role === 'in')
    return !ins.length || ins.some(k => {
      const link = wiring.linkAt(id, k), from = link?.ends.find(e => e.item !== id)
      return link && wiring.joined(link) && wiring.live(from.item)
    })
  }
  const hung = new Map(), cabled = () => wiring.links.flatMap(link => {
    const key = JSON.stringify([link.whole, link.cut, link.long, link.ends.map(e => (e.in ? Object.values(wiring.spot(e)) : e.lies)).flat(2).map(v => v.toFixed(3)), wiring.path(link).slice(1, -1).flat().map(v => v.toFixed(3))]), was = hung.get(link.id)
    if (was?.key !== key) hung.set(link.id, { key, triangles: drawn(wiring, link, { floor: place.floor }).map(t => ({ ...t, room: link.room })) })
    return hung.get(link.id).triangles
  })
  return Object.assign((seconds = 0, eye = place.eye, hour = place.hour) => {
    air = {}
    const now = lit(hour), shone = [...now.lamps], list = [...now.list, ...live(seconds, eye, hour, shone), ...(wiring ? cabled() : [])]
    return Object.assign(list, { lamps: shone, ...(shows.size && { screens: air }), ...(hour !== undefined && { light: atHour(place, hour) }) })
  }, { wiring, screens: Object.fromEntries([...shows.values()].map(({ id, screens }) => [id, screens])) })
}
// Where something is that a person has in hand, from where the person is
const carried = ({ at, turn, scale }, held) => ({ at: turned(held.at.map(v => v * scale), turn).map((v, k) => v + at[k]), axes: held.axes.map(row => turned(row, turn)), scale: scale * held.size })
// The wiring of a place, and what is wrong with it
export const wired = (place, props) => wiringOf(place, props, s => carried({ turn: [0, 0, 0], scale: 1, ...s }, arranged(s, props, { ...s.play, look: undefined }).now.place))
export const assemble = (place, props, fits) => scene(place, props, fits)()
// Every texture a place or a prop may need, by plain name
export const needed = (parts, rig) => [...new Set([...worn(parts).flatMap(plain), ...worn(parts.filter(p => p.lamp)).filter(name => name.startsWith('lamp_')).map(name => `${name}_on`)])]
const aboardOf = ({ prop, riding, playing, player, stool, seats = {}, cargo = {} }) => [prop, riding?.prop, stool, ...[playing, player, ...Object.values({ ...seats, ...cargo })].filter(Boolean).map(v => named(v).prop)].filter(Boolean)
export const neededBy = (place, props) => [...new Set([...needed(place.parts), ...(place.sky?.cubes ?? []).map(([name]) => name), ...(place.hour === undefined ? [] : SKIES), ...((place.cables ?? []).length ? [...Object.values(CABLES), ...Object.values(PLUGS)].map(c => c.texture ?? 'plastic_black').concat('metal_copper') : []), ...(place.props ?? []).flatMap(s => [...(s.id || s.screen ? screened(props[s.prop]) : []), ...(s.id ? Object.values({ ...props[s.prop].dark, ...props[named(s.playing ?? s.prop).prop].dark }) : []), ...(s.paint ? [`car_paint_${s.paint}`] : []), ...Object.values(s.wear ?? {}), ...(s.livery ? [`livery_${s.livery}`] : []), ...(s.damage ? ['glass_cracked'] : []), ...aboardOf(s).flatMap(name => needed(props[name].parts, props[name].rig))])])]
// The textures a list of parts wears
export const worn = parts => [...new Set(parts.flatMap(part => [part.texture, part.cap, part.reveal, part.inner, ...Object.values(part.faces ?? {}), ...Object.values(part.tones ?? {}), ...(part.layers ?? []).map(l => asLayer(l).texture), ...(part.lines ?? []).map(l => l.texture), ...(part.bands ?? []).map(b => b.texture), ...(part.patches ?? []).map(p => p.texture), ...(part.cuts ?? []).map(c => c.texture)]).filter(Boolean))]
