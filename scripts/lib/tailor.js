// Fits armour to whoever wears it. Runs in any JS host.
// A piece is a pattern and not a mesh. It says where on a body it goes, as an angle round a limb and a height along it, and how
// it stands off from there. Rays from inside the limb find the finished skin, with clothes and whatever else is on already, and
// the piece is laid over what they meet. So one pattern fits everyone, and the next one goes over it.
// Cloth, leather and mail are held by the same bones as the skin under them. A plate must not bend, so it is a bone of its own,
// which rides on the skin below its middle. Skin that is covered is left out, and what would still show through in a set of
// hard poses is given more room before the piece is made
import { fabricOf } from './fabric.js'
import { tileSpan } from './surface-policy.js'
import { TAU, add, aimed, axes, back, clamp, cross, deg, dot, mix, on, sub, through, times, unit } from './bones.js'
import { bind, bones, measure, mount } from './humanoid.js'
import { ACTIONS, MOVES, layered } from './humanoid.js'
import { trunkOf } from './torso.js'

const SIDES = ['r', 'l'], count = n => Array.from({ length: Math.max(0, n) }, (_, i) => i)
// A line through points given as [at, value], flat past both ends and round at each point
const curve = (points, x) => {
  if (typeof points === 'number') return points
  const i = points.findIndex(([at]) => at > x)
  if (i <= 0) return points.at(i ? -1 : 0)[1]
  const [a, v] = points[i - 1], [b, w] = points[i], t = (x - a) / (b - a)
  return mix(v, w, t * t * (3 - 2 * t))
}
// Which bones a thing is held by, the strongest first
const strongest = list => list.reduce((a, b) => (b[1] > a[1] ? b : a))[0]
const merged = lists => {
  const out = new Map()
  for (const [list, share] of lists) for (const [bone, w] of list) out.set(bone, (out.get(bone) ?? 0) + w * share)
  const kept = [...out].filter(([, w]) => w > 0.01).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = kept.reduce((s, [, w]) => s + w, 0)
  return kept.map(([bone, w]) => [bone, w / sum])
}
const heldBy = (t, i) => t.weights?.[i] ?? [[t.bone, 1]]

// ---- Where a piece can go. Each place has an axis inside the body. u is the angle round it in degrees, from the front or from the
// outer side, and v how far along it is. ends are domes, where rays fan out over a shoulder, a crown or a toe
// size is for how thick and wide things are there, and bones are those whose skin counts
const line = (marks, v) => {
  const i = clamp(Math.floor(v), 0, marks.length - 2)
  return marks[i] + (v - i) * (marks[i + 1] - marks[i])
}
const unline = (marks, d) => {
  const i = clamp(marks.findLastIndex(at => at <= d), 0, marks.length - 2)
  return i + (d - marks[i]) / (marks[i + 1] - marks[i])
}
function placesOf(rig) {
  const m = measure(rig), b = bind(rig), out = {}, T = m.torso, head = mount(rig, 'head', b), thick = (m.tall + m.wide.girth) / 2
  out.trunk = { at: [0, m.hip, 0], way: [0, 1, 0], ref: [0, 0, 1], side: [1, 0, 0], marks: [0, T], top: { from: 0.34, r: 0.14 }, size: thick, bones: /^(hips|chest|thigh_.|cape)$/, outer: true }
  out.head = { at: head.at, way: [0, 1, 0], ref: [0, 0, 1], side: [1, 0, 0], marks: [0, m.head], top: { from: 0.14, r: 0.1 }, size: m.head, zone: 'head', outer: true }
  // Round the shoulders with the arms in it, and round what there is of a neck
  out.mantle = { ...out.trunk, bones: /^(hips|chest|upper_.)$/, outer: false }
  const collar = m.hip + trunkOf(rig).brink, tall = head.at[1] - collar
  out.neck = { at: [0, collar, head.at[2] * 0.4 - 0.016 * m.head], way: [0, 1, 0], ref: [0, 0, 1], side: [1, 0, 0], marks: [0, Math.max(0.02 * m.tall, tall)], size: thick, zone: 'neck', bones: /^(chest|hips)$/, short: tall < 0.035 * m.tall }
  for (const [i, n] of SIDES.entries()) {
    const k = i ? 1 : -1, outward = [k, 0, 0], a = b[`upper_${n}`].at, e = b[`fore_${n}`].at, w = b[`hand_${n}`].at, way = unit(sub(w, a)), ref = unit(sub(outward, times(way, dot(outward, way)))), limbs = m.wide.limbs
    out[`arm_${n}`] = { at: a, way, ref, side: [0, 0, 1], marks: [0, m.upper, m.upper + m.fore], low: { from: 0, r: 0.28 }, size: limbs, bones: new RegExp(`^(upper|fore|twist|hand)_${n}$`) }
    // Over the shoulder, with the trunk beside it
    out[`shoulder_${n}`] = { ...out[`arm_${n}`], bones: new RegExp(`^(chest|hips|upper_${n}|fore_${n})$`) }
    const hand = b[`hand_${n}`]
    out[`hand_${n}`] = { at: hand.at, way: hand.axes[1], ref: times(hand.axes[0], -k), side: hand.axes[2], marks: [0, 0.09 * m.hands], size: m.hands, bones: new RegExp(`^(hand|twist|fore|index_1|middle_1|ring_1|little_1)_${n}$`) }
    for (const digit of ['index', 'middle', 'ring', 'little']) for (const j of [1, 2, 3]) {
      const bone = b[`${digit}_${j}_${n}`], next = b[`${digit}_${j + 1}_${n}`], long = next ? Math.hypot(...sub(next.at, bone.at)) : 0.018 * m.hands, [x, y, z] = bone.axes
      out[`${digit}_${j}_${n}`] = { at: bone.at, way: y, ref: times(x, -k), side: z, marks: [0, long], size: m.hands, bones: new RegExp(`^${digit}_._${n}$`) }
    }
    const hip = b[`thigh_${n}`].at, f = b[`foot_${n}`].at, down = unit(sub(f, hip))
    out[`leg_${n}`] = { at: hip, way: down, ref: unit(sub([0, 0, 1], times(down, down[2]))), side: outward, marks: [0, m.thigh, m.thigh + m.shin], size: limbs, bones: new RegExp(`^(hips|thigh_${n}|shin_${n}|foot_${n}|toe_${n})$`) }
    out[`foot_${n}`] = { at: [f[0], f[1] - m.ankle + 0.02 * m.feet, f[2] - 0.055 * m.feet], way: [0, 0, 1], ref: [0, 1, 0], side: outward, marks: [0, 0.24 * m.feet], top: { from: 0.82, r: 0.2 }, size: m.feet, bones: new RegExp(`^(foot|toe)_${n}$`) }
  }
  return out
}
// The ray for a spot, and the spot for a point in space
const rayAt = (f, u, v) => {
  const a = u / deg, round = add(times(f.ref, Math.cos(a)), times(f.side, Math.sin(a))), { top, low } = f, dome = top && v > top.from ? [top, 1] : low && v < low.from ? [low, -1] : null
  if (!dome) return { from: add(f.at, times(f.way, line(f.marks, v))), way: round }
  const [{ from, r }, s] = dome, e = Math.min(1.5, Math.abs(v - from) / r)
  return { from: add(f.at, times(f.way, line(f.marks, from))), way: add(times(round, Math.cos(e)), times(f.way, Math.sin(e) * s)) }
}
const spotAt = (f, p) => {
  const q = sub(p, f.at), x = dot(q, f.ref), z = dot(q, f.side), h = dot(q, f.way), wide = Math.hypot(x, z), { top, low } = f, u = Math.atan2(z, x) * deg
  for (const [dome, s] of [[top, 1], [low, -1]]) if (dome) {
    const over = (h - line(f.marks, dome.from)) * s
    if (over > 0) return { u, v: dome.from + s * Math.atan2(over, wide) * dome.r, r: Math.hypot(over, wide) }
  }
  return { u, v: unline(f.marks, h), r: wide }
}

