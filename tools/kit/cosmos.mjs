// Space itself: worlds, stars, rings, skies and what drifts between them. Worlds are 256 x 128 and go right round
// a ball. They are worked out on the ball, so nothing is squeezed at the poles and there is no seam. Galaxies and nebulae
// are 128 x 128 with clear edges. Clouds, air, lights, ice and cracks come on their own, to lay over any world
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { range, clamp, mix, random, dither } from '../pixels.mjs'
import { section, part, sky, cells, cracks, field } from '../texture-lib.mjs'
import { soft, rough, fine } from './common.mjs'
import { TAU, dot, fade, layered, onBall, ridged, smooth, warped } from './noise.mjs'

const [t1, t2, t3, t4] = ramps.teal, W = 256, H = 128, GLOBE = { fit: 'globe', size: [W, H], lift: 0.8 }
const pick = (ramp, v, x, y) => dither(ramp, clamp(v, 0, 1) * (ramp.length - 1), x, y)

const globe = (name, [base, depth, more], at) => part(name, [base, depth, { ...GLOBE, ...more }], (x, y) => {
  const [w, h] = more?.size ?? GLOBE.size, lon = ((x + 0.5) / w - 0.5) * TAU, lat = (0.5 - (y + 0.5) / h) * Math.PI
  return at(onBall(lon, lat), lat, x, y, lon)
})

// Craters: a bowl, a raised rim, and bright dust thrown out round the young ones. Gives the height and how much dust lies there
const cratered = (seed, count, { large = 0.34, small = 0.035, young = 0.12 } = {}) => {
  const rnd = random(seed), list = range(0, count).map(i => {
    const r = Math.max(small, large * ((i + 1) / count * 40 + 1) ** -0.62 * (0.8 + rnd() * 0.4)), fresh = rnd() < young && r < 0.2
    return { c: onBall(rnd() * TAU, Math.asin(rnd() * 2 - 1)), r, reach: Math.cos(Math.min(3, r * (fresh ? 4.5 : 1.5))), fresh, spin: rnd() * 9 }
  })
  return p => {
    let high = 0, dust = 0
    for (const { c, r, reach, fresh, spin } of list) {
      const near = dot(p, c)
      if (near < reach) continue
      const d = Math.acos(Math.min(1, near)) / r, strong = 0.35 + r * 1.6
      if (d < 1) high += (d * d - 0.75) * strong
      else if (d < 1.5) high += (1.5 - d) ** 2 * strong
      if (d < 0.2 && r > 0.1) high += (0.2 - d) * 3 * strong
      if (fresh && d > 0.8) {
        const a = Math.atan2(p[1] - c[1], p[0] * c[2] - p[2] * c[0])
        dust = Math.max(dust, (0.35 + 0.65 * Math.abs(Math.sin(a * 5 + spin + Math.sin(a * 3 + spin)))) * clamp(1.25 - d / 4.2, 0, 1))
      }
    }
    return { high, dust }
  }
}

section('planet')
// Worlds with seas. biome gives the ramp and tone of land from how hot, wet and high it is
const landmass = (seed, size = 1.35) => warped(layered(seed, size, 7), seed + 60, 1.6, 0.55)
const earthly = landmass(7103)
const terran = (name, { land, seed, sea, cap = 1.36, water = [ink, b1, b1, b2, b3], glint = 0.16, biome }) => {
  const wet = layered(seed + 200, 2.4, 4), detail = layered(seed + 300, 9, 3), peaks = ridged(seed + 400, 4, 4)
  globe(name, [0.85, 2.2], (p, lat) => {
    const h = land(p), far = Math.abs(lat), d = detail(p), cold = far + (d - 0.5) * 0.35 + (h - 0.5) * 0.22
    if (cold > cap) return [[g5, b6, white], 0.55 + d * 0.5, 0.5 + h * 0.25, { rough: 0.6 }]
    if (h < sea) return [water, 0.12 + smooth(h, sea - 0.22, sea) * 0.75 + (d - 0.5) * 0.12, 0.3, { rough: glint }]
    const up = (h - sea) / (1 - sea), mountain = up * 0.42 + peaks(p) * 0.45
    if (mountain > 0.7 && far > 0.3) return [[g3, g5, white], 0.4 + d * 0.6, 0.6 + up * 0.4]
    const [ramp, t] = biome({ hot: 1 - far / 1.45 - up * 0.35, wet: wet(p), up, d, mountain })
    return [ramp, t + (d - 0.5) * 0.4, 0.36 + mountain * 0.45]
  })
}
const temperate = ({ hot, wet, d, mountain }) => {
  if (mountain > 0.6) return [[n1, n2, g3, n3], 0.5]
  if (hot > 0.62) return wet > 0.48 ? [[gr1, gr1, gr2, gr3], 0.35 + d * 0.3] : [[n2, n3, n4, n5], 0.55]
  if (hot > 0.4) return wet > 0.42 ? [[gr1, gr2, gr2, gr3], 0.5] : [[n2, gr2, n3, n4], 0.5]
  return hot > 0.2 ? [[gr1, gr1, gr2, n2], 0.4] : [[n1, g3, n2, g4], 0.5]
}
terran('planet_earth', { land: earthly, seed: 7103, sea: 0.53, biome: temperate })
terran('planet_ocean', { land: landmass(7211, 2.1), seed: 7211, sea: 0.72, cap: 1.42, water: [b1, b1, b2, t2, t3], biome: ({ wet }) => (wet > 0.4 ? [[gr1, gr2, gr3], 0.5] : [[n3, n4, n5], 0.6]) })
terran('planet_jungle', { land: landmass(7307), seed: 7307, sea: 0.4, cap: 9, water: [ink, t1, t1, t2, t3], biome: ({ wet, mountain }) => (mountain > 0.62 ? [[n1, gr2, n2], 0.5] : [wet > 0.5 ? [ink, gr1, gr1, gr2] : [gr1, gr2, gr3, gr4], 0.5]) })
terran('planet_savanna', { land: landmass(7407, 1), seed: 7407, sea: 0.36, cap: 1.46, biome: ({ wet, hot }) => (wet > 0.58 ? [[gr1, gr2, n3], 0.5] : hot > 0.5 ? [[n2, n3, n4, n5], 0.5] : [[n1, n2, n3, n4], 0.55]) })
terran('planet_tundra', { land: landmass(7507, 1.7), seed: 7507, sea: 0.46, cap: 1.02, water: [ink, g1, b1, g2, g3], biome: ({ hot, d }) => (hot > 0.6 ? [[gr1, g2, n2, g3], 0.5] : [[g2, n2, g3, g4], 0.35 + d * 0.4]) })
terran('planet_alien', { land: landmass(7607, 1.5), seed: 7607, sea: 0.5, cap: 1.42, water: [ink, p1, p1, p2, k1], biome: ({ wet, mountain }) => (mountain > 0.62 ? [[g1, t1, t2], 0.5] : wet > 0.5 ? [[t1, t2, t3, t4], 0.45] : [[r1, k1, k2, n4], 0.5]) })
terran('planet_toxic', { land: landmass(7707, 1.6), seed: 7707, sea: 0.44, cap: 9, water: [gr1, gr2, gr3, a4], glint: 0.1, biome: ({ wet }) => (wet > 0.52 ? [[ink, n1, g2, n2], 0.5] : [[n1, gr1, n2, a3], 0.5]) })

