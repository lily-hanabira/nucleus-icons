// The trunk of a body: its shape for a rig, and where its skin is, so that a strap can lie on it. Runs in any JS host.
// Heights are from the hips, and everything is upright, as bind gives it
import { add, clamp, dot, nudge, sub, times, unit } from './bones.js'
import { bind, measure, mount } from './humanoid.js'
import { field } from './flesh.js'

// For the trunk of someone 1.71 tall, as [radius, height]
export const TRUNK = [[0.146, -0.03], [0.145, -0.005], [0.14, 0.04], [0.131, 0.09], [0.1245, 0.15], [0.1245, 0.21], [0.131, 0.28], [0.139, 0.34], [0.146, 0.385], [0.149, 0.425], [0.142, 0.462], [0.12, 0.497], [0.086, 0.527], [0.057, 0.555], [0.053, 0.57]]
const pair = (x, y, z, rx, ry, rz, px, py, pz) => [[x, y, z, rx, ry, rz, px, py, pz], [-x, y, z, rx, ry, rz, -px, py, pz]]
const sized = (bumps, [x, y, z]) => bumps.map(([a, b, c, d, e, f, g, h, i]) => [a * x, b * y, c * z, d * x, e * y, f * z, g * x, h * y, i * z])
const girthBumps = ({ masculine: m = 0, weight = 0, muscle = 0 }) => [
  ...pair(0.17, 0.455, 0, 0.1, 0.09, 0.12, 0.017 + m * 0.008 + muscle * 0.014, 0.004 + muscle * 0.004, 0), // shoulders
  ...pair(0.066, 0.37, 0.1, 0.068, 0.064, 0.09, 0, Math.min(0, m) * 0.004, Math.max(0, -m) * 0.036 + 0.003 + Math.max(0, m) * 0.006 + muscle * 0.012 + Math.max(0, weight) * 0.012), // chest
  ...pair(0.15, 0.17, 0, 0.1, 0.12, 0.15, Math.min(0, m) * 0.016 - muscle * 0.004 + Math.min(0, weight) * 0.012, 0, 0), // waist
  ...pair(0.14, 0, -0.01, 0.1, 0.12, 0.14, Math.max(0, -m) * 0.018 + Math.max(0, weight) * 0.014, 0, 0), // hips
  ...pair(0.07, -0.01, -0.1, 0.08, 0.09, 0.08, 0, 0, -0.012 - Math.max(0, -m) * 0.008 - Math.max(0, weight) * 0.014), // seat
  ...(weight > 0 ? [[0, 0.11, 0.08, 0.22, 0.21, 0.14, 0, -0.01 * weight, weight * 0.092], ...pair(0.14, 0.12, 0, 0.12, 0.21, 0.16, weight * 0.045, 0, 0), [0, 0.12, -0.1, 0.2, 0.2, 0.1, 0, 0, weight * -0.025]] : []),
]
const known = new WeakMap()
// wide is how wide it is at a share of its height, and size how the bumps are scaled
export function trunkOf(rig) {
  if (known.has(rig)) return known.get(rig)
  const m = measure(rig), b = bind(rig), { masculine = 0, weight = 0, muscle = 0, brute = 0 } = rig
  // It grows wider toward the shoulders or the hips as the body does
  const { hips: low, shoulders: high, girth } = m.wide, wide = y => low + (high - low) * Math.max(0, Math.min(1, y / 0.45)), middle = (low + high) / 2, stretch = [1.22, 1, (0.8 * girth) / middle], size = [middle, m.torso, girth], slim = 1 + Math.min(0, weight) * 0.1
  // The neckline goes round the neck, low in front and high behind, and lower still under a chin that sits deep
  const chin = mount(rig, 'head', b), thick = (1 + brute * 0.16) * (0.05 + masculine * 0.006 + muscle * 0.006 + Math.max(0, weight) * 0.009) * ((m.wide.limbs + m.head) / 2), deep = thick * 1.02, sink = Math.max(0, 0.56 + (m.hip - chin.at[1]) / m.torso + 0.01), dip = 0.05 - sink * 0.7
  const bumps = [...sized(girthBumps({ masculine, weight, muscle }), size), ...(brute > 0.6 ? sized(pair(0.1, 0.47, -0.015, 0.075, 0.09, 0.12, 0, 0.034 * brute, 0), size) : []), ...sized([...pair(0.085, 0.56, 0, 0.075, 0.07, 0.13, -0.022, 0, 0), [0, 0.55 - sink, 0.07, 0.17, 0.13, 0.13, 0, -dip, 0], [0, 0.56, 0, 0.16, 0.08, 0.14, 0, 0, -0.014]], [m.tall, m.torso, m.tall])]
  const brink = (0.552 - sink * 1.1) * m.torso, opened = profile => [...profile.filter(([, y]) => y < brink - (0.04 + sink) * m.torso), [(deep + 0.022 * m.tall) / stretch[2], brink - 0.022 * m.torso], [(deep + 0.008 * m.tall) / stretch[2], brink - 0.006 * m.torso], [(deep + 0.005 * m.tall) / stretch[2], brink]]
  const out = { low, wide, middle, stretch, slim, chin, thick, deep, bumps, brink, opened, profile: opened(TRUNK.map(([r0, y]) => [r0 * wide(y) * slim, y * m.torso])) }
  known.set(rig, out)
  return out
}

