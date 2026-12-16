// Turns the recipes in src/props.json and src/places.json into triangles.
// Metres, with y up and the front of a thing toward +z. A part stands on its at point and turns around it.
// A triangle is { p, n, t, texture, double }: three positions, normals and texture coordinates, where 1 is one tile.
import { add, nudge } from './bones.js'
import { flesh, holder } from './flesh.js'
import { hull } from './hull.js'
import { FACE_TEXTURES, moodAt, posed, seatOn, speedOf } from './rig.js'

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
const turned = ([x0, y0, z0], [ax = 0, ay = 0, az = 0]) => {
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
const shifted = (maps, x, y) => Object.fromEntries(Object.entries(maps).map(([name, data]) => [name, data.map((_, i) => {
  const n = data.length / 4096, at = Math.floor(i / n), from = Math.max(0, Math.min(63, (at >> 6) - y)) * 64 + Math.max(0, Math.min(63, (at & 63) - x))
  return data[from * n + (i % n)]
})]))
// Textures by plain name, and on demand the ones cut out of two. iris_blue~2~-1@eyes_round looks two pixels over and one up
export const wardrobe = textures => new Proxy(textures, {
  get(all, name) {
    if (typeof name !== 'string' || all[name] || !name.includes('@')) return all[name]
    const [own, shape] = name.split('@'), [base, x = 0, y = 0] = own.split('~'), texture = all[base], cut = all[shape]
    if (!texture || !cut) return undefined
    all[name] = { maps: { ...(+x || +y ? shifted(texture.maps, +x, +y) : texture.maps), alpha: cut.maps.alpha }, surface: { ...texture.surface, fit: cut.surface.fit, alpha: cut.surface.alpha } }
    return all[name]
  },
})
const fitOf = (fits, name) => fits[plain(name).at(-1)]

// How often a texture repeats over a surface of w by h metres. A strip fills the height and a face fills both
const repeats = (part, fit, w, h) => part.repeat ?? (fit === 'face' || fit === 'globe' ? [1, 1] : fit === 'strip' ? [w / h, 1] : [w / (part.tile ?? 1), h / (part.tile ?? 1)])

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

// A box, or with taper a top that is smaller than the base: 1, 0 makes a roof with a ridge
function box(part, fits) {
  const { size: dims, taper = [1, 1], faces = {} } = part, out = []
  for (const [side, [[a, sa], [b, sb], [c, sc]]] of Object.entries(SIDES)) {
    const texture = side in faces ? faces[side] : part.texture
    if (!texture) continue
    // The grain belongs to the main texture, not to a picture on one side
    const spin = texture === part.texture && AXES[part.along] === b, [w, h] = spin ? [dims[b], dims[a]] : [dims[a], dims[b]], [ru, rv] = repeats(part, part.fit ?? fitOf(fits, texture), w, h)
    const corners = [], uvs = []
    for (const [i, j] of [[0, 1], [1, 1], [1, 0], [0, 0]]) {
      const v = [0, 0, 0]
      v[a] = (i - 0.5) * sa * dims[a]
      v[b] = (j - 0.5) * sb * dims[b]
      v[c] = 0.5 * sc * dims[c]
      const s = v[1] > 0 ? [taper[0], 1, taper[1]] : [1, 1, 1]
      const spot = v.map((value, k) => value * s[k]), across = (spot[a] * sa) / dims[a] + 0.5, down = (spot[b] * sb) / dims[b] + 0.5
      corners.push([spot[0], spot[1] + dims[1] / 2, spot[2]])
      uvs.push(spin ? [down * ru, (1 - across) * rv] : [across * ru, down * rv])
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

// An outline of [radius, height] points from the bottom up, spun round the y axis. arc is how far round it goes
function lathe(part, fits) {
  const { profile, sides = 12, arc = 360, focus = 1, view, snap = [], inside, facet, cap, open } = part, out = []
  const fit = part.fit ?? fitOf(fits, part.texture), spin = part.along === 'y'
  const steps = profile.slice(1).map((b, i) => Math.hypot(b[0] - profile[i][0], b[1] - profile[i][1])), length = steps.reduce((m, v) => m + v, 0)
  const round = Math.max(...profile.map(([r]) => r)) * arc * rad
  const raw = repeats(part, fit, spin ? length : round, spin ? round : length)
  // A whole number of tiles has to meet itself round the back
  const k = spin ? 1 : 0, [ru, rv] = part.repeat || arc < 360 ? raw : raw.map((v, i) => (i === k ? Math.max(1, Math.round(v)) : v))
  const lean = profile.slice(1).map((b, i) => unit([b[1] - profile[i][1], profile[i][0] - b[0]]))
  const soft = (i, j) => (lean[j] && lean[i][0] * lean[j][0] + lean[i][1] * lean[j][1] > 0.6 ? unit([lean[i][0] + lean[j][0], lean[i][1] + lean[j][1]]) : lean[i])
  const at = (r, y, a) => [Math.sin(a) * r, y, Math.cos(a) * r], turns = Array.from({ length: sides + 1 }, (_, i) => {
    const t = (i / sides) * 2 - 1
    return focus === 1 ? (t * arc) / 2 : (Math.sign(t) * Math.abs(t) ** focus * arc) / 2
  })
  // Sides land on the edges of every view, so that layers share their corners with the skin below
  for (const edge of snap) for (const a of [-edge, edge]) turns[turns.reduce((best, v, i) => (Math.abs(v - a) < Math.abs(turns[best] - a) ? i : best), 0)] = a
  const angle = i => turns[i] * rad
  let along = 0
  for (const [i, step] of steps.entries()) {
    const [r0, y0] = profile[i], [r1, y1] = profile[i + 1], low = soft(i, i - 1), high = soft(i, i + 1), v0 = 1 - along / length, v1 = 1 - (along + step) / length
    along += step
    if (view && (y0 < view[1] - 1e-6 || y1 > view[2] + 1e-6)) continue
    for (const s of Array(sides).keys()) {
      if (view && (turns[s] < -view[0] / 2 - 1e-6 || turns[s + 1] > view[0] / 2 + 1e-6)) continue
      const a0 = angle(s), a1 = angle(s + 1), corners = [at(r0, y0, a0), at(r0, y0, a1), at(r1, y1, a1), at(r1, y1, a0)]
      const normals = facet ? undefined : [[low, a0], [low, a1], [high, a1], [high, a0]].map(([n, a]) => at(n[0], n[1], a))
      const part0 = i => (focus === 1 ? i / sides : turns[i] / arc + 0.5), across = i => turns[i] / view[0] + 0.5, down = y => (view[2] - y) / (view[2] - view[1])
      const uvs = view ? [[across(s), down(y0)], [across(s + 1), down(y0)], [across(s + 1), down(y1)], [across(s), down(y1)]] : [[s, v0], [s + 1, v0], [s + 1, v1], [s, v1]].map(([i, v]) => (spin ? [v * ru, part0(i) * rv] : [part0(i) * ru, v * rv]))
      const flip = list => (inside && list ? [...list].reverse() : list)
      out.push(...quad(flip(corners), flip(uvs), part.texture, part.double, inside && normals ? flip(normals).map(n => n.map(v => -v)) : normals))
    }
  }
  if (view || arc < 360 || open === 'both') return out
  for (const [[r, y], way] of [[profile[0], -1], [profile.at(-1), 1]]) {
    if (r < 1e-4 || open === (way < 0 ? 'bottom' : 'top')) continue
    const texture = cap ?? part.texture, scale = fitOf(fits, texture) === 'face' ? 2 * r : part.tile ?? 1
    for (const s of Array(sides).keys()) {
      const rim = [at(r, y, angle(s)), at(r, y, angle(s + 1))], p = way > 0 ? [[0, y, 0], ...rim] : [[0, y, 0], rim[1], rim[0]]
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

const shapes = { box, panel, lathe, lock, flesh, hull: (part, fits) => hull(part, name => part.fit ?? fitOf(fits, name)) }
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
  return [...base, ...layers.flatMap(({ texture, view, lift = 0 }, i) => {
    const { cap, faces, layers: _, tile, repeat, fit, along, ...rest } = whole, up = LIFT * (i + 1) + lift
    return sculpted(make({ ...rest, texture, view }), part.bumps, base.sums).map(t => ({ ...t, shadow: false, p: t.p.map((v, k) => v.map((c, j) => c + t.n[k][j] * up)) }))
  })]
}
// A part moves with its bone. One that bends has follow instead: an axis of its own, and the bones along it from low to
// high. A name that ends in _ is a pair, shared out over split metres from the right to the left. pulls are bones that take hold of a region: { bone, at, reach }.
// One that clings is held as the skin of the prop is at the same spot, for manes, collars and eyes
function jointed(triangles, { bone, follow, pulls, cling }, hold) {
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
// fits: the fit of each texture by name, from surfaces.json or the manifest
export function build(parts, fits) {
  const skin = parts.find(p => p.shape === 'flesh'), hold = skin && holder(skin)
  return parts.flatMap(part => {
    const own = dressed(part, fits), put = part.cling ? jointed(moved(own, part), part, hold) : moved(jointed(own, part), part)
    return part.shadow === false ? put.map(t => ({ ...t, shadow: false })) : put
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
// Drops what never shows, once. Mouths, eyes and lids stay whole, as a face changes them
export const lean = (triangles, textures) => {
  if (!textures) return triangles
  const keep = new Set(trimmed(triangles, textures))
  return triangles.filter(t => keep.has(t) || /^(mouth|iris|lids)_/.test(t.texture))
}
// A place is parts that belong to it and props at their spots. Gives a function from a moment to triangles,
// and with wardrobe(textures) at hand it carries less.
// A spot may say what its prop plays: { move, action, mood, look }, with look a point of the place or 'eye' for the viewer.
// path is a loop of [x, z] to go round, and riding is a prop to sit on, with a play of its own
export function scene(place, props, fits, textures) {
  const made = new Map(), skin = name => made.get(name) ?? made.set(name, lean(build(props[name].parts, fits), textures)).get(name), spots = place.props ?? [], lively = ({ prop, riding }) => props[prop].rig || riding
  const still = [...build(place.parts, fits), ...spots.filter(s => !lively(s)).flatMap(({ prop, at, turn, scale }) => moved(skin(prop), { at, turn, scale }))]
  const loops = new Map(spots.filter(s => s.path).map(s => {
    const legs = s.path.map((a, i) => [a, s.path[(i + 1) % s.path.length]]).map(([a, b]) => ({ a, b, long: Math.hypot(b[0] - a[0], b[1] - a[1]) })), whole = legs.reduce((sum, l) => sum + l.long, 0)
    const spot = d => {
      let left = ((d % whole) + whole) % whole
      const leg = legs.find(l => (left -= l.long) <= 0) ?? legs.at(-1), t = 1 + left / leg.long
      return [leg.a[0] + (leg.b[0] - leg.a[0]) * t, leg.a[1] + (leg.b[1] - leg.a[1]) * t]
    }
    return [s, spot]
  }))
  return (seconds = 0, eye = place.eye) => [...still, ...spots.flatMap((s, i) => {
    if (!lively(s)) return []
    const { prop, riding, play, scale = 1, path } = s, { rig } = props[prop], mine = { ...(path && { move: { fish: 'swim', machine: 'fly' }[rig.kind] ?? 'walk' }), ...rig.pose, ...(riding && { move: 'ride' }), ...play }, moment = seconds ? seconds + i * 1.37 : mine.seconds ?? i * 0.4, steed = riding && props[riding.prop].rig
    let { at, turn = [0, 0, 0] } = s
    if (path) {
      const spot = loops.get(s), gone = seconds * speedOf(steed ?? rig, steed ? riding.move : mine.move) * scale + (s.from ?? 0), [x0, z0] = spot(gone - 0.35), [x1, z1] = spot(gone + 0.35)
      at = [(x0 + x1) / 2, at[1], (z0 + z1) / 2]
      turn = [0, Math.atan2(x1 - x0, z1 - z0) / rad, 0]
    }
    const point = mine.look === 'eye' ? eye : mine.look, inner = point && turned(sub(point, at), [0, -turn[1], 0]).map(v => v / scale), now = moodAt(rig, { ...mine, look: inner, seconds: moment, seed: i })
    const own = posed(skin(prop), rig, now)
    if (!steed) return moved(own, { at, turn, scale })
    const under = moodAt(steed, { ...riding, prop: undefined, seconds: moment })
    return moved([...posed(skin(riding.prop), steed, under), ...moved(own, { at: seatOn(steed, under.stance, rig, now.stance) })], { at, turn, scale })
  })]
}
export const assemble = (place, props, fits) => scene(place, props, fits)()
// Every texture a place or a prop may need, by plain name
export const needed = (parts, rig) => [...new Set([...worn(parts).flatMap(plain), ...(rig?.kind === 'biped' ? FACE_TEXTURES : [])])]
export const neededBy = (place, props) => [...new Set([...needed(place.parts), ...(place.sky?.cubes ?? []).map(([name]) => name), ...(place.props ?? []).flatMap(({ prop, riding }) => [prop, riding?.prop].filter(Boolean).flatMap(name => needed(props[name].parts, props[name].rig)))])]
// The textures a list of parts wears
export const worn = parts => [...new Set(parts.flatMap(part => [part.texture, part.cap, ...Object.values(part.faces ?? {}), ...(part.layers ?? []).map(l => asLayer(l).texture), ...(part.lines ?? []).map(l => l.texture), ...(part.bands ?? []).map(b => b.texture), ...(part.patches ?? []).map(p => p.texture)]).filter(Boolean))]
