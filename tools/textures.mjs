// Textures: seamless 64 x 64 world materials for 3D surfaces, 2D tiles and paint brushes, written under
// src/textures/<group>/<name>.png. Each one is a ramp plus a function giving the light at a pixel from 0 to 1.
// Beside it go <name>_height.png, <name>_roughness.png and <name>_emissive.png for 3D rendering. The light function
// has shading painted into it, so the building blocks carry the true height of their shape in a height property.
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from './lib.mjs'
import { range, mod, clamp, random, dither } from './pixels.mjs'
import { N, section, tex, field, relief, mossy, creep, near, cells, stones, courses, leaves, turf, cracks, scatter, add, scale, level, tau, shaped, greys, pale, browns, tans, writeTextures } from './texture-lib.mjs'
import { hexes } from './kit/common.mjs'

const [t1, t2, t3, t4] = ramps.teal

section('stone')
{
  const flow = field(19, [5, 24], 2)
  const a = field(11, 4, 5), b = field(12, 6, 4), c = cracks(13, 3, 3, 0.05)
  tex('natural_stone', [g1, g2, g3, g4], add(relief(a, { slope: 2.2, base: 0.52 }), scale(c, -0.35)), null, { cut: c })
  tex('natural_stone_2', [ink, n1, g2, g3, n4], add(relief((x, y) => b(x, y * 2), { slope: 1.8, base: 0.52 }), scale(cracks(14, 2, 4, 0.06), -0.3)), null, { cut: cracks(14, 2, 4, 0.06) })
  const mica = random(15)
  tex('granite', [g1, g3, g4, white], () => 0.5 + (mica() - 0.5) * 0.95)
  const vein = (x, y) => Math.abs(Math.sin((x + y) * tau * 1 + (a(x, y) - 0.5) * 9))
  tex('marble', [g3, g4, g5, g6, white], (x, y) => 0.94 - Math.exp(-vein(x, y) * 5) * 0.75 - Math.max(0, b(x, y) - 0.45) * 0.9, null, { height: level })
  tex('marble_dark', [ink, g1, g2, g4], (x, y) => 0.16 + b(x, y) * 0.22 + Math.max(0, 0.12 - vein(x, y)) * 5, null, { height: level })
  tex('slate', [ink, g1, g2, g3], relief((x, y) => (Math.floor(a(x, y) * 9) / 9) * 0.8 + b(x * 2, y) * 0.2, { slope: 1.5, base: 0.46, depth: 0.3 }))
  tex('sandstone', tans, (x, y) => 0.56 + Math.sin(y * tau * 5 + (a(x, y) - 0.5) * 7) * 0.13 + (flow(x, y) - 0.5) * 0.4)
  tex('basalt', [ink, ink, g1, g2], stones(16, 4, 4, { gap: 0.07, round: 0.1, tone: 0.5, jitter: 0.35, shift: 0.5, bed: 0 }))
  tex('obsidian', [ink, ink, g1, p1, g3], (x, y) => {
    const f = relief((i, j) => Math.abs(a(i, j) - 0.5) * 2, { slope: 2.4, base: 0.3, depth: 0.2 })(x, y)
    return f > 0.62 ? f + 0.2 : f
  }, null, { height: (x, y) => Math.abs(a(x, y) - 0.5) })
  tex('mossy_stone', [g1, g2, g3, g4], relief(a, { slope: 2.2, base: 0.5 }), creep(17, 0.53))
  tex('cobblestone', greys, stones(21, 5, 6, { shift: 0.5, jitter: 0.5, round: 0.36 }))
  tex('cobblestone_mossy', greys, stones(21, 5, 6, { shift: 0.5, jitter: 0.5, round: 0.36 }), set => {
    const at = cells(21, 5, 6, { shift: 0.5, jitter: 0.5 }), m = field(22, 4, 3), tuft = random(23)
    for (const y of range(0, N)) for (const x of range(0, N)) if (at(x, y).gap < 0.12 + m(x, y) * 0.5 - 0.2) set(x, y, [gr1, gr2, gr2, gr3][Math.floor(tuft() * 4)])
  }, { over: mossy })
  tex('gravel', [ink, g1, g2, g3, g4, g5], stones(24, 11, 11, { tone: 0.7, gap: 0.16, jitter: 0.9 }))
  tex('rubble', [ink, n1, g2, g3, n4], stones(25, 6, 6, { tone: 0.5, gap: 0.1, jitter: 1, round: 0.4, grain: 0.4 }))
}

section('cliff')
{
  const flow = field(36, [5, 24], 2)
  const a = field(31, 4, 4), b = field(32, 8, 3)
  // Faces run vertically, so the noise is stretched down the tile
  const tall = field(37, [12, 3], 3)
  const face = relief((x, y) => tall(x, y) * 0.75 + b(x, y) * 0.25, { slope: 1.3, base: 0.5, depth: 0.75 })
  tex('cliff_edge_sheer', greys, add(face, scale((x, y) => Math.max(0, b(x, y) - 0.64), -1.8)), null, { cut: (x, y) => Math.max(0, b(x, y) - 0.64) * 3 })
  const shelf = (x, y) => mod(y + Math.round((a(x, 9) - 0.5) * 12), 16)
  tex('cliff_edge_limestone', [n1, n2, n4, n5, white], (x, y) => {
    const j = shelf(x, y), joint = b(x * 2, Math.floor((y + (a(x, 9) - 0.5) * 12) / 16) * 16 + 3) > 0.68
    return (j < 2 ? 0.95 : j > 13 ? 0.2 : 0.72 - j * 0.018) + (a(x * 2, y * 2) - 0.5) * 0.45 - (joint && j > 2 ? 0.25 : 0)
  })
  tex('cliff_edge_sandstone', [n1, a1, n2, n3, n4], (x, y) => 0.55 + Math.sin(y * tau * 4 + (a(x, y) - 0.5) * 4) * 0.2 + (flow(x, y) - 0.5) * 0.35 + (tall(x, y) - 0.5) * 0.4)
  tex('cliff_edge_granite', [g1, g2, g3, g4, g5], add(relief((x, y) => {
    const q = cellsA(x, y)
    return q.id * 0.7 + q.u * 0.25
  }, { slope: 0.5, base: 0.5, depth: 0.5 }), scale(b, 0.2), -0.1))
  tex('cliff_edge_red', [r1, n1, a1, n2, n3], add(face, scale((x, y) => Math.sin(y * tau * 6 + a(x, y) * 5), 0.1)))
  tex('cliff_edge_mossy', greys, face, creep(34, 0.52, (x, y) => (tall(x, y) - 0.5) * 0.3))
  tex('cliff_edge_ice', [b2, b3, b4, b5, white], face)
}
function cellsA(x, y) { return (cellsA.at ??= cells(33, 4, 3, { jitter: 0.9 }))(x, y) }

section('sand')
{
  const a = field(41, 3, 3), b = field(42, 12, 2), speck = seed => {
    const q = random(seed)
    return () => (q() - 0.5) * 0.22
  }
  // Wind ripples: sharp on the lit side, long on the lee side
  const ripple = (n, bend, seed) => {
    const w = field(seed, 3, 2)
    const at = (x, y) => mod((y * n) / N + (x / N) + (w(x, y) - 0.5) * bend, 1)
    return shaped((x, y) => {
      const t = at(x, y)
      return t < 0.25 ? 0.95 - t : 0.35 + t * 0.4
    }, (x, y) => {
      const t = at(x, y)
      return (t < 0.25 ? 1 - t * 4 : (t - 0.25) / 0.75) + b(x, y) * 0.3
    })
  }
  tex('sand_desert', [n2, n3, n4, n5], add(scale(ripple(7, 2.6, 43), 0.5), scale(a, 0.3), 0.16, speck(44)))
  tex('sand_beach', [n3, n4, n5, white], add(0.28, scale(a, 0.35), scale(b, 0.24), speck(45)), set => scatter(46, 16, (x, y, q) => {
    set(x, y, q() > 0.5 ? white : n2)
    set(x + 1, y + 1, n3)
  }))
  tex('sand_wet', [n1, n2, n3, n4], add(scale(ripple(5, 2, 47), 0.2), scale(a, 0.5), 0.14, speck(48)), null, { height: (x, y) => a(x, y) + b(x, y) * 0.25 })
  tex('sand_red', [r1, a1, a2, n3], add(scale(ripple(7, 2.6, 49), 0.45), scale(a, 0.3), 0.14, speck(50)))
  tex('sand_black', [ink, g1, g2], add(scale(a, 0.4), scale(b, 0.2), 0.02, speck(51)), set => scatter(52, 24, (x, y) => set(x, y, g3)), { over: { rise: 0.1, rough: 0.3 } })
  tex('stones_beach', [n1, g2, g3, g4, g5, white], stones(53, 7, 8, { tone: 0.55, gap: 0.12, jitter: 0.8, round: 0.34 }))
  tex('shells_beach', [n3, n4, n5, white], add(0.3, scale(a, 0.4), speck(54)), set => scatter(55, 13, (x, y, q, i) => {
    const [c, d] = [[white, k2], [k3, k1], [n5, n2], [white, g3]][i % 4]
    for (const [dx, dy, k] of [[1, 0, c], [2, 0, c], [0, 1, c], [1, 1, d], [2, 1, c], [3, 1, d], [1, 2, c], [2, 2, d]]) set(x + dx, y + dy, k)
    for (const dx of [1, 2, 3]) set(x + dx, y + 3, n2)
  }), { over: { rise: c => (c === n2 ? 0 : 0.5), rough: c => (c === n2 ? undefined : 0.3) } })
}