// How far a point is from the trunk and the tops of the arms, with the hips at the origin
const skins = new WeakMap()
export function skinOf(rig) {
  if (!skins.has(rig)) {
    const m = measure(rig), b = bind(rig), { stretch, bumps, profile } = trunkOf(rig), { weight = 0, muscle = 0, masculine = 0 } = rig, big = m.wide.limbs * (1 + weight * (weight > 0 ? 0.13 : 0.16)) * (1 + muscle * 0.2 + masculine * 0.06), more = 0.006 * m.tall, body = { at: [0, 0, 0], stretch, bumps, profile }
    const arm = n => {
      const a = sub(b[`upper_${n}`].at, [0, m.hip, 0]), way = unit(sub(b[`hand_${n}`].at, b[`upper_${n}`].at))
      return { from: a, to: add(a, times(way, 0.2 * m.arm)), r: [0.05 * big + more, 0.046 * big + more], soft: 0.07 * m.tall }
    }
    skins.set(rig, field([{ from: [0, 0, 0], to: [0, 1, 0], r: [1, 1], body }, arm('r'), arm('l')], 0.04 * m.tall))
  }
  return skins.get(rig)
}
// Only the trunk, for when the arms are somewhere else than where clothes are fitted
const trunks = new WeakMap()
export function trunkSkin(rig) {
  if (!trunks.has(rig)) {
    const { stretch, bumps, profile } = trunkOf(rig)
    trunks.set(rig, field([{ from: [0, 0, 0], to: [0, 1, 0], r: [1, 1], body: { at: [0, 0, 0], stretch, bumps, profile } }], 0.04 * measure(rig).tall))
  }
  return trunks.get(rig)
}
const slope = (f, [x, y, z], e = 0.004) => [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)].map(v => v / e / 2)
export const outOf = (f, p) => unit(slope(f, p))
// Where one comes to the skin from outside, going a way
export function skinAt(rig, from, way) {
  const f = skinOf(rig), d = unit(way)
  let p = from
  for (const _ of Array(40).keys()) p = add(p, times(d, f(...p) * 0.85))
  return { at: p, out: outOf(f, p) }
}

