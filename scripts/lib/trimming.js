// What is put on shoes: buckles, bows, flowers, pearls, eyelets and laces. Runs in any JS host.
// Each is made in a frame { at, along, up, out, size } that lies on the shoe: along the strap, up it and away from the foot, in metres for size 1
import { add, cross, mix, sub, times, unit } from './bones.js'
import { ball, limb } from './shapes.js'

const list = n => Array.from({ length: n }, (_, i) => i), TAU = Math.PI * 2
export const framed = ({ at, along, up, out, size }, [x, y, z]) => add(at, times(add(add(times(along, x), times(up, y)), times(out, z)), size))
// At a point, with the next one along and one above it. away is inside, to know which way is out
export const frameOn = (at, next, above, size, away) => {
  const along = unit(sub(next, at)), turn = unit(cross(along, sub(above, at))), out = away && turn.reduce((s, v, i) => s + v * (at[i] - away[i]), 0) < 0 ? times(turn, -1) : turn, up = cross(out, along), right = up.reduce((s, v, i) => s + v * (above[i] - at[i]), 0) < 0 ? -1 : 1
  return { at, along, out, up: times(up, right), size }
}
const wire = (texture, points, r) => points.map((p, i) => limb(texture, points.at(i - 1), p, r, r, { sides: 5, tile: 0.05 })), sheet = (texture, rows, tile = 0.12) => ({ shape: 'sheet', texture, at: [0, 0, 0], tile, double: true, rows })