section('dirt')
{
  const a = field(61, 4, 4), b = field(62, 10, 3), clod = relief((x, y) => a(x, y) * 0.5 + b(x, y) * 0.5, { slope: 1.5, base: 0.48, depth: 0.5 })
  const pebbles = (seed, n, light = n4, dark = ink) => Object.assign(set => scatter(seed, n, (x, y, q) => {
    set(x, y, light)
    if (q() > 0.4) set(x + 1, y, light)
    set(x + 1, y + 1, dark)
    set(x, y + 1, n2)
  }), { over: { rise: c => (c === light ? 0.3 : 0), rough: c => (c === light ? 0.7 : undefined) } })
  tex('dirt', browns, clod, pebbles(63, 12, n3))
  tex('dirt_2', [n1, n1, n2, n3], clod, pebbles(64, 18, g4, n1))
  tex('dirt_path', [n1, n2, n3, n4], add(scale(clod, 0.55), scale(a, 0.3), 0.14), pebbles(65, 16, n5, n1))
  const furrow = (x, y) => {
    const t = mod(y + (a(x, y) - 0.5) * 4, 16) / 16
    return Math.sin(t * Math.PI * 2 - 0.6)
  }
  // The crest lies a quarter turn below the side that catches the light
  const ridge = (x, y) => Math.cos(((mod(y + (a(x, y) - 0.5) * 4, 16) / 16) * 2 - 0.2) * Math.PI) * 0.35 + clod.height(x, y) * 0.6
  tex('dirt_farmland', browns, add(scale(furrow, -0.24), scale(clod, 0.75), 0.12), null, { height: ridge })
  tex('dirt_farmland_wet', [ink, ink, n1, n2], add(scale(furrow, -0.24), scale(clod, 0.75), 0.12), null, { height: ridge })
  tex('dirt_farmland_crops', browns, add(scale(furrow, -0.24), scale(clod, 0.75), 0.12), set => {
    for (const row of range(0, 4)) for (const col of range(0, 8)) {
      const x = col * 8 + 3 + (row % 2) * 4, y = row * 16 + 6
      for (const [dx, dy, c] of [[0, 0, gr1], [0, -1, gr2], [0, -2, gr3], [-1, -2, gr2], [-2, -3, gr3], [1, -2, gr2], [2, -3, gr4], [0, -3, gr4], [-1, 1, ink], [0, 1, ink], [1, 1, ink]]) set(x + dx, y + dy, c)
    }
  }, { height: ridge, over: { rise: c => (c === ink ? 0 : c === gr1 ? 0.2 : 0.45), rough: c => (c === ink ? undefined : 0.6) } })
  tex('dirt_grassy', browns, clod, set => {
    const m = field(66, 4, 4), blade = turf(67, { count: 420, tall: 5 })
    for (const y of range(0, N)) for (const x of range(0, N)) if (m(x, y) + (blade(x, y) - 0.5) * 0.18 > 0.52) set(x, y, dither([gr1, gr2, gr3], blade(x, y) * 2.2, x, y))
  }, { over: { rise: c => ({ [gr1]: 0.15, [gr2]: 0.3 })[c] ?? 0.45, rough: 0.86 } })
  tex('mud', [ink, n1, n2], relief(a, { slope: 2.6, base: 0.46, depth: 0.5 }), set => scatter(68, 26, (x, y) => { if (a(x, y) > 0.5) for (const i of [0, 1, 2]) set(x + i, y, n3) }), { over: { rise: 0 } })
  const dry = cells(69, 5, 5, { jitter: 0.9 })
  tex('mud_cracked', [n1, n2, n3, n4], (x, y) => {
    const c = dry(x, y)
    return c.gap < 0.07 ? 0 : 0.62 + (c.id - 0.5) * 0.2 + (c.gap < 0.16 ? (c.u + c.v < 0 ? 0.2 : -0.22) : 0) + (b(x, y) - 0.5) * 0.25
  }, null, { height: (x, y) => {
    const c = dry(x, y)
    // Plates curl up toward their edges
    return c.gap < 0.07 ? 0 : 0.7 + clamp(0.5 - c.gap, 0, 0.5) * 0.4 + (b(x, y) - 0.5) * 0.15
  } })
  tex('clay', [n1, a1, n2, n3], relief(field(71, [3, 8], 3), { slope: 1.3, base: 0.45, depth: 0.5 }))
  tex('peat', [ink, ink, n1, gr1], add(scale(clod, 0.9), 0.02), set => scatter(70, 40, (x, y, q) => { for (const i of range(0, 3)) set(x + i, y + (i >> 1), q() > 0.5 ? n1 : n2) }))
}

section('grass')
{
  const green = [gr1, gr1, gr2, gr3, gr4]
  tex('grass', green, turf(81))
  tex('grass_2', green, turf(82, { count: 380, tall: 5, base: 0.4, patch: 0.5 }))
  tex('grass_short', [gr1, gr2, gr3], turf(83, { count: 700, tall: 3, base: 0.35, patch: 0.2 }))
  tex('grass_tall', [ink, gr1, gr2, gr3, gr4], turf(84, { count: 420, tall: 17, lean: 0.32, base: 0.14 }))
  tex('grass_dry', [n1, n2, n3, n4], turf(85, { tall: 8 }))
  tex('grass_savanna', [n1, n2, gr2, n3, a4], turf(86, { tall: 9, patch: 0.5 }))
  tex('grass_frost', [t1, gr2, t3, t4, white], turf(87, { tall: 6, base: 0.34 }))
  const bloom = (seed, n, kinds) => set => scatter(seed, n, (x, y, q, i) => {
    const [c, d] = kinds[i % kinds.length]
    for (const [dx, dy] of [[1, 0], [0, 1], [2, 1], [1, 2]]) set(x + dx, y + dy, c)
    set(x + 1, y + 1, d)
    set(x + 2, y + 2, gr1)
    set(x + 1, y + 3, gr1)
  })
  tex('grass_flowers', green, turf(81), bloom(88, 22, [[white, a3], [a3, a1], [k2, a4], [p3, a4]]), { over: { rise: c => (c === gr1 ? 0 : 0.35), rough: 0.6 } })
  tex('grass_clover', [gr1, gr1, gr2, gr3], turf(89, { tall: 4 }), set => scatter(90, 60, (x, y, q) => {
    const c = q() > 0.4 ? gr3 : gr2
    for (const [dx, dy] of [[0, 1], [1, 1], [3, 1], [4, 1], [0, 2], [1, 2], [3, 2], [4, 2], [2, 3], [1, 4], [2, 4], [3, 4]]) set(x + dx, y + dy, dy === 1 ? (c === gr3 ? gr4 : gr3) : c)
    set(x + 2, y + 2, gr1)
    set(x + 2, y + 5, gr1)
  }), { over: { rise: c => (c === gr1 ? 0 : 0.4), rough: 0.6 } })
  const m = field(91, 8, 3), q = random(92)
  tex('moss', [gr1, gr2, gr3, gr4], add(relief(m, { slope: 1.5, base: 0.3, depth: 0.6 }), () => (q() - 0.5) * 0.3))
}