// Dry worlds
{
  const big = warped(layered(8101, 1.5, 6), 8160, 1.5, 0.6), detail = layered(8120, 8, 4), old = cratered(8130, 190, { large: 0.3, young: 0 }), ravine = warped(ridged(8140, 1.3, 3), 8170, 2, 0.5)
  globe('planet_mars', [0.95, 2.6], (p, lat) => {
    const h = big(p), d = detail(p), { high } = old(p), cap = Math.abs(lat) + (d - 0.5) * 0.24 > (lat > 0 ? 1.3 : 1.38), scar = smooth(ravine(p), 0.9, 0.97) * smooth(0.5 - Math.abs(lat + 0.1), 0, 0.3)
    if (cap) return [[n5, white, white], 0.5 + d * 0.5, 0.85, { rough: 0.55 }]
    return [h < 0.45 ? [ink, r1, n1, a1] : [r1, a1, a2, n3, n4], 0.28 + h * 0.42 + (d - 0.5) * 0.4 - scar * 0.4, 0.5 + (h - 0.5) * 0.4 + high * 0.3 - scar * 0.4]
  })
  const dune = layered(8201, 1.7, 5), ripple = warped(p => 0.5 + Math.sin(p[1] * 46 + p[0] * 9) * 0.5, 8210, 2.4, 0.5), mesa = warped(layered(8220, 2.6, 4), 8230, 3, 0.3)
  globe('planet_desert', [0.95, 2], p => {
    const h = dune(p), m = mesa(p), step = Math.floor(m * 7) / 7
    return m > 0.62 ? [[r1, n1, a1, n2, n3], 0.2 + step * 0.6 + (detail(p) - 0.5) * 0.3, 0.4 + step * 0.5] : [[n2, n3, n4, n5], 0.3 + h * 0.4 + ripple(p) * 0.25 + (detail(p) - 0.5) * 0.2, 0.25 + ripple(p) * 0.2]
  })
  const crust = warped(ridged(8301, 2.4, 4), 8310, 2, 0.5), heat = layered(8320, 1.3, 3)
  globe('planet_lava', [0.9, 3, { glow: 1 }], (p, lat, x, y) => {
    const c = crust(p) + (heat(p) - 0.5) * 0.35, d = detail(p), hot = smooth(c, 0.9, 1.06)
    return hot > 0.04 ? [[r1, r2, a2, a4], hot, 0.15, { rough: 0.5, glow: pick([r1, r2, a1, a2, a4], hot, x, y) }] : [[ink, ink, g1, n1, g2], 0.2 + d * 0.65, 0.5 + d * 0.4]
  })
  const veil = warped(layered(8401, 1.3, 5), 8410, 1.6, 0.9), thick = layered(8420, 3, 4)
  // Cloud from pole to pole, drawn out into a sideways V by the wind
  globe('planet_venus', [0.95, 0.6], (p, lat, x, y, lon) => {
    const v = veil([p[0], p[1] * 3 + Math.abs(lat) * 0.6, p[2]]) * 0.7 + thick([p[0], p[1] * 3.5, p[2]]) * 0.3, wave = 0.5 + Math.sin(Math.abs(lat) * 7 - Math.cos(lon) * 1.6 + v * 5) * 0.5
    return [[n2, n3, n4, n5, white], 0.34 + v * 0.34 + wave * 0.24, v]
  })
  const pits = cratered(8501, 420, { large: 0.22, young: 0.07 })
  globe('planet_mercury', [0.95, 3], p => {
    const { high, dust } = pits(p), d = detail(p)
    return [[g1, g2, n2, g3, g4], 0.4 + (big(p) - 0.5) * 0.35 + (d - 0.5) * 0.35 + high * 0.25 + dust * 0.45, 0.5 + high * 0.5 + d * 0.08]
  })
  const few = cratered(8601, 60, { large: 0.2, young: 0.1 })
  // A pale heart of ice between dark red lowlands
  globe('planet_pluto', [0.8, 2], (p, lat, x, y, lon) => {
    const d = detail(p), h = big(p), { high } = few(p), u = (lon - 0.35) / 0.62, v = lat / 0.6 + 0.12, heart = (u * u + v * v - 0.62) ** 3 - u * u * v ** 3
    if (heart + (d - 0.5) * 0.14 < 0) return [[n5, white, white], 0.35 + d * 0.5, 0.35, { rough: 0.4 }]
    if (Math.abs(lat + 0.3) < 0.26 + (h - 0.5) * 0.5) return [[ink, r1, n1, n2], 0.3 + d * 0.5 + high * 0.2, 0.5 + high * 0.5]
    return [[n2, g3, n4, g5, n5], 0.3 + h * 0.4 + (d - 0.5) * 0.4 + high * 0.2, 0.5 + high * 0.5]
  })
  const plates = warped(ridged(8701, 3, 3), 8710, 2.5, 0.4)
  globe('planet_ice', [0.35, 1.6], p => {
    const c = plates(p), d = detail(p)
    return c > 0.86 ? [[b2, b3, b4], 0.3 + d * 0.5, 0.2, { rough: 0.2 }] : [[b4, b5, b6, white], 0.35 + big(p) * 0.45 + (d - 0.5) * 0.3, 0.6 + d * 0.2]
  })
  const facet = layered(8801, 4, 2), shine = ridged(8810, 3.4, 2)
  globe('planet_crystal', [0.2, 3, { glow: 0.6 }], (p, lat, x, y) => {
    const f = Math.floor(facet(p) * 9) / 9, s = shine(p)
    return [f > 0.5 ? [p2, p3, p4, white] : [p1, t1, t2, t3], 0.2 + f * 0.5 + (detail(p) - 0.5) * 0.2, f, s > 0.9 ? { glow: pick([p2, p3, p4], (s - 0.9) * 10, x, y) } : {}]
  })
  // A city from pole to pole: blocks on a grid that follows the ball, with lights that come on at night
  const block = random(8901), kinds = range(0, 4096).map(block), district = layered(8910, 2.2, 3)
  globe('planet_city', [0.6, 2, { metal: 0.5, glow: 1, night: true }], (p, lat, x, y) => {
    const wide = Math.max(1, Math.round(3 / Math.max(0.12, Math.cos(lat)))), i = Math.floor(x / wide), j = Math.floor(y / 3), k = kinds[(i * 37 + j * 101) & 4095], q = district(p), road = x % wide === 0 || y % 3 === 0, avenue = x % 32 === 0 || y % 21 === 0
    return [[ink, g1, g2, g3, g4], 0.2 + q * 0.3 + k * 0.45 - (road ? 0.2 : 0), road ? 0.1 : 0.3 + k * 0.7, avenue || (k > 0.45 && !road && q > 0.35) ? { glow: avenue ? a4 : k > 0.85 ? b5 : k > 0.7 ? a3 : a1 } : {}]
  })
  const split = warped(ridged(8951, 1.5, 4), 8960, 2, 0.4)
  globe('planet_shattered', [0.95, 4, { glow: 1 }], (p, lat, x, y) => {
    const c = split(p), d = detail(p)
    return c > 0.9 ? [[r1, a1, a3], (c - 0.9) * 10, 0, { glow: pick([r1, r2, a2, a4], (c - 0.9) * 10, x, y) }] : [[ink, g1, g2, n2], 0.25 + d * 0.6 - smooth(c, 0.78, 0.9) * 0.3, 0.6 + d * 0.3]
  })
}