const OUTLINES = {
  square: [[1, 1], [1, -1], [-1, -1], [-1, 1]], oval: list(12).map(i => [Math.cos((i / 12) * TAU), Math.sin((i / 12) * TAU)]),
  heart: list(16).map(i => {
    const a = (i / 16) * TAU
    return [Math.sin(a) ** 3, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2) / 14]
  }),
}
// high is half as high as the buckle, and its pin goes across
export function buckle(f, { shape = 'square', high = 0.009, metal = 'gold_hammered' } = {}) {
  const put = ([x, y]) => framed(f, [x * high * (shape === 'heart' ? 1.15 : 0.85), y * high * (shape === 'heart' ? 1.1 : 1), 0.0016])
  return [...wire(metal, OUTLINES[shape].map(put), 0.0012 * f.size), limb(metal, put([-0.8, 0]), put([0.8, 0]), 0.0008 * f.size, 0.0008 * f.size, { sides: 4, tile: 0.05 })]
}
// Two loops, a knot and the ends. wide is from the knot to the end of a loop
export function bow(f, texture, { wide = 0.026, tails = true } = {}) {
  const loops = [-1, 1].map(s => sheet(texture, list(9).map(j => {
    const t = j / 8, high = wide * (0.16 + 0.42 * Math.sin(Math.min(1, t * 1.2) * 1.57)), deep = wide * 0.2 * Math.sin(Math.min(1, t * 1.08) * Math.PI) + 0.0006
    return list(13).map(i => {
      const a = (i / 12) * TAU
      return framed(f, [s * wide * (0.05 + t * (0.95 + 0.07 * Math.cos(a * 2))), Math.cos(a) * high - wide * 0.1 * t * t, deep * (1.15 + Math.sin(a)) + 0.001])
    })
  })))
  const ends = tails ? [-1, 1].map(s => sheet(texture, list(6).map(j => {
    const t = j / 5
    return [-1, 0, 1].map(i => framed(f, [s * wide * (0.08 + t * 0.55) + i * wide * (0.07 + t * 0.14), -wide * (0.1 + t * (0.78 + i * s * 0.12)), 0.0018 + Math.sin(t * 3) * 0.002 + (i ? 0 : 0.0012)]))
  }))) : []
  return [...loops, ...ends, ball(texture, 0.19 * wide * f.size, framed(f, [0, 0, wide * 0.2]), { sides: 8, rings: 6, tile: 0.1 })]
}
// Flowers of two rounds of petals, the outer ones open wide
export const flowers = (f, texture, spots = [[-0.018, 0.002], [0.017, 0.009], [0.002, -0.015]], long = 0.021) => spots.flatMap(([x, y], n) => [[6, 1, 0.4], [5, 0.72, 1.15]].flatMap(([count, share, lift], ring) => list(count).map(i => {
  const a = ((i + ring / 2) / count) * TAU + n * 0.7, r = long * share * (0.92 + 0.16 * Math.sin(i * 2.4 + n)), c = Math.cos(a), s = Math.sin(a)
  return sheet(texture, list(5).map(j => {
    const t = j / 4, half = r * 0.62 * Math.sin(Math.min(1, t * 0.8 + 0.12) * Math.PI) ** 0.8
    return list(5).map(k => {
      const v = (k / 4) * 2 - 1, far = r * t * (1 - v * v * 0.18 * t), side = half * v, high = 0.002 + r * lift * t ** 1.4 * 0.6 + Math.sin(v * 5 + i) * 0.0017 * t - (ring ? 0 : far * far * 6)
      return framed(f, [x + c * far - s * side, y + s * far + c * side, high])
    })
  }), 0.06)
})))
export const eyelet = (f, { metal = 'metal_brushed', r = 0.0034 } = {}) => [limb(metal, framed(f, [0, 0, -0.0005]), framed(f, [0, 0, 0.0011]), r * f.size, r * 0.8 * f.size, { sides: 9, tile: 0.05 }), limb('cotton_black', framed(f, [0, 0, 0]), framed(f, [0, 0, 0.0014]), r * 0.5 * f.size, r * 0.5 * f.size, { sides: 7, tile: 0.05 })]
// A flat lace through a row of frames
export const ribbon = (texture, frames, wide, tile = 0.05) => sheet(texture, frames.map(({ at, out }, i) => {
  const way = unit(sub(frames[Math.min(frames.length - 1, i + 1)].at, frames[Math.max(0, i - 1)].at)), side = times(unit(cross(way, out)), wide / 2)
  return [add(at, side), add(at, times(out, wide * 0.22)), sub(at, side)]
}), tile)
export const pearls = (points, r, texture = 'pearl') => points.map(p => ball(texture, r, p, { sides: 8, rings: 5, tile: 0.1 }))
// Links that hang straight down, with a pearl at the end
export const chain = (from, long, size) => {
  const links = Math.round(long / 0.0046), spot = i => add(from, [0, -i * 0.0046 * size, 0])
  return [...list(links).map(i => ball('gold_hammered', 0.0021 * size, spot(i + 0.5), { sides: 5, rings: 4, stretch: i % 2 ? [0.35, 1.15, 1] : [1, 1.15, 0.35], tile: 0.05 })), ...pearls([spot(links + 1)], 0.005 * size)]
}
// Dashes along a line of points
export const stitches = (texture, points, { long = 0.0028, gap = 0.0016, r = 0.00045 } = {}, size = 1) => {
  const out = [], step = (long + gap) * size
  let left = 0
  for (const [i, b] of points.slice(1).entries()) {
    const a = points[i], d = sub(b, a), far = Math.hypot(...d)
    for (; left + long * size <= far; left += step) out.push(limb(texture, add(a, times(d, left / far)), add(a, times(d, (left + long * size) / far)), r * size, r * size, { sides: 3, tile: 0.05 }))
    left = Math.max(0, left - far)
  }
  return out
}
// Cuts a closed line into pieces of the same length, each with points on it, with gaps between them. share is how much is kept
export const pieces = (points, count, share, each = 4) => {
  const line = [...points, points[0]], ends = line.reduce((out, p, i) => [...out, i ? out[i - 1] + Math.hypot(...p.map((v, k) => v - line[i - 1][k])) : 0], []), whole = ends.at(-1)
  const spot = d => {
    const i = Math.min(line.length - 2, Math.max(0, ends.findIndex(v => v > d) - 1)), f = (d - ends[i]) / (ends[i + 1] - ends[i] || 1)
    return line[i].map((v, k) => mix(v, line[i + 1][k], f))
  }
  return list(count).map(i => list(each).map(j => spot(((i + 0.5 + (j / (each - 1) - 0.5) * share) / count) * whole)))
}