section('foliage')
{
  tex('leaves', [ink, gr1, gr2, gr3, gr4], leaves(101))
  tex('leaves_dark', [ink, ink, gr1, gr2, t2], leaves(102, { size: 6 }))
  tex('leaves_jungle', [ink, gr1, gr2, gr3, gr4], leaves(103, { size: 15, wide: 0.34, count: 46 }))
  tex('leaves_autumn', [n1, r1, r2, a2, a3, a4], leaves(104, { size: 6, wide: 0.55, low: 0.2, high: 0.75 }))
  tex('leaves_blossom', [p1, k1, k2, k3, white], leaves(105, { size: 4.5, wide: 0.8, count: 330, vein: false }))
  tex('leaves_pine', [ink, ink, gr1, gr2, gr3], leaves(106, { size: 9, wide: 0.12, count: 420, vein: false }))
  tex('hedge', [ink, gr1, gr1, gr2, gr3], leaves(107, { size: 3.4, wide: 0.7, count: 520, vein: false }))
  tex('ivy', [ink, g1, g2, g3], courses(8, [[0, 16, 16, 16, 16], [8, 16, 16, 16, 16]], { seed: 108 }), set => {
    const l = leaves(109, { size: 5, wide: 0.75, count: 150 }), m = field(110, 3, 3)
    for (const y of range(0, N)) for (const x of range(0, N)) if (m(x, y) + (l(x, y) - 0.4) * 0.16 > 0.47) set(x, y, dither([ink, gr1, gr2, gr3], clamp(l(x, y), 0, 1) * 3, x, y))
  }, { over: { rise: c => ({ [ink]: 0.05, [gr1]: 0.2, [gr2]: 0.35 })[c] ?? 0.5, rough: 0.5 } })
  tex('forest_floor', [ink, n1, n1, n2, n3], leaves(111, { size: 5, wide: 0.5, count: 240 }), set => scatter(112, 14, (x, y) => {
    for (const [dx, dy, c] of [[0, 0, gr2], [1, -1, gr3], [-1, -1, gr3], [0, -1, gr2], [2, -2, gr3], [-2, -2, gr2]]) set(x + dx, y + dy, c)
  }), { over: { rise: 0.3, rough: 0.6 } })
}

section('wood')
{
  const flow = field(130, [5, 24], 2)
  const a = field(121, 4, 3), b = field(122, 6, 3)
  const ridges = (x, y) => Math.abs(Math.sin(x * tau * 5 + (a(x, y) - 0.5) * 8))
  tex('bark_oak', browns, add(relief(ridges, { slope: 0.3, base: 0.16, depth: 0.5 }), scale((x, y) => b(x * 2, y), 0.5), 0.03))
  tex('bark_pine', [ink, n1, a1, n2, n3], add(stones(123, 5, 4, { gap: 0.1, round: 0.16, tone: 0.3, shift: 0.5, bed: 0, jitter: 0.8 }), scale(a, 0.3), -0.18))
  tex('bark_birch', [g3, g4, g5, white], add(0.68, scale((x, y) => flow(x, y) - 0.5, 0.6)), set => scatter(124, 17, (x, y, q) => {
    const w = 4 + Math.floor(q() * 11)
    for (const i of range(0, w)) set(x + i, y, i === 0 || i === w - 1 ? g2 : ink)
    if (w > 8) for (const i of range(2, w - 2)) set(x + i, y + 1, i % 2 ? g1 : g3)
  }), { over: { rise: -0.4, rough: 0.95 } })
  const grain = (x, y) => 0.5 + Math.sin(y * tau * 6 + (a(x, y * 2) - 0.5) * 9) * 0.16 + (flow(x, y) - 0.5) * 0.4
  tex('wood_grain', [n1, n2, n3, n4], grain)
  const boards = (seed, height, laid) => {
    const body = courses(height, laid, { seed, grain: 0, tone: 0.34, edge: 0.14, mortar: 0 })
    const grained = (x, y) => (b(x + Math.floor(y / height) * 23, y * 4) - 0.5) * 0.55
    return shaped((x, y) => {
      const v = body(x, y)
      return v < 0.15 ? v : v + grained(x, y)
    }, (x, y) => {
      const h = body.height(x, y)
      return h < 0.2 ? h : h + grained(x, y) * 0.4
    })
  }
  const long = [[0, 64], [22, 64], [44, 64], [10, 64]], nails = (h, at, c) => Object.assign(set => { for (const [row, x] of at.entries()) for (const dx of [-3, 2]) for (const j of [3, h - 5]) set(x + dx, row * h + j, c) }, { over: { rise: -0.2, rough: 0.35 } })
  tex('wood_planks', [n1, n2, n3, n4], boards(125, 16, long), nails(16, [0, 22, 44, 10], n1))
  tex('wood_planks_dark', [ink, n1, n1, n2], boards(126, 16, long), nails(16, [0, 22, 44, 10], ink))
  tex('wood_planks_grey', [g1, g2, g3, g4], boards(127, 16, long), nails(16, [0, 22, 44, 10], ink))
  tex('wood_planks_painted', [b1, b2, t3, b5], boards(128, 16, long), set => {
    const m = field(129, 8, 3)
    for (const y of range(0, N)) for (const x of range(0, N)) if (m(x, y * 2) > 0.68) set(x, y, dither([n1, n2, n3], m(x * 2, y) * 2.4, x, y))
  }, { over: { rise: -0.15, rough: 0.92 } })
  tex('wood_parquet', [n1, a1, n2, n3, n4], (x, y) => {
    const turn = (Math.floor(x / 16) + Math.floor(y / 16)) % 2, u = turn ? y : x, v = turn ? x : y, j = v % 8, i = u % 16
    if (j === 7 || i === 15) return 0.08
    return 0.58 + (turn ? -0.08 : 0.06) + (j === 0 ? 0.12 : 0) + (b(u, v * 4) - 0.5) * 0.45
  }, null, { height: (x, y) => (x % 16 === 15 || y % 16 === 15 || ((Math.floor(x / 16) + Math.floor(y / 16)) % 2 ? x : y) % 8 === 7 ? 0 : 0.9 + b(x, y) * 0.1) })
  tex('wood_log_end', browns.concat(n4), (x, y) => {
    // Four sawn logs to a tile, each with its own rings
    const u = mod(x, 32) - 15.5, v = mod(y, 32) - 15.5, d = Math.hypot(u, v) + (a(x, y) - 0.5) * 2.5
    if (d > 15.4) return 0.04
    if (d > 13.2) return 0.3 - (u + v) * 0.006
    return 0.72 + Math.sin(d * 2.1) * 0.12 - (Math.abs(Math.atan2(v, u) - 0.7) < 0.09 && d > 3 ? 0.4 : 0) - d * 0.008
  })
  tex('thatch', [n1, n2, n3, n4], (x, y) => {
    const j = mod(y + Math.round((a(x * 2, 5) - 0.5) * 5), 16)
    return 0.82 - j * 0.032 + (b(x * 4, y) - 0.5) * 0.8 - (j > 13 ? 0.28 : 0)
  }, null, { height: (x, y) => {
    // Each course is thickest at its cut lower edge
    const j = mod(y + Math.round((a(x * 2, 5) - 0.5) * 5), 16)
    return j > 13 ? 0 : 0.35 + (j / 13) * 0.45 + (b(x * 4, y) - 0.5) * 0.5
  } })
  tex('wicker', [n1, n2, n3, n4], (x, y) => {
    const over = (Math.floor(x / 8) + Math.floor(y / 4)) % 2, i = x % 8, j = y % 4
    return over ? (j === 3 ? 0.1 : 0.85 - j * 0.16 - Math.abs(i - 3.5) * 0.06) : (i > 2 && i < 5 ? 0.5 - j * 0.06 : 0.12)
  })
}

