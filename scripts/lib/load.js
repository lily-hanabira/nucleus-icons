// What stands on what, and how hard that is on it. Runs in any JS host. Every weight goes down through the points where a thing
// touches what is under it, until it gets to the ground. A top that has nothing under its middle bends, and breaks when that is
// more than its material can take. Kilos, metres, and megapascals
import { add, sub, times } from './bones.js'
import { materialOf, weighs } from './mass.js'
import { build, moved } from './mesh.js'

const G = 9.81, NEAR = 0.03, rad = Math.PI / 180
const known = new WeakMap()
// What is needed of each part of a list: its triangles that face up, and the box around it
function solid(parts) {
  if (known.has(parts)) return known.get(parts)
  const out = parts.flatMap((part, i) => {
    if (/^(visage|ear|lock|flesh)$/.test(part.shape) || !materialOf(part.texture?.split('@')[0] ?? '').density) return []
    const { cling, bone, follow, ...plain } = part, tris = build([plain], {}), all = tris.flatMap(t => t.p)
    if (!all.length) return []
    const low = [0, 1, 2].map(k => all.reduce((m, p) => Math.min(m, p[k]), Infinity)), high = [0, 1, 2].map(k => all.reduce((m, p) => Math.max(m, p[k]), -Infinity))
    return [{ i, part, low, high, up: tris.filter(t => t.n[0][1] + t.n[1][1] + t.n[2][1] > 0.9).map(t => t.p) }]
  })
  known.set(parts, out)
  return out
}
// The highest part under a point that is no more than a little above it, as { part, y }
function under(solids, [x, y, z]) {
  let best = null
  for (const s of solids) {
    if (x < s.low[0] || x > s.high[0] || z < s.low[2] || z > s.high[2] || s.low[1] > y + NEAR || (best && s.high[1] <= best.y)) continue
    for (const [a, b, c] of s.up) {
      const area = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])
      if (Math.abs(area) < 1e-9) continue
      const u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / area, v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / area, h = a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1])
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6 && h <= y + NEAR && !(best?.y >= h)) best = { solid: s, y: h }
    }
  }
  return best
}
const GRID = [0.04, 0.27, 0.5, 0.73, 0.96]
// Where a thing touches what is under it: the middle of each foot, or points all over it when there is only one of those
function feet(solids) {
  const floor = Math.min(...solids.map(s => s.low[1])), tall = Math.max(...solids.map(s => s.high[1])) - floor, low = solids.filter(s => s.low[1] <= floor + Math.min(0.09, tall * 0.1)), mid = s => [(s.low[0] + s.high[0]) / 2, floor, (s.low[2] + s.high[2]) / 2], area = low.reduce((sum, s) => sum + (s.high[0] - s.low[0]) * (s.high[2] - s.low[2]), 0)
  const x0 = Math.min(...low.map(s => s.low[0])), x1 = Math.max(...low.map(s => s.high[0])), z0 = Math.min(...low.map(s => s.low[2])), z1 = Math.max(...low.map(s => s.high[2])), apart = low.length > 2 && low.every(s => (s.high[0] - s.low[0]) * (s.high[2] - s.low[2]) < (x1 - x0) * (z1 - z0) * 0.3)
  return { area, at: apart ? low.map(mid) : GRID.flatMap(u => GRID.map(v => [x0 + (x1 - x0) * u, floor, z0 + (z1 - z0) * v])) }
}
// How a weight is shared between its feet so that it balances over them. A share under nothing means that it tips over
function shared(points, [x, , z]) {
  const n = points.length, mx = points.reduce((s, p) => s + p[0], 0) / n, mz = points.reduce((s, p) => s + p[2], 0) / n, xx = points.reduce((s, p) => s + (p[0] - mx) ** 2, 0) + 1e-9, zz = points.reduce((s, p) => s + (p[2] - mz) ** 2, 0) + 1e-9, xz = points.reduce((s, p) => s + (p[0] - mx) * (p[2] - mz), 0), det = xx * zz - xz * xz || 1e-12
  const a = ((x - mx) * zz - (z - mz) * xz) / det, b = ((z - mz) * xx - (x - mx) * xz) / det
  return points.map(p => 1 / n + a * (p[0] - mx) + b * (p[2] - mz))
}

