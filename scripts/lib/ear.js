// An ear, as one skin over its rim, the groove and the fold inside it, the bowl and the flap in front. Runs in any JS host.
// The front edge lies against the head and the back edge stands away from it. side is -1 on the right and 1 on the left
import { add, clamp, cross, ease, mix, sub, times, unit } from './bones.js'

const soft = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1)), bell = (v, at, wide) => Math.exp(-(((v - at) / wide) ** 2))
// How far out from the middle, and how high it is there at the back, on the rim, in the groove, on the fold and in the bowl
const RINGS = [[0.45, -0.011], [0.82, -0.007], [0.99, -0.001], [1, 0.0024], [0.93, 0.0042], [0.84, 0.0022], [0.74, 0], [0.63, 0.0022], [0.53, 0.0034], [0.42, 0.0002], [0.28, -0.0042], [0.12, -0.0055]]

export function ear({ texture, side, big = 1, wide = 1, square = 0, lobe = 0, joined = 0, out = 24, point, seat = 0.0725, coarse }) {
  const turns = coarse ? 10 : 26, rings = coarse ? RINGS.filter((_, i) => i % 3 === 0 || i === 11) : RINGS, lean = out / 57.3, high = 0.0315 * big, half = 0.0185 * big * wide
  const ahead = [-side * Math.sin(lean), 0.16 * Math.cos(lean), Math.cos(lean)], away = unit([side * Math.cos(lean), 0, Math.sin(lean)]), up = [0, 0.987, -0.16], root = [side * (seat + half * Math.sin(lean)), 0.099, -0.006]
  const spot = (i, [t, h]) => {
    const a = (i / turns) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), full = 1 / Math.max(Math.abs(c), Math.abs(s)), r = mix(1, full, square * 0.55 * soft(s, -0.2, 0.5))
    // Broad above and narrow below, where the lobe is
    const low = soft(-s, 0.25, 0.95), u = c * r * mix(1, 0.62, low) + joined * low * 0.28 * Math.max(0, c), v = s * r - lobe * 0.13 * low * (1 - joined * 0.6)
    // The rim fades out at the lobe and over the opening, where the flap is
    const front = Math.max(0, 1 - Math.abs(a > Math.PI ? a - Math.PI * 2 : a) / 0.9), plain = Math.max(low, front * 0.9), flap = bell(a > Math.PI ? a - Math.PI * 2 : a, -0.15, 0.42) * bell(t, 0.62, 0.2) * 0.0042
    const lift = (h > 0 && t > 0.4 ? mix(h, 0.0018 + low * 0.0012, plain) : t > 0.4 ? h : mix(h, 0.001, low * 0.6)) * big + flap * big
    const p = add(root, add(times(ahead, u * t * half), add(times(up, v * t * high), times(away, lift))))
    const pull = point ? bell(a, 2.05, 0.62) * t ** 2.2 : 0
    return point ? add(p, [side * point[0] * pull, point[1] * pull, point[2] * pull]) : p
  }
  const grid = rings.map(ring => Array.from({ length: turns }, (_, i) => spot(i, ring))), at = (j, i) => grid[j][(i + turns) % turns]
  const normal = (j, i) => {
    const n = cross(sub(at(j, i + 1), at(j, i - 1)), sub(at(Math.max(0, j - 1), i), at(Math.min(rings.length - 1, j + 1), i)))
    return times(unit(n), side)
  }
  const out3 = [], lay = p => [p[2] / 0.1, -p[1] / 0.1], tri = (p, n) => {
    const list = side > 0 ? [0, 2, 1] : [0, 1, 2]
    out3.push({ p: list.map(k => p[k]), n: list.map(k => n[k]), t: list.map(k => lay(p[k])), texture, double: true })
  }
  for (const j of Array(rings.length - 1).keys()) for (const i of Array(turns).keys()) {
    const c = [[j, i], [j, i + 1], [j + 1, i + 1], [j + 1, i]], p = c.map(([a, b]) => at(a, b)), n = c.map(([a, b]) => normal(a, b))
    for (const k of [[0, 1, 2], [0, 2, 3]]) tri(k.map(q => p[q]), k.map(q => n[q]))
  }
  const last = grid.at(-1), middle = times(last.reduce(add), 1 / turns)
  for (const i of Array(turns).keys()) tri([last[i], last[(i + 1) % turns], middle], [away, away, away])
  return out3
}
