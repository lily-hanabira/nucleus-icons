// One skin grown over many blobs, so that legs, neck and tail come out of a body without a seam. Each vertex is held by the
// bones of the blobs near it, and bends with all of them. Runs in any JS host.
// A blob is { from, to, r, bone, line }: a round limb with a radius at each end. flat squeezes it along x, y and z, and
// soft is how wide it melts into the others. A hollow blob is cut out of them instead, for a socket. A line is { path, texture, tile, round }, along which the texture runs.
// wrap: 'side' is for a texture painted as a whole animal, its nose at the right and its back in the middle, and plane lays
// one on flat along two axes, for fins. A skin stays above the ground unless it is afloat
import { TAU, add, clamp, cross, dot, mix, nudge, sub, times, unit } from './bones.js'

// A body is a blob shaped like a lathe, with its profile, stretch and bumps, and goes on for ever at both ends
const shaped = ({ at, profile, bumps = [], stretch: [sx, , sz] = [1, 1, 1] }) => {
  const wide = y => {
    const i = profile.findIndex(([, h]) => h > y), [r0, y0] = profile[i > 0 ? i - 1 : i ? profile.length - 1 : 0], [r1, y1] = profile[i > 0 ? i : 0]
    return i > 0 ? mix(r0, r1, (y - y0) / (y1 - y0)) : r0
  }
  // Where a point would be without the bumps. It is worked out more closely near the neckline, which is cut to a line
  const top = profile.at(-1)[1], tall = top > 1.5 * Math.max(...profile.map(([r]) => r))
  const inner = p => {
    const q = sub(p, at)
    const again = guess => sub(q, nudge(guess, bumps)), rough = again(again(q)), k = clamp((q[1] / top - 0.68) / 0.14, 0, 1)
    return tall && k ? again(again(rough)).map((v, i) => mix(rough[i], v, k)) : rough
  }
  return { inner, wide, far: (x, y, z) => {
    const q = inner([x, y, z])
    return (Math.hypot(q[0] / sx, q[2] / sz) - wide(q[1])) * Math.min(sx, sz) * 0.9
  } }
}
const reach = blob => (blob.body ? shaped(blob.body).far : limbed(blob))
const limbed = ({ from: [ax, ay, az], to: [bx, by, bz], r: [r0, r1], flat }) => {
  const x = bx - ax, y = by - ay, z = bz - az, whole = x * x + y * y + z * z || 1, [fx, fy, fz] = flat ?? [1, 1, 1], least = Math.min(fx, fy, fz)
  return (px, py, pz) => {
    const qx = px - ax, qy = py - ay, qz = pz - az, t = clamp((qx * x + qy * y + qz * z) / whole, 0, 1)
    return (Math.hypot((qx - x * t) / fx, (qy - y * t) / fy, (qz - z * t) / fz) - r0 - (r1 - r0) * t) * least
  }
}
// How far a point is from the skin, below zero inside
export function field(blobs, soft) {
  const all = blobs.filter(b => !b.hollow).map(b => ({ far: reach(b), k: b.soft ?? soft })), cut = blobs.filter(b => b.hollow).map(b => ({ far: reach(b), k: b.soft ?? soft }))
  return (x, y, z) => {
    let d = Infinity
    for (const { far, k } of all) {
      const e = far(x, y, z), h = Math.max(0, k - Math.abs(d - e)) / k
      d = Math.min(d, e) - (h ? h * h * h * k / 6 : 0)
    }
    for (const { far, k } of cut) {
      const e = -far(x, y, z), h = Math.max(0, k - Math.abs(d - e)) / k
      d = Math.max(d, e) + (h ? h * h * h * k / 6 : 0)
    }
    return d
  }
}
const slope = (f, [x, y, z], e) => unit([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)])
// Where a ray from outside meets the skin, and the way the skin faces there
export function onSkin({ blobs, soft, cell }, from, way) {
  const f = field(blobs, soft), d = unit(way)
  let p = from
  for (const _ of Array(60).keys()) p = add(p, times(d, f(...p) * 0.8))
  return { at: p, out: slope(f, p, cell * 0.3) }
}
// Which bones hold a point, with their shares. A thick limb lets go more slowly than a thin one
const held = blobs => {
  const all = blobs.filter(b => !b.hollow).map(b => ({ far: reach(b), bone: b.bone, r: (b.r[0] + b.r[1]) / 2 }))
  return ([x, y, z]) => {
    const near = all.map(({ far, bone, r }) => ({ d: far(x, y, z), bone, r })), first = near.reduce((a, b) => (b.d < a.d ? b : a)), shares = new Map()
    for (const { d, bone, r } of near) {
      const w = Math.exp((first.d - d) / (0.32 * Math.min(r, first.r * 1.6)))
      if (w > 0.04 && w > (shares.get(bone) ?? 0)) shares.set(bone, w)
    }
    const list = [...shares].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = list.reduce((s, [, w]) => s + w, 0)
    return list.map(([bone, w]) => [bone, w / sum])
  }
}
export const holder = part => held(part.blobs)