section('snow')
{
  const a = field(141, 3, 3), b = field(142, 8, 3), glitter = (seed, n) => Object.assign(set => scatter(seed, n, (x, y) => set(x, y, white)), { over: { rise: 0, rough: 0.1 } })
  tex('snow', [b5, b6, white], add(relief(a, { slope: 2.6, base: 0.6, depth: 0.5 }), scale(b, 0.3), -0.14), glitter(143, 30))
  tex('snow_drift', [b4, b5, b6, white], (x, y) => {
    const t = mod((y * 3) / N + x / N + (a(x, y) - 0.5) * 1.6, 1)
    return t < 0.2 ? 0.95 : 0.45 + t * 0.45 + (b(x, y) - 0.5) * 0.16
  }, null, { height: (x, y) => {
    const t = mod((y * 3) / N + x / N + (a(x, y) - 0.5) * 1.6, 1)
    return (t < 0.2 ? 1 - t * 5 : (t - 0.2) / 0.8) + b(x, y) * 0.15
  } })
  tex('snow_trodden', [b4, b5, b6, white], relief(b, { slope: 2.4, base: 0.6, depth: 0.5 }))
  tex('snow_rocky', [b5, b6, white], add(0.7, scale(a, 0.3)), set => {
    const s = stones(144, 5, 5, { jitter: 1 }), m = field(145, 4, 4)
    for (const y of range(0, N)) for (const x of range(0, N)) if (m(x, y) > 0.56) set(x, y, dither([ink, g1, g2, g3, g4], clamp(s(x, y), 0, 1) * 4, x, y))
  }, { over: { rise: c => ({ [ink]: 0.3, [g1]: 0.8, [g2]: 1.2 })[c] ?? 1.5, rough: 0.86 } })
  const ice = cracks(146, 3, 3, 0.04), fine = cracks(147, 5, 5, 0.03)
  tex('ice', [b3, b4, b5, b6, white], (x, y) => 0.5 + (a(x + y, y) - 0.5) * 0.6 + (mod(x + y, 32) < 5 && b(x, y) > 0.45 ? 0.2 : 0))
  tex('ice_cracked', [b2, b4, b5, b6, white], (x, y) => 0.5 + (a(x, y) - 0.5) * 0.5 + ice(x, y) * 0.5 - ice(x + 1, y + 1) * 0.3 + fine(x, y) * 0.22, null, { height: (x, y) => 0.8 + a(x, y) * 0.2 - Math.max(ice(x, y), fine(x, y) * 0.4) * 0.7 })
  tex('permafrost', [n1, g2, g3, b5, white], add(relief(b, { slope: 1.8, base: 0.42, depth: 0.5 }), scale(ice, 0.45)), null, { cut: scale(ice, 0.6) })
}

section('liquid')
{
  const a = field(161, 4, 3), b = field(162, 3, 2), web = cells(163, 4, 4, { jitter: 0.9 })
  const caustic = k => (x, y) => {
    const u = x + Math.sin(y * tau * 2) * 2.5 + (a(x, y) - 0.5) * 5, v = y + Math.sin(x * tau * 2) * 2.5
    return clamp(1 - web(u, v).gap / k, 0, 1) ** 2
  }
  const stream = field(167, [10, 2], 3), swell = field(168, [4, 12], 3)
  const chop = (x, y) => {
    const f = swell(x, y) + b(x, y) * 0.3
    return f > 0.78 ? 0.95 : f
  }
  // Caustics are light, not shape, so the water surface is a swell of its own
  const wavy = (x, y) => a(x, y) * 0.6 + b(x, y) * 0.5 + swell(x, y) * 0.2
  tex('water', [b2, b3, b4, b5], add(scale(caustic(0.3), 0.55), scale(b, 0.5), 0.1), null, { height: wavy })
  tex('water_shallow', [t2, t3, t4, white], add(scale(caustic(0.3), 0.6), scale(b, 0.4), 0.08), null, { height: wavy })
  tex('water_deep', [ink, b1, b2, b3], add(scale(chop, 0.8), -0.04), null, { height: (x, y) => swell(x, y) + b(x, y) * 0.3 })
  tex('water_river', [b1, b2, b3, b4, b6], (x, y) => {
    const f = stream(x + (b(x, y) - 0.5) * 10, y)
    return f > 0.75 ? 0.95 : 0.1 + f * 0.8
  }, null, { height: (x, y) => stream(x + (b(x, y) - 0.5) * 10, y) })
  tex('water_swamp', [ink, gr1, n1, n2], add(scale(b, 0.6), scale(chop, 0.3), 0), set => scatter(164, 12, (x, y, q) => {
    const R = 2 + Math.floor(q() * 2)
    for (const j of range(-R, R + 1)) for (const i of range(-R - 1, R + 2)) if ((i / (R + 1)) ** 2 + (j / R) ** 2 < 1 && !(i > 0 && Math.abs(j) < 1)) set(x + i, y + j, i + j < -1 ? gr3 : gr2)
  }), { height: wavy, over: { rise: 0.5, rough: 0.55 } })
  const hot = { [a4]: a4, [a3]: a3, [a2]: a2, [r3]: r2, [r2]: r1 }, molten = caustic(0.45)
  tex('lava', [r1, r2, r3, a2, a3, a4], add(scale(caustic(0.45), 0.7), scale(b, 0.45), 0.02), null, { height: (x, y) => 1 - molten(x, y) * 0.8 + a(x, y) * 0.3, glow: c => hot[c] })
  const crust = cells(165, 4, 4, { jitter: 0.95 })
  tex('lava_crust', [ink, ink, g1, g2], (x, y) => 0.3 + (a(x, y) - 0.5) * 1.1 - (crust(x, y).u + crust(x, y).v) * 0.2, set => {
    for (const y of range(0, N)) for (const x of range(0, N)) {
      const gap = crust(x + (a(x, y) - 0.5) * 8, y + (a(y, x) - 0.5) * 8).gap
      if (gap < 0.2) set(x, y, gap < 0.05 ? a4 : gap < 0.1 ? a2 : gap < 0.15 ? r2 : r1)
    }
  }, { height: a, over: { rise: c => ({ [a4]: -1, [a2]: -0.85, [r2]: -0.6 })[c] ?? -0.3, rough: c => (c === a4 || c === a2 ? 0.5 : undefined) }, glow: (c, crack) => (crack ? { ...hot, [r2]: r2, [r1]: r1 }[c] : null) })
  tex('slime', [gr1, gr2, gr3, gr4, white], add(relief(b, { slope: 2, base: 0.42, depth: 0.4 })), set => scatter(166, 13, (x, y, q) => {
    const R = 1 + Math.floor(q() * 3)
    for (const j of range(-R, R + 1)) for (const i of range(-R, R + 1)) if (Math.round(Math.hypot(i, j)) === R) set(x + i, y + j, i + j < 0 ? gr4 : gr1)
    set(x - 1, y - 1, white)
  }), { over: { rise: c => (c === gr1 ? 0.05 : 0.2) } })
}