// Giants: winds that run round the ball, torn at their edges, with storms lying in them as [longitude, latitude, size, ramp]
const giant = (name, { seed, ramp, bands = 9, tear = 0.14, strong = 0.8, haze = 0, storms = [], spots = 0 }) => {
  const rnd = random(seed), tones = range(0, 64).map(() => rnd()), curl = layered(seed + 10, 3.2, 5), thin = layered(seed + 20, 2, 4), small = range(0, spots).map(() => [rnd() * TAU - Math.PI, (rnd() - 0.5) * 1.7, 0.03 + rnd() * 0.04])
  globe(name, [0.9, 0.5], (p, lat, x, y, lon) => {
    let shift = 0, eye = null
    for (const [a, b, r, own] of [...storms, ...small]) {
      const u = Math.atan2(Math.sin(lon - a), Math.cos(lon - a)) * Math.cos(b) / (r * 1.75), v = (lat - b) / r, d = Math.hypot(u, v)
      if (d < 2.4) shift += Math.sign(v || 1) * Math.exp(-d * d) * r * 0.9
      if (d < 1) eye = { d, own, a: Math.atan2(v, u) }
    }
    const torn = curl([p[0], p[1] * 3, p[2]]), at = (lat + shift + (torn - 0.5) * tear * Math.cos(lat)) / Math.PI + 0.5, k = at * bands * 2 + 20, i = Math.floor(k), f = smooth(k - i, 0.15, 0.85), line = mix(tones[i & 63], tones[(i + 1) & 63], f)
    const streak = thin([p[0] * 1.2, (lat + shift) * 9, p[2] * 1.2]), polar = smooth(Math.abs(lat), 1, 1.5)
    if (eye) return [eye.own ?? ramp, (eye.own ? 0.25 : 0.7) + Math.sin(eye.d * 9 - eye.a) * 0.16 + eye.d * 0.35, 0.8 - eye.d * 0.3]
    return [ramp, mix(0.5 + (line - 0.5) * strong + (streak - 0.5) * 0.32 - polar * 0.2, 0.6, haze), 0.4 + streak * 0.3]
  })
}
giant('giant_jupiter', { seed: 9101, ramp: [r1, n1, a1, n3, n4, n5, white], bands: 9, tear: 0.2, strong: 1.05, storms: [[0.5, -0.38, 0.2, [r1, r2, a1, r3]], [-1.6, -0.6, 0.07]], spots: 16 })
giant('giant_saturn', { seed: 9207, ramp: [n2, n3, n4, n5, white], bands: 11, tear: 0.05, strong: 0.7, haze: 0.2 })
giant('giant_neptune', { seed: 9307, ramp: [b1, b1, b2, b3, b4], bands: 6, tear: 0.12, strong: 0.55, haze: 0.1, storms: [[-0.4, -0.35, 0.17, [ink, b1, b1, b2]], [0.3, -0.62, 0.05, [b4, b5, white]]], spots: 3 })
giant('giant_uranus', { seed: 9401, ramp: [t2, t3, t4, b6], bands: 4, tear: 0.04, strong: 0.3, haze: 0.5 })
giant('giant_hot', { seed: 9507, ramp: [ink, p1, r1, r2, a1, a2], bands: 8, tear: 0.3, strong: 1, storms: [[0, 0.1, 0.24, [r2, a1, a2, a4]]], spots: 8 })
giant('giant_violet', { seed: 9601, ramp: [p1, p1, p2, p3, k2, p4], bands: 10, tear: 0.18, strong: 0.9, storms: [[0.9, 0.3, 0.15, [p3, p4, white]]], spots: 10 })
giant('giant_green', { seed: 9707, ramp: [gr1, t1, gr2, gr3, gr4, n5], bands: 8, tear: 0.22, strong: 0.85, storms: [[-0.8, -0.2, 0.16, [gr1, gr1, t1, t2]]], spots: 9 })
giant('giant_crimson', { seed: 9807, ramp: [ink, r1, r1, r2, a1, r3], bands: 12, tear: 0.16, strong: 1, storms: [[0.6, 0.42, 0.13, [ink, r1, r1]]], spots: 6 })

section('moon')
{
  const detail = layered(10120, 9, 4), sea = warped(layered(10101, 1.1, 5), 10110, 1.6, 0.5), pits = cratered(10130, 480, { large: 0.2, small: 0.022, young: 0.05 })
  globe('moon_grey', [0.96, 3], (p, lat, x, y, lon) => {
    const { high, dust } = pits(p), m = smooth(sea(p) + Math.cos(lon) * 0.1, 0.56, 0.64), d = detail(p)
    return [[g1, g2, g3, g4, g5, white], 0.58 - m * 0.3 + (d - 0.5) * 0.26 + high * 0.22 * (1 - m * 0.7) + dust * 0.32, 0.5 + high * 0.5 * (1 - m * 0.6) + d * 0.06]
  })
  const dense = cratered(10201, 760, { large: 0.26, small: 0.03, young: 0.12 })
  globe('moon_cratered', [0.95, 4], p => {
    const { high, dust } = dense(p), d = detail(p)
    return [[ink, g1, n1, g2, g3, g5], 0.36 + (d - 0.5) * 0.4 + high * 0.3 + dust * 0.6, 0.5 + high * 0.5 + d * 0.08]
  })
  globe('moon_red', [0.95, 3.4], p => {
    const { high, dust } = dense([p[2], p[0], p[1]]), d = detail(p)
    return [[r1, n1, a1, n2, n4], 0.36 + (d - 0.5) * 0.4 + high * 0.3 + dust * 0.4, 0.5 + high * 0.5]
  })
  // Great arcs of cracked ice over a hidden sea
  const rnd = random(10301), arcs = range(0, 22).map(() => ({ n: onBall(rnd() * TAU, Math.asin(rnd() * 2 - 1)), at: (rnd() - 0.5) * 0.9, w: 0.005 + rnd() * 0.008 })), bend = [1, 2, 3].map(i => layered(10310 + i * 7, 2.5, 3))
  globe('moon_ice', [0.3, 1.2], p => {
    const q = p.map((v, i) => v + (bend[i](p) - 0.5) * 0.14), line = arcs.reduce((m, { n, at, w }) => Math.max(m, 1 - Math.abs(dot(q, n) - at) / w), 0), d = detail(p), stain = sea(p)
    return line > 0 ? [[r1, n1, a1, n3], 0.3 + line * 0.3 + d * 0.3, 0.3 + line * 0.3, { rough: 0.4 }] : [[n3, n5, b6, white, white], 0.45 + (1 - stain) * 0.4 + (d - 0.5) * 0.4, 0.55 + d * 0.15]
  })
  const vents = cratered(10401, 44, { large: 0.12, small: 0.04, young: 0 }), patch = layered(10410, 2.6, 5)
  globe('moon_sulphur', [0.85, 1.6, { glow: 0.8 }], p => {
    const { high } = vents(p), v = patch(p), d = detail(p)
    return high < -0.16 ? [[ink, r1, a1], 0.2 + d * 0.5, 0.1, high < -0.26 && d > 0.45 ? { glow: r2 } : {}] : [v > 0.6 ? [a1, a2, n3, n5] : [a2, a3, a4, n5, white], 0.4 + v * 0.3 + (d - 0.5) * 0.4 + high * 0.4, 0.5 + high * 0.3]
  })
  globe('moon_haze', [0.95, 0.3], (p, lat) => [[a1, a2, a3, a4], 0.48 + lat * 0.12 + (patch([p[0] * 0.4, p[1], p[2] * 0.4]) - 0.5) * 0.14, 0.5])
  const tiger = warped(p => 0.5 + Math.sin(p[0] * 26 + p[2] * 4) * 0.5, 10510, 2, 0.35)
  globe('moon_frost', [0.4, 1.6], (p, lat) => {
    const { high } = pits(p), d = detail(p), stripes = lat < -0.75 && tiger(p) > 0.9
    return stripes ? [[b2, b3, b4], 0.4 + d * 0.4, 0.2] : [[b5, b6, white, white], 0.55 + (d - 0.5) * 0.4 + high * 0.3, 0.5 + high * 0.5]
  })
  // One half dark, as it sweeps up dust on its way round
  globe('moon_two_faced', [0.9, 3], (p, lat, x, y, lon) => {
    const { high } = dense(p), d = detail(p), dark = smooth(Math.cos(lon) * Math.cos(lat) + (sea(p) - 0.5) * 0.9, -0.05, 0.1)
    return [dark > 0.5 ? [ink, n1, g1, n1, g2] : [g4, g5, g6, white], 0.5 + (d - 0.5) * 0.5 + high * 0.35, 0.5 + high * 0.5]
  })
}