// A beam over what holds it up. props are [from, to] along it and loads are { at, kilos }. Gives the most it is bent, in newton
// metres: between two of them as a plank over a gap, and past the last as one that sticks out
function bending(props, loads, own, [from, to]) {
  const rests = [...props].sort((a, b) => a[0] - b[0]), each = own / (to - from)
  let most = 0
  const gaps = rests.slice(1).map((r, i) => [Math.max(...rests.slice(0, i + 1).map(v => v[1])), r[0]]).filter(([a, b]) => b > a)
  for (const [a, b] of gaps) {
    const inside = loads.filter(l => l.at > a && l.at < b), span = b - a
    // Where the most of it comes is under one of the loads, or in the middle
    for (const x of [...inside.map(l => l.at), (a + b) / 2]) most = Math.max(most, G * (inside.reduce((sum, l) => sum + (l.kilos * (Math.min(x, l.at) - a) * (b - Math.max(x, l.at))) / span, 0) + (each * (x - a) * (b - x)) / 2))
  }
  const ends = [[rests[0][0], -1], [Math.max(...rests.map(r => r[1])), 1]]
  for (const [edge, way] of ends) {
    const long = Math.max(0, way < 0 ? edge - from : to - edge)
    most = Math.max(most, G * (loads.reduce((sum, l) => sum + l.kilos * Math.max(0, (l.at - edge) * way), 0) + (each * long * long) / 2))
  }
  return most
}
// The parts of a thing that hold up another of its parts
const beneath = (solids, { low, high }) => solids.filter(({ low: a, high: b }) => a[1] < low[1] - 0.005 && b[1] > low[1] - NEAR && b[0] > low[0] && a[0] < high[0] && b[2] > low[2] && a[2] < high[2])
// How hard a load is on one part: { part, stress, bears, share, limit }. limit is the kilos at which it breaks when they come at
// the same places. Nothing when it lies flat on what is under it, or is of something that does not bend
function strain(solids, solid, loads, ground) {
  const { part, low, high } = solid, { wall, bends, density } = materialOf(part.texture.split('@')[0]), size = sub(high, low), along = size[0] >= size[2] ? 0 : 2, wide = size[2 - along], high1 = size[1]
  const below = beneath(solids, solid).map(s => [Math.max(low[along], s.low[along]), Math.min(high[along], s.high[along])])
  if (!bends || !below.length || low[1] < ground + 0.015) return null
  const hollow = Math.min(wall, high1 / 2, wide / 2), solidly = high1 <= wall * 2, z = solidly ? (wide * high1 ** 2) / 6 : (wide * high1 ** 3 - (wide - 2 * hollow) * (high1 - 2 * hollow) ** 3) / (6 * high1), own = size[0] * size[1] * size[2] * density * (solidly ? 1 : Math.min(1, (hollow * 2) / high1))
  const list = loads.map(l => ({ at: l.at[along], kilos: l.kilos })), stress = bending(below, list, own, [low[along], high[along]]) / z / 1e6, bare = bending(below, [], own, [low[along], high[along]]) / z / 1e6, sum = list.reduce((s, l) => s + l.kilos, 0)
  return { part: solid.i, texture: part.texture, stress, bears: bends, share: stress / bends, ...(sum > 0 && stress > bare + 1e-9 && { limit: (sum * (bends - bare)) / (stress - bare) }) }
}