section('building')
{
  const a = field(181, 4, 4), b = field(182, 10, 3)
  const half = [[0, 16, 16, 16, 16], [8, 16, 16, 16, 16]]
  tex('brick_red', [g3, r1, r1, r2, r3], courses(8, half, { seed: 183, mortar: 0, tone: 0.3 }))
  tex('brick_brown', [n4, n1, n1, a1, n2], courses(8, half, { seed: 184, mortar: 0, tone: 0.3 }))
  tex('brick_white', [g3, g4, g5, white], courses(8, half, { seed: 185, mortar: 0 }))
  tex('brick_old', [ink, r1, n1, r2, r4], courses(8, half, { seed: 186, mortar: 0.1, tone: 0.6, grain: 0.6 }))
  const ashlar = [[0, 20, 12, 18, 14], [9, 14, 22, 12, 16], [3, 16, 16, 20, 12], [13, 24, 12, 14, 14]]
  tex('stone_bricks', greys, courses(16, ashlar, { seed: 187, mortar: 0.08 }))
  tex('stone_bricks_mossy', greys, courses(16, ashlar, { seed: 187, mortar: 0.08 }), creep(188, 0.58, (x, y) => (y % 16 > 13 ? 0.1 : 0)))
  tex('stone_blocks_sand', [n2, n3, n4, n5], courses(16, ashlar, { seed: 190, mortar: 0.05 }))
  tex('paving_stone', [g1, g2, g3, g4, g5], courses(32, [[0, 32, 32], [16, 32, 32]], { seed: 191, mortar: 0.05, tone: 0.16, grain: 0.35 }))
  tex('plaster', [n4, n5, white], add(relief(a, { slope: 1, base: 0.62, depth: 0.3 }), scale(b, 0.2), -0.1))
  tex('stucco', [n3, n4, n5, white], relief(b, { slope: 1.7, base: 0.55, depth: 0.3 }))
  tex('concrete', [g2, g3, g4, g5], add(0.36, scale(a, 0.4), scale(b, 0.16)), set => scatter(192, 18, (x, y) => {
    set(x, y, g2)
    set(x + 1, y + 1, g5)
  }), { over: { rise: c => (c === g2 ? -0.8 : 0), rough: 0.95 } })
  tex('asphalt', [ink, g1, g2, g3], (q => add(0.16, scale(a, 0.2), () => q() * 0.42))(random(193)))
  tex('asphalt_cracked', [ink, g1, g2, g3], (q => add(0.2, scale(a, 0.2), () => q() * 0.36, scale(cracks(194, 2, 3, 0.05), -0.7)))(random(195)))
  const shingle = (w, h) => (x, y) => {
    const row = Math.floor(y / h), i = mod(x + (row % 2) * (w / 2), w), j = y % h
    return { i, j, id: random(row * 31 + Math.floor(mod(x + (row % 2) * (w / 2), N) / w) * 7 + 1)() }
  }
  const pan = shingle(16, 16)
  tex('roof_tiles_red', [ink, r1, r2, r3, r4], (x, y) => {
    const { i, j, id } = pan(x, y), d = Math.hypot(i - 7.5, (j - 7) * 0.95)
    return (j > 7 && d > 8.2 ? 0.08 : 0.72 - Math.abs(i - 5) * 0.045 - (j < 3 ? 0.3 : 0) + (j > 7 && d > 7 ? -0.2 : 0)) + (id - 0.5) * 0.16 + (b(x, y) - 0.5) * 0.12
  }, null, { height: (x, y) => {
    const { i, j, id } = pan(x, y), d = Math.hypot(i - 7.5, (j - 7) * 0.95)
    return j > 7 && d > 8.2 ? 0.1 : 0.3 + Math.sqrt(Math.max(0, 1 - ((i - 7.5) / 8.5) ** 2)) * 0.35 + (j / 15) * 0.3 + id * 0.05
  } })
  const slateTile = shingle(16, 8)
  tex('roof_slate', [ink, g1, g2, b4], (x, y) => {
    const { i, j, id } = slateTile(x, y)
    return j === 7 || i === 15 ? 0 : 0.42 + (id - 0.5) * 0.4 + (j === 6 ? 0.2 : j === 0 ? -0.18 : 0) + (b(x * 2, y) - 0.5) * 0.3
  }, null, { height: (x, y) => {
    const { i, j, id } = slateTile(x, y)
    return j === 7 || i === 15 ? 0 : 0.35 + (j / 7) * 0.5 + id * 0.15
  } })
  const shake = shingle(8, 16)
  tex('roof_shingles', [ink, n1, n2, n3], (x, y) => {
    const { i, j, id } = shake(x, y)
    return i === 7 || j > 14 - id * 2.5 ? 0.04 : 0.56 + (id - 0.5) * 0.4 - (j < 4 ? 0.22 : 0) + (b(x * 4, y) - 0.5) * 0.5
  }, null, { height: (x, y) => {
    const { i, j, id } = shake(x, y)
    return i === 7 || j > 14 - id * 2.5 ? 0 : 0.35 + (j / 15) * 0.5 + id * 0.1 + (b(x * 4, y) - 0.5) * 0.2
  } })
  const square = (light, dark) => (x, y) => {
    const i = x % 16, j = y % 16
    return i === 15 || j === 15 ? 0.1 : ((Math.floor(x / 16) + Math.floor(y / 16)) % 2 ? light : dark) + (i === 0 || j === 0 ? 0.14 : i === 14 || j === 14 ? -0.12 : 0) + (a(x, y) - 0.5) * 0.16
  }
  const grout = (x, y) => (x % 16 === 15 || y % 16 === 15 ? 0 : x % 16 === 0 || y % 16 === 0 || x % 16 === 14 || y % 16 === 14 ? 0.8 : 1)
  tex('tile_floor', [g2, g3, g4, g5, white], square(0.86, 0.48), null, { height: grout })
  tex('tile_bathroom', [b3, b4, t4, b6, white], square(0.84, 0.72), null, { height: grout })
  tex('tile_terracotta', [n1, a1, n2, n3], courses(32, [[0, 32, 32]], { seed: 196, mortar: 0.02, tone: 0.2, grain: 0.5 }))
}

section('metal')
{
  const flow = field(204, [5, 24], 2)
  const a = field(201, 4, 4), b = field(202, 8, 3)
  const brushed = (x, y) => 0.5 + (flow(x, y) - 0.5) * 0.5
  const panel = (size, f) => shaped((x, y) => {
    const i = x % size, j = y % size
    return i === size - 1 || j === size - 1 ? 0.05 : i === 0 || j === 0 ? 0.9 : i === size - 2 || j === size - 2 ? 0.25 : f(x, y)
  }, (x, y) => {
    const i = x % size, j = y % size
    return i === size - 1 || j === size - 1 ? 0 : i === 0 || j === 0 || i === size - 2 || j === size - 2 ? 0.6 : 0.72 + flow(x, y) * 0.06
  })
  const bolts = (size, hi, lo) => Object.assign(set => { for (const y of range(0, N / size)) for (const x of range(0, N / size)) for (const [i, j] of [[3, 3], [size - 6, 3], [3, size - 6], [size - 6, size - 6]]) for (const [dx, dy, c] of [[0, 0, hi], [1, 0, hi], [0, 1, hi], [1, 1, lo], [2, 1, lo], [1, 2, lo]]) set(x * size + i + dx, y * size + j + dy, c) }, { over: { rise: c => (c === hi ? 0.35 : 0.2) } })
  tex('metal_brushed', [g3, g4, g5, white], brushed)
  tex('metal_plate', [g1, g2, g3, g4, g5], panel(32, add(brushed, 0.1)), bolts(32, g6, g1))
  tex('metal_plate_dark', [ink, g1, g2, g3], panel(32, add(brushed, -0.1)), bolts(32, g4, ink))
  tex('metal_rust', [n1, a1, n2, a2], relief(a, { slope: 1.6, base: 0.42, depth: 0.9 }), set => { for (const y of range(0, N)) for (const x of range(0, N)) if (a(x, y) < 0.36) set(x, y, dither([g2, g3, g4], b(x, y * 2) * 2, x, y)) }, { over: { rise: -0.1, rough: 0.35 } })
  tex('metal_tread', [g1, g2, g3, g4, white], (x, y) => {
    // Raised lozenges that alternate direction
    const turn = (Math.floor(x / 16) + Math.floor(y / 16)) % 2, u = (x % 16) - 7.5, v = ((y % 16) - 7.5) * (turn ? 1 : -1), p = (u + v) / 2, q = (u - v) / 2
    const d = Math.abs(p) / 5 + Math.abs(q) / 1.7
    return d < 1 ? (turn ? (q > 0 ? 0.95 : 0.7) : (p + q < 0 ? 0.95 : 0.7)) : d < 1.45 ? 0.2 : 0.48 + (flow(x, y) - 0.5) * 0.2
  }, null, { height: (x, y) => {
    const turn = (Math.floor(x / 16) + Math.floor(y / 16)) % 2, u = (x % 16) - 7.5, v = ((y % 16) - 7.5) * (turn ? 1 : -1)
    const d = Math.abs(u + v) / 10 + Math.abs(u - v) / 3.4
    return d < 1 ? 1 - d * 0.4 : flow(x, y) * 0.06
  } })
  tex('metal_corrugated', [g1, g2, g3, g4, g5, white], (x, y) => 0.5 - Math.cos(((x % 16) / 16) * Math.PI * 2 + 0.6) * 0.38 + (b(x, y) - 0.5) * 0.12, null, { height: x => 0.5 - Math.cos(((x % 16) / 16) * Math.PI * 2 + 0.6 - Math.PI / 2) * 0.5 })
  tex('metal_grate', [ink, g1, g2, g3, g5], (x, y) => {
    const i = x % 8, j = y % 8
    return i < 3 || j < 3 ? (i === 0 || j === 0 ? 0.95 : i === 2 || j === 2 ? 0.4 : 0.66) : i === 3 || j === 3 ? 0 : 0.06
  }, null, { height: (x, y) => (x % 8 < 3 || y % 8 < 3 ? (x % 8 === 1 || y % 8 === 1 ? 1 : 0.9) : 0) })
  tex('metal_gold', [a1, a2, a3, a4, white], panel(32, add(brushed, 0.1)))
  tex('metal_copper', [n1, a1, a2, n3, n5], panel(32, add(brushed, -0.06)), set => {
    const m = field(203, 5, 4)
    for (const y of range(0, N)) for (const x of range(0, N)) if (m(x, y) + (y % 32 > 28 ? 0.08 : 0) > 0.66) set(x, y, dither([t1, t2, t3], (m(x, y) - 0.6) * 9, x, y))
  }, { over: { rise: 0.1, rough: 0.9 } })
}