section('star')
// A boiling surface that gives its own light, with dark spots in two belts
const sun = (name, ramp, { seed, boil = 7, spots = 0, arcs = 0.6, glow = 1.5, calm = 0.5 }) => {
  const grain = warped(ridged(seed, boil, 3), seed + 30, boil * 0.6, 0.12), slow = layered(seed + 40, 2, 4), loop = warped(ridged(seed + 50, 2.6, 2), seed + 70, 3, 0.4), rnd = random(seed + 60), dark = range(0, spots).map(() => ({ c: onBall(rnd() * TAU, (rnd() < 0.5 ? -1 : 1) * (0.2 + rnd() * 0.35)), r: 0.05 + rnd() * 0.07 }))
  globe(name, [1, 0.5, { glow, unlit: true }], (p, lat, x, y) => {
    const s = dark.reduce((m, { c, r }) => Math.max(m, 1.3 - Math.acos(Math.min(1, dot(p, c))) / r + (grain(p) - 0.5) * 0.5), 0), v = calm + (grain(p) - 0.5) * 0.5 + (slow(p) - 0.5) * 0.5 + smooth(loop(p), 0.88, 1) * arcs - smooth(s, 0, 0.7) * 0.75
    return [ramp, v, v, { glow: pick(ramp, v, x, y) }]
  })
}
sun('star_yellow', [a1, a2, a3, a4, white], { seed: 11101, spots: 8, calm: 0.46, arcs: 0.4 })
sun('star_orange', [r1, a1, a1, a2, a3, a4], { seed: 11207, spots: 9, boil: 6 })
sun('star_red_dwarf', [ink, r1, r1, r2, r3, a2], { seed: 11307, spots: 14, boil: 5, arcs: 0.9 })
sun('star_red_giant', [r1, r2, a1, r3, a2, a3], { seed: 11401, boil: 2.2, calm: 0.5, arcs: 0.3 })
sun('star_white', [b4, b5, b6, white, white], { seed: 11501, boil: 9, calm: 0.4, arcs: 0.2 })
sun('star_blue', [b2, b3, b4, b5, b6, white], { seed: 11607, boil: 8, calm: 0.46, arcs: 0.4 })
sun('star_white_dwarf', [b4, b5, b6, white, white], { seed: 11701, boil: 12, calm: 0.5, arcs: 0, glow: 1.9 })
sun('star_brown_dwarf', [ink, r1, n1, r1, a1], { seed: 11801, boil: 3, calm: 0.4, arcs: 0.3, glow: 0.8 })
sun('star_carbon', [ink, r1, r2, r2, r3], { seed: 11901, boil: 2.6, calm: 0.45, arcs: 0.4 })
{
  const crust = warped(ridged(11951, 5, 3), 11960, 4, 0.2)
  globe('star_neutron', [0.5, 0.5, { glow: 2, unlit: true }], (p, lat, x, y) => {
    const pole = smooth(Math.abs(lat), 1.05, 1.35), v = 0.45 + crust(p) * 0.3 + pole
    return [[p3, b5, b6, white], v, 0.5, { glow: pick([p2, b4, b5, b6, white], v, x, y) }]
  })
  part('void_black', [1, 0, { unlit: true }], () => [[ink], 0, 0.5])
  // Shells a little larger than a star. The edge fades, so it reads as light round the star and needs no picture turned to face one
  for (const [name, ramp] of Object.entries({ yellow: [a2, a3, a4], orange: [a1, a1, a2], red: [r1, r2, r3], blue: [b2, b3, b4], white: [b5, b6, white], violet: [p1, p2, p3] })) {
    part(`corona_${name}`, [1, 0, { alpha: 'blend', glow: 1.1, rim: -2.6, vary: 0, unlit: true }], (x, y) => [ramp, 0.5 + (rough(x, y) - 0.5) * 0.6, 0.5, { alpha: 0.72 + (soft(x, y) - 0.5) * 0.3, glow: pick(ramp, 0.5 + (rough(x, y) - 0.5) * 0.6, x, y) }])
  }
  part('pulsar_beam', [1, 0, { alpha: 'blend', glow: 1.6, fit: 'face', unlit: true }], (x, y) => {
    const v = (y / 63) ** 1.6 * (0.8 + fine(x, 3) * 0.2)
    return [[b4, b5, b6, white], v, 0.5, { alpha: v * 0.75, glow: pick([b3, b5, b6], v, x, y) }]
  })
}

