// The sums behind rig.js: directions, limbs of two bones, and everything between two stances. Runs in any JS host.
// A bone is { at, axes }, and axes are its three directions as rows. Pitch tips the front down, yaw turns to the left,
// and roll leans, as turn does in mesh.js
export const deg = 180 / Math.PI, TAU = Math.PI * 2
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const times = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
export const unit = v => times(v, 1 / (Math.hypot(v[0], v[1], v[2]) || 1))
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const mix = (a, b, t) => a + (b - a) * t
export const ease = t => t * t * (3 - 2 * t)
export const wave = (p, shift = 0) => Math.sin((p + shift) * TAU)

export const axes = (pitch = 0, yaw = 0, roll = 0) => {
  const [cp, cy, cr] = [pitch, yaw, roll].map(a => Math.cos(a / deg)), [sp, sy, sr] = [pitch, yaw, roll].map(a => Math.sin(a / deg))
  return [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(([x, y, z]) => {
    const x1 = x * cr - y * sr, y1 = x * sr + y * cr, y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp
    return [x1 * cy + z2 * sy, y2, z2 * cy - x1 * sy]
  })
}
// The pitch, yaw and roll that give these axes. Straight up or down, yaw and roll are the same thing, and all of it is yaw
export const angles = m => (Math.abs(m[2][1]) > 0.999999 ? [-Math.sign(m[2][1]) * 90, Math.atan2(-m[0][2], m[0][0]) * deg, 0] : [-Math.asin(clamp(m[2][1], -1, 1)) * deg, Math.atan2(m[2][0], m[2][2]) * deg, Math.atan2(m[0][1], m[1][1]) * deg])
export const through = (m, v) => [0, 1, 2].map(i => m[0][i] * v[0] + m[1][i] * v[1] + m[2][i] * v[2])
export const back = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)]
export const on = (bone, v) => add(bone.at, through(bone.axes, v))
export const inside = (m, n) => n.map(row => through(m, row))
// Axes with y along a limb, and z as near to hint as it can be
export const aimed = (way, hint) => {
  const y = unit(way), z = unit(sub(hint, times(y, dot(hint, y))))
  return [cross(y, z), y, z]
}
export const blended = (a, b, t) => aimed(a[1].map((v, i) => mix(v, b[1][i], t)), a[2].map((v, i) => mix(v, b[2][i], t)))

// A direction carried along as from turns to to by the shortest way. It only has a jump where the two are opposite, so from
// is picked to have that where no limb goes
export const along = (v, from, to) => {
  const half = add(from, to), k = dot(v, half) / Math.max(1e-6, 1 + dot(from, to))
  return add(sub(v, times(half, k)), times(to, 2 * dot(v, from)))
}

// Two bones from a toward b, with the joint pushed toward bend. Both turn about one hinge, so skin never twists there.
// side picks which way along the bend the front of the limb looks
export function limbed(a, b, l0, l1, bend, side = 1) {
  const d = sub(b, a), far = clamp(Math.hypot(...d), Math.abs(l0 - l1) + 1e-4, (l0 + l1) * 0.9995), way = unit(d), along = (l0 * l0 - l1 * l1 + far * far) / (2 * far)
  const out = unit(sub(bend, times(way, dot(bend, way)))), joint = add(a, add(times(way, along), times(out, Math.sqrt(Math.max(0, l0 * l0 - along * along))))), end = add(a, times(way, far))
  const hinge = times(unit(cross(way, out)), side), along0 = unit(sub(joint, a)), along1 = unit(sub(end, joint))
  return { joint, end, upper: [hinge, along0, cross(hinge, along0)], lower: [hinge, along1, cross(hinge, along1)] }
}
// Anything between two stances. What only one of them has stays as it is
export const between = (a, b, t) => {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => between(v, b[i], t))
  if (a && b && typeof a === 'object' && typeof b === 'object') return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, between(a[k], b[k], t)]))
  return a ?? b
}
// A movement through moments given as [time, stance], without stopping at each one
export const keys = frames => p => {
  const i = clamp(frames.findIndex(([t]) => t > p) - 1 + (p >= frames.at(-1)[0] ? frames.length : 0), 0, frames.length - 2), spot = k => frames[clamp(k, 0, frames.length - 1)]
  const [t0, a] = spot(i), [t1, b] = spot(i + 1), [t2, before] = spot(i - 1), [t3, after] = spot(i + 2), t = clamp((p - t0) / (t1 - t0), 0, 1), long = t1 - t0
  const curve = (v0, v1, w0, w1) => {
    if (typeof v0 !== 'number') return Array.isArray(v0) ? v0.map((_, j) => curve(v0[j], v1[j], w0[j], w1[j])) : v0 && typeof v0 === 'object' ? Object.fromEntries(Object.keys(v0).map(k => [k, curve(v0[k], v1[k], w0[k], w1[k])])) : v0
    // A moment that is a peak has no slope, so nothing overshoots
    const s0 = (v0 - w0) * (v1 - v0) > 0 ? ((v1 - w0) / (t1 - t2)) * long : 0, s1 = (v1 - v0) * (w1 - v1) > 0 ? ((w1 - v0) / (t3 - t0)) * long : 0
    return (2 * t ** 3 - 3 * t ** 2 + 1) * v0 + (t ** 3 - 2 * t ** 2 + t) * s0 + (3 * t ** 2 - 2 * t ** 3) * v1 + (t ** 3 - t ** 2) * s1
  }
  return curve(a, b, before, after)
}
// A foot that stands while the body passes over it, then swings forward. Gives how far ahead it is from -1 to 1, its
// height from 0 to 1, and its tilt
export const step = (phase, stand) => {
  const p = ((phase % 1) + 1) % 1
  if (p < stand) return { ahead: 1 - (2 * p) / stand, up: 0, tilt: p > stand * 0.7 ? (p / stand - 0.7) / 0.3 : p < stand * 0.2 ? -(1 - p / (stand * 0.2)) * 0.5 : 0 }
  const q = (p - stand) / (1 - stand)
  return { ahead: -1 + 2 * ease(q), up: Math.sin(q * Math.PI), tilt: q < 0.6 ? 1 - q / 0.6 : -((q - 0.6) / 0.4) * 0.5 }
}
// How far bumps push a point. Each is the middle, the reach and the push, three numbers apiece, and fades to nothing at its reach
export const nudge = (v, bumps) => {
  const out = [0, 0, 0]
  for (const [x, y, z, rx, ry, rz, px, py, pz] of bumps) {
    const d = ((v[0] - x) / rx) ** 2 + ((v[1] - y) / ry) ** 2 + ((v[2] - z) / rz) ** 2
    if (d >= 1) continue
    const f = (1 - d) ** 2
    out[0] += px * f
    out[1] += py * f
    out[2] += pz * f
  }
  return out
}