section('mineral')
{
  const a = field(211, 4, 5), rock = relief(a, { slope: 2.4, base: 0.42, depth: 0.7 })
  const ore = (seed, ramp, n = 11) => Object.assign(set => scatter(seed, n, (x, y, q) => {
    for (const _ of range(0, 4)) {
      const cx = x + Math.floor(q() * 7) - 3, cy = y + Math.floor(q() * 7) - 3, w = 1 + Math.floor(q() * 2)
      for (const j of range(-w, w + 2)) for (const i of range(-w, w + 2)) if (Math.abs(i) + Math.abs(j) <= w + 1) set(cx + i, cy + j, i + j < -w + 1 ? ramp[2] : i + j > w ? ramp[0] : ramp[1])
    }
  }), { over: { rise: c => (c === ramp[0] ? 0.15 : 0.35), rough: 0.22 } })
  const bed = [g1, g2, g3]
  tex('ore_coal', [g2, g3, g3, g4], rock, ore(212, [ink, ink, g1]))
  tex('ore_iron', bed, rock, ore(213, [n1, n3, n5]))
  tex('ore_copper', bed, rock, ore(214, [a1, r3, r4]))
  tex('ore_gold', bed, rock, ore(215, [a1, a3, a4]))
  tex('ore_ruby', bed, rock, ore(216, [r1, r2, r4]))
  tex('ore_emerald', bed, rock, ore(217, [gr1, gr3, gr4]))
  tex('ore_sapphire', bed, rock, ore(218, [b1, b3, b5]))
  const gem = cells(219, 5, 4, { jitter: 1 })
  const facets = (x, y) => {
    const c = gem(x, y)
    return c.gap < 0.05 ? 1 : 0.5 + (c.id - 0.5) * 0.5 + (c.u > 0 ? -0.22 : 0.16) + (c.v > c.u ? -0.12 : 0.06)
  }
  const shards = (x, y) => {
    const c = gem(x, y)
    return 0.4 + c.id * 0.5 - (Math.abs(c.u) + Math.abs(c.v - c.u * 0.5)) * 0.45
  }
  tex('crystal_amethyst', [p1, p2, p3, p4, white], facets, null, { height: shards, glow: c => ({ [white]: p4, [p4]: p3, [p3]: p2, [p2]: p1 })[c] })
  tex('crystal_ice', [b2, b3, b4, b5, b6, white], facets, null, { height: shards, glow: c => ({ [white]: b5, [b6]: b4, [b5]: b3, [b4]: b2, [b3]: b1 })[c] })
  tex('salt', [g4, g5, g6, white], add(stones(220, 8, 8, { gap: 0.08, round: 0.2, tone: 0.3, bed: 0.1 }), 0.15))
}

section('fabric')
{
  const a = field(231, 4, 3), b = field(232, 12, 2)
  const weave = (x, y) => ((x >> 1) + (y >> 1)) % 2 ? 0.66 - (y % 2) * 0.16 : 0.4 - (x % 2) * 0.14
  tex('canvas', [n2, n3, n4, n5], add(weave, scale(a, 0.3), 0))
  tex('burlap', [n1, n2, n3, n4], (x, y) => {
    const i = x % 4, j = y % 4, over = ((x >> 2) + (y >> 2)) % 2
    return i === 3 && j === 3 ? 0 : (over ? 0.75 - j * 0.14 : 0.62 - i * 0.14) + (a(x * 2, y * 2) - 0.5) * 0.5
  })
  tex('denim', [b1, b1, b2, b4], (x, y) => ((x + y) % 4 < 2 ? 0.56 : 0.26) + (b(x * 2, y) - 0.5) * 0.4 + (a(x, y) - 0.5) * 0.2)
  tex('leather', [ink, n1, a1, n2], add(stones(233, 12, 12, { gap: 0.1, round: 0.2, tone: 0.15, bed: 0.2, jitter: 1 }), scale(a, 0.2), -0.1))
  tex('wool', [g4, g5, white], relief((x, y) => b(x, y), { slope: 1.6, base: 0.6, depth: 0.5 }))
  tex('carpet_red', [r1, r1, r2, r3], (q => add(0.34, scale(a, 0.2), () => q() * 0.4))(random(234)))
  const check = (x, w) => (mod(x, 32) < w ? 1 : 0)
  tex('tartan', [ink, gr1, gr2, r2, a4], (x, y) => {
    const twill = (x + y) % 4 < 2, t = twill ? x : y
    return mod(t, 32) === 24 ? 1 : check(t, 12) ? 0.74 : mod(t, 32) > 18 && mod(t, 32) < 30 ? 0.04 : 0.32
  }, null, { height: (x, y) => ((x + y) % 4 < 2 ? 1 : 0) })
  const hide = field(235, 5, 2)
  tex('fur', [n1, n2, n3, n4], turf(236, { count: 620, tall: 8, lean: 0.25, base: 0.3 }))
  tex('scales', [ink, gr1, gr2, t3, gr4], (x, y) => {
    const row = Math.floor(y / 8), i = mod(x + (row % 2) * 4, 8) - 3.5, j = y % 8
    return Math.hypot(i, (j - 2) * 0.9) > 4.4 ? 0.04 : 0.95 - j * 0.1 - i * 0.05 - (j === 0 ? 0.35 : 0) + (hide(x, y) - 0.5) * 0.3
  }, null, { height: (x, y) => {
    const i = mod(x + (Math.floor(y / 8) % 2) * 4, 8) - 3.5, j = y % 8
    return Math.hypot(i, (j - 2) * 0.9) > 4.4 ? 0 : 0.5 + j * 0.07 - Math.abs(i) * 0.06
  } })
}