// ---- The skin as rays see it: its triangles sorted by height
const BINS = 64
function surveyed(f) {
  const bins = new Map(), key = v => Math.floor(v * BINS)
  const put = t => {
    const vs = t.p.map(p => spotAt(f, p).v), [a, b] = [Math.min(...vs), Math.max(...vs)], edge1 = sub(t.p[1], t.p[0]), edge2 = sub(t.p[2], t.p[0]), face = cross(edge1, edge2), out = dot(face, t.n[0]) + dot(face, t.n[1]) + dot(face, t.n[2]) < 0 ? -1 : 1, it = { t, a: t.p[0], edge1, edge2, out }
    for (const i of count(key(b + 0.02) - key(a - 0.02) + 1)) {
      const k = key(a - 0.02) + i
      if (!bins.has(k)) bins.set(k, [])
      bins.get(k).push(it)
    }
  }
  // Where a ray leaves the body it starts in. What lies close above that is another layer on it, and what comes after a gap is another limb
  const cast = (u, v) => {
    const { from, way } = rayAt(f, u, v), hits = []
    for (const it of bins.get(key(v)) ?? []) {
      const { a, edge1: e1, edge2: e2 } = it, hx = way[1] * e2[2] - way[2] * e2[1], hy = way[2] * e2[0] - way[0] * e2[2], hz = way[0] * e2[1] - way[1] * e2[0], det = e1[0] * hx + e1[1] * hy + e1[2] * hz
      if (Math.abs(det) < 1e-14) continue
      const sx = from[0] - a[0], sy = from[1] - a[1], sz = from[2] - a[2], k1 = (sx * hx + sy * hy + sz * hz) / det
      if (k1 < -1e-4 || k1 > 1.0001) continue
      const qx = sy * e1[2] - sz * e1[1], qy = sz * e1[0] - sx * e1[2], qz = sx * e1[1] - sy * e1[0], k2 = (way[0] * qx + way[1] * qy + way[2] * qz) / det
      if (k2 < -1e-4 || k1 + k2 > 1.0001) continue
      const r = (e2[0] * qx + e2[1] * qy + e2[2] * qz) / det
      if (r > 1e-4) hits.push({ r, t: it.t, k: [1 - k1 - k2, k1, k2], leaves: det * it.out < 0 })
    }
    if (!hits.length) return null
    hits.sort((a, b) => a.r - b.r)
    let best = null
    for (const h of hits) {
      if (!f.outer && best && h.r - best.r > 0.03 * f.size) break
      if (h.leaves || f.outer) best = h
    }
    if (!best) return null
    return { triangle: best.t, bary: best.k, r: best.r, draped: best.t.draped, n: unit([0, 1, 2].map(j => best.t.n[0][j] * best.k[0] + best.t.n[1][j] * best.k[1] + best.t.n[2][j] * best.k[2])), weights: merged([0, 1, 2].map(i => [heldBy(best.t, i), best.k[i]])) }
  }
  return { put, cast }
}