// Steps along one axis, closer together where fine says so: { axis: [from, to, times as close] }
const steps = (low, high, cell, fine) => {
  const out = [low]
  while (out.at(-1) < high) {
    const at = out.at(-1), [a, b, k] = fine ?? [0, 0, 1]
    out.push(at + cell * (at >= a && at <= b ? k : at < a && at + cell > a ? Math.max(k, (a - at) / cell + 0.01) : 1))
  }
  return out
}
const span = (from, to, step = 1) => Array.from({ length: Math.max(0, Math.ceil((to - from) / step)) }, (_, i) => from + i * step)
const CORNERS = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], EDGES = CORNERS.flatMap((a, i) => CORNERS.flatMap((b, j) => (j > i && a.reduce((s, v, k) => s + Math.abs(v - b[k]), 0) === 1 ? [[i, j]] : [])))

function grown({ blobs, soft, cell, fine = {}, afloat }) {
  const f = field(blobs, soft), round = (b, k, i) => (b.body && k === 1 ? 0 : b.r[i]), bounds = [0, 1, 2].map(k => [Math.min(...blobs.map(b => Math.min(b.from[k] - round(b, k, 0), b.to[k] - round(b, k, 1)))) - cell * 1.5, Math.max(...blobs.map(b => Math.max(b.from[k] + round(b, k, 0), b.to[k] + round(b, k, 1)))) + cell * 1.5])
  // The same on both sides, where the blobs are
  const half = Math.max(-bounds[0][0], bounds[0][1]), right = steps(cell * 0.5 * (fine.x?.[2] ?? 1), half, cell, fine.x), even = Math.abs(bounds[0][0] + bounds[0][1]) < cell
  const grid = [even ? [...right.map(v => -v).reverse(), ...right] : steps(...bounds[0], cell, fine.x), steps(...bounds[1], cell, fine.y), steps(...bounds[2], cell, fine.z)], [X, Y, Z] = grid, [nx, ny, nz] = grid.map(g => g.length)
  const at = (i, j, k) => (k * ny + j) * nx + i, value = new Float32Array(nx * ny * nz).fill(1), BLOCK = 4
  for (const k0 of span(0, nz, BLOCK)) for (const j0 of span(0, ny, BLOCK)) for (const i0 of span(0, nx, BLOCK)) {
    const ends = [Math.min(nx, i0 + BLOCK), Math.min(ny, j0 + BLOCK), Math.min(nz, k0 + BLOCK)], a = [X[i0], Y[j0], Z[k0]], b = [X[ends[0] - 1], Y[ends[1] - 1], Z[ends[2] - 1]], d = f(...a.map((v, n) => (v + b[n]) / 2))
    const clear = Math.abs(d) > Math.hypot(...sub(b, a)) / 2 + cell * 2 + soft
    const [is, js, ks] = [span(i0, ends[0]), span(j0, ends[1]), span(k0, ends[2])]
    for (const k of ks) for (const j of js) for (const i of is) value[at(i, j, k)] = clear ? d : f(X[i], Y[j], Z[k])
  }
  const spots = new Map(), points = []
  const [is, js, ks] = [nx, ny, nz].map(n => span(0, n - 1)), [is1, js1, ks1] = [nx, ny, nz].map(n => span(1, n - 1))
  for (const k of ks) for (const j of js) for (const i of is) {
    const v = CORNERS.map(([a, b, c]) => value[at(i + a, j + b, k + c)])
    if (v.every(d => d > 0) || v.every(d => d <= 0)) continue
    const cuts = EDGES.filter(([a, b]) => v[a] > 0 !== v[b] > 0).map(([a, b]) => {
      const t = v[a] / (v[a] - v[b])
      return CORNERS[a].map((c, n) => mix(grid[n][[i, j, k][n] + c], grid[n][[i, j, k][n] + CORNERS[b][n]], t))
    })
    let p = [0, 1, 2].map(n => cuts.reduce((s, c) => s + c[n], 0) / cuts.length)
    for (const _ of [0, 1]) p = sub(p, times(slope(f, p, cell * 0.2), f(...p) * 0.9))
    spots.set(at(i, j, k), points.length)
    points.push({ p: [p[0], afloat ? p[1] : Math.max(0.001, p[1]), p[2]], n: slope(f, p, cell * 0.25) })
  }
  const faces = []
  for (const k of ks1) for (const j of js1) for (const i of is1) for (const [n, [a, b]] of [[[1, 0, 0], [[0, 1, 0], [0, 0, 1]]], [[0, 1, 0], [[0, 0, 1], [1, 0, 0]]], [[0, 0, 1], [[1, 0, 0], [0, 1, 0]]]]) {
    const inner = value[at(i, j, k)] <= 0, outer = value[at(i + n[0], j + n[1], k + n[2])] <= 0
    if (inner === outer) continue
    const c = [[1, 1], [0, 1], [0, 0], [1, 0]].map(([s, t]) => spots.get(at(i - a[0] * s - b[0] * t, j - a[1] * s - b[1] * t, k - a[2] * s - b[2] * t)))
    if (c.includes(undefined)) continue
    faces.push(...(inner ? [[c[0], c[1], c[2]], [c[0], c[2], c[3]]] : [[c[2], c[1], c[0]], [c[3], c[2], c[0]]]))
  }
  return { points, faces }
}