// Everything in a place, from the top down. Gives a list of { id, prop, kilos, carries, total, rests, share, worst, pressure, tips }
// for each spot, with the parts of the place itself as 'place' at the end. rests says what is under it, and how many kilos go
// there. share is how near it is to breaking, from 0 to 1, or to the most it says it bears. wiring says where things are now
export function loadsOf(place, props, { wiring } = {}) {
  const ground = place.floor ?? 0, spots = (place.props ?? []).map((spot, i) => {
    const item = spot.id && wiring?.items.get(spot.id), { at, turn = [0, 0, 0] } = item ? { at: item.at, turn: item.turn } : spot, scale = spot.scale ?? 1, made = props[spot.prop], weight = v => (v && props[v.prop ?? v] ? weighs(props[v.prop ?? v]) * (v.scale ?? 1) ** 3 : 0)
    // A person at an instrument, a rider, a driver, and all that they have with them
    const aboard = [spot.riding, spot.playing, spot.player, spot.stool, ...Object.values({ ...spot.seats, ...spot.cargo })].reduce((sum, v) => sum + weight(v), 0)
    return { i, id: spot.id, prop: spot.prop, spot, at, turn, scale, made, host: wiring ? item?.sits?.item : spot.in?.split('.')[0], kilos: (spot.kilos ?? weighs(made)) * (spot.kilos ? 1 : scale ** 3) + aboard, loads: [], rests: [] }
  })
  const local = (s, v) => times(turnedBack(sub(v, s.at), s.turn), 1 / s.scale), world = (s, v) => moved([{ p: [v], n: [v] }], s)[0].p[0], stands = spots.filter(s => !s.made.rig && !s.spot.path), floorParts = solid((place.parts ?? []).filter(p => p.shape !== 'panel'))
  const ours = { id: 'place', loads: [] }, byId = new Map(spots.filter(s => s.id).map(s => [s.id, s]))
  for (const s of spots) {
    if (s.host) {
      s.rests.push({ on: byId.get(s.host), share: 1, at: [0, 0, 0], held: true })
      continue
    }
    if (s.made.fixed) continue
    const sits = /^(sit|drive|lap)/.test(s.spot.play?.move ?? s.made.rig?.pose?.move ?? '') || s.spot.playing?.way === 'lap', solids = s.made.rig ? null : solid(s.made.parts)
    if (solids && !solids.length) continue
    // Whoever sits has the weight over the hips, and whoever stands over both feet
    const { at: points, area } = solids ? feet(solids) : { at: sits ? [[0, 0.62, 0]] : [[-0.1, 0, 0], [0.1, 0, 0]], area: sits ? 0.09 : 0.036 * (s.made.rig.tall ?? 1) ** 2 }
    const centre = solids ? middle(solids, weighs(s.made)) : [0, 0, 0], on = []
    const far = solids ? reach(s) : 0.3, about = stands.filter(o => o !== s && !(s.id && o.host === s.id) && Math.abs(o.at[0] - s.at[0]) < far + reach(o) && Math.abs(o.at[2] - s.at[2]) < far + reach(o)), slabs = floorParts.filter(({ low, high }) => low[0] < s.at[0] + far && high[0] > s.at[0] - far && low[2] < s.at[2] + far && high[2] > s.at[2] - far)
    for (const p of points) {
      const v = world(s, p)
      let best = { y: -Infinity }
      for (const o of about) {
        const found = under(solid(o.made.parts), local(o, v)), y = found && world(o, [0, found.y, 0])[1]
        if (found && y > best.y) best = { on: o, solid: found.solid, at: local(o, v), y }
      }
      const own = under(slabs, v)
      if (own && own.y > best.y) best = { on: ours, solid: own.solid, at: v, y: own.y }
      on.push({ p, gap: v[1] - Math.max(best.y, ground), ...(best.y > ground + 0.005 ? { on: best.on, solid: best.solid, at: best.at } : { on: null }) })
    }
    // A foot that hangs over an edge holds nothing up
    const least = Math.min(...on.map(r => r.gap)), firm = on.filter(r => r.gap < least + 0.045), shares = firm.length > 1 ? shared(firm.map(r => r.p), centre) : [1]
    // What hangs clear of everything is fastened to something
    if (least > 0.06 && solids) continue
    Object.assign(s, { area: (area * s.scale ** 2 * firm.length) / on.length, tips: Boolean(solids) && !inside(firm.map(r => r.p), centre, points.length === GRID.length ** 2 ? Math.sqrt(area) * 0.2 : 0.02) })
    s.rests = firm.map((r, k) => ({ ...r, share: Math.max(0, shares[k]) }))
    const all = s.rests.reduce((sum, r) => sum + r.share, 0)
    for (const r of s.rests) r.share /= all
  }
  // From the top down. busy is for two things that each stand on the other
  const busy = new Set(), settled = new Set(), settle = s => {
    if (settled.has(s) || busy.has(s)) return
    busy.add(s)
    for (const o of spots) if (o.rests.some(r => r.on === s)) settle(o)
    busy.delete(s)
    settled.add(s)
    s.carries = s.loads.reduce((sum, l) => sum + l.kilos, 0)
    s.total = s.kilos + s.carries
    for (const r of s.rests) r.on?.loads.push({ from: s, at: r.at, solid: r.solid, kilos: r.share * s.total })
  }
  for (const s of spots) settle(s)
  const judged = (solids, loads, scale, low) => {
    const tops = new Map(), bear = (part, l, deep) => {
      tops.set(part, [...(tops.get(part) ?? []), l])
      // A top that lies on a frame hands its load on to that
      if (deep < 6) for (const s of beneath(solids, part)) if (l.at[0] > s.low[0] && l.at[0] < s.high[0] && l.at[2] > s.low[2] && l.at[2] < s.high[2]) bear(s, l, deep + 1)
    }
    for (const l of loads) if (l.solid) bear(l.solid, l, 0)
    // Everything in a thing that is twice the size has four times the strength and lever arms twice as long
    return [...tops].map(([top, list]) => strain(solids, top, list.map(l => ({ at: l.at, kilos: l.kilos / scale ** 2 })), low)).filter(Boolean).map(w => ({ ...w, ...(w.limit && { limit: w.limit * scale ** 2 }) })).sort((a, b) => b.share - a.share)[0] ?? null
  }
  const name = s => s?.id ?? (s ? s.i : 'ground')
  const out = spots.map(s => {
    const solids = s.made.rig ? [] : solid(s.made.parts), worst = judged(solids, s.loads, s.scale, solids.reduce((m, v) => Math.min(m, v.low[1]), Infinity)), rated = s.made.bears ? s.carries / s.made.bears : 0, rests = new Map()
    for (const r of s.rests) rests.set(name(r.on), (rests.get(name(r.on)) ?? 0) + r.share * s.total)
    return { i: s.i, ...(s.id && { id: s.id }), prop: s.prop, kilos: s.kilos, carries: s.carries, total: s.total, rests: [...rests].map(([on, kilos]) => ({ on, kilos })), share: Math.max(rated, worst?.share ?? 0), worst, ...(s.made.bears && { bears: s.made.bears }), ...(s.area && { pressure: (s.total * G) / s.area / 1000 }), ...(s.tips && { tips: true }) }
  })
  const worst = judged(floorParts, ours.loads, 1, ground), carries = ours.loads.reduce((sum, l) => sum + l.kilos, 0)
  return [...out, { id: 'place', kilos: 0, carries, total: carries, rests: [], share: worst?.share ?? 0, worst }]
}
// Out of y, then x, then z: the other way round from how mesh.js turns a prop
function turnedBack([x, y, z], [ax, ay, az]) {
  const spin = (a, b, d) => [a * Math.cos(d * rad) + b * Math.sin(d * rad), b * Math.cos(d * rad) - a * Math.sin(d * rad)], [z1, x1] = spin(z, x, ay), [y2, z2] = spin(y, z1, ax), [x3, y3] = spin(x1, y2, az)
  return [x3, y3, z2]
}
const reached = new WeakMap()
const reach = ({ made: { parts }, scale }) => {
  if (!reached.has(parts)) reached.set(parts, Math.hypot(...[0, 1, 2].map(k => solid(parts).reduce((m, s) => Math.max(m, Math.abs(s.low[k]), Math.abs(s.high[k])), 0))))
  return reached.get(parts) * scale
}
// The middle of all that a thing is made of, by weight. What it weighs beyond its parts is the works inside, in the midst of it
function middle(solids, kilos) {
  let sum = 0, at = [0, 0, 0]
  for (const { part, low, high } of solids) {
    const size = sub(high, low), { wall, density } = materialOf(part.texture.split('@')[0]), w = Math.max(1e-6, Math.min(size[0] * size[1] * size[2], 2 * (size[0] * size[1] + size[1] * size[2] + size[0] * size[2]) * Math.min(wall, 0.05))) * density
    sum += w
    at = add(at, times(add(low, high), w / 2))
  }
  const more = Math.max(0, kilos - sum), mid = [0, 1, 2].map(k => (Math.min(...solids.map(s => s.low[k])) + Math.max(...solids.map(s => s.high[k]))) / 2)
  return times(add(at, times(mid, more)), 1 / (sum + more || 1))
}
// Over what holds it, give or take the gap between the points that were tried
const inside = (points, at, spare) => [0, 2].every(k => at[k] >= Math.min(...points.map(p => p[k])) - spare && at[k] <= Math.max(...points.map(p => p[k])) + spare)