// ---- Straps. A strap goes from one end to the other by way of a few points, and lies on the body between them. Points have
// the hips at the origin. Gives rows of three points across it, with the way out of the body at each
export function laidOn(rig, points, { wide = 0.04, clear = 0.004, top = 0.006, steps = 40, loose = 0.14 } = {}) {
  const f = skinOf(rig), far = points.reduce((out, p, i) => [...out, i ? out[i - 1] + Math.hypot(...sub(p, points[i - 1])) : 0], []), whole = far.at(-1)
  let line = Array.from({ length: steps + 1 }, (_, k) => {
    const at = (k / steps) * whole, i = Math.max(0, Math.min(points.length - 2, far.findIndex(v => v >= at) - 1)), t = (at - far[i]) / (far[i + 1] - far[i] || 1), [a, b, c, d] = [-1, 0, 1, 2].map(j => points[Math.max(0, Math.min(points.length - 1, i + j))])
    return b.map((v, n) => 0.5 * (2 * v + (c[n] - a[n]) * t + (2 * a[n] - 5 * v + 4 * c[n] - d[n]) * t * t + (3 * v - a[n] - 3 * c[n] + d[n]) * t ** 3))
  })
  const settle = (p, share) => {
    // On top of a shoulder, where the arm pulls the cloth about, it keeps a little more room
    const n = slope(f, p), steep = Math.max(0.3, Math.hypot(...n)), d = f(...p) / steep - clear - top * clamp((p[1] / measure(rig).torso - 0.4) / 0.07, 0, 1)
    return d < 0 || share > 0 ? sub(p, times(n, (d < 0 ? d : d * share * 0.9) / steep)) : p
  }
  // Near its ends it may leave the body, to get to what it holds
  for (const round of Array(14).keys()) line = line.map((p, i) => {
    if (!i || i === steps) return p
    const t = i / steps, share = Math.max(0, Math.min(1, (Math.min(t, 1 - t) - loose * 0.4) / loose)), even = times(add(line[i - 1], line[i + 1]), 0.5)
    return settle(round < 13 ? add(times(p, 0.5), times(even, 0.5)) : p, share)
  })
  return line.map((p, i) => {
    const ahead = unit(sub(line[Math.min(steps, i + 1)], line[Math.max(0, i - 1)])), raw = outOf(f, p), n = unit(sub(raw, times(ahead, dot(raw, ahead)))), side = [n[1] * ahead[2] - n[2] * ahead[1], n[2] * ahead[0] - n[0] * ahead[2], n[0] * ahead[1] - n[1] * ahead[0]]
    return [-1, 0, 1].map(s => settle(add(p, times(side, (s * wide) / 2)), 0))
  })
}
// The same as a part, sewn to the trunk
export const strapOf = (rig, points, { texture = 'leather_brown', tile = 0.2, ...how } = {}) => {
  const m = measure(rig), size = (m.tall + m.wide.shoulders) / 2
  return { shape: 'sheet', texture, tile, double: true, at: [0, m.hip, 0], rows: laidOn(rig, points, { ...how, wide: (how.wide ?? 0.04) * size, clear: (0.004 + Math.max(0, rig.weight ?? 0) * 0.004) * m.tall }), follow: { axis: 'y', stops: [['hips', 0.04 * m.torso], ['chest', 0.25 * m.torso]] } }
}
// How far out the body comes, to the front or to the back, where a flat thing lies on it. spots are [x, y] as for onBody
const leaning = new WeakMap()
export function leansOn(rig, side, spots) {
  const kept = leaning.get(rig) ?? leaning.set(rig, new Map()).get(rig), key = `${side} ${spots}`
  if (!kept.has(key)) kept.set(key, Math.max(...spots.map(([x, y]) => {
    const [px, py] = onBody(rig, [x, y, side * 0.1])
    return skinAt(rig, [px, py, side * 1.5], [0, 0, -side]).at[2] * side
  })))
  return kept.get(key)
}
// Points given for a person 1.71 tall, on the body of a rig
export const onBody = (rig, [x, y, z]) => {
  const m = measure(rig), { wide } = trunkOf(rig)
  return [x * wide(y), y * m.torso, z * m.wide.girth + Math.sign(z) * (z > 0 ? m.spare : m.spare * 0.3)]
}
