// How a cable hangs, and how it looks. Runs in any JS host. hang gives points for a length between two ends, and drawn the
// triangles of a link from wiring.js, whole or broken, with its plugs
import { add, clamp, cross, dot, mix, sub, times, unit } from './bones.js'
import { CABLES, PLUGS } from './ports.js'

const UP = [0, 1, 0], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const across = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
const reach = points => points.reduce((sum, p, i) => (i ? sum + far(p, points[i - 1]) : 0), 0)
// Points a share of the way along a line, evenly spread
const spread = (line, n) => {
  const all = reach(line)
  let i = 1, gone = 0
  return Array.from({ length: n + 1 }, (_, k) => {
    const want = (all * k) / n
    while (i < line.length - 1 && gone + far(line[i], line[i - 1]) < want) gone += far(line[i], line[i++ - 1])
    return across(line[i - 1], line[i], clamp((want - gone) / (far(line[i], line[i - 1]) || 1), 0, 1))
  })
}
// From a to b. An end is { at, way, loose }, where way is where the cable leaves it, and a loose end lies wherever it falls.
// What there is too much of lies in bends on the floor, and the same ends always give the same bends
export function hang(a, b, long, { r = 0.003, floor = 0, seed = 0 } = {}) {
  const n = clamp(Math.round(long / 0.07), 10, 56), one = long / n, low = floor + r, stiff = Math.min(0.06, long * 0.1), leave = e => (e.way ? add(e.at, times(e.way, stiff)) : e.at), [from, to] = [leave(a), leave(b)]
  // It starts as a path down to the floor and across it, swung from side to side until it is long enough
  const flat = [to[0] - from[0], 0, to[2] - from[2]], gap = Math.hypot(...flat), ahead = gap > 0.02 ? unit(flat) : unit([Math.cos(seed * 2.4), 0, Math.sin(seed * 2.4)]), side = [-ahead[2], 0, ahead[0]], lean = seed % 2 ? -1 : 1
  const spare = Math.max(0, long - reach([a.at, from, to, b.at])), drop = Math.min(spare * 0.45, Math.max(0, (from[1] + to[1]) / 2 - low)), bends = clamp(Math.round(spare / Math.max(0.5, gap)), 1, 3)
  const path = wide => [a.at, ...Array.from({ length: 41 }, (_, i) => {
    const t = i / 40, deep = Math.min(1, Math.sin(t * Math.PI) * 2.2), swing = Math.sin(t * Math.PI * 2 * bends) * Math.sin(t * Math.PI) ** 0.7 * wide * lean
    return add(across(from, to, t), [side[0] * swing, Math.max(low, mix(from[1], to[1], t) - drop * deep) - mix(from[1], to[1], t), side[2] * swing])
  }), b.at]
  let [thin, wide] = [0, long]
  for (let i = 0; i < 18; i++) reach(path((thin + wide) / 2)) > long ? (wide = (thin + wide) / 2) : (thin = (thin + wide) / 2)
  // Then it falls, and lies still where it meets the floor
  const p = spread(path(thin), n), old = p.map(v => [...v]), held = p.map((_, i) => (i === 0 && !a.loose) || (i === n && !b.loose)), stubs = [[1, a], [n - 1, b]].filter(([, e]) => e.way && !e.loose)
  for (let round = 0; round < 110; round++) {
    for (let i = 0; i <= n; i++) if (!held[i]) {
      const still = p[i][1] <= low + 1e-4 ? 0.25 : 0.9
      for (let k = 0; k < 3; k++) {
        const v = p[i][k]
        p[i][k] += (v - old[i][k]) * still - (k === 1 ? 0.0012 : 0)
        old[i][k] = v
      }
    }
    for (const [i, e] of stubs) p[i] = add(e.at, times(e.way, one))
    const pull = (i, j, want, least) => {
      const d = sub(p[j], p[i]), l = Math.hypot(...d) || 1e-6, share = (least && l >= want ? 0 : (l - want) / l) / ((held[i] ? 0 : 1) + (held[j] ? 0 : 1) || 1)
      if (!held[i]) p[i] = add(p[i], times(d, share))
      if (!held[j]) p[j] = add(p[j], times(d, -share))
    }
    for (let again = 0; again < 4; again++) {
      for (let i = 0; i < n; i++) pull(i, i + 1, one)
      for (let i = n; i > 0; i--) pull(i - 1, i, one)
      // It does not fold over itself
      for (let i = 0; i < n - 1; i++) pull(i, i + 2, one * 1.75, true)
      for (let i = 0; i <= n; i++) if (!held[i]) p[i][1] = Math.max(low, p[i][1])
    }
  }
  return p
}