section('orbit')
// What goes round a world or lies over it. Rings run along x, with the inner edge at the bottom
{
  const line = seed => {
    const rnd = random(seed), wide = range(0, 10).map(rnd), thin = range(0, 33).map(rnd)
    return v => mix(wide[Math.floor(v * 8)], wide[Math.floor(v * 8) + 1], smooth((v * 8) % 1, 0, 1)) * 0.6 + thin[Math.floor(v * 32)] * 0.4
  }
  const ring = (name, ramp, { seed, gaps = [], cover = 1, grit = 0.2, floor = 0.15, more = {}, glow }) => {
    const l = line(seed), speck = random(seed + 3), dust = range(0, 4096).map(speck)
    part(`rings_${name}`, [0.9, 0.2, { alpha: 'blend', fit: 'strip', ...more }], (x, y) => {
      const v = 1 - y / 63, t = l(Math.min(0.999, v)), gap = gaps.reduce((m, [a, w]) => Math.min(m, smooth(Math.abs(v - a), w * 0.5, w)), 1), ends = smooth(v, 0, 0.08) * smooth(1 - v, 0, 0.06)
      return [ramp, 0.25 + t * 0.6 + (dust[y * 64 + x] - 0.5) * grit, t, { alpha: clamp((floor + t * 0.95) * cover + (dust[y * 64 + ((x * 7) & 63)] - 0.5) * grit, 0, 1) * gap * ends, ...(glow && { glow: glow(v, t, x, y) }) }]
    })
  }
  ring('ice', [n2, n3, n4, n5, white], { seed: 12101, gaps: [[0.68, 0.05], [0.9, 0.02]], cover: 1.15, floor: 0.2 })
  ring('dust', [n1, a1, n2, n3], { seed: 12203, cover: 0.7, gaps: [[0.4, 0.06]] })
  ring('rock', [g1, g2, g3, g4], { seed: 12301, cover: 1, grit: 0.9, gaps: [[0.3, 0.05], [0.62, 0.07]] })
  ring('faint', [g2, b3, b5], { seed: 12407, cover: 0.45, floor: -0.12, gaps: [[0.5, 0.1]] })
  ring('violet', [p1, p2, p3, p4], { seed: 12503, cover: 0.9, gaps: [[0.55, 0.06]] })
  ring('fire', [r1, r2, a2, a4, white], { seed: 12601, cover: 1.2, floor: 0.35, more: { glow: 1.5 }, glow: (v, t, x, y) => pick([r1, r2, a1, a2, a4, white], 1.05 - v * 0.95 + (t - 0.5) * 0.4, x, y) })
}
{
  const cloud = (name, ramp, { seed, size = 2.2, from, to, storms = [], most = 1, drawn = 1, depth = 0.8 }) => {
    const f = warped(layered(seed, size, 6), seed + 30, size * 0.8, 0.5)
    globe(`clouds_${name}`, [0.95, depth, { alpha: 'blend' }], (p0, lat) => {
      let p = p0, hole = 0, ring = 0
      for (const { c, r, turn } of storms) {
        const d = Math.acos(clamp(dot(p0, c), -1, 1)) / r
        if (d > 1.6) continue
        // Wind the sky up round the eye
        const a = turn * Math.exp(-d * 2.2) * 5, k = dot(p, c), x = [c[1] * p[2] - c[2] * p[1], c[2] * p[0] - c[0] * p[2], c[0] * p[1] - c[1] * p[0]]
        p = p.map((v, i) => v * Math.cos(a) + x[i] * Math.sin(a) + c[i] * k * (1 - Math.cos(a)))
        hole = Math.max(hole, 1 - d / 0.1)
        ring = Math.max(ring, Math.exp(-(((d - 0.28) / 0.26) ** 2)) * 0.32)
      }
      const v = f([p[0], p[1] * drawn, p[2]]) + ring + (0.5 - Math.abs(Math.abs(lat) - 0.75)) * 0.06, a = smooth(v, from, to)
      return [ramp, 0.45 + a * 0.5, a, { alpha: hole > 0 ? 0 : a * most }]
    })
  }
  const storm = (lon, lat, r, turn = 1) => ({ c: onBall(lon, lat), r, turn })
  cloud('scattered', [b6, g6, white], { seed: 13101, from: 0.5, to: 0.72, storms: [storm(0.6, 0.35, 0.3), storm(-1.7, -0.4, 0.26, -1)] })
  cloud('wisps', [b5, b6, white], { seed: 13201, from: 0.52, to: 0.85, most: 0.75, drawn: 2.6 })
  cloud('heavy', [g4, g5, g6, white], { seed: 13301, from: 0.3, to: 0.6, storms: [storm(-0.5, 0.3, 0.45), storm(1.9, -0.5, 0.4, -1)] })
  cloud('cyclones', [g5, g6, white], { seed: 13407, from: 0.5, to: 0.74, storms: [storm(0.2, 0.35, 0.6), storm(-1.3, -0.35, 0.5, -1), storm(1.8, 0.1, 0.4), storm(2.8, -0.6, 0.45, -1)] })
  cloud('dust', [a1, n2, n3, n4], { seed: 13501, from: 0.46, to: 0.75, most: 0.85, drawn: 1.8 })
  cloud('ash', [ink, g1, n1, g2], { seed: 13601, from: 0.44, to: 0.7 })
  cloud('toxic', [gr2, gr3, a4], { seed: 13701, from: 0.42, to: 0.7, most: 0.8, storms: [storm(0, 0, 0.5)] })
  cloud('violet', [p2, p3, p4, white], { seed: 13807, from: 0.46, to: 0.72, most: 0.85, storms: [storm(-0.6, 0.5, 0.4)] })
  for (const [name, ramp] of Object.entries({ blue: [b3, b4, b5], teal: [t2, t3, t4], white: [b5, b6, white], orange: [a1, a2, a3], red: [r2, r3, r4], green: [gr2, gr3, gr4], violet: [p2, p3, p4] })) {
    part(`air_${name}`, [1, 0, { alpha: 'blend', rim: 2.2, vary: 0 }], (x, y) => [ramp, 0.5 + (soft(x, y) - 0.5) * 0.3, 0.5, { alpha: 1 }])
  }
  const town = layered(14101, 9, 3), region = layered(14110, 2.4, 3), road = warped(ridged(14120, 6, 2), 14130, 4, 0.15), coast = p => earthly(p) - 0.53
  const lit = (p, near, x, y) => {
    const v = smooth(region(p), 0.42, 0.7) * near, t = town(p), on = t > 0.72 - v * 0.2 ? 1 : road(p) > 0.955 ? 0.5 : 0
    return v < 0.1 || !on ? [[a1], 0, 0.5, { alpha: 0 }] : [[a1, a2, a3, a4], v * on, 0.5, { alpha: 1, glow: pick([a1, a2, a3, a4, white], v * on, x, y) }]
  }
  globe('lights_earth', [0.9, 0, { alpha: 'cutout', glow: 1.3, night: true }], (p, lat, x, y) => lit(p, coast(p) < 0 ? 0 : (1.15 - smooth(coast(p), 0, 0.2) * 0.6) * smooth(1.1 - Math.abs(lat), 0, 0.2), x, y))
  globe('lights_colonies', [0.9, 0, { alpha: 'cutout', glow: 1.3, night: true }], (p, lat, x, y) => lit([p[2], p[0], p[1]], 0.75, x, y))
  const curtain = layered(14201, 3, 4), hem = layered(14210, 7, 3)
  globe('aurora_polar', [1, 0, { alpha: 'blend', glow: 1.2, night: true }], (p, lat, x, y) => {
    const at = 1.08 + (curtain(p) - 0.5) * 0.36, d = Math.abs(lat) - at, v = Math.max(0, 1 - Math.abs(d) / (d > 0 ? 0.07 : 0.16)) * (0.45 + hem(p) * 0.8)
    return [[gr2, t2, gr3, gr4], v, 0.5, { alpha: clamp(v, 0, 1), glow: pick([p1, t1, gr2, gr3, gr4], v, x, y) }]
  })
  const frost = layered(14301, 4, 5)
  globe('caps_ice', [0.6, 1, { alpha: 'cutout' }], (p, lat) => {
    const v = Math.abs(lat) + (frost(p) - 0.5) * 0.5
    return [[b5, b6, white, white], 0.5 + (frost(p) - 0.5) * 0.8, v, { alpha: v > 1.02 ? 1 : 0 }]
  })
  const rift = warped(ridged(14401, 2.2, 4), 14410, 2, 0.5)
  globe('cracks_lava', [0.6, 1, { alpha: 'cutout', glow: 1.3 }], (p, lat, x, y) => {
    const v = smooth(rift(p), 0.84, 0.97)
    return [[r1, r2, a2, a4], v, 1 - v, { alpha: v > 0.1 ? 1 : 0, glow: pick([r1, r2, a2, a4], v, x, y) }]
  })
  const bowls = cratered(14501, 300, { large: 0.24, small: 0.03, young: 0.1 })
  // For dead worlds of any colour: only the shade and dust of the craters
  globe('craters', [0.95, 4, { alpha: 'blend' }], p => {
    const { high, dust } = bowls(p)
    return [high > 0.02 || dust > 0.2 ? [g4, g5, white] : [ink, ink, g1], 0.5, 0.5 + high * 0.5, { alpha: clamp(Math.abs(high) * 0.9 + dust * 0.6, 0, 0.8) }]
  })
}