// Round and along a line, in tiles. The seam is underneath, or behind a leg
const laid = ({ path, tile = 0.4, round = 2, plane }) => {
  if (plane) return p => plane.map(k => p[k] / tile)
  const legs = path.slice(1).map((b, i) => ({ a: path[i], way: sub(b, path[i]), long: Math.hypot(...sub(b, path[i])) })), starts = legs.map((_, i) => legs.slice(0, i).reduce((s, l) => s + l.long, 0))
  return p => {
    let best = { d: Infinity }
    for (const [i, { a, way, long }] of legs.entries()) {
      const q = sub(p, a), raw = dot(q, way) / long ** 2, t = clamp(raw, i ? 0 : -9, i < legs.length - 1 ? 1 : 9), off = sub(q, times(way, t)), d = Math.hypot(...off)
      if (d < best.d) best = { d, off, way, along: starts[i] + t * long, over: t === raw ? 0 : i + (raw > 1 ? 1 : 0) }
    }
    // Outside a bend the texture runs on and back again, so that no patch of it stands still
    if (best.over > 0 && best.over < legs.length) {
      const [a, b] = [legs[best.over - 1], legs[best.over]], q = sub(p, b.a)
      best.along += Math.max(0, Math.min(dot(q, unit(a.way)), -dot(q, unit(b.way))))
    }
    const ahead = unit(best.way), up = Math.abs(ahead[1]) > 0.75 ? [0, 0, 1] : [0, 1, 0], side = unit(cross(up, ahead)), top = cross(ahead, side)
    return [Math.atan2(dot(best.off, side), dot(best.off, top)) / TAU * round, best.along / tile]
  }
}