section('translucent')
{
  // See-through materials. alpha is how much of the surface covers what is behind it
  const a = field(241, 3, 3), b = field(242, 10, 3)
  const shine = (x, y) => {
    const t = mod(x + y, 64)
    return (t > 9 && t < 19) || (t > 22 && t < 26) ? 1 : 0
  }
  const pane = (name, ramp, cover = 0.16) => tex(name, ramp, (x, y) => 0.45 + shine(x, y) * 0.5 + (a(x, y) - 0.5) * 0.2, null, { height: level, alpha: (x, y) => cover + shine(x, y) * 0.2 })
  pane('glass', [b5, b6, white])
  pane('glass_green', [gr2, gr3, gr4], 0.45)
  pane('glass_blue', [b2, b3, b4], 0.45)
  pane('glass_amber', [a1, a2, a3], 0.5)
  pane('glass_red', [r1, r2, r3], 0.5)
  pane('glass_smoked', [ink, g1, g2], 0.6)
  tex('glass_frosted', [g5, g6, white], (x, y) => 0.5 + (b(x, y) - 0.5) * 1.2, null, { height: b, alpha: (x, y) => 0.62 + (b(x, y) - 0.5) * 0.5 })
  const grime = (x, y) => clamp((a(x, y) + (b(x, y) - 0.5) * 0.4 - 0.42) * 2.6, 0, 1)
  tex('glass_dirty', [n2, n3, g4, g5, white], (x, y) => 0.8 - grime(x, y) * 0.75 + shine(x, y) * 0.2, null, { height: grime, rough: (x, y) => 0.08 + grime(x, y) * 0.8, alpha: (x, y) => 0.16 + grime(x, y) * 0.65 })
  const split = cracks(243, 3, 3, 0.04), web = cracks(244, 6, 6, 0.04)
  const broken = (x, y) => Math.max(split(x, y), a(x, y) > 0.52 ? web(x, y) : 0)
  tex('glass_cracked', [b4, b5, b6, white], (x, y) => 0.35 + broken(x, y) * 0.65, null, { height: level, cut: broken, rough: (x, y) => 0.06 + broken(x, y) * 0.6, alpha: (x, y) => 0.18 + broken(x, y) * 0.75 })
  const shards = cells(245, 5, 5, { jitter: 0.9 }), lead = (x, y) => shards(x, y).gap < 0.09
  const tints = [[r1, r2, r3], [b1, b2, b3], [gr1, gr2, gr3], [a2, a3, a4], [p1, p2, p3], [t1, t2, t3]]
  tex('glass_stained', [ink, g1, g2], (x, y) => 0.5 + (b(x, y) - 0.5), set => {
    for (const y of range(0, N)) for (const x of range(0, N)) if (!lead(x, y)) set(x, y, dither(tints[Math.floor(shards(x, y).id * 6)], 1 + (b(x, y) - 0.5) * 2 - (shards(x, y).u + shards(x, y).v) * 0.7, x, y))
  }, { height: (x, y) => (lead(x, y) ? 1 : 0.3 + b(x, y) * 0.2), over: { rise: 0 }, rough: (x, y) => (lead(x, y) ? 0.55 : 0.12), alpha: (x, y) => (lead(x, y) ? 1 : 0.7) })
  const tile = (size, x, y) => Math.min(mod(x, size), mod(y, size), size - 1 - mod(x, size), size - 1 - mod(y, size))
  tex('glass_blocks', [t1, t2, t3, t4, white], (x, y) => {
    const e = tile(16, x, y), i = mod(x, 16) + mod(y, 16)
    return e === 0 ? 0.75 : e < 3 ? (i < 15 ? 0.95 : 0.3) : 0.55 + (b(x, y) - 0.5) * 0.6
  }, null, { height: (x, y) => (tile(16, x, y) === 0 ? 0 : Math.min(1, 0.4 + tile(16, x, y) * 0.15)), rough: (x, y) => (tile(16, x, y) === 0 ? 0.85 : 0.1), alpha: (x, y) => (tile(16, x, y) === 0 ? 1 : tile(16, x, y) < 3 ? 0.7 : 0.4) })
  const wire = (x, y) => mod(x + y, 16) === 0 || mod(x - y, 16) === 0
  tex('glass_wired', [g1, g2, t4, b6, white], (x, y) => (wire(x, y) ? 0.1 : 0.7 + (b(x, y) - 0.5) * 0.5), null, { height: level, rough: (x, y) => (wire(x, y) ? 0.5 : 0.2), alpha: (x, y) => (wire(x, y) ? 1 : 0.3) })
  const sash = (x, y) => mod(x, 32) < 4 || mod(y, 32) < 4
  tex('window_pane', [n1, n2, n3, b5, b6, white], (x, y) => (sash(x, y) ? (mod(x, 32) === 0 || mod(y, 32) === 0 ? 0.4 : 0.22 + (b(x, y * 3) - 0.5) * 0.3) : 0.72 + shine(x, y) * 0.25), null, { height: (x, y) => (sash(x, y) ? 1 : 0), rough: (x, y) => (sash(x, y) ? 0.65 : 0.06), alpha: (x, y) => (sash(x, y) ? 1 : 0.2 + shine(x, y) * 0.2) })
  const came = (x, y) => mod(x + y, 16) < 2 || mod(x - y, 16) < 2
  tex('window_leaded', [ink, g1, a1, a3, a4, n5], (x, y) => (came(x, y) ? (mod(x + y, 16) === 0 ? 0.25 : 0.08) : 0.72 + (a(x, y) - 0.5) * 0.9), null, { height: (x, y) => (came(x, y) ? 1 : 0.2 + a(x, y) * 0.3), rough: (x, y) => (came(x, y) ? 0.55 : 0.14), alpha: (x, y) => (came(x, y) ? 1 : 0.5), glow: c => ({ [a3]: a1, [a4]: a2, [n5]: a2 })[c] })

  const deep = cracks(246, 3, 3, 0.07), fine = cracks(247, 6, 6, 0.05)
  tex('ice_clear', [b4, b5, b6, white], (x, y) => 0.4 + (a(x, y) - 0.5) * 0.9 + shine(x, y * 3) * 0.15, null, { height: a, alpha: (x, y) => 0.34 + (a(x, y) - 0.5) * 0.5 })
  tex('ice_clear_cracked', [b3, b4, b5, b6, white], (x, y) => 0.35 + (a(x, y) - 0.5) * 0.6 + deep(x, y) * 0.6 + fine(x, y) * 0.25, null, { height: level, cut: deep, rough: (x, y) => 0.08 + deep(x, y) * 0.5, alpha: (x, y) => 0.36 + (a(x, y) - 0.5) * 0.4 + deep(x, y) * 0.5 + fine(x, y) * 0.22 })
  const frost = (x, y) => clamp(fine(x, y) * 0.6 + deep(x, y) * 0.4 + (b(x, y) - 0.42) * 1.8 + (a(x, y) - 0.5) * 1.6, 0, 1)
  tex('ice_frosted', [b4, b5, b6, white], (x, y) => 0.4 + frost(x, y) * 0.6, null, { height: frost, rough: (x, y) => 0.12 + frost(x, y) * 0.6, alpha: (x, y) => 0.28 + frost(x, y) * 0.62 })

  const bubbles = (seed, dark, light) => set => scatter(seed, 12, (x, y, q) => {
    const R = 1 + Math.floor(q() * 4)
    for (const j of range(-R, R + 1)) for (const i of range(-R, R + 1)) if (Math.round(Math.hypot(i, j)) === R) set(x + i, y + j, i + j < 0 ? light : dark)
    if (R > 1) set(x - 1, y - 1, white)
  })
  const goo = (name, seed, ramp, lights) => {
    const h = field(seed, 3, 2)
    tex(name, ramp, relief(h, { slope: 2.4, base: 0.45, depth: 0.5 }), bubbles(seed + 1, ramp[0], ramp[ramp.length - 1]), { over: { rise: 0.15 }, alpha: (x, y) => 0.5 + h(x, y) * 0.4, glow: lights && (c => lights[c]) })
  }
  goo('slime_clear', 251, [gr1, gr2, gr3, gr4])
  goo('slime_clear_blue', 253, [b1, b2, b3, b4, b5])
  goo('slime_clear_pink', 255, [p2, k1, k2, k3])
  goo('slime_clear_toxic', 257, [gr1, gr2, gr3, a4], { [gr2]: gr1, [gr3]: gr2, [a4]: gr3 })

  const crystal = (name, seed, ramp) => {
    const gem = cells(seed, 5, 4, { jitter: 1 })
    const facet = (x, y) => {
      const c = gem(x, y)
      return c.gap < 0.05 ? 1 : 0.5 + (c.id - 0.5) * 0.5 + (c.u > 0 ? -0.22 : 0.16) + (c.v > c.u ? -0.12 : 0.06)
    }
    tex(name, ramp, facet, null, {
      height: (x, y) => {
        const c = gem(x, y)
        return 0.4 + c.id * 0.5 - (Math.abs(c.u) + Math.abs(c.v - c.u * 0.5)) * 0.45
      },
      alpha: (x, y) => (gem(x, y).gap < 0.05 ? 0.9 : 0.42 + facet(x, y) * 0.3),
      // Light gathers along the bright facets, one or two steps down the ramp
      glow: c => ramp[ramp.indexOf(c) - 2],
    })
  }
  crystal('crystal_clear', 261, [g3, b5, g5, b6, white])
  crystal('crystal_clear_violet', 263, [p1, p2, p3, p4, white])
  crystal('crystal_clear_emerald', 265, [gr1, gr2, gr3, gr4, white])
  crystal('crystal_clear_rose', 267, [p2, k1, k2, k3, white])
  crystal('crystal_clear_citrine', 269, [a1, a2, a3, a4, white])
  crystal('crystal_clear_ruby', 271, [r1, r2, r3, r4, white])

  tex('resin_amber', [a1, a2, a3, a4], (x, y) => 0.35 + (a(x + y, y) - 0.5) * 1.3 + shine(x, y) * 0.1, set => scatter(273, 7, (x, y, q) => {
    for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [1, -1], [1, 1], [-1, -1], [3, 1]]) if (q() > 0.15) set(x + dx, y + dy, n1)
  }), { height: a, over: { rise: 0 }, alpha: (x, y) => 0.62 + (a(x + y, y) - 0.5) * 0.5 })
  const pool = cells(274, 4, 4, { jitter: 0.9 }), swell = field(275, 3, 2)
  const caustic = (x, y) => clamp(1 - pool(x + Math.sin(y * tau * 2) * 2.5 + (a(x, y) - 0.5) * 5, y + Math.sin(x * tau * 2) * 2.5).gap / 0.26, 0, 1) ** 2
  tex('water_clear', [b3, b4, b5, white], (x, y) => 0.1 + swell(x, y) * 0.4 + caustic(x, y) * 0.55, null, { height: swell, alpha: (x, y) => 0.3 + swell(x, y) * 0.12 + caustic(x, y) * 0.35 })
  tex('bubble_film', [p3, b5, t4, gr4, a4, k3], (x, y) => 0.5 + Math.sin((a(x, y) * 3 + y / N) * Math.PI * 2) * 0.5, null, { height: level, alpha: (x, y) => 0.14 + a(x, y) * 0.3 })

  // Light with a surface: these shine on their own
  const hex = (x, y) => hexes(x, y).gap
  tex('force_field', [b1, b2, b3, b4, b5, white], (x, y) => (hex(x, y) < 1.6 ? 0.85 : 0.2 + a(x, y) * 0.35), null, { height: level, alpha: (x, y) => (hex(x, y) < 1.6 ? 0.85 : 0.12 + a(x, y) * 0.3), glow: c => ({ [white]: b5, [b5]: b4, [b4]: b3, [b3]: b2, [b2]: b1 })[c] })
  tex('hologram', [t1, t2, t3, t4], (x, y) => (y % 4 === 0 ? 0.95 : y % 4 === 2 ? 0.3 : 0.55) + (x % 16 === 0 ? 0.2 : 0) + (a(x, y) - 0.5) * 0.4, null, { height: level, alpha: (x, y) => (y % 4 === 0 ? 0.65 : y % 4 === 2 ? 0.15 : 0.35) + (x % 16 === 0 ? 0.2 : 0), glow: c => ({ [t4]: t3, [t3]: t2, [t2]: t1 })[c] })
}

