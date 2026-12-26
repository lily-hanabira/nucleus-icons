// Woods, boards and cloth for the furniture ranges. Every one is a tile of 64 that covers 25 cm, as surface-policy.js says, so a
// seat, a rail and a cushion of the same range have the same grain and weave whatever their size
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, p1, p2, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { mod } from '../pixels.mjs'
import { section, part, field, cells } from '../texture-lib.mjs'
import { grain, lattice, fine, soft } from './common.mjs'
import { random } from '../pixels.mjs'

const [t1, t2, t3] = ramps.teal
section('furnish')
{
  // ---- Timber, with the grain across the tile as the others have it
  // checks are how many cracks run along the grain, and grit how much of it is pitted, where dirt has got in
  const timber = (name, ramp, seed, { lines = 6, warp = 8, strength = 0.8, base = 0.5, r = 0.55, d = 0.4, knots = [], checks = 0, grit = 0 } = {}) => {
    const g = grain(seed, lines, warp, strength), toss = random(seed), cracks = [...Array(checks)].map(() => [Math.floor(toss() * 64), Math.floor(toss() * 64), 8 + Math.floor(toss() * 22)])
    const pit = (x, y) => ((Math.imul(x + 7, 73856093) ^ Math.imul(y + 3, 19349663) ^ seed) >>> 0) % 1000 < grit * 1000
    part(name, [r, d, { lift: 0.2 }], (x, y) => {
      let v = g(x, y)
      for (const [cx, cy, k] of knots) {
        const far = lattice(x, (y - cy) * 1.4 + cy, 64, 90, cx, cy)
        if (far < k * 2.4) v = far < k ? 0.2 + Math.sin(far * 2) * 0.1 : v * 0.6 + (0.45 + Math.sin(far * 1.8) * 0.2) * 0.4
      }
      for (const [cx, cy, run] of cracks) if (mod(y - cy + Math.round(Math.sin((x - cx) * 0.3)), 64) === 0 && mod(x - cx, 64) < run) return [ramp, 0, 0]
      if (pit(x, y)) return [ramp, Math.max(0, base - 0.75 + v * 0.5), v * 0.3]
      return [ramp, base - 0.5 + v, v]
    })
  }
  timber('wood_birch', [n4, n5, white], 2101, { lines: 4, warp: 5, strength: 1, base: 0.45 })
  timber('wood_ash', [n3, n4, n5, n5], 2103, { lines: 9, warp: 12, strength: 0.9, base: 0.6 })
  timber('wood_beech', [n3, a4, n4, n5], 2105, { lines: 5, warp: 4, strength: 0.5, base: 0.5 })
  timber('wood_oak_smoked', [ink, n1, n1, n2], 2107, { lines: 8, warp: 11, base: 0.55 })
  timber('wood_pine_waxed', [n2, a1, n3, a3], 2109, { lines: 7, warp: 6, base: 0.55, r: 0.4, knots: [[12, 40, 5], [45, 14, 4], [50, 52, 3]] })
  // ---- Wood that was split and adzed, not sawn, and the cloth of a house with no shop near it
  timber('wood_oak_hewn', [n1, n2, n3], 2401, { lines: 5, warp: 13, strength: 1.15, base: 0.44, r: 0.8, d: 0.9, knots: [[14, 20, 5], [46, 48, 4]], checks: 7, grit: 0.035 })
  timber('wood_oak_bog', [ink, n1, n2], 2403, { lines: 5, warp: 12, strength: 1.05, base: 0.4, r: 0.7, d: 0.9, knots: [[40, 18, 4]], checks: 7, grit: 0.03 })
  timber('wood_elm_weathered', [g2, g3, g4], 2405, { lines: 6, warp: 14, strength: 1.1, base: 0.5, r: 0.9, d: 0.95, knots: [[20, 44, 5]], checks: 9, grit: 0.04 })
  timber('wood_cedar_red', [n1, a1, n2], 2407, { lines: 6, warp: 9, strength: 1, base: 0.45, r: 0.6, d: 0.8, knots: [[30, 30, 4]], checks: 5, grit: 0.025 })
  timber('wood_silverwood', [g5, n5, white], 2409, { lines: 7, warp: 16, strength: 0.7, base: 0.5, r: 0.45, d: 0.3 })
  // And wood that has been out in the rain for years with nobody to mind it, grey and split, with moss in the damp of it
  {
    const g = grain(2411, 6, 15, 1), damp = field(2413, 4, 3)
    part('wood_elm_rotten', [0.95, 0.9, { lift: 0.2 }], (x, y) => (damp(x, y) > 0.66 ? [[g1, gr1, gr1], 0.3 + (damp(x, y) - 0.66) * 3 + (fine(x, y) - 0.5) * 0.3, 0.7] : [[ink, g1, g2], 0.42 + (g(x, y) - 0.5) * 1.1, g(x, y) * 0.8]))
  }
  timber('wood_pine_white', [g5, n5, g6, white], 2111, { lines: 7, warp: 6, strength: 0.5, base: 0.6, r: 0.5, d: 0.3, knots: [[20, 12, 3], [48, 44, 4]] })
  // ---- Board with a foil on it, which has next to no pattern
  const foil = (name, ramp, base, r = 0.3) => part(name, [r, 0.05, { lift: 0.1, vary: 0.3 }], (x, y) => [ramp, base + (soft(x, y) - 0.5) * 0.3 + (fine(x, y) - 0.5) * 0.1, 0.5])
  foil('laminate_white', [g5, g6, white, white], 0.62)
  foil('laminate_grey', [g2, g3, g4], 0.5)
  foil('laminate_black', [ink, ink, g1, g2], 0.4)
  foil('laminate_sage', [gr3, gr4, gr4, g5], 0.5, 0.4)
  foil('laminate_blue', [b1, b1, b2, b3], 0.45, 0.4)
  foil('laminate_red', [r1, r2, r2, r3], 0.5, 0.4)
}
{
  // ---- Cloth. A linen has slubs, a wool is felted and thick, a velvet has a nap that the light runs along
  const slub = field(2201, [4, 32], 2), warp = field(2203, [32, 4], 2), nap = field(2205, [3, 9], 3), curl = cells(2207, 16, 16, { jitter: 1 })
  const linen = (name, ramp, base = 0.5) => part(name, [0.95, 0.7], (x, y) => {
    const v = 0.5 + (slub(x, y) + warp(x, y) - 1) * 0.7 + (((x + y) % 2) - 0.5) * 0.1
    return [ramp, base - 0.5 + v, v]
  })
  linen('linen_grey', [g2, g3, g4, g5])
  linen('linen_oat', [n3, n4, n5, n5], 0.55)
  linen('linen_sage', [gr2, gr3, gr3, gr4], 0.55)
  linen('linen_blush', [k2, k3, k3, white], 0.5)
  linen('linen_navy', [ink, b1, b1, b2], 0.45)
  linen('linen_white', [g5, g6, white, white], 0.7)
  const wool = (name, ramp, base = 0.5) => part(name, [1, 1], (x, y) => {
    const v = 0.5 + (fine(x, y) - 0.5) * 0.9 + (soft(x, y) - 0.5) * 0.3
    return [ramp, base - 0.5 + v, v]
  })
  wool('wool_mustard', [a1, a2, a3, a3])
  wool('wool_charcoal', [ink, g1, g1, g2], 0.45)
  wool('wool_teal', [t1, t1, t2, t3])
  wool('wool_rust', [r1, a1, a1, a2])
  wool('wool_sage', [gr1, gr2, gr2, gr3])
  // Loops of yarn
  part('wool_oatmeal', [1, 1.6], (x, y) => {
    const { d, gap } = curl(x, y), v = Math.min(1, (gap ?? 1 - d) * 1.6)
    return [[n3, n4, n5, white], 0.3 + v * 0.6, v]
  })
  const velvet = (name, ramp) => part(name, [0.7, 0.3], (x, y) => [ramp, 0.5 + (nap(x, y) - 0.5) * 0.55 + (fine(x, y) - 0.5) * 0.15, nap(x, y)])
  velvet('velvet_teal', [ink, t1, t2, t3])
  velvet('velvet_blush', [k1, k2, k3, k3])
  velvet('velvet_mustard', [a1, a2, a3, a4])
  velvet('velvet_moss', [ink, gr1, gr1, gr2])
  wool('wool_homespun_brown', [n1, n2, n2, n3])
  wool('wool_homespun_green', [ink, gr1, gr1, g2])
  linen('linen_coarse', [n2, n3, g4, n4], 0.5)
  velvet('velvet_crimson', [ink, r1, g1])
  part('metal_pewter', [0.5, 0.15, { metal: 1 }], (x, y) => [[g2, g3, g4], 0.5 + (soft(x, y) - 0.5) * 0.6 + (fine(x, y) - 0.5) * 0.15, 0.5 + (fine(x, y) - 0.5) * 0.4, { metal: 1 }])
  // Checks and a ticking stripe, for a kitchen in pine
  const check = (name, dark, mid) => part(name, [0.95, 0.5], (x, y) => {
    const a = mod(x, 16) < 8, b = mod(y, 16) < 8, v = 0.5 + (slub(x, y) + warp(x, y) - 1) * 0.4
    return [[a && b ? dark : a || b ? mid : white], 0.5, v]
  })
  check('cotton_check_red', r2, r3)
  check('cotton_check_blue', b2, b3)
  part('cotton_ticking', [0.95, 0.5], (x, y) => [[[2, 3, 6].includes(mod(x, 16)) ? b2 : n5], 0.5, 0.5 + (warp(x, y) - 0.5) * 0.4])
  // ---- Rugs
  part('wool_rug_stripe', [1, 1.2], (x, y) => [[[n5, n5, g3, n5, a2, n5, n5, g1][Math.floor(mod(y, 32) / 4)]], 0.5, 0.4 + (fine(x, y) - 0.5) * 0.6 + (mod(y, 2) ? 0.1 : 0)])
  part('wool_rug_diamond', [1, 1.6], (x, y) => {
    const u = Math.abs(mod(x, 32) - 16), v = Math.abs(mod(y, 32) - 16), line = Math.abs(u + v - 16) < 1.5
    return [[line ? g1 : fine(x, y) > 0.6 ? white : n5], 0.5, line ? 0.3 : 0.5 + (fine(x, y) - 0.5) * 0.8]
  })
  part('wool_rug_shag', [1, 2.2], (x, y) => {
    const v = fine(x * 2, y * 2)
    return [[n4, n5, white, white], 0.25 + v * 0.7, v]
  })
  part('wool_rug_check', [1, 1.2], (x, y) => [[(Math.floor(mod(x, 32) / 16) + Math.floor(mod(y, 32) / 16)) % 2 ? g2 : g4], 0.5, 0.4 + (fine(x, y) - 0.5) * 0.6])
  part('wool_rug_border', [1, 1.2], (x, y) => {
    const d = Math.min(mod(x, 64), 63 - mod(x, 64), mod(y, 64), 63 - mod(y, 64))
    return [[d < 3 ? b1 : d < 5 ? n5 : d < 7 ? r2 : (mod(x, 8) === 3 && mod(y, 8) === 3) ? r2 : b2], 0.5, 0.4 + (fine(x, y) - 0.5) * 0.6]
  })
  // Woven cane, as on a chair seat
  part('cane_weave', [0.7, 0.8], (x, y) => {
    const u = mod(x, 8), v = mod(y, 8), over = (Math.floor(x / 8) + Math.floor(y / 8)) % 2, strand = over ? u > 1 && u < 6 : v > 1 && v < 6
    return [[n2, n3, n4, n5], strand ? 0.75 + (fine(x, y) - 0.5) * 0.3 : 0.15, strand ? 0.8 : 0.1]
  })
}
{
  // ---- Quieter things for rooms that are dressed rather than furnished. The palette has no muted colours, so each of these
  // sits part way between a colour and the grey that is as light as it, which the dither mixes, and drifts a little to either
  // side. The sheen changes across the tile as well, which is most of what shows on a plain cloth
  const loop = cells(2311, 20, 20, { jitter: 1 }), nap = field(2313, [3, 9], 3), slub = field(2315, [4, 32], 2), vein = field(2317, 3, 3), cloud = field(2319, 2, 2), crease = cells(2321, 5, 5, { jitter: 1 })
  const satin = (name, ramp, seed, mid, r = 0.32) => {
    const run = field(seed, [3, 40], 2)
    part(name, [r, 0.15, { lift: 0.15 }], (x, y) => [ramp, mid + (run(x, y) - 0.5) * 0.6 + (cloud(x, y) - 0.5) * 0.12, run(x, y), { rough: r + (run(x, y) - 0.5) * 0.4 }])
  }
  satin('wood_walnut_satin', [g1, n1, n2], 2301, 0.4)
  satin('wood_mahogany', [g1, n1, r1], 2303, 0.55)
  satin('wood_oak_limed', [g5, n5, g6], 2305, 0.5, 0.5)
  satin('wood_ebonised', [ink, ink, g1], 2307, 0.55, 0.25)
  const boucle = (name, ramp) => part(name, [1, 1.3], (x, y) => {
    const v = Math.min(1, loop(x, y).gap * 1.5)
    return [ramp, 0.3 + v * 0.4 + (cloud(x, y) - 0.5) * 0.15, v, { rough: 0.8 + v * 0.2 }]
  })
  boucle('wool_boucle_ivory', [g5, n5, white])
  boucle('wool_boucle_stone', [g4, g5, g6])
  const chenille = (name, ramp, mid) => part(name, [0.95, 0.6], (x, y) => [ramp, mid + (nap(x, y) - 0.5) * 0.5 + (fine(x, y) - 0.5) * 0.1, 0.5 + (mod(y, 4) < 2 ? 0.2 : -0.2), { rough: 0.6 + nap(x, y) * 0.4 }])
  chenille('wool_chenille_taupe', [n2, g3, g4], 0.3)
  chenille('wool_chenille_dusk', [b1, g2, g3], 0.38)
  const herringbone = (name, ramp, dark, light) => part(name, [0.95, 0.5], (x, y) => {
    const up = Math.floor(mod(x, 16) / 8) % 2, on = mod(up ? x + y : x - y, 4) < 2
    return [ramp, (on ? dark : light) + (slub(x, y) - 0.5) * 0.3, on ? 0.6 : 0.4]
  })
  herringbone('wool_herringbone_grey', [g3, g4], 0.2, 0.8)
  herringbone('wool_herringbone_camel', [n3, n4, g4], 0.15, 0.72)
  // A figure woven in, which shows mostly as the light goes over it
  const damask = (name, ramp) => part(name, [0.6, 0.35], (x, y) => {
    const u = mod(x, 32) - 16, v = mod(y + (Math.floor(x / 32) % 2) * 16, 32) - 16, leaf = Math.abs(u) / 9 + Math.abs(v) / 14, on = (leaf < 1 && leaf > 0.55) || Math.hypot(u, v) < 3 || (Math.abs(u) < 1 && Math.abs(v) > 11)
    return [ramp, (on ? 0.8 : 0.25) + (slub(x, y) - 0.5) * 0.3, on ? 0.75 : 0.4 + (slub(x, y) - 0.5) * 0.2, { rough: on ? 0.3 : 0.75 }]
  })
  damask('linen_damask_ivory', [n5, white])
  damask('linen_damask_slate', [g2, g3])
  const pile = (name, ramp) => part(name, [0.6, 0.25], (x, y) => [ramp, 0.5 + (nap(x, y) - 0.5) * 0.6 + (fine(x, y) - 0.5) * 0.08, nap(x, y), { rough: 0.3 + nap(x, y) * 0.6 }])
  pile('velvet_plum', [ink, p1, g1])
  pile('velvet_ink', [ink, b1, g1])
  part('leather_cognac', [0.45, 0.5], (x, y) => {
    const line = Math.min(1, crease(x, y).gap * 5)
    return [[n1, a1, n2], 0.55 + (cloud(x, y) - 0.5) * 0.45 + (fine(x, y) - 0.5) * 0.1 - (1 - line) * 0.2, 0.3 + line * 0.5 + (fine(x, y) - 0.5) * 0.3, { rough: 0.35 + (1 - line) * 0.3 + cloud(x, y) * 0.2 }]
  })
  part('marble_honed', [0.3, 0.05], (x, y) => {
    const line = Math.abs(Math.sin(vein(x, y) * 9 + cloud(x, y) * 3))
    return [[g4, g5, g6, white], line < 0.07 ? 0.3 : 0.8 + (cloud(x, y) - 0.5) * 0.4, 0.5, { rough: 0.22 + cloud(x, y) * 0.25 }]
  })
  // One stone of a wall, close up: a wall is built of these and is not painted on
  part('stone_field', [0.9, 0.8], (x, y) => [[g1, g2, g3, g4], 0.5 + (cloud(x, y) - 0.5) * 0.7 + (nap(x, y) - 0.5) * 0.5 + (fine(x, y) - 0.5) * 0.25, nap(x, y)])
  part('stone_field_mossy', [0.95, 0.8], (x, y) => (vein(x, y) > 0.62 ? [[g1, g2, gr1], 0.45 + (vein(x, y) - 0.62) * 3 + (fine(x, y) - 0.5) * 0.4, 0.7] : [[g1, g2, g3], 0.5 + (cloud(x, y) - 0.5) * 0.7 + (nap(x, y) - 0.5) * 0.5, nap(x, y)]))
  part('metal_brass_satin', [0.36, 0.08, { metal: 1 }], (x, y) => [[n2, n3, a3], 0.5 + (slub(y, x) - 0.5) * 0.5 + (cloud(x, y) - 0.5) * 0.12, 0.5, { metal: 1, rough: 0.28 + slub(y, x) * 0.25 }])
}
