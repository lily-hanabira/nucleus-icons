// Hair in locks: strips that start somewhere on the scalp, are combed over it, and may hang from there. Runs in any JS host.
// Places on the scalp are [angle round from the front, height], in degrees as seen from the middle of the head.
// The chin is at the origin
import { add, clamp, deg, mix, times, unit } from './bones.js'

export const SKULL = [[0, 0], [0.029, 0.001], [0.042, 0.007], [0.0492, 0.015], [0.0536, 0.024], [0.0569, 0.032], [0.0594, 0.04], [0.0612, 0.046], [0.063, 0.052], [0.065, 0.058], [0.067, 0.065], [0.0696, 0.071], [0.0706, 0.077], [0.0716, 0.083], [0.0726, 0.09], [0.0734, 0.097], [0.0741, 0.104], [0.0748, 0.111], [0.0754, 0.118], [0.076, 0.125], [0.0765, 0.132], [0.0769, 0.139], [0.0771, 0.147], [0.077, 0.157], [0.0759, 0.168], [0.0733, 0.18], [0.0697, 0.19], [0.063, 0.202], [0.053, 0.2135], [0.039, 0.224], [0.02, 0.232], [0, 0.2355]]
export const DEEP = [1, 1, 1.2]
const MIDDLE = [0, 0.135, -0.004]
// How wide the skull is at a height
export const wide = y => {
  const i = clamp(SKULL.findIndex(([, h]) => h >= y), 1, SKULL.length - 1), [[r0, y0], [r1, y1]] = [SKULL[i - 1], SKULL[i]]
  return r0 + (r1 - r0) * clamp((y - y0) / (y1 - y0), 0, 1)
}
const way = ([a, e]) => [Math.sin(a / deg) * Math.cos(e / deg), Math.sin(e / deg), Math.cos(a / deg) * Math.cos(e / deg)]
// Where a direction from the middle of the head comes out
const scalp = (d, lift) => {
  let near = 0, far = 0.2
  for (const _ of Array(14).keys()) {
    const t = (near + far) / 2, [x, y, z] = add(MIDDLE, times(d, t))
    if (y > 0 && y < 0.2355 && Math.hypot(x, z / DEEP[2]) < wide(y)) near = t
    else far = t
  }
  return add(MIDDLE, times(d, near + lift + Math.max(0, -d[2]) * 0.009))
}
export const chance = i => (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1
const ramp = stops => a => {
  const i = clamp(stops.findIndex(([s]) => s >= Math.abs(a)), 1, stops.length - 1), [[a0, v0], [a1, v1]] = [stops[i - 1], stops[i]]
  return mix(v0, v1, clamp((Math.abs(a) - a0) / (a1 - a0), 0, 1))
}
// How far down hair grows, from the forehead round the ear to the nape
export const LINE = ramp([[0, 32], [35, 30], [55, 20], [72, 2], [98, -6], [122, -27], [180, -37]])
export const PEAKED = ramp([[0, 30], [14, 37], [35, 36], [55, 22], [72, 2], [98, -6], [122, -27], [180, -37]])
export const HIGH = ramp([[0, 40], [12, 44], [28, 54], [46, 40], [64, 14], [80, 0], [98, -6], [122, -27], [180, -37]])

// How many finer locks stand in for each one a haircut asks for
const FINE = 1.8, THIN = 0.62
const lock = (hair, path, extra) => ({ shape: 'lock', texture: hair, path, at: [0, 0, 0], tile: 0.11, ...extra })
// One lock over the scalp from a to b. lift is how far it stands off half way, and root the share of that it starts with.
// sunk is how close to the skin it grows out of it, as a share of how far off it lies further on.
// rise takes it over the top instead of round the side. hang is the height its end falls to, flare how
// far that stands out, and wave how far it swings to and fro on the way
export function strand(hair, a, b, { width = 0.026, base = 0.0065, lift = 0.004, root = 0.75, sunk = 0.15, rise = 0, hang, flare = 0, wave = 0, tip = 0.25, steps = 5, seed = 0 } = {}) {
  const [u, v] = [way(a), way(b)], over = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, hump = 4 * t * (1 - t), off = hang === undefined ? Math.max(root * (1 - t), Math.sqrt(hump)) : Math.max(root, Math.sin(Math.min(1, t * 1.4) * 1.571))
    return scalp(unit(u.map((n, j) => mix(n, v[j], t) + (j === 1 ? rise * hump : 0))), (base + lift * off) * mix(sunk, 1, Math.min(1, t / 0.4) ** 0.7))
  })
  const end = over.at(-1), drops = wave ? [0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1] : [0.3, 0.65, 1]
  const falls = hang === undefined ? [] : drops.map((t, i, _, curl = wave * Math.min(1, t * 3) * Math.sin((end[1] - hang) * t * 62 + chance(seed + 9) * 1.2)) => [end[0] * (1 + flare * Math.sin(t * 2.4)) + Math.sign(end[0]) * curl, mix(end[1], hang, t), (end[2] + 0.004) * (1 + flare * 0.6 * Math.sin(t * 2.4)) - 0.004 + curl * 0.5]), path = [...over, ...falls]
  return lock(hair, path.map((p, i) => [...p, width * (i === 0 ? 0.7 : mix(1, tip, clamp((i / (path.length - 1) - 0.55) / 0.45, 0, 1) ** 1.5))]), { middle: MIDDLE, lay: [chance(seed), chance(seed + 50)] })
}
// Locks side by side. plan gives each its ends, by an angle from -180 to 180, or null to leave it out
export const combed = (hair, count, plan, extra = {}) => Array.from({ length: Math.round(count * FINE) }, (_, i, all = Math.round(count * FINE)) => {
  const a = ((i + 0.5) / all) * 360 - 180, found = plan(a, chance(i + 7) - 0.5, i), opts = { width: 0.026, base: 0.0065, tip: 0.25, ...extra, ...found?.[2] }
  // No two lie quite alike
  return found && strand(hair, found[0], found[1], { ...opts, seed: i + (extra.seed ?? 0), width: opts.width * THIN * (0.75 + chance(i + 21) * 0.6), base: opts.base + (chance(i + 33) - 0.4) * 0.003, tip: opts.tip * (0.5 + chance(i + 45) * 0.6) })
}).filter(Boolean)
// A bundle of locks along the points of a tail, which is r wide
export const tail = (hair, points, r, { count = 7, width = r * 1.6, extra = {}, swell = [0.45, 0.95, 1, 0.8, 0.35] } = {}) => Array.from({ length: Math.round(count * FINE) }, (_, k, all = Math.round(count * FINE)) => {
  const a = ((k + 0.5) / all) * Math.PI * 2, size = t => swell[Math.min(swell.length - 1, Math.round(t * (swell.length - 1)))], out = [Math.sin(a), 0.1, Math.cos(a)], short = 0.82 + chance(k + 9) * 0.18, n = 6
  return lock(hair, Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * short, s = t * (points.length - 1), j = Math.min(points.length - 2, Math.floor(s)), f = s - j, [p, q] = [points[j], points[j + 1]]
    const smooth = p.map((v, c) => {
      const before = points[Math.max(0, j - 1)][c], after = points[Math.min(points.length - 1, j + 2)][c], end = q[c]
      return v + f * (end - before) * 0.5 + f * f * (before - 2.5 * v + 2 * end - 0.5 * after) + f ** 3 * 0.5 * (3 * (v - end) + after - before)
    })
    return [...add(smooth, times(out, r * size(t))), width * THIN * size(t) * (i === n ? 0.15 : 1)]
  }), { out, lay: [chance(k + 3), chance(k + 80)], ...extra })
})