// ---- Poses in which armour has the hardest time
const CLIPS = [['walk', 0], ['walk', 0.5], ['run', 0.15], ['run', 0.65], ['crouch', 0], ['sit', 0], ['kneel', 0], ['stand', 0, 'swing_1h', 0.28], ['stand', 0, 'swing_1h', 0.6], ['stand', 0, 'slam', 0.34], ['stand', 0, 'slam', 0.6], ['stand', 0, 'shoot_bow', 0.55], ['stand', 0, 'cheer', 0.25], ['stand', 0, 'fold_arms', 0], ['stand', 0, 'kick', 0.45]]
export const stanceOf = (rig, [move, p, action, q]) => {
  const stance = MOVES[move].at(p, rig)
  return action ? layered(stance, ACTIONS[action].at(q, rig)) : stance
}
// What carries a point from where it was made to a pose
const carriers = (from, to) => Object.fromEntries(Object.entries(from).map(([name, { at, axes: m }]) => {
  const now = to[name], turn = [0, 1, 2].map(k => add(add(times(now.axes[0], m[0][k]), times(now.axes[1], m[1][k])), times(now.axes[2], m[2][k])))
  return [name, { turn, at: sub(now.at, through(turn, at)) }]
}))
const taken = (moves, weights, v, spot = 1) => weights.reduce((out, [bone, w]) => {
  const { turn, at } = moves[bone], p = through(turn, v)
  return [out[0] + (p[0] + at[0] * spot) * w, out[1] + (p[1] + at[1] * spot) * w, out[2] + (p[2] + at[2] * spot) * w]
}, [0, 0, 0])
// Shoulder plates go where the arm points, but when it rolls in its socket they stay on top. swing is the arm without that roll
const swung = (from, to, moves) => Object.fromEntries(SIDES.map(n => {
  const name = `upper_${n}`, turn = moves.chest.turn, a = unit(through(turn, from[name].axes[1])), b = unit(to[name].axes[1]), v = cross(a, b), k = 1 / Math.max(0.05, 1 + dot(a, b))
  // The shortest way from the one to the other, after what the chest does
  const bent = p => add(add(times(p, dot(a, b)), cross(v, p)), times(v, dot(v, p) * k)), whole = turn.map(bent)
  return [`swing_${n}`, { turn: whole, at: sub(to[name].at, through(whole, from[name].at)) }]
}))
// The bones that plates are. One goes to where the skin under its middle goes, and turns as that does, but keeps its shape
export function platesAt(plates, from, to) {
  const moves = carriers(from, to), out = {}
  Object.assign(moves, swung(from, to, moves))
  for (const [name, { at, weights, contacts }] of Object.entries(plates)) {
    out[name] = { at: taken(moves, weights, at), axes: aimed(taken(moves, weights, [0, 1, 0], 0), taken(moves, weights, [0, 0, 1], 0)) }
    // Push the entire plate away from the sleeve or preceding lame.
    if (contacts) {
      const pose = out[name], start = pose.at
      for (const { local, surface, support, normal, gap } of contacts) {
        const axis = unit(taken(moves, support, normal, 0))
        const available = dot(axis, sub(on(pose, local), taken(moves, support, surface)))
        if (available < gap) pose.at = add(pose.at, times(axis, gap - available))
      }
      const lift = sub(pose.at, start), length = Math.hypot(...lift)
      if (length > .016) pose.at = add(start, times(lift, .016 / length))
    }
    Object.assign(moves, carriers({ [name]: { at, axes: axes() } }, { [name]: out[name] }))
  }
  return out
}
export const plateRest = plates => Object.fromEntries(Object.entries(plates).map(([name, { at }]) => [name, { at, axes: axes() }]))

// ---- One wearer, from the triangles of a body and its rig. skin gives each triangle a zone if its bones do not say enough
// Bind-time only. Hidden supporting faces still drive their outer layer.
// Do not embed a recursive tree of underlying triangles in the mesh.
const anchors = new WeakMap()
export const surfaceAnchor = point => anchors.get(point)
export function transferPanel(source,point,offset,shared) {
  const anchor=anchors.get(source)
  if (anchor?.node==null) return
  if (!shared.has(anchor)) shared.set(anchor,{...anchor,node:anchor.node+offset})
  anchors.set(point,shared.get(anchor))
}