// Clothes are sewn: every line is a piece of cloth of its own, cut cleanly where it meets the next and at its ends, over one
// skin without a break. A piece has follow: { from, way, stops }, the bones along it, and a piece round a body takes its
// texture as a lathe does. ends are planes to cut at, as { at, way }, or a height before the bumps as { level }, and give is how widely two pieces share a fold
const along = ({ from, way, stops, split }) => p => {
  const c = dot(sub(p, from), way), i = stops.findIndex(([, at]) => at > c), k = i > 0 ? (c - stops[i - 1][1]) / (stops[i][1] - stops[i - 1][1]) : 0, left = split && clamp(0.5 + p[0] / split / 2, 0, 1)
  return (i > 0 ? [[stops[i - 1][0], 1 - k], [stops[i][0], k]] : [[stops.at(i)[0], 1]]).flatMap(([name, w]) => (name.endsWith('_') ? [[`${name}r`, w * (1 - left)], [`${name}l`, w * left]] : [[name, w]]))
}
const wrapped = ({ body, tile = 1, fit }) => {
  const { profile, stretch: [sx, , sz] = [1, 1, 1] } = body, { inner } = shaped(body), ups = [0]
  for (const [i, [r, y]] of profile.slice(1).entries()) ups.push(ups[i] + Math.hypot(r - profile[i][0], y - profile[i][1]))
  const long = ups.at(-1), whole = Math.max(...profile.map(([r]) => r)) * TAU, [ru, rv] = fit === 'face' || fit === 'globe' ? [1, 1] : fit === 'strip' ? [Math.max(1, Math.round(whole / long)), 1] : [Math.max(1, Math.round(whole / tile)), long / tile]
  return { round: ru, height: p => inner(p)[1], lay: p => {
    const [x, y, z] = inner(p), over = profile.findIndex(([, h]) => h > y), i = over < 0 ? profile.length - 1 : Math.max(1, over), t = y > profile.at(-1)[1] ? 1 : clamp((y - profile[i - 1][1]) / (profile[i][1] - profile[i - 1][1]), 0, 1)
    return [(Math.atan2(x / sx, z / sz) / TAU + 0.5) * ru, Math.max(0.008, 1 - mix(ups[i - 1], ups[i], t) / long) * rv]
  } }
}
// What is left of a shape with corners { p, n, d } where side is not below zero
const trim = (corners, side) => corners.flatMap((a, i) => {
  const b = corners[(i + 1) % corners.length], x = side(a), y = side(b), t = x / (x - y), cut = x >= 0 !== y >= 0 && { p: a.p.map((v, k) => mix(v, b.p[k], t)), n: unit(a.n.map((v, k) => mix(v, b.n[k], t))), d: a.d.map((v, k) => mix(v, b.d[k], t)) }
  return [...(x >= 0 ? [a] : []), ...(cut ? [cut] : [])]
})
function sewn(part, fits) {
  const { points, faces } = grown(part), { lines, blobs, texture: main } = part, give = part.give ?? 0.03
  const pieces = lines.map((line, i) => {
    const own = blobs.filter(b => (b.line ?? 0) === i), fars = own.map(reach), body = own.find(b => b.body)?.body, texture = line.texture ?? main
    return { texture, ends: line.ends ?? [], hold: along(line.follow), far: p => Math.min(...fars.map(f => f(...p))), ...(body ? wrapped({ body, tile: line.tile, fit: fits?.[texture.split('@').at(-1)] }) : { round: line.round ?? 1, lay: laid(line) }) }
  })
  const spots = points.map(({ p, n }) => ({ p, n, d: pieces.map(l => l.far(p)) }))
  const weights = ({ p, d }) => {
    const first = Math.min(...d), shares = new Map(), each = d.map(v => Math.exp((first - v) / give)).map(w => (w > 0.03 ? w : 0)), sum = each.reduce((a, b) => a + b)
    for (const [i, w] of each.entries()) if (w) for (const [bone, share] of pieces[i].hold(p)) if (share) shares.set(bone, (shares.get(bone) ?? 0) + share * w / sum)
    return [...shares]
  }
  const known = new Map(), held = c => known.get(c) ?? known.set(c, weights(c)).get(c)
  return faces.flatMap(ids => pieces.flatMap(({ texture, ends, round, lay, height }, i) => {
    let shape = ids.map(k => spots[k])
    const others = pieces.map((_, k) => k).filter(k => k !== i)
    for (const k of others) if (shape.length) shape = shape.every(c => c.d[k] >= c.d[i]) ? shape : trim(shape, c => c.d[k] - c.d[i])
    for (const { at, way, level } of ends) if (shape.length) shape = trim(shape, c => (level === undefined ? -dot(sub(c.p, at), way) : level - height(c.p)))
    if (shape.length < 3) return []
    const uv = shape.map(c => lay(c.p)), first = Math.max(...uv.map(([u]) => u)), t = uv.map(([u, v]) => [first - u > round / 2 ? u + round : u, v])
    return shape.slice(2).map((_, k) => [0, k + 1, k + 2]).map(list => ({ p: list.map(k => shape[k].p), n: list.map(k => shape[k].n), t: list.map(k => t[k]), texture, double: part.double, weights: list.map(k => held(shape[k])) }))
  }))
}