const facing = (a, b, c) => {
  const n = cross(sub(b.p, a.p), sub(c.p, a.p)), tri = dot(n, add(add(a.n, b.n), c.n)) < 0 ? [a, c, b] : [a, b, c]
  return { p: tri.map(v => v.p), n: tri.map(v => v.n), t: tri.map(v => v.t) }
}
// Rings of points sewn together
const sewn = (rings, texture) => rings.slice(1).flatMap((ring, i) => ring.flatMap((_, k) => {
  const m = (k + 1) % ring.length, [a, b, c, d] = [rings[i][k], rings[i][m], ring[k], ring[m]]
  return [[a, b, c], [b, d, c]].map(v => ({ ...facing(...v), texture }))
}))
// Two points in place of each sharp corner, off the line by as much as the curve through it is
const rounded = points => points.flatMap((p, i) => {
  const [a, b] = [points[i - 1], points[i + 1]]
  return a && b && dot(unit(sub(p, a)), unit(sub(b, p))) < 0.97 ? [-1, 1].map(s => across(p, s < 0 ? a : b, 0.28).map((v, k) => v + (p[k] - (a[k] + b[k]) / 2) * 0.06)) : [p]
})
function tube(bent, r, texture, sides = 5) {
  const points = rounded(bent)
  let side = null, gone = 0
  return sewn(points.map((p, i) => {
    const way = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]))
    side = unit(side ? sub(side, times(way, dot(side, way))) : cross(way, Math.abs(way[1]) > 0.9 ? [1, 0, 0] : UP))
    const other = cross(way, side)
    if (i) gone += far(p, points[i - 1])
    return Array.from({ length: sides }, (_, k) => {
      const a = (k / sides) * Math.PI * 2, n = add(times(side, Math.cos(a)), times(other, Math.sin(a)))
      return { p: add(p, times(n, r)), n, t: [k / sides * 0.2, gone / 0.2] }
    })
  }), texture)
}
// A plug in its port, or on the end of a cable that came out. It narrows to the cable at its back
function plugged(name, { at, way }, r) {
  const { size: [w, h, long], round, texture = 'plastic_black' } = PLUGS[name], side = unit(Math.abs(way[1]) > 0.9 ? [1, 0, 0] : cross(UP, way)), up = cross(way, side), n = round ? 8 : 4
  const ring = (d, k) => Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2, [x, y] = round ? [Math.cos(a), Math.sin(a)] : [Math.sign(Math.cos(a)), Math.sign(Math.sin(a))], out = add(times(side, x), times(up, y))
    return { p: add(at, add(times(way, d), add(times(side, (x * Math.max(r * 1.2, w * k)) / 2), times(up, (y * Math.max(r * 1.2, h * k)) / 2)))), n: unit(out), t: [i / n * 0.2, d / 0.2] }
  })
  const rings = [ring(0, 1), ring(long * 0.7, 1), ring(long, 0.45)], lid = (points, n) => points.slice(2).map((_, i) => ({ ...facing(...[points[0], points[i + 1], points[i + 2]].map(v => ({ ...v, n }))), texture }))
  return [...sewn(rings, texture), ...lid(rings[0], times(way, -1)), ...lid(rings[2], way)]
}
// The triangles of a link, for the spots that a wiring gives. What broke lies in two halves with the copper showing
export function drawn(wiring, link, { floor = 0 } = {}) {
  if (!link.cable) return []
  const { r, texture, optic, ends: plain } = CABLES[link.cable], seed = [...link.id].reduce((sum, c) => sum + c.charCodeAt(0), 0), plugs = link.plugs ?? plain, long = i => PLUGS[plugs[i]].size[2]
  // An end out of its port points back at the rest of it
  const lies = link.ends.map((e, i) => {
    if (e.in) return wiring.spot(e)
    const [x, y, z] = e.lies
    return { at: [x, Math.max(y, floor + 0.01), z], loose: true }
  })
  const start = i => (lies[i].loose ? lies[i] : { at: add(lies[i].at, times(lies[i].way, long(i))), way: lies[i].way }), tip = (points, i) => {
    const [a, b] = i ? points.slice(-2).reverse() : points, way = lies[i].loose ? unit(sub(b, a)) : lies[i].way
    return plugged(plugs[i], { at: lies[i].loose ? add(a, times(way, -long(i))) : lies[i].at, way }, r)
  }
  const look = { r, floor, seed }
  if (link.whole) {
    // It is held at each point it goes through
    const stops = [start(0), ...wiring.path(link).slice(1, -1).map(at => ({ at })), start(1)], gaps = stops.slice(1).map((s, i) => far(s.at, stops[i].at)), all = gaps.reduce((a, b) => a + b, 0), spare = Math.max(0, link.long - all)
    const points = gaps.flatMap((gap, i) => hang(stops[i], stops[i + 1], gap + (spare * gap) / (all || 1) + 1e-4, look).slice(i ? 1 : 0))
    return [...tube(points, r, texture), ...tip(points, 0), ...tip(points, 1)]
  }
  return [0, 1].flatMap(i => {
    const own = link.long * (i ? 1 - link.cut : link.cut), path = i ? [...link.gap].reverse() : link.gap, way = unit(sub(path[1], path[0])), from = start(i), points = hang(from, { at: add(from.at, [way[0] * own * 0.8, way[1] * own * 0.3, way[2] * own * 0.8]), loose: true }, own, look)
    const [end, before] = [points.at(-1), points.at(-2)], on = unit(sub(end, before)), frayed = optic ? [] : [-1, 0, 1].flatMap(k => tube([end, add(end, add(times(on, 0.012), [k * 0.003, 0.002 * Math.abs(k), -k * 0.002]))], r * 0.3, 'metal_copper', 3))
    return [...tube(points, r, texture), ...(i ? tip([...points].reverse(), 1) : tip(points, 0)), ...frayed]
  })
}