export function tailor(rig, skin) {
  const places = placesOf(rig), seen = new Map(), worn = [], plates = {}, rest = bind(rig), m = measure(rig)
  let poses = null
  const real = weights => {
    const name = strongest(weights)
    return plates[name] ? real(plates[name].weights) : name.replace('swing_', 'upper_')
  }
  const belongs = (f, t) => {
    if (t.loose) return false
    if (f.zone === 'head' || t.zone) return t.zone === 'head' && Boolean(f.zone)
    return f.bones.test(real(heldBy(t, 0)))
  }
  const surveyOf = name => {
    if (!seen.has(name)) {
      const s = surveyed(places[name])
      for (const t of [...skin, ...worn]) if (!t.hair && !t.seam && belongs(places[name], t)) s.put(t)
      seen.set(name, s)
    }
    return seen.get(name)
  }
  const laid = t => {
    worn.push(t)
    if (t.under || t.seam) return
    for (const [name, s] of seen) if (belongs(places[name], t)) s.put(t)
  }
  // Where the arms come out of the trunk, and where the neck does, as heights of the trunk. Patterns are drawn for the first of BUILT
  const BUILT = [0.31, 0.5], trunk = (() => {
    const { cast } = surveyOf('trunk'), last = (u, from, to) => count(Math.round((to - from) / 0.01)).map(i => from + i * 0.01).findLast(v => cast(u, v)) ?? from
    const pit = Math.min(last(90, 0.1, 0.46), last(-90, 0.1, 0.46), last(100, 0.1, 0.46)), neck = Math.min(...[0, 40, 180, 140].map(u => last(u, 0.36, 0.6)))
    return { pit: clamp(pit - 0.02, 0.16, 0.36), neck: clamp(neck - 0.005, 0.42, 0.56) }
  })()
  const tuned = (name, v) => (name !== 'trunk' && name !== 'mantle' ? v : v <= 0 ? v : v < BUILT[0] ? (v / BUILT[0]) * trunk.pit : v < BUILT[1] ? mix(trunk.pit, trunk.neck, (v - BUILT[0]) / (BUILT[1] - BUILT[0])) : trunk.neck + v - BUILT[1])

  // The net that a piece is made on: rows of spots with the skin below each
  function netted(name, { arc = 360, from = 0, low, high, cols, rows, tilt = 0 }) {
    const f = places[name], { cast } = surveyOf(name), closed = arc >= 360, nu = cols ?? Math.max(4, Math.round(arc / 10)), us = count(closed ? nu : nu + 1).map(i => from + ((closed ? i / nu : i / nu) - 0.5) * arc)
    const wide = Math.max(0.02, Math.max(...us.map(u => curve(high, Math.abs(u)) - curve(low, Math.abs(u))))), nv = rows ?? clamp(Math.round((wide * Math.abs(line(f.marks, 1) - line(f.marks, 0))) / (0.022 * f.size)), 2, 26)
    const at = (u, t) => {
      const a = Math.abs(((u + 540) % 360) - 180), lean = tilt * Math.cos(a / deg)
      return tuned(name, mix(curve(low, a), curve(high, a), t) + lean)
    }
    return { f, name, cast, closed, us, ts: count(nv + 1).map(i => i / nv), at }
  }
  // Skin under a net, with holes filled from beside them. A ray that slips between two limbs finds nothing, or something far off
  function found({ f, cast, closed, us, ts, at }) {
    const grid = ts.map(t => us.map(u => ({ u, t, v: at(u, t), hit: cast(u, at(u, t)) }))), near = (j, i) => grid[clamp(j, 0, ts.length - 1)][closed ? (i + us.length) % us.length : clamp(i, 0, us.length - 1)], AROUND = [[0, 1], [0, -1], [1, 0], [-1, 0]]
    for (const _ of count(40)) {
      const gaps = grid.flatMap((row, j) => row.flatMap((c, i) => (c.hit ? [] : [{ c, beside: AROUND.map(([a, b]) => near(j + a, i + b).hit).filter(Boolean) }]))).filter(g => g.beside.length)
      if (!gaps.length) break
      for (const { c, beside } of gaps) c.fill = { r: beside.reduce((s, h) => s + h.r, 0) / beside.length, n: beside[0].n, weights: merged(beside.map(h => [h.weights, 1 / beside.length])) }
      for (const { c } of gaps) c.hit = c.fill
    }
    for (const c of grid.flat()) c.hit ??= { r: 0.05 * f.size, n: f.ref, weights: [[[...Object.keys(rest)].find(b => f.bones?.test(b)) ?? 'head', 1]] }
    return { grid, near }
  }
  // Pulls a net tight over what it lies on. It never goes in, and bridges what is hollow as a belt or a plate does
  const taut = (grid, near, key, rounds) => {
    for (const _ of count(rounds)) {
      const next = grid.map((row, j) => row.map((c, i) => (near(j, i - 1)[key] + near(j, i + 1)[key] + (near(j - 1, i)[key] + near(j + 1, i)[key]) * 0.5) / 3))
      for (const [j, row] of grid.entries()) for (const [i, c] of row.entries()) c[key] = Math.max(c.least, next[j][i])
    }
  }
  // A belt sits where it is tightest, which on a big belly is below it
  function settled(name, piece) {
    if (!piece.sits) return piece
    const { cast } = surveyOf(name), round = count(24).map(i => i * 15), mid = (curve(piece.low, 0) + curve(piece.high, 0)) / 2
    let best = { cost: Infinity }
    for (const tilt of [0, -0.02, -0.04, -0.06, -0.08, -0.1]) for (const up of [0, 0.02, -0.02, -0.04]) {
      const spots = round.map(u => {
        const { from, way } = rayAt(places[name], u, tuned(name, mid + up + tilt * Math.cos(u / deg)))
        return add(from, times(way, cast(u, tuned(name, mid + up + tilt * Math.cos(u / deg)))?.r ?? 0.2))
      }), long = spots.reduce((s, p, i) => s + Math.hypot(...sub(p, spots.at(i - 1))), 0), cost = long * (1 + Math.abs(tilt) * 0.5 + Math.abs(up) * 0.4)
      if (cost < best.cost) best = { cost, tilt, up }
    }
    const moved = line => (typeof line === 'number' ? line + best.up : line.map(([a, v]) => [a, v + best.up]))
    return { ...piece, low: moved(piece.low), high: moved(piece.high), tilt: best.tilt }
  }
  const rehearse = () => (poses ??= CLIPS.map(clip => bones(rig, stanceOf(rig, clip))))

  // Lays one piece. Measures of its shape are metres on a person 1.71 tall:
  // clear and thick, taut how tightly it is drawn, hold is skin, row or plate, lip { wide, high, texture, edges } a border, keel
  // [height, width] a ridge down the middle, swell [[u, v, ru, rv, height]] bumps, flare [[t, out]] along it
  function lay(name, given, id) {
    const piece = settled(name, given), { texture, tile: authoredTile = 0.3, clear = 0.003, thick = 0.003, hold = 'skin', lip, keel, swell = [], flare, hide = true, fit, inner = texture, off = 0 } = piece, net = netted(name, piece), { f, closed, us } = net, s = f.size, long = Math.abs(line(f.marks, 1) - line(f.marks, 0))
    // A border has rows and columns of its own, so that it is as wide everywhere
    const span = Math.max(0.01, Math.abs(tuned(name, curve(piece.high, 0)) - tuned(name, curve(piece.low, 0))) * long), edge = lip && Math.min(0.3, (lip.wide * s) / span), on = lip ? lip.edges ?? (closed ? 'tb' : 'tbs') : ''
    if (lip) net.ts = [...new Set([0, ...(on.includes('b') ? [edge, edge + 0.004] : []), ...net.ts.filter(t => t > (on.includes('b') ? edge + 0.03 : 0.01) && t < (on.includes('t') ? 0.97 - edge : 0.99)), ...(on.includes('t') ? [1 - edge - 0.004, 1 - edge] : []), 1])]
    const { grid, near } = found(net), middle = grid[Math.floor(grid.length / 2)][0].hit.r, sideways = lip && !closed && on.includes('s') ? (lip.wide * s) / middle * deg : 0
    if (sideways) {
      const ends = [us[0], us.at(-1)]
      net.us = [ends[0], ends[0] + sideways, ends[0] + sideways * 1.03, ...us.filter(u => u > ends[0] + sideways * 1.5 && u < ends[1] - sideways * 1.5), ends[1] - sideways * 1.03, ends[1] - sideways, ends[1]]
      const again = found(net)
      grid.splice(0, grid.length, ...again.grid)
    }
    const cells = grid.flat(), cols = net.us.length, beside = (j, i) => grid[clamp(j, 0, grid.length - 1)][closed ? (i + cols) % cols : clamp(i, 0, cols - 1)]
    for (const c of cells) c.r = c.least = c.hit.r + (clear + off) * s
    taut(grid, beside, 'r', piece.taut ?? (hold === 'skin' ? 2 : 10))

    // What hangs only goes out on its way down, round whatever is in the way
    if (piece.hang) {
      for (const j of count(grid.length - 1).reverse()) for (const [i, c] of grid[j].entries()) {
        if (piece.panel === 'tabard' && c.v > .04) continue
        c.r = c.least = Math.max(c.r,grid[j+1][i].r + piece.hang*(grid[j+1][i].v-c.v)*long)
      }
      taut(grid, beside, 'r', 6)
    }

    // What holds it
    const weightsOf = list => merged(list.map(c => [c.hit.weights, 1 / list.length])), put = (c, r) => {
      const { from, way } = rayAt(f, c.u, c.v)
      return add(from, times(way, r))
    }
    if (hold === 'plate') {
      const inside = cells.filter(c => c.t > 0.15 && c.t < 0.85), list = inside.length ? inside : cells, at = times(list.reduce((sum, c) => add(sum, put(c, c.r)), [0, 0, 0]), 1 / list.length)
      const own = piece.bone ? [[piece.bone, 1]] : weightsOf(list)
      plates[id] = { at, weights: name.startsWith('shoulder') ? own.map(([bone, w]) => [bone.replace('upper_', 'swing_'), w]) : own }
      for (const c of cells) c.weights = [[id, 1]]
    } else if (hold === 'row') for (const row of grid) {
      const shared = weightsOf(row)
      for (const c of row) c.weights = shared
    } else if (hold === 'cape') for (const c of cells) {
      // Retain a little of the rig's broad sweep without applying its
      // full angular impulse on top of the free sheet's inertia.
      const top = clamp((c.t - .58) / .34,0,1)
      c.weights = merged([[[['chest',1]],top],[[['cape',1]],.46*(1-top)],[[['hips',1]],.54*(1-top)]])
    }
    else if (hold === 'skirt') for (const row of grid) {
      // On a raised thigh the front of a skirt must come down to lie on it, so it goes along only as far as keeps it clear of the leg
      const hip = rest.thigh_r.at, front = Math.max(...row.map(c => put(c, c.hit.r)[2])) - hip[2] + (clear + off) * s
      for (const c of row) {
        if (c.hit.draped) {
          c.weights = c.hit.weights
          continue
        }
      const p = put(c, c.r), y = (p[1] - m.hip) / m.leg, left = clamp(0.5 + p[0] / (0.2 * m.wide.hips), 0, 1), ahead = p[2] - hip[2], down = Math.max(0.001, hip[1] - p[1]), most = Math.min(0.94, 1 - Math.max(0, ahead - front) / Math.max(ahead + down, 1.34 * ahead + 0.94 * down)), legs = clamp((0.02 - y) / 0.2, 0, 1) * most
        c.weights = merged([[[['hips', 1]], 1 - legs], [[['thigh_r', 1]], legs * (1 - left)], [[['thigh_l', 1]], legs * left]])
      }
    }
    else for (const c of cells) c.weights = c.hit.weights
    if (piece.panel === 'tabard') for (const row of grid) {
      // Share the guide across the width so the legs cannot shear a
      // continuous strip in half when they pass each other.
      const shared = merged(row.map(c=>[c.weights,1/row.length]))
      for (const c of row) {
        // Follow the fitted support above the belt. Spread the transition
        // to the moving skirt guide over several rows of the same mesh.
        const t=clamp((c.v+.055)/.225,0,1)
        const blend=t*t*(3-2*t)
        c.weights = blend===1 ? c.hit.weights : merged([[shared,1-blend],[c.hit.weights,blend]])
      }
    }

    // The rehearsal: wherever a pose brings the skin out past it, it gets that much more room
    if (hold !== 'cape' && hold !== 'skirt') {
      const from = { ...rest, ...plateRest(plates) }
      for (const c of cells) {
        c.more = 0
        c.p = put(c, c.r)
        c.s = put(c, c.hit.r)
      }
      for (const to of rehearse()) {
        const moves = carriers(from, { ...to, ...platesAt(plates, rest, to) })
        for (const c of cells) if (c.weights !== c.hit.weights) {
          const gap = dot(sub(taken(moves, c.weights, c.p), taken(moves, c.hit.weights, c.s)), unit(taken(moves, c.hit.weights, c.hit.n, 0)))
          c.more = Math.max(c.more, Math.min((piece.give ?? 0.016) * (hold === 'plate' && name.startsWith('shoulder_') ? .4 : 1) * s, clear * s * 0.7 - gap))
        }
      }
      for (const c of cells) c.r = c.least = c.r + c.more
      if (cells.some(c => c.more)) taut(grid, beside, 'r', 8)
    }

    if (hold === 'plate' && name.startsWith('shoulder_')) {
      const plate = plates[id]
      plate.contacts = []
      for (const v of [.15,.85]) for (const u of [.1,.3,.5,.7,.9]) {
        const c = grid[Math.round(v*(grid.length-1))][Math.round(u*(cols-1))]
        if (!c.hit.triangle) continue
        plate.contacts.push({
          local: sub(put(c,c.r),plate.at), surface: c.s, support: c.hit.weights,
          normal: c.hit.n, gap: Math.min(.003,clear) * s,
        })
      }
    }

    // Outside and inside, and the walls between them where it ends
    const rim = (c, i) => lip && ((on.includes('b') && c.t <= edge + 1e-6) || (on.includes('t') && c.t >= 1 - edge - 1e-6) || (sideways && (i <= 1 || i >= cols - 2)))
    for (const row of grid) for (const [i, c] of row.entries()) {
      const a = ((c.u + 540) % 360) - 180, ridge = keel ? keel[0] * Math.max(0, 1 - Math.abs(a) / keel[1]) ** 1.4 : 0, bumps = swell.reduce((sum, [u, v, ru, rv, h]) => {
        const d = ((Math.abs(a) - Math.abs(u)) / ru) ** 2 + ((c.t - v) / rv) ** 2
        return d < 1 ? sum + h * (1 - d) ** 2 : sum
      }, 0)
      // Cut extra length into the cape hem for folds that can open in flight.
      const pleat = hold === 'cape' ? .019 * (1-c.t)**1.4 * Math.cos((c.u-180)*Math.PI/14) : 0
      c.low = c.r + pleat*s + (flare ? curve(flare, c.t) : 0) * s + (ridge + bumps) * s
      c.up = c.low + thick * s + (rim(c, i) ? lip.high * s : 0)
      c.a = put(c, c.low)
      c.b = put(c, c.up)
      c.plain = put(c, c.low + thick * s)
    }
    const flip = dot(cross(f.ref, f.side), f.way) < 0 ? -1 : 1, normal = (j, i, key) => {
      const n = cross(sub(beside(j, i + 1)[key], beside(j, i - 1)[key]), sub(beside(j + 1, i)[key], beside(j - 1, i)[key]))
      return unit(times(n, flip))
    }
    for (const [j, row] of grid.entries()) for (const [i, c] of row.entries()) c.n = normal(j, i, 'plain')
    const tile = tileSpan(texture, authoredTile, fit)
    // Measure the fitted surface once at rest. A single radius underestimates
    // flared shoulders and the centre line can be much shorter than the sides.
    const metric = tileSpan(texture, null, fit) != null
    let around = (Math.abs(net.us.at(-1) - net.us[0]) / deg) * middle
    if (metric) {
      let total = 0
      for (const [j, row] of grid.entries()) {
        let arc = 0
        for (const [i, c] of row.entries()) {
          c.across = arc
          if (closed || i + 1 < cols) arc += Math.hypot(...sub(c.plain, beside(j, i + 1).plain))
        }
        total += arc
        for (const c of row) c.across /= arc || 1
      }
      around = total / grid.length
      for (let j = grid.length - 1; j >= 0; j--) for (const [i, c] of grid[j].entries()) {
        const next = grid[j + 1]?.[i]
        c.down = next ? next.down + Math.hypot(...sub(c.plain, next.plain)) : 0
      }
    }
    const turns = metric ? around : TAU * middle
    const ru = Math.max(1, Math.round(turns / tile))
    const uv = (c, i) => {
      const part = closed ? i / cols : (c.u - net.us[0]) / (net.us.at(-1) - net.us[0])
      if (fit === 'face') return [part, 1 - c.t]
      const fraction = metric && i !== cols ? c.across : part
      const short = closed && metric && turns < tile * 0.75
      const u = short ? Math.min(fraction, 1 - fraction) * turns / tile : closed ? fraction * ru : fraction * around / tile
      return [u, (metric ? c.down : (1 - c.t) * span) / tile]
    }
    const made = [], quad = (list, tex, more = {}) => {
      // Corners are { p, n, t, w } counter clockwise from outside
      for (const pick of [[0, 1, 2], [0, 2, 3]]) {
        const c = pick.map(k => list[k]), face = cross(sub(c[1].p, c[0].p), sub(c[2].p, c[0].p))
        if (Math.hypot(...face) < 1e-12) continue
        made.push({ p: c.map(v => v.p), n: c.map(v => v.n ?? unit(face)), t: c.map(v => v.t), texture: tex, weights: c.map(v => v.w), piece: id, ...(f.zone === 'head' && { zone: 'head' }), ...(hold === 'skirt' && { draped: true }), ...more })
      }
    }, last = closed ? cols : cols - 1, turn = list => (flip < 0 ? [...list].reverse() : list)
    for (const j of count(grid.length - 1)) for (const i of count(last)) {
      const c = [[j, i], [j, i + 1], [j + 1, i + 1], [j + 1, i]].map(([y, x]) => ({ c: beside(y, x), x })), border = lip && c.every(({ c: q, x }) => rim(q, x)), sunk = c.some(({ c: q, x }) => rim(q, x)) && !border
      const corner = key => ({ c: q, x }) => ({ p: q[key], n: key === 'b' ? (sunk ? undefined : q.n) : times(q.n, -1), t: uv(q, x), w: q.weights })
      quad(turn(c.map(corner('b'))), border ? lip.texture ?? texture : texture)
      quad(turn([...c].reverse().map(corner('a'))), inner, { under: true })
    }
    const wall = (a, b) => {
      const edge = lip?.texture ?? texture, scale = tileSpan(edge, null)
      const u = scale ? Math.hypot(...sub(a.a, b.a)) / scale : 0.1
      const v = scale ? Math.hypot(...sub(a.a, a.b)) / scale : 0.03
      quad(turn([[a, 'a'], [b, 'a'], [b, 'b'], [a, 'b']].map(([c, key], k) => ({
        p: c[key], t: [k === 1 || k === 2 ? u : 0, k > 1 ? v : 0], w: c.weights,
      }))), edge, { under: true, double: true })
    }
    for (const i of count(last)) {
      wall(beside(0, i), beside(0, i + 1))
      wall(beside(grid.length - 1, i + 1), beside(grid.length - 1, i))
    }
    if (!closed) for (const j of count(grid.length - 1)) {
      wall(grid[j + 1][0], grid[j][0])
      wall(grid[j][cols - 1], grid[j + 1][cols - 1])
    }
    // The hem and side seams are narrow raised welts on the fitted grid.
    // They inherit the edge's anchor and fold, including across UV splits.
    const material = fabricOf(texture, piece.kind, hold)
    const flexible = material === 'cloth' || material === 'leather'
    // The row direction reverses on sleeves, which run elbow to wrist.
    const kind = piece.panel ?? (hold === 'cape' ? 'cape' : null)
    let node
    if (kind) {
      const panels = rig.panels ??= []
      node = panels.reduce((sum,p) => sum + p.free.length,0)
      const ease = c => kind === 'sleeve' ? c.t : 1-c.t
      panels.push({kind,place:name,cols,closed,scale:s,start:node,
        points: Float32Array.from(cells.flatMap(c=>c.b)),
        weights: cells.map(c=>c.weights),
        free: Float32Array.from(cells,c=>kind==='tabard'
          ? clamp(((piece.release ?? .015)-c.v)/.57,0,1)
          : clamp((ease(c)-(piece.pinTo ?? .08))/.86,0,1)),
      })
    }
    for (const row of grid) for (const c of row) {
      const anchor = {
        node: kind ? node++ : undefined,
        hit: ((!kind && hold === 'skin' && !piece.bone) || (kind === 'tabard' && c.weights === c.hit.weights)) ? c.hit : null,
        material, normal: c.n, u: c.u, v: c.t, span, scale: s,
      }
      anchors.set(c.a, anchor)
      anchors.set(c.b, anchor)
    }
    if (flexible && span > .055 * s && piece.seams !== false) {
      const welt = (line, width) => {
        let previous, distance = 0
        for (let i = 0; i < line.length; i++) {
          const c = line[i], before = line[Math.max(i-1, 0)], after = line[Math.min(i+1, line.length-1)]
          const along = unit(sub(after.b, before.b)), across = unit(cross(along, c.n))
          distance += Math.hypot(...sub(c.b, before.b))
          const strip = [-1, 0, 1].map(side => {
            const n = unit(add(c.n, times(across, side * .74)))
            const p = add(add(c.b, times(c.n, width * (side ? .1 : .72))), times(across, width * side))
            anchors.set(p, anchors.get(c.b))
            return { p, n, w: c.weights, t: [(side+1)*width/(tile || .2), distance/(tile || .2)] }
          })
          if (previous) for (let k=0;k<2;k++) {
            quad([previous[k], previous[k+1], strip[k+1], strip[k]], texture, { seam: true, double: true })
          }
          previous = strip
        }
      }
      const width = (material === 'leather' ? .0022 : .00145) * s
      const hem = grid[lip && on.includes('b') ? 2 : 0]
      welt(closed ? [...hem, hem[0]] : hem, width)
      if (closed && span > .13*s) {
        const panel = name === 'trunk' || name === 'mantle'
        for (const angle of panel ? [-42,42] : [0]) {
          const i = net.us.reduce((best,u,j) => Math.abs(u-angle)<Math.abs(net.us[best]-angle) ? j : best,0)
          welt(grid.map(row=>row[i]), width*.85)
        }
      }
    }
    for (const t of made) {
      // A flexible sheet has two visible sides. A second offset lining
      // crosses it on tight folds and produces moving dark stripes.
      if (kind && t.under) continue
      if (kind) t.double = true
      laid(t)
    }

    // Skin well inside it never shows, so it goes. Near an edge it stays, as one can look in there
    if (hide && hold !== 'cape' && hold !== 'skirt') {
      const [margin, turned] = [((piece.margin ?? 0.02) * s) / span, ((piece.margin ?? 0.02) * s) / middle * deg], far = u => (closed ? 0 : Math.abs(((u - (piece.from ?? 0) + 900) % 360) - 180))
      const inside = hair => p => {
        const { u, v, r } = spotAt(f, p), [a, b] = [net.at(u, 0), net.at(u, 1)], t = (v - a) / (b - a)
        if (!(t > margin && t < 1 - margin) || (!closed && far(u) > (piece.arc ?? 360) / 2 - turned)) return false
        const j = clamp(net.ts.findIndex(x => x > t), 1, net.ts.length - 1), i = net.us.reduce((k, x, n) => (Math.abs(((x - u + 900) % 360) - 180) < Math.abs(((net.us[k] - u + 900) % 360) - 180) ? n : k), 0)
        return hair || r < grid[j][i].up + 0.004 * s
      }
      for (const t of [...skin, ...worn]) if (t.piece !== id && !t.hid && belongs(f, t) && t.p.every(inside(t.hair))) t.hid = true
    }
    return { id, name, net, grid, f, cells, span, put, closed, uv, beside }
  }
  // A spot on what is there by now, for a buckle, a stud or a stone: where it is, which way is out, and what holds it
  function spotOn(name, u, v, net) {
    const f = places[name], w = net ? net.at(u, v) : tuned(name, v), hit = surveyOf(name).cast(u, w)
    if (!hit) return null
    const { from, way } = rayAt(f, u, w), at = add(from, times(way, hit.r)), next = rayAt(f, u, w + 0.02), e = add(next.from, times(next.way, hit.r)), lift = sub(e, at), up = unit(sub(lift, times(hit.n, dot(lift, hit.n)))), z = hit.n
    return { at, axes: [cross(up, z), up, z], weights: hit.weights, size: f.size }
  }
  // Parts made elsewhere, as triangles round the origin with z out of the body, put on a spot. They do not bend
  function pin(triangles, name, [u, v], id, { sunk = 0, size = 1, onto } = {}) {
    const spot = spotOn(name, u, v, onto?.net)
    if (!spot) return
    plates[id] = { at: spot.at, weights: spot.weights }
    const s = spot.size * size, at = add(spot.at, times(spot.axes[2], -sunk * s))
    for (const t of triangles) worn.push({ ...t, p: t.p.map(p => add(at, through(spot.axes, times(p, s)))), n: t.n.map(n => through(spot.axes, n)), weights: undefined, bone: id, piece: id, loose: true, ...(places[name].zone === 'head' && { zone: 'head' }) })
  }
  // A cord, a chain or a strap through spots given as [u, v], lying on whatever is there. It is round, or flat with a width
  function cord(name, path, { texture, r = 0.004, wide, tile = 0.1, steps = 48, closed = false, clear = 0.001 }, id) {
    tile = tileSpan(texture, tile)
    const f = places[name], { cast } = surveyOf(name), s = f.size, at = k => {
      const x = k * (path.length - 1), i = Math.min(path.length - 2, Math.floor(x)), t = x - i, [a, b, c, d] = [-1, 0, 1, 2].map(j => path[clamp(i + j, 0, path.length - 1)])
      return [0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3))
    }
    const spots = count(steps + 1).flatMap(i => {
      const [u, v] = at(i / steps), hit = cast(u, tuned(name, v)), { from, way } = rayAt(f, u, tuned(name, v))
      return hit ? [{ hit, p: add(from, times(way, hit.r)), n: hit.n }] : []
    })
    if (spots.length < 3) return
    // Drawn tight, it does not go down into every fold
    let line = spots.map(({ p, n }) => add(p, times(n, (clear + (wide ? 0.002 : r)) * s)))
    for (const _ of count(6)) line = line.map((p, i) => {
      if (!i || i === line.length - 1) return p
      const even = times(add(line[i - 1], line[i + 1]), 0.5), out = dot(sub(even, p), spots[i].n)
      return add(p, times(spots[i].n, Math.max(0, out)))
    })
    let gone = 0
    const sides = wide ? 4 : 6, rows = line.map((p, i) => {
      gone += i ? Math.hypot(...sub(p, line[i - 1])) : 0
      const ahead = unit(sub(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)])), raw = spots[i].n, n = unit(sub(raw, times(ahead, dot(raw, ahead)))), side = cross(n, ahead)
      const ring = wide ? [[-0.5, -0.002], [0.5, -0.002], [0.5, 0.002], [-0.5, 0.002]].map(([x, y]) => ({ p: add(p, add(times(side, x * wide * s), times(n, y * s))), n: unit(add(times(n, Math.sign(y)), times(side, Math.sign(x) * 0.2))) })) : count(sides).map(k => {
        const a = (k / sides) * TAU, d = add(times(side, Math.cos(a)), times(n, Math.sin(a)))
        return { p: add(p, times(d, r * s)), n: d }
      })
      return { ring, w: spots[i].hit.weights, along: gone / tile }
    })
    for (const i of count(rows.length - 1)) for (const k of count(sides)) {
      // A thin cord uses a mirrored strip rather than a whole tile around a few millimetres.
      const across = n => {
        const part = (k + (n === 1 || n === 2 ? 1 : 0)) / sides
        return tileSpan(texture, null) == null ? part : Math.min(part, 1 - part) * TAU * r * s / tile
      }
      const q = [[rows[i], k], [rows[i], (k + 1) % sides], [rows[i + 1], (k + 1) % sides], [rows[i + 1], k]].map(([row, j], n) => ({ p: row.ring[j].p, n: row.ring[j].n, t: wide ? [row.along, n === 1 || n === 2 ? (wide * s) / tile : 0] : [row.along, across(n)], w: row.w }))
      for (const pick of [[0, 2, 1], [0, 3, 2]]) laid({ p: pick.map(j => q[j].p), n: pick.map(j => q[j].n), t: pick.map(j => q[j].t), weights: pick.map(j => q[j].w), texture, piece: id, double: true, loose: !wide })
    }
  }
  return { places, plates, belongs, lay, pin, cord, spotOn, get worn() { return worn.filter(t => !t.hid) }, get skin() { return skin.filter(t => !t.hid) }, all: { skin, worn }, rest, trunk }
}
export { rayAt, spotAt, carriers, taken }