section('sky')
// What is behind everything, as cubes. Gas and stars come apart, to be laid over each other, each with a strength of its own.
// The gas gathers in some parts of the sky and leaves others dark, and changes colour on its way
{
  const none = null, veil = warped(layered(15101, 1.3, 6), 15110, 1.2, 0.9), wide = layered(15150, 0.9, 3), dust = warped(ridged(15120, 1.9, 5), 15130, 1.6, 0.6), knot = layered(15140, 3.2, 5), hue = layered(15160, 1.1, 3), thread = warped(ridged(15170, 3.6, 4), 15180, 2.2, 0.35)
  const gas = (name, glow, ramps, { seed = 0, cover = 0.5, lanes = 0.6, threads = 0.35, core = 1 } = {}) => {
    const c = Math.cos(seed), n = Math.sin(seed)
    sky(`sky_${name}`, 256, { glow }, ([x0, y0, z0], x, y) => {
      const p = [x0 * c - z0 * n + seed * 0.7, y0, x0 * n + z0 * c], here = smooth(wide(p), 1 - cover - 0.28, 1 - cover + 0.3)
      if (here < 0.01) return none
      const v = smooth(veil(p), 0.28, 0.95), k = knot(p), dark = smooth(dust(p), 0.55, 0.95) * lanes, light = 0.84 * here * (v * (0.5 + k * 0.6) + smooth(thread(p), 0.7, 1) * threads * v + smooth(v * k, 0.42, 0.75) * 0.45 * core) * (1 - dark)
      return fade(fade(ramps, (hue(p) - 0.5) * 2.4 + 0.5, y + 2, x + 1), light, x, y)
    })
  }
  gas('void', 0.35, [[none, ink, g1], [none, ink, b1]], { cover: 0.6, core: 0.3 })
  gas('crimson', 0.9, [[none, ink, r1, r1, r2, r3, k2], [none, ink, r1, n1, a1, a2, a4]], { seed: 1 })
  gas('ember', 0.5, [[none, ink, r1, n1, a1], [none, ink, n1, n1, a1, a2]], { seed: 2.1, cover: 0.42 })
  gas('gold', 0.9, [[none, ink, n1, a1, n2, a2, a4], [none, ink, n1, n2, n3, n4, n5]], { seed: 3.2 })
  gas('emerald', 0.8, [[none, ink, gr1, gr1, gr2, gr3, gr4], [none, ink, t1, t1, t2, t3, t4]], { seed: 4.4 })
  gas('teal', 0.8, [[none, ink, t1, t1, t2, t3, t4], [none, ink, b1, b1, b2, b4, b5]], { seed: 5.1, cover: 0.55 })
  gas('azure', 0.9, [[none, ink, b1, b1, b2, b3, b5], [none, ink, b1, b2, b3, b4, b6]], { seed: 5.9 })
  gas('violet', 0.8, [[none, ink, p1, p1, p2, p3, p4], [none, ink, p1, p1, k1, k2, k3]], { seed: 7.3 })
  gas('rose', 0.9, [[none, ink, r1, k1, k1, k2, k3], [none, ink, p1, p2, p3, k2, n5]], { seed: 8.2, cover: 0.56 })
  gas('twilight', 0.9, [[none, ink, b1, p1, p2, p3, p4], [none, ink, r1, r1, a1, a2, a4]], { seed: 9.4, cover: 0.55 })
  gas('lagoon', 0.9, [[none, ink, t1, t2, t3, t4, white], [none, ink, p1, p1, k1, k2, n5]], { seed: 10.7, cover: 0.52 })
  gas('storm', 0.9, [[none, ink, g1, g1, g2, b4, white], [none, ink, b1, g2, b2, b5, white]], { seed: 11.6, cover: 0.62, lanes: 0.85, threads: 0.8 })
  gas('pale', 0.6, [[none, ink, g1, g2, g3, g4, g5], [none, ink, g1, n1, n2, n3, n5]], { seed: 12.9 })
  // A galaxy seen from within: a band of light round the sky, split by dust, and brightest toward its middle
  const band = (name, glow, warm, cool, seed, strong) => sky(`sky_${name}`, 256, { glow }, (p, x, y) => {
    const q = p.map(v => v + seed), tall = (p[0] * 0.32 + p[1] * 0.9 + p[2] * 0.3) + (veil(q) - 0.5) * 0.16, near = 0.5 + 0.5 * (p[0] * 0.25 - p[1] * 0.34 + p[2] * 0.9), bulge = Math.exp(-((1 - near) * 9) - (tall / 0.3) ** 2) * strong, disc = Math.exp(-((tall / (0.13 + near * 0.1)) ** 2)) * (0.3 + near * 0.45), split = smooth(dust(q), 0.5, 0.95) * Math.exp(-((tall / 0.1) ** 2))
    return fade(fade([cool, warm], near * 1.5 - 0.3, y + 2, x + 1), (disc * (0.6 + knot(q) * 0.7) + bulge) * (1 - split * 0.85), x, y)
  })
  band('milky_way', 0.7, [none, ink, n1, n2, n3, n4, n5], [none, ink, g1, b1, g3, b5], 0, 0.35)
  band('galactic_core', 1.1, [none, ink, n1, a1, n3, a4, white], [none, ink, r1, p1, p2, k2], 3.3, 0.6)

  const starry = (name, seed, count, glow, { big = 0, odds } = {}) => {
    const rnd = random(seed), at = new Map(), n = 512
    let left = count
    while (left > 0) {
      const a = rnd() * TAU, d = onBall(a, Math.asin(rnd() * 2 - 1))
      if (odds && rnd() > odds(d)) continue
      // Put it on the side of the cube it belongs to
      const [x, y, z] = d, m = Math.max(...d.map(Math.abs)), k = m === Math.abs(x) ? (x > 0 ? 0 : 1) : m === Math.abs(y) ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5, u = (k === 0 ? -z : k === 1 ? z : k === 5 ? -x : x) / m, v = (k === 2 ? z : k === 3 ? -z : -y) / m
      const px = Math.floor((u * 0.5 + 0.5) * n * 0.999), py = Math.floor((v * 0.5 + 0.5) * n * 0.999), set = (i, j, c) => { if (i >= 0 && j >= 0 && i < n && j < n) at.set((Math.floor(k / 3) * n + j) * n * 3 + (k % 3) * n + i, c) }
      const bright = left <= big, q = rnd(), tint = [b5, b6, b4, a4, n5, a3, r4][Math.floor(rnd() * 7)]
      set(px, py, bright || q > 0.94 ? white : q > 0.8 ? tint : q > 0.5 ? g3 : q > 0.25 ? g2 : g1)
      if (bright) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(px + dx, py + dy, tint)
      left -= 1
    }
    sky(`starfield_${name}`, n, { glow, crisp: true }, (_, x, y) => at.get(y * n * 3 + x))
  }
  const flat = d => Math.exp(-(((d[0] * 0.32 + d[1] * 0.9 + d[2] * 0.3) / 0.22) ** 2))
  starry('faint', 15801, 5000, 0.45)
  starry('sparse', 15803, 2600, 0.9, { big: 14 })
  starry('dense', 15807, 14000, 1, { big: 50 })
  starry('band', 15811, 16000, 0.9, { big: 30, odds: d => 0.07 + flat(d) * 0.93 })
  starry('clusters', 15817, 9000, 1.1, { big: 40, odds: d => 0.05 + smooth(knot(d.map(v => v * 1.4 + 3)), 0.6, 0.85) })
}