section('cutout')
{
  // Solid or clear with nothing between, for surfaces full of holes
  const a = field(281, 4, 3), b = field(282, 12, 2)
  const solid = height => ({ height, alpha: (x, y) => (height(x, y) > 0 ? 1 : 0) })
  const link = (x, y) => {
    const p = mod(x + y, 16), q = mod(x - y, 16), over = (Math.floor((x + y) / 16) + Math.floor((x - y) / 16)) % 2
    return p < 2 ? (over ? 1 : 0.7) : q < 2 ? (over ? 0.7 : 1) : 0
  }
  tex('mesh_chainlink', [g1, g2, g3, g4, white], (x, y) => (link(x, y) ? 0.3 + link(x, y) * 0.25 + (mod(x + y, 16) === 0 || mod(x - y, 16) === 0 ? 0.35 : 0) : 0.5), null, solid(link))
  const bar = (x, y) => (x % 8 < 3 || y % 8 < 3 ? (x % 8 === 1 || y % 8 === 1 ? 1 : 0.85) : 0)
  tex('mesh_grate', [g1, g2, g3, g5], (x, y) => (x % 8 === 0 || y % 8 === 0 ? 0.95 : x % 8 === 2 || y % 8 === 2 ? 0.25 : 0.6), null, solid(bar))
  const round = (x, y) => Math.hypot(mod(x, 8) - 3.5, mod(y, 8) - 3.5)
  tex('mesh_perforated', [g2, g3, g4, g5], (x, y) => 0.55 + (b(x, y * 2) - 0.5) * 0.4 + (round(x, y) < 3.4 ? (mod(x, 8) + mod(y, 8) > 7 ? 0.35 : -0.4) : 0), null, solid((x, y) => (round(x, y) < 2.6 ? 0 : 1)))
  const rail = (x, y) => {
    const i = Math.abs(mod(x, 16) - 7.5), j = mod(y, 64)
    if (i < 2) return 1 - i * 0.2
    return (j > 7 && j < 12) || (j > 51 && j < 56) ? 0.75 : 0
  }
  tex('fence_iron', [ink, ink, g1, g2, g3], (x, y) => (Math.abs(mod(x, 16) - 7.5) < 2 ? 0.75 - (mod(x, 16) - 6) * 0.22 : mod(y, 64) === 8 || mod(y, 64) === 52 ? 0.8 : 0.4), null, solid(rail))
  const picket = (x, y) => (mod(x, 16) < 11 ? (mod(x, 16) === 0 || mod(x, 16) === 10 ? 0.85 : 1) : (mod(y, 64) > 11 && mod(y, 64) < 19) || (mod(y, 64) > 43 && mod(y, 64) < 51) ? 0.45 : 0)
  tex('fence_wood', [n1, n2, n3, n4], (x, y) => (mod(x, 16) < 11 ? 0.6 + (mod(x, 16) === 0 ? 0.25 : mod(x, 16) === 10 ? -0.35 : 0) : 0.25) + (b(x * 3, y) - 0.5) * 0.6, null, solid(picket))
  const slat = (x, y) => (mod(x + y, 16) < 4 ? 1 : mod(x - y, 16) < 4 ? 0.6 : 0)
  tex('lattice_wood', [n1, n2, n3, n4, n5], (x, y) => (slat(x, y) === 1 ? (mod(x + y, 16) === 0 ? 0.9 : mod(x + y, 16) === 3 ? 0.3 : 0.65) : mod(x - y, 16) === 3 ? 0.15 : 0.4) + (b(x, y) - 0.5) * 0.4, null, solid(slat))
  const rope = (x, y) => {
    const i = mod(x + Math.sin(y * tau * 2) * 1.4, 16), j = mod(y + Math.sin(x * tau * 2) * 1.4, 16)
    return i < 4 && j < 4 ? 1 : i < 2 || j < 2 ? 0.7 : 0
  }
  tex('net_rope', [n1, n2, n3, n4, n5], (x, y) => (mod(x + y, 4) < 2 ? 0.75 : 0.35) + (rope(x, y) === 1 ? 0.1 : 0), null, solid(rope))
  const bough = (name, ramp, seed, options) => {
    const l = leaves(seed, options)
    tex(name, ramp, l, null, solid((x, y) => Math.max(0, l.height(x, y))))
  }
  bough('leaves_open', [ink, gr1, gr2, gr3, gr4], 291, { count: 85 })
  bough('leaves_open_autumn', [r1, r2, a2, a3, a4], 292, { count: 80, size: 6, wide: 0.55, low: 0.2 })
  bough('leaves_open_blossom', [p1, k1, k2, k3, white], 293, { count: 130, size: 4.5, wide: 0.8, vein: false })
  bough('leaves_open_pine', [ink, gr1, gr1, gr2, gr3], 294, { count: 120, size: 9, wide: 0.12, vein: false })
  const strands = [5, 18, 29, 42, 55]
  const vine = new Float32Array(N * N)
  for (const [k, x0] of strands.entries()) for (const y of range(0, N)) {
    const x = x0 + Math.round(Math.sin((y / N) * Math.PI * 2 + k * 2) * 3), side = (y + k * 3) % 8 < 4 ? 1 : -1, j = (y + k * 3) % 4
    vine[y * N + mod(x, N)] = 0.5
    for (const i of range(1, [3, 5, 4, 2][j])) vine[y * N + mod(x + side * i, N)] = 1 - i * 0.1 - (j > 1 ? 0.1 : 0)
  }
  const hang = (x, y) => vine[mod(y, N) * N + mod(x, N)]
  tex('vines', [gr1, gr2, gr3, gr4], (x, y) => (hang(x, y) > 0.55 ? (hang(x, y) - 0.45) * 1.7 : 0.05) + (a(x, y) - 0.5) * 0.3, null, solid(hang))
  const motif = (x, y) => {
    const d = Math.hypot(mod(x, 32) - 15.5, mod(y, 32) - 15.5), t = Math.atan2(mod(y, 32) - 15.5, mod(x, 32) - 15.5), petal = 8 + Math.cos(t * 6) * 3.4
    return Math.abs(d - petal) < 1.2 || d < 2 || Math.abs(d - 14) < 0.9 || ((x + y) % 4 === 0 && d > 14) || (x - y) % 8 === 0 ? 1 : 0
  }
  tex('lace', [g4, g5, g6, white], (x, y) => 0.75 + (b(x, y) - 0.5) * 0.5, null, solid(motif))
}

// The parts of the world kit, one file for each kind of place
for (const kit of ['home', 'fixtures', 'city', 'places', 'alien', 'life', 'face', 'sea', 'dress', 'cosmos', 'weather', 'hulls', 'grocery', 'brands', 'market', 'store', 'motor', 'facades', 'signage', 'posters', 'computing', 'desktops', 'finishes', 'media', 'sundries', 'packaging', 'shoes', 'relics', 'library', 'furnish']) await import(`./kit/${kit}.mjs`)

writeTextures()