const grownOnce = new WeakMap()
export function flesh(part, fits) {
  if (grownOnce.has(part.blobs)) return grownOnce.get(part.blobs)
  if (part.sewn) return grownOnce.set(part.blobs, sewn(part, fits)).get(part.blobs)
  const { blobs, lines, patches = [], texture, cell } = part, { points, faces } = grown(part), hold = held(blobs), solid = blobs.filter(b => !b.hollow), fars = solid.map(reach), lay = lines.map(laid), boned = blobs.some(b => b.bone)
  // A part of it that says follow is held along its length, as a sleeve is
  const led = lines.map(l => l.follow && along(l.follow)), weights = boned && points.map(({ p }) => {
    const near = led.some(Boolean) && fars.reduce((b, far, i) => (far(...p) < b.d ? { d: far(...p), i } : b), { d: Infinity }), lead = near && led[solid[near.i].line ?? 0]
    return lead ? lead(p) : hold(p)
  })
  const triangles = faces.map(ids => {
    const p = ids.map(i => points[i].p), middle = [0, 1, 2].map(k => (p[0][k] + p[1][k] + p[2][k]) / 3), near = fars.reduce((b, far, i) => {
      const d = far(...middle)
      return d < b.d ? { d, i } : b
    }, { d: Infinity }), line = solid[near.i].line ?? 0, { round = 2, texture: own, wrap, plane } = lines[line], t = p.map(lay[line]), first = Math.max(...t.map(c => c[0]))
    return { p, n: ids.map(i => points[i].n), t: t.map(([u, v]) => [!plane && first - u > round / 2 ? u + round : u, v]).map(([u, v]) => (wrap === 'side' ? [1 - v, 0.5 + u] : [u, v])), texture: own ?? texture, ...(boned && { weights: ids.map(i => weights[i]) }), line }
  })
  // Patches are laid on from one side, and reach through to the other unless deep says how far they go. within is a box
  // that holds them, as two corners
  const [whole, ...rest] = [triangles, ...patches.map(({ texture: name, at, size, way = 'x', deep = [-9, 9], lines: only, turn = 0, within }, i) => {
    const [a, b, c] = { x: [2, 1, 0], y: [0, 2, 1], z: [0, 1, 2] }[way], cos = Math.cos(turn / 57.3), sin = Math.sin(turn / 57.3), lift = cell * (0.05 + i * 0.012)
    return triangles.flatMap(({ line, ...t }) => {
      if (only && !only.includes(line)) return []
      if (within && !t.p.every(v => v.every((c, k) => c >= within[0][k] && c <= within[1][k]))) return []
      const uv = t.p.map(v => [(cos * (v[a] - at[a]) + sin * (v[b] - at[b])) / size[0] + 0.5, 0.5 - (cos * (v[b] - at[b]) - sin * (v[a] - at[a])) / size[1]])
      return uv.flat().every(v => v > 0 && v < 1) && t.p.every(v => v[c] >= deep[0] && v[c] <= deep[1]) ? [{ ...t, t: uv, texture: name, shadow: false, p: t.p.map((v, k) => add(v, times(t.n[k], lift))) }] : []
    })
  })]
  const out = [...whole.map(({ line, ...t }) => t), ...rest.flat()]
  grownOnce.set(part.blobs, out)
  return out
}