section('cosmos')
{
  // Tiles of stars, for pages and flat games
  const stars = (name, seed, count, colours, big) => {
    const rnd = random(seed), at = new Map()
    for (const i of range(0, count)) {
      const x = Math.floor(rnd() * 64), y = Math.floor(rnd() * 64), c = colours[Math.floor(rnd() * colours.length)], v = rnd()
      at.set(y * 64 + x, i < big ? white : v > 0.6 ? c : v > 0.25 ? g3 : g2)
      if (i < big) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) at.set(((y + dy) & 63) * 64 + ((x + dx) & 63), rnd() > 0.4 ? g3 : b3)
    }
    part(name, [1, 0, { alpha: 'cutout', glow: 1.4, unlit: true }], (x, y) => {
      const c = at.get(y * 64 + x)
      return [[c ?? ink], 0, 0.5, { alpha: c ? 1 : 0, glow: c }]
    })
  }
  stars('stars_sparse', 15501, 16, [white, b5, a4, g5], 1)
  stars('stars_dense', 15601, 80, [white, b5, b4, a4, a3, g5, r4], 3)
  stars('stars_cluster', 15701, 240, [b5, b6, white, b4], 8)
}
{
  const BIG = { size: [128, 128], fit: 'face', alpha: 'blend', glow: 1.2, vary: 0, unlit: true }
  // A picture from -1 to 1 both ways. at gives [ramp, how bright, how much it covers]
  const far = (name, at) => part(name, [1, 0, BIG], (px, py) => {
    const u = (px - 63.5) / 64, v = (py - 63.5) / 64, [ramp, light, cover] = at(u, v, Math.hypot(u, v), px, py), edge = smooth(1 - Math.hypot(u, v), 0, 0.3)
    return [ramp, light, 0.5, { alpha: clamp(cover, 0, 1) * edge, glow: pick(ramp, light, px, py) }]
  })
  const speck = random(16001), dust = range(0, 16384).map(speck), knots = layered(16010, 4, 5), lanes = ridged(16020, 3, 4), web = ridged(16050, 4.2, 4), cloud = warped(layered(16030, 1.5, 6), 16040, 1.8, 0.8), star = (x, y, odds) => dust[y * 128 + x] > odds
  const arms = (u, v, { count = 2, wind = 3.2, wide = 0.5, tilt = 1, bar = 0 }) => {
    const y = v / tilt, r = Math.hypot(u, y), a = Math.atan2(y, u), phase = Math.cos(count * (a - Math.log(Math.max(0.04, r)) * wind)), arm = smooth(phase, -wide, 1), rod = bar * Math.exp(-((y / 0.07) ** 2) - (u / 0.34) ** 4)
    return { r, arm, rod }
  }
  const spiral = (name, ramp, opts) => far(name, (u0, v0, _, x, y) => {
    const c = Math.cos(opts.turn ?? 0.4), s = Math.sin(opts.turn ?? 0.4), u = u0 * c + v0 * s, v = v0 * c - u0 * s, { r, arm, rod } = arms(u, v, opts), core = Math.exp(-((r / 0.13) ** 2)), halo = Math.exp(-r * 3.4), n = knots([u * 2, v * 2, 1])
    const light = core * 1.2 + rod + halo * 0.45 + arm * Math.exp(-r * 1.9) * (0.45 + n * 0.75) * smooth(0.95 - r, 0, 0.3), bright = star(x, y, 1 - 0.1 * arm * smooth(0.85 - r, 0, 0.4))
    return [core + rod > 0.35 ? [a1, a3, a4, white] : ramp, bright ? 1 : light, bright ? 0.9 : light * 1.5]
  })
  spiral('galaxy_spiral', [p1, b1, b2, b4, b6, white], { tilt: 0.62 })
  spiral('galaxy_barred', [p1, p2, b3, p4, white], { tilt: 0.8, bar: 1, wind: 2.2, turn: -0.5 })
  spiral('galaxy_pinwheel', [b1, b2, t2, b4, b6, white], { count: 3, tilt: 0.96, wind: 2.6, wide: 0.2 })
  spiral('galaxy_flocculent', [n1, a1, n2, b4, white], { count: 5, tilt: 0.5, wind: 4, wide: 0.7, turn: 0.9 })
  far('galaxy_edge', (u0, v0) => {
    const u = u0 * 0.94 + v0 * 0.34, v = v0 * 0.94 - u0 * 0.34, disc = Math.exp(-((v / 0.055) ** 2)) * smooth(0.95 - Math.abs(u), 0, 0.6), bulge = Math.exp(-((u / 0.2) ** 2) - (v / 0.14) ** 2), lane = Math.exp(-(((v - 0.005 + (knots([u * 3, 0, 4]) - 0.5) * 0.03) / 0.018) ** 2)) * smooth(0.8 - Math.abs(u), 0, 0.4)
    return lane > 0.45 ? [[ink, r1, n1], 0.3, lane * disc * 1.5] : [bulge > 0.35 ? [a1, a3, a4, white] : [p1, b2, b4, n4], disc * 0.85 + bulge, disc * 1.2 + bulge * 1.3]
  })
  far('galaxy_elliptical', (u, v, r, x, y) => {
    const d = Math.hypot(u * 0.8 + v * 0.2, v * 1.1 - u * 0.2), l = Math.exp(-d * 4) * 1.25
    return [[n1, a1, n3, a4, white], star(x, y, 1 - l * 0.08) ? 1 : l, l * 1.5]
  })
  far('galaxy_ring', (u, v) => {
    const r = Math.hypot(u, v / 0.8), ring = Math.exp(-(((r - 0.62) / 0.09) ** 2)) * (0.5 + knots([u * 3, v * 3, 2]) * 0.9), core = Math.exp(-((r / 0.14) ** 2))
    return [core > 0.2 ? [a1, a3, a4, white] : [b1, p2, b4, b6, white], ring + core * 1.2, ring * 1.2 + core * 1.5 + Math.exp(-r * 4) * 0.3]
  })
  far('galaxy_irregular', (u, v, r, x, y) => {
    const n = cloud([u * 1.5, v * 1.5, 7]), l = smooth(n, 0.4, 0.85) * smooth(0.9 - r, 0, 0.6)
    return [knots([u * 2, v * 2, 9]) > 0.62 ? [k1, k2, k3, white] : [p1, b2, b4, b6], star(x, y, 1 - l * 0.12) ? 1 : l * 1.1, l * 1.3]
  })
  far('galaxies_merging', (u, v) => {
    const one = arms(u + 0.3, v + 0.16, { tilt: 0.7, wind: 2.4 }), two = arms(-(u - 0.36), v - 0.2, { tilt: 0.55, wind: 2 }), lit = ({ r, arm }) => Math.exp(-((r / 0.1) ** 2)) * 1.2 + arm * Math.exp(-r * 3.4) * 0.9, bridge = Math.exp(-(((v - u * 0.55) / 0.06) ** 2)) * smooth(0.4 - Math.abs(u), 0, 0.3) * 0.45, l = lit(one) + lit(two) + bridge * (0.5 + knots([u * 3, v * 3, 3]))
    return [Math.min(one.r, two.r) < 0.13 ? [a1, a3, a4, white] : [p1, b2, b4, k3, white], l, l * 1.5]
  })
  const gas = (name, at) => far(name, (u, v, r, x, y) => {
    const n = cloud([u * 1.3 + 3, v * 1.3, 1]), l = lanes([u * 1.2, v * 1.2 + 5, 2])
    return star(x, y, 0.9965) ? [[b5, white], 1, 1] : at(u, v, r, n, l)
  })
  gas('nebula_emission', (u, v, r, n, l) => {
    const d = smooth(n, 0.32, 0.85) * smooth(0.98 - r, 0, 0.6), core = Math.exp(-((r / 0.35) ** 2))
    return [core > 0.45 ? [r2, k1, k2, n5, white] : [r1, r2, r3, k2], d * 0.9 + core * 0.5 - smooth(l, 0.7, 1) * 0.5, d * 1.35 + core * 0.5]
  })
  gas('nebula_reflection', (u, v, r, n, l) => {
    const d = smooth(n, 0.35, 0.9) * smooth(0.95 - r, 0, 0.6), core = Math.exp(-(((r - 0.1) / 0.22) ** 2))
    return [[b1, b2, b3, b5, white], d * 0.75 + core * 0.65 + (l - 0.5) * 0.2, d * 1.2 + core * 0.8]
  })
  // Towers of dark dust with their heads lit from above
  gas('nebula_pillars', (u, v, r, n, l) => {
    const back = smooth(n, 0.2, 0.9) * smooth(0.98 - r, 0, 0.5), tower = [[-0.42, 0.14, -0.5], [0.02, 0.12, -0.2], [0.38, 0.1, 0.12]].map(([x, w, top]) => {
      const bend = x + Math.sin(v * 5 + x * 9) * 0.05, wide = w * (1 + Math.max(0, v - top) * 0.7) * (0.8 + n * 0.6)
      return { d: v < top ? Math.hypot(u - bend, v - top) - wide * 0.9 : Math.abs(u - bend) - wide, top }
    }).reduce((a, b) => (b.d < a.d ? b : a))
    if (tower.d < 0 && r < 0.97) return [tower.d > -0.035 ? [n2, a3, a4] : [ink, ink, r1, n1], tower.d > -0.035 ? 0.9 - (v - tower.top) * 0.8 : 0.2 + l * 0.5, 0.97]
    return [[t1, t1, t2, t3, a4], back * 0.85, back * 1.2]
  })
  gas('nebula_planetary', (u, v, r, n) => {
    const y = v * 1.15, q = Math.hypot(u, y), shell = Math.exp(-(((q - 0.55 + (n - 0.5) * 0.12) / 0.1) ** 2)), inner = Math.exp(-(((q - 0.3) / 0.14) ** 2)), core = Math.exp(-((q / 0.035) ** 2)), out = Math.exp(-((q / 0.7) ** 4)) * 0.3
    return [core > 0.3 ? [white] : shell > inner ? [r1, r2, a2, a4] : [t1, t2, t3, b6], core + shell * 0.95 + inner * 0.8, core * 2 + shell * 1.2 + inner * 0.8 + out]
  })
  gas('nebula_remnant', (u, v, r, n) => {
    const edge = 0.72 + (n - 0.5) * 0.35, thread = smooth(web([u, v, 3 + r]), 0.72, 0.98) * smooth(edge - r, 0, 0.2), rim = Math.exp(-(((r - edge) / 0.07) ** 2)) * 0.7, mist = smooth(edge - r, 0, 0.5) * 0.4
    return [thread > rim ? [r1, r2, a2, a4] : [b1, b2, t3, t4], thread + rim + mist * 0.5, thread * 1.2 + rim * 1.2 + mist]
  })
  gas('nebula_dark', (u, v, r, n, l) => {
    const glow = smooth(n, 0.15, 0.7) * smooth(0.98 - r, 0, 0.5), neck = Math.abs(u - 0.05 - Math.sin(v * 3) * 0.12) - 0.2 - Math.max(0, v - 0.2) * 0.9, head = Math.hypot((u + 0.1) / 1.35, v + 0.18) - 0.22, d = Math.min(v > -0.2 ? neck : 9, head) + (n - 0.5) * 0.16
    return d < 0 && r < 0.96 ? [[ink, ink, n1], 0.1 + l * 0.4, 0.98] : [[r1, r2, r3, k2], glow * 0.8, glow * 1.2]
  })
  gas('nebula_butterfly', (u, v, r, n, l) => {
    const a = Math.abs(Math.atan2(v, u)), wing = smooth(Math.cos(a) ** 2, 0.5, 0.98) * smooth(0.95 - r, 0, 0.5) * (0.55 + n * 0.7), core = Math.exp(-((r / 0.08) ** 2))
    return [r < 0.3 ? [a2, a4, white] : u < 0 ? [p1, p2, k2, p4] : [p1, k1, k2, n5], wing * 0.9 + core + (l - 0.5) * 0.25, wing * 1.4 + core * 2]
  })
  far('cluster_globular', (u, v, r, x, y) => {
    const on = star(x, y, 1 - Math.exp(-r * 3.6) * 0.75), l = Math.exp(-r * 6)
    return on ? [[a2, a4, b6, white, white], dust[(y * 128 + x * 7) & 16383], 1] : [[n1, a1, a4], l, l * 1.1]
  })
  const sites = range(0, 22).map(i => [(dust[i * 31] - 0.5) * 1.4, (dust[i * 57 + 9] - 0.5) * 1.4, 0.02 + dust[i * 13 + 2] * 0.035])
  far('cluster_open', (u, v) => {
    const l = sites.reduce((m, [a, b, s]) => Math.max(m, Math.exp(-((Math.hypot(u - a, v - b) / s) ** 2)), Math.exp(-Math.hypot(u - a, v - b) * 9) * 0.35), 0)
    return [[b1, b2, b4, b6, white], l, l * 1.5]
  })
}

