// What fine weapons are made of: smooth tubes, forged blades, cut stones, leaves, scrolls and carvings. Runs in any JS host.
// Everything is made with the hand at the origin, y up and +z ahead, in metres
import { TAU, add, clamp, cross, dot, ease, mix, sub, times, unit } from './bones.js'
import { limb, lathe } from './shapes.js'

export const list = n => Array.from({ length: n }, (_, i) => i)
const sheet = (texture, rows, more) => ({ shape: 'sheet', texture, at: [0, 0, 0], tile: 0.1, double: true, rows, ...more })
// A curve through points of any size, each in steps of its own
export const smooth = (points, steps = 4) => [...points.slice(1).flatMap((b, i) => {
  const a = points[i], before = points[i - 1] ?? a, after = points[i + 2] ?? b
  return list(steps).map(k => {
    const t = k / steps
    return a.map((v, n) => 0.5 * (2 * v + (b[n] - before[n]) * t + (2 * before[n] - 5 * v + 4 * b[n] - after[n]) * t * t + (3 * v - before[n] - 3 * b[n] + after[n]) * t ** 3))
  })
}), points.at(-1)]
// A round tube along a line. r is how thick, or says so for how far along from 0 to 1, and flat squeezes it along one way
export const tube = (texture, line, r, { sides = 8, tile = 0.1, flat } = {}) => {
  const thick = typeof r === 'function' ? r : () => r, ways = line.map((_, i) => unit(sub(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)])))
  let side = unit(cross(ways[0], Math.abs(ways[0][0]) < 0.9 ? [1, 0, 0] : [0, 0, 1]))
  const rings = line.map((p, i) => {
    side = unit(sub(side, times(ways[i], dot(side, ways[i]))))
    const over = side, up = cross(ways[i], over), ring = k => list(sides + 1).map(j => {
      const a = (-j / sides) * TAU, out = add(times(over, Math.cos(a)), times(up, Math.sin(a))), by = times(out, Math.max(0.0001, thick(i / (line.length - 1))) * k)
      return add(p, flat ? sub(by, times(flat.way, dot(by, flat.way) * (1 - flat.by))) : by)
    })
    return { ring }
  })
  return sheet(texture, [rings[0].ring(0.01), ...rings.map(r => r.ring(1)), rings.at(-1).ring(0.01)], { round: true, tile })
}
// Thick in the middle and fine at the ends, or only at the far end
export const spindle = (r, fine = 0.12) => t => r * (fine + (1 - fine) * Math.sin(t * Math.PI) ** 0.7)
export const point = (r, from = 0) => t => (t < from ? r : r * Math.max(0.03, 1 - ((t - from) / (1 - from)) ** 1.5))
export const circle = (at, r, { x = [1, 0, 0], y = [0, 0, 1], from = 0, to = TAU, steps = 32 } = {}) => list(steps + 1).map(i => {
  const a = mix(from, to, i / steps)
  return add(at, add(times(x, Math.cos(a) * r), times(y, Math.sin(a) * r)))
})
export const ring = (texture, at, r, thick, { sides = 8, ...more } = {}) => tube(texture, circle(at, r, more), thick, { sides })
// Round the handle on its way up. r can change with the height, and phase is where it starts, as a share of a turn
export const helix = (y0, y1, r, turns, { phase = 0, steps = Math.ceil(Math.abs(turns) * 10) } = {}) => list(steps + 1).map(i => {
  const t = i / steps, a = (phase + t * turns) * TAU, far = typeof r === 'function' ? r(t) : r
  return [Math.cos(a) * far, mix(y0, y1, t), Math.sin(a) * far]
})
// A scroll that winds in on itself, flat across the way of x and y, as [across, up] from its middle
export const scroll = (at, r, turns, { x = [0, 0, 1], y = [0, 1, 0], start = 0, tight = 0.12 } = {}) => list(Math.ceil(Math.abs(turns) * 24) + 1).map((_, i, all) => {
  const t = i / (all.length - 1), a = start + t * turns * TAU, far = r * mix(1, tight, t)
  return add(at, add(times(x, Math.cos(a) * far), times(y, Math.sin(a) * far)))
})
// Spun round the handle, with 16 sides. Where the outline bends gently it is smooth, and where it turns sharply there is an edge
export const turned = (texture, profile, at = [0, 0, 0], more) => lathe(texture, profile, at, { sides: 16, tile: 0.1, ...more })
export const orb = (texture, r, at, more) => turned(texture, list(8).map(i => [i % 7 ? Math.sin((i / 7) * Math.PI) * r : 0, -Math.cos((i / 7) * Math.PI) * r]), at, { sides: 10, ...more })
// A band with beading on both sides
export const collar = (texture, y, r, high = 0.012) => turned(texture, [[r * 0.9, -high], [r + 0.0022, -high], [r + 0.003, -high * 0.8], [r + 0.0022, -high * 0.6], [r + 0.0006, -high * 0.5], [r + 0.0016, 0], [r + 0.0006, high * 0.5], [r + 0.0022, high * 0.6], [r + 0.003, high * 0.8], [r + 0.0022, high], [r * 0.9, high]], [0, y, 0])
// A long stone with flat sides and a point, or two, and one that is cut round
export const shard = (texture, from, to, r, { sides = 6, waist = 0.3, root = 0.35 } = {}) => limb(texture, from, to, r * root, r * 0.02, { radii: [[waist, r], [0.72, r * 0.82]], sides, facet: true, tile: 0.1 })
export const jewel = (texture, at, r, { stretch = 1, sides = 8, ...more } = {}) => lathe(texture, [[0, -r], [r * 0.6, -r * 0.62], [r, -r * 0.08], [r, r * 0.08], [r * 0.68, r * 0.6], [0.0001, r * 0.8]].map(([a, b]) => [a, b * stretch]), at, { sides, facet: true, tile: 0.1, ...more })
// A leaf from its stalk to its tip. up is the side that faces out, and curl bends the tip to it or away
export const leaf = (texture, from, way, up, long, wide, { curl = 0.3, fold = 0.25, full = 0.42, rows = 8 } = {}) => {
  const along = unit(way), side = unit(cross(up, along)), out = cross(along, side)
  return sheet(texture, list(rows + 1).map(i => {
    const t = i / rows, half = wide * Math.max(0.012, t < full ? Math.sin((t / full) * 1.57) ** 0.8 : Math.cos(((t - full) / (1 - full)) * 1.57) ** 1.15)
    return list(5).map(j => {
      const u = j / 2 - 1
      return add(from, add(add(times(along, long * t), times(side, half * u)), times(out, long * curl * t * t + Math.abs(u) * half * fold)))
    })
  }), { crop: [0, 0, 1, 1] })
}
// A carving from a ball: shape gets the way out of each point and says where it goes
export const carved = (texture, at, size, shape, { rows = 14, sides = 20, tile = 0.1 } = {}) => sheet(texture, list(rows + 1).map(i => list(sides + 1).map(j => {
  const a = mix(0.02, Math.PI - 0.02, i / rows), b = (j / sides) * TAU, way = [-Math.sin(b) * Math.sin(a), Math.cos(a), -Math.cos(b) * Math.sin(a)]
  return add(at, times(shape(way), size))
})), { round: true, tile })
const near = (way, to, wide) => Math.exp(-((way[0] - to[0]) ** 2 + (way[1] - to[1]) ** 2 + (way[2] - to[2]) ** 2) / wide ** 2)
// A skull that looks ahead. size is half its height, and glow is what burns in its eyes
export const skull = (texture, at, size, { glow, teeth = 'bone_polished', turn = v => v } = {}) => {
  const put = v => add(at, times(turn(v), size)), socket = s => unit([s * 0.46, -0.1, 0.84]), eye = s => put([s * 0.33, -0.12, 0.5])
  return [
    carved(texture, at, size, way => {
      const pit = near(way, socket(1), 0.3) + near(way, socket(-1), 0.3), temple = near(way, [0.9, 0.1, 0.35], 0.35) + near(way, [-0.9, 0.1, 0.35], 0.35), nose = near([way[0] * 1.7, way[1], way[2]], unit([0, -0.5, 0.86]), 0.17), brow = near([way[0] * 0.5, way[1] * 1.6, way[2]], [0, 0.3, 0.85], 0.4), cheek = near(way, unit([0.72, -0.42, 0.6]), 0.24) + near(way, unit([-0.72, -0.42, 0.6]), 0.24), low = clamp(-way[1] - 0.25, 0, 1), r = 1 - pit * 0.48 - nose * 0.34 + brow * 0.09 + cheek * 0.16 - temple * 0.1
      return turn([way[0] * r * (0.76 - low * 0.42), way[1] * r * (way[1] > 0 ? 0.86 : 0.98), way[2] * r * (way[2] > 0 ? 0.88 + low * 0.1 : 1) - 0.04])
    }, size < 0.03 ? {} : { rows: 30, sides: 40 }),
    list(8).map(i => {
      const a = (i - 3.5) * 0.2, top = put([Math.sin(a) * 0.42, -0.8, 0.12 + Math.cos(a) * 0.42])
      return limb(teeth, top, put([Math.sin(a) * 0.4, -1.02, 0.12 + Math.cos(a) * 0.42]), size * 0.05, size * 0.036, { sides: 6, tile: 0.05 })
    }),
    glow && [1, -1].map(s => orb(glow, size * 0.15, eye(s), { sides: 12 })),
  ]
}
// A forged blade from line: [height, half as wide, how far ahead], with a hollow down the middle where core goes on glowing or
// engraved, up to a share of its length. deep is how thick it is, hone the texture of its edges, and back makes it cut on one side
export const forged = (texture, line, { deep = 0.01, core = texture, hone = texture, hollow = 0.78, wide = 0.2, bevel = 0.56, back, tile = 0.16, steps = 5 } = {}) => {
  const rows = smooth(line.map(([y, w, z = 0]) => [y, w, z]), steps).map(([y, w, z]) => [y, Math.max(0.0004, w), z]), most = Math.max(...rows.map(r => r[1])), low = rows[0][0], long = rows.at(-1)[0] - low, full = w => (deep / 2) * Math.min(1, (w / most) * 1.35)
  const cut = t => ease(clamp((hollow - t) / 0.07, 0, 1)) * ease(clamp(t / 0.03, 0, 1)), strip = (name, rows, from, to, more) => [1, -1].map(s => sheet(name, (s < 0 ? rows : [...rows].reverse()).map(([y, w, z]) => [from, ...to].map(([u, d]) => [s * d((y - low) / long, w), y, z + u * w])), { tile: 0.35, ...more }))
  const thin = () => 0, flat = (t, w) => full(w), deepest = (t, w) => full(w) * (1 - 0.6 * cut(t)), spine = (t, w) => full(w) * 0.6, engraved = rows.filter(([y]) => (y - low) / long <= hollow + 0.01), plain = rows.filter(([y]) => (y - low) / long >= hollow - 0.02), far = engraved.at(-1)[0] - low
  return [
    strip(hone, rows, [1, thin], [[bevel, flat]]), strip(texture, rows, [bevel, flat], [[wide, flat]]),
    strip(core, engraved, [wide, flat], [[0, deepest], [-wide, flat]], { crop: [0, 0, 1, far / tile] }), plain.length > 1 && strip(texture, plain, [wide, flat], [[0, deepest], [-wide, flat]]),
    strip(texture, rows, [-wide, flat], [[-bevel, flat]]), back ? strip(texture, rows, [-bevel, flat], [[-1, spine], [-1, thin]]) : strip(hone, rows, [-bevel, flat], [[-1, thin]]),
  ]
}
// A grip to hold, with wire wound round it, and what is at its foot
export const grip = (low, high, r, { wrap = 'leather_night', wire = 'silver_polished', turns = Math.round((high - low) / 0.022) } = {}) => [
  turned(wrap, smooth([[r * 0.9, low], [r * 1.04, mix(low, high, 0.3)], [r, mix(low, high, 0.65)], [r * 0.9, high]], 4), [0, 0, 0], { open: 'both' }),
  wire && [0, 0.5].map(phase => tube(wire, helix(low, high, r * 1.05, turns, { phase }), 0.0009, { sides: 3 })),
]
// The same thing on both sides of the blade, ahead and behind, or at even steps round the handle
export const pair = make => [1, -1].map(make)
export const around = (n, make, from = 0) => list(n).map(i => {
  const a = from + (i / n) * TAU
  return make([Math.sin(a), 0, Math.cos(a)], i)
})