section('regolith')
// Ground to land on, and the rock that drifts
{
  const bowl = cells(17101, 4, 4, { jitter: 0.9 }), small = cells(17103, 11, 11, { jitter: 0.95 }), crack = cracks(17105, 4, 4, 0.07), drift = field(17107, 3, 4), q = random(17109), grit = range(0, 4096).map(q)
  const pitted = (x, y, size = 1) => {
    const a = bowl(x, y), b = small(x, y), dent = (c, r) => (c.d < r ? (c.d / r) ** 2 * 0.5 - 0.45 : c.d < r * 1.45 ? (r * 1.45 - c.d) / (r * 0.45) * 0.16 : 0)
    return dent(a, (0.12 + a.id * 0.22) * size) + dent(b, b.id * 0.3 * size + 0.001) * 0.6
  }
  const ground = (name, ramp, { base = 0.95, depth = 3, pits = 1, tone: t0 = 0.5, scored = 0 } = {}) => part(name, [base, depth], (x, y) => {
    const h = pitted(x, y, pits) * Math.min(1, pits), c = scored ? crack(x, y) * scored : 0
    return [ramp, t0 + (drift(x, y) - 0.5) * 0.35 + (grit[y * 64 + x] - 0.5) * 0.3 + h * 0.3 - c * 0.5, 0.5 + h * 0.5 + (drift(x, y) - 0.5) * 0.3 - c * 0.4 + grit[y * 64 + x] * 0.05]
  })
  ground('regolith', [g1, g2, g3, g4, g5])
  ground('regolith_dark', [ink, g1, g1, g2, g3], { tone: 0.42 })
  ground('regolith_red', [r1, n1, a1, n2, n3], { pits: 0.7 })
  ground('regolith_pale', [g3, g4, g5, white], { pits: 0.8 })
  ground('sulphur_crust', [a1, a2, a3, a4, n5], { pits: 0.5, scored: 1, base: 0.8 })
  ground('nitrogen_ice', [b4, b5, b6, white, white], { pits: 0.25, scored: 1, base: 0.3, depth: 2, tone: 0.6 })
  ground('asteroid_rock', [ink, g1, n1, g2, g3, n2], { depth: 5, pits: 1.2, scored: 0.5 })
  ground('asteroid_carbon', [ink, ink, g1, g2], { depth: 5, pits: 1.2, tone: 0.42 })
  ground('asteroid_ice', [g2, b3, b5, b6, white], { depth: 4, base: 0.35, scored: 0.8 })
  const vein = cracks(17201, 3, 3, 0.16), lump = cells(17203, 6, 6, { jitter: 0.9 })
  for (const [name, ramp, light] of [['gold', [a1, a2, a3, a4]], ['copper', [n1, a1, t2, a2]], ['crystal', [t2, t3, t4, white], t2], ['uranium', [gr2, gr3, gr4, a4], gr2]]) {
    part(`asteroid_ore_${name}`, [0.9, 5, { ...(light && { glow: 0.7 }) }], (x, y) => {
      const v = vein(x, y), c = lump(x, y), ore = v > 0.45 || (c.id > 0.8 && c.d < 0.34), h = pitted(x, y)
      return ore ? [ramp, 0.35 + v * 0.4 + (grit[y * 64 + x] - 0.5) * 0.5, 0.75, { rough: 0.3, metal: light ? 0 : 0.9, ...(light && v > 0.6 && { glow: light }) }] : [[ink, g1, n1, g2, g3], 0.42 + (drift(x, y) - 0.5) * 0.4 + (grit[y * 64 + x] - 0.5) * 0.3 + h * 0.3, 0.45 + h * 0.5, { metal: 0 }]
    })
  }
  part('meteorite_iron', [0.35, 1.5, { metal: 1 }], (x, y) => {
    const line = [[1, 0], [0.5, 1], [0.5, -1]].map(([a, b], i) => Math.abs((((x * a + y * b) / 8 + i * 0.3) % 1 + 1) % 1 - 0.5)), m = Math.min(...line), w = drift(x, y)
    return [[g1, g2, g3, g4, g5], (line.indexOf(m) * 0.16 + 0.34) + (m < 0.1 ? 0.28 : 0) + (w - 0.5) * 0.3, m < 0.1 ? 0.7 : 0.4]
  })
}
