// Materials for rooms and furniture: timber and boards, floors, walls, fabrics and synthetics
import { ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { range, mod, clamp, random } from '../pixels.mjs'
import { section, part, field, cells, cracks, tau } from '../texture-lib.mjs'
import { tone, fold, box, up, dome, lattice, center, grain, soft, rough, fine, hair, stamp, hexes } from './common.mjs'

section('timber')
{
  const species = (name, ramp, seed, { lines, warp, strength, base = 0.5, r = 0.6, d = 0.5 } = {}) => {
    const g = grain(seed, lines, warp, strength)
    part(name, [r, d, { lift: 0.2 }], (x, y) => [ramp, base - 0.5 + g(x, y), g(x, y)])
  }
  species('wood_oak', tone.oak, 1001, { lines: 8, warp: 11 })
  species('wood_walnut', tone.brown, 1003, { lines: 5, warp: 13, base: 0.48 })
  species('wood_cherry', tone.cherry, 1005, { lines: 4, warp: 7, base: 0.55, r: 0.45 })
  species('wood_ebony', [ink, ink, g1, n1], 1007, { lines: 9, warp: 6, base: 0.4, r: 0.35 })
  species('wood_maple', [n3, n4, n5, n5], 1009, { lines: 3, warp: 10, strength: 0.7, base: 0.55, r: 0.5 })
  species('wood_hinoki', [n3, n4, n5], 1011, { lines: 12, warp: 2, strength: 0.8, r: 0.65 })
  species('wood_driftwood', [g2, g3, g4, n4], 1013, { lines: 7, warp: 14, strength: 1.3, r: 0.95, d: 1.4 })
  species('wood_lacquer_red', [r1, r2, r3], 1015, { lines: 6, warp: 4, strength: 0.35, base: 0.55, r: 0.14, d: 0.1 })
  species('wood_lacquer_black', [ink, ink, g1, g2], 1017, { lines: 6, warp: 4, strength: 0.4, base: 0.32, r: 0.1, d: 0.1 })
  species('wood_vermilion', [r1, r2, r3, a2], 1019, { lines: 9, warp: 5, strength: 0.6, base: 0.55, r: 0.7, d: 0.6 })
  species('laminate_oak', [n2, n3, n4], 1021, { lines: 5, warp: 8, strength: 0.6, r: 0.28, d: 0 })
  species('laminate_walnut', [n1, n2, n3], 1023, { lines: 5, warp: 10, strength: 0.6, r: 0.28, d: 0 })
  const knots = [[14, 20, 5], [47, 46, 6], [44, 9, 3]], pine = grain(1025, 7, 6, 0.8)
  part('wood_pine', [0.65, 0.5, { lift: 0.2 }], (x, y) => {
    let v = pine(x, y)
    for (const [cx, cy, r] of knots) {
      const d = lattice(x, (y - cy) * 1.4 + cy, 64, 90, cx, cy)
      if (d < r * 2.4) v = d < r ? 0.16 + Math.sin(d * 2) * 0.1 : v * 0.6 + (0.45 + Math.sin(d * 1.8) * 0.2) * 0.4
    }
    return [[n2, n3, n4, n5], v + 0.04, v]
  })
  part('wood_bamboo_panel', [0.4, 1], (x, y) => {
    const i = mod(x, 8), strip = Math.floor(mod(x, 64) / 8), node = mod(y + strip * 23, 64)
    return [tone.sand, node < 2 ? 0.25 : 0.6 + (hair(y, x) - 0.5) * 0.3 + (strip % 3) * 0.08, i === 0 ? 0 : node < 2 ? 1 : dome(i - 4, 5) * 0.8]
  })
  const ply = field(1027, [3, 6], 3)
  part('plywood', [0.8, 0.4, { lift: 0.2 }], (x, y) => [tone.pine, 0.45 + Math.sin(ply(x, y) * 26) * 0.16 + (fine(x, y * 2) - 0.5) * 0.3, ply(x, y)])
  part('plywood_edge', [0.85, 0.6], (x, y) => [tone.mud, Math.floor(y / 4) % 2 ? 0.75 + (hair(x, y) - 0.5) * 0.4 : 0.25 + (fine(x, y) - 0.5) * 0.5, Math.floor(y / 4) % 2 ? 0.8 : 0.3])
  const chip = cells(1029, 14, 18, { jitter: 1 })
  part('chipboard', [0.9, 0.6], (x, y) => [tone.sand, 0.2 + chip(x, y).id * 0.7, chip(x, y).id])
  const cork = cells(1031, 16, 16, { jitter: 1 })
  part('cork', [0.95, 0.8], (x, y) => [tone.mud, cork(x, y).id > 0.86 ? 0.05 : 0.45 + cork(x, y).id * 0.35 + (fine(x, y) - 0.5) * 0.4, cork(x, y).id > 0.86 ? 0 : 0.8])
  // One beam to a tile, running across, with chamfered edges and checks in the wood
  const old = grain(1033, 5, 8, 1.3), split = cracks(1035, 2, 5, 0.04)
  const beam = (name, ramp, r) => part(name, [r, 3, { fit: 'strip' }], (x, y) => {
    const e = Math.min(y, 63 - y), shake = split(x, y * 2)
    return [ramp, 0.1 + old(x, y) * 0.85 - shake * 0.3, up(e + 1, 5) * 0.8 + old(x, y) * 0.2 - shake * 0.25]
  })
  beam('wood_beam', tone.oak, 0.85)
  beam('wood_beam_dark', tone.brown, 0.8)
  part('wood_beam_banded', [0.8, 3, { fit: 'strip' }], (x, y) => {
    const e = up(Math.min(y, 63 - y) + 1, 5), i = box(mod(x, 32), 1, 11, 0, 20, 63)
    if (i > 0) return lattice(x, y, 32, 16, 15.5, 8) < 2.4 ? [tone.iron, 0.8, 1.3, { metal: 1, rough: 0.4 }] : [tone.iron, 0.45 + (rough(x, y) - 0.5) * 0.4, e * 0.8 + 0.25, { metal: 1, rough: 0.5 }]
    return [tone.brown, 0.1 + old(x, y) * 0.85, e * 0.8 + old(x, y) * 0.15]
  })
}

section('floor')
{
  const check = (x, y, n) => (Math.floor(x / n) + Math.floor(y / n)) % 2
  const vein = (x, y, k = 1) => Math.exp(-Math.abs(Math.sin((x + y * k) * tau + (soft(x, y) - 0.5) * 11)) * 6)
  part('lino_check', [0.35, 0.2], (x, y) => [check(x, y, 16) ? tone.black : tone.white, (check(x, y, 16) ? 0.35 : 0.8) + (fine(x, y) - 0.5) * 0.3, fold(x, 16) && fold(y, 16) ? 1 : 0.4])
  const fleck = cells(1041, 18, 18, { jitter: 1 })
  part('lino_speckled', [0.45, 0.1, { lift: 0 }], (x, y) => {
    const c = fleck(x, y)
    return c.d < 0.34 && c.id > 0.45 ? [[[gr2], [g5], [n4]][Math.floor(c.id * 30) % 3], 0, 0.5] : [[gr3, n4, gr4], 0.2 + soft(x, y) * 0.3, 0.5]
  })
  part('vinyl_tile', [0.3, 0.4], (x, y) => [tone.cream, 0.5 + (soft(x, y) - 0.5) * 0.6 + (check(x, y, 32) ? 0.12 : -0.05) + (fine(x, y) > 0.68 ? -0.3 : 0), fold(x, 32) && fold(y, 32) ? 1 : 0])
  part('vinyl_plank', [0.4, 0.4, { lift: 0.3 }], (x, y) => {
    const row = Math.floor(y / 16), gap = mod(y, 16) === 15 || mod(x + row * 23, 64) === 0
    return [[g2, g3, n4, g5], gap ? 0.05 : 0.2 + hair(x, y * 2 + row * 9) * 0.65 + (row % 3) * 0.06, gap ? 0 : 1]
  })
  part('marble_checker', [0.1, 0.1, { lift: 0.2 }], (x, y) => {
    const dark = check(x, y, 32)
    return [dark ? [ink, g1, g2, g4] : [g4, g5, g6, white], dark ? 0.2 + vein(x, y) * 0.8 : 0.95 - vein(y, x) * 0.75, fold(x, 32) && fold(y, 32) ? 1 : 0.2]
  })
  part('marble_inlay', [0.1, 0.1, { lift: 0.1 }], (x, y) => {
    const d = center(x, y), a = Math.atan2(y - 31.5, x - 31.5), star = d < 12 + Math.abs(mod(a / Math.PI * 4 + 0.5, 1) - 0.5) * -14 + 13
    if (Math.abs(d - 29) < 1) return [tone.gold, 0.6, 0.6, { metal: 1, rough: 0.2 }]
    if (d > 29) return [[r1, r2, n2, r3], 0.35 + vein(x, y) * 0.6, 0.5]
    return star ? [[ink, g1, g2, g4], 0.25 + vein(x, y) * 0.6, 0.5] : [[n3, n4, n5, white], 0.75 - vein(y, x) * 0.6, 0.5]
  })
  part('parquet_herringbone', [0.25, 0.4, { lift: 0.3 }], (x, y) => {
    // Blocks of 8 by 32 that meet at right angles
    const k = mod(Math.floor(x / 8) - Math.floor(y / 8), 8), flat = k < 4, i = flat ? mod(x - Math.floor(y / 8) * 8, 64) : mod(y - Math.floor(x / 8) * 8 - 8, 64), j = flat ? mod(y, 8) : mod(x, 8)
    const edge = j === 7 || mod(i, 32) === 0, g = flat ? hair(x, y * 2) : hair(y, x * 2)
    return [flat ? [n1, n2, n3] : [n1, n2, n3, n4], edge ? 0.05 : 0.2 + g * 0.7, edge ? 0 : 1]
  })
  part('tile_hexagon', [0.15, 0.8], (x, y) => {
    const { id, gap } = hexes(x, y), dark = id % 4 === 1
    return gap < 1.8 ? [[g3, g4], 0.4, 0, { rough: 0.85 }] : [dark ? tone.black : tone.white, dark ? 0.5 : 0.8, up(gap, 4)]
  })
  part('tile_encaustic', [0.4, 0.4, { lift: 0.2 }], (x, y) => {
    const u = fold(x, 32), v = fold(y, 32), d = Math.hypot(15.5 - u, 15.5 - v), c = Math.hypot(u, v)
    if (!u || !v) return [[g3], 0, 0]
    const ramp = c < 7 ? [r1, r2] : c < 9 ? [n5] : d < 4 ? [a2, a3] : Math.abs(u - v) < 2 ? [b2, b3] : d < 9 ? [n4, n5] : d < 11 ? [b2, b3] : [n4, n5]
    return [ramp, 0.3 + rough(x, y) * 0.6, 1]
  })
  const tess = cells(1043, 16, 16, { jitter: 0.25 })
  part('mosaic_roman', [0.6, 0.6], (x, y) => {
    const c = tess(x, y), wave = Math.abs(mod(y, 32) - 16 - Math.sin(x * tau * 2) * 6), ramp = c.gap < 0.16 ? [n2, n3] : wave < 3 ? [b2, b3] : wave < 5.5 ? [r1, r2] : wave < 7.5 ? [a2, a3] : [n4, n5, white]
    return [ramp, 0.25 + c.id * 0.6, c.gap < 0.16 ? 0 : 0.7 + c.id * 0.3]
  })
  const chips = cells(1045, 13, 13, { jitter: 1 })
  part('terrazzo', [0.18, 0.05, { lift: 0 }], (x, y) => {
    const c = chips(x, y)
    return c.gap > 0.28 && c.d < 0.5 ? [[[g2, g3], [a1, n2], [n4], [g4], [gr2]][Math.floor(c.id * 5)], 0.5, 0.5] : [[g5, g6, white], 0.4 + fine(x, y) * 0.4, 0.5]
  })
  part('tatami', [0.9, 0.8], (x, y) => {
    const j = mod(y, 4), over = mod(Math.floor(x / 8) + Math.floor(y / 4), 2)
    return [[gr2, n3, n4, n5], 0.5 + (hair(x, y * 3) - 0.5) * 0.4 + (over ? 0.08 : -0.05), dome(j - 1.5, 2.4) * 0.8 + (mod(x, 16) === 0 ? -0.3 : 0)]
  })
  part('tatami_edge', [0.85, 1, { fit: 'strip' }], (x, y) => {
    if (y > 15 && y < 48) return [tone.deepGreen, lattice(x, y, 16, 16, 8, 8) < 4 && lattice(x, y, 16, 16, 8, 8) > 1.6 ? 0.95 : 0.4 + ((x + y) % 2) * 0.12, 1]
    return [[gr2, n3, n4, n5], 0.5 + (hair(x, y * 3) - 0.5) * 0.4, dome(mod(y, 4) - 1.5, 2.4) * 0.5]
  })
  part('carpet_office', [1, 1], (x, y) => [check(x, y, 32) ? [ink, b2, g2] : [ink, g1, g2], 0.35 + fine(check(x, y, 32) ? y : x, x + y * 3) * 0.5, fine(x * 3, y * 3)])
  // A rug to lay once over a face
  part('carpet_ornate', [1, 1, { fit: 'face' }], (x, y) => {
    const e = Math.min(x, y, 63 - x, 63 - y), u = Math.abs(x - 31.5), v = Math.abs(y - 31.5), m = u / 18 + v / 24, n = fine(x * 3, y * 3), bud = lattice(x + y, x - y, 12) < 2.6
    const ramp = e < 2 ? [n3, n4] : e < 10 ? (e === 2 || e === 9 ? [a2, a3] : lattice(x, y, 8, 8, 5.5, 5.5) < 2.4 ? [n4, n5] : [ink, b2]) : m < 0.35 ? [a2, a3] : m < 0.5 ? [ink, b2] : m < 0.85 ? (bud ? [n4, n5] : [b2, b3]) : m < 0.95 ? [a2, a3] : bud ? [a1, a2] : [r1, r2]
    return [ramp, 0.2 + n * 0.8, 0.4 + n * 0.4]
  })
  part('rubber_studs', [0.8, 1.4], (x, y) => [tone.black, 0.4 + (fine(x, y) - 0.5) * 0.25, dome(lattice(x, y, 16, 16, 8, 8), 6) > 0.4 ? 1 : 0])
}

section('wall')
{
  const damask = (x, y) => {
    // Two stacked motifs, the second half a tile over and down
    const leaf = (u, v) => {
      const w = Math.abs(u), k = v / 15
      return w < 5.5 * Math.cos(k * 1.45) * (1 + 0.35 * Math.sin(k * 7)) || Math.abs(Math.hypot(w - 8, v - 3) - 5) < 1.1 || (w < 2 && Math.abs(v) < 17)
    }
    return leaf(mod(x, 32) - 15.5, mod(y, 64) - 15.5) || leaf(mod(x + 16, 32) - 15.5, mod(y + 32, 64) - 15.5)
  }
  const paper = (name, ground, mark, hit, r = 0.8) => part(name, [r, 0.2, { lift: 0.3 }], (x, y) => [hit(x, y) ? mark : ground, 0.5 + (fine(x, y) - 0.5) * 0.35, hit(x, y) ? 1 : 0.3])
  paper('wallpaper_damask_red', [r1, r1, r2], [r2, a1], damask)
  paper('wallpaper_damask_green', [gr1, gr1, gr2], [gr2, gr3], damask)
  paper('wallpaper_damask_gold', [n3, n4], [a2, a3], damask, 0.6)
  part('wallpaper_stripe', [0.8, 0.1, { lift: 0.1 }], x => {
    const i = mod(x, 16)
    return [i < 7 ? [b5, b6] : i === 8 || i === 14 ? [a3] : [g6, white], 0.6, 0.5]
  })
  const rose = stamp(['..rr....', '.rRRr...', 'rRwwRr.g', 'rRwRRrgG', '.rRRrgG.', '..rrgG..', '.gGg....', 'gG..g...'])
  const floral = { r: [k1, k2], R: [k2], w: [k3, white], g: [gr3], G: [gr2, gr3] }
  part('wallpaper_floral', [0.85, 0.1, { lift: 0 }], (x, y) => {
    const row = Math.floor(y / 16), hit = rose(mod(x + (row % 2) * 8, 16) - 4, mod(y, 16) - 4)
    return hit ? [floral[hit], 0.6, 0.5] : [[n5, n5, white], 0.4 + fine(x, y) * 0.4, 0.5]
  })
  part('wallpaper_retro', [0.75, 0.1, { lift: 0 }], (x, y) => {
    const row = Math.floor(y / 32), d = Math.hypot(mod(x + row * 16, 32) - 15.5, (mod(y, 32) - 15.5) * 0.95)
    return [d < 5 ? [n5] : d < 9 ? [a3] : d < 13 ? [a2] : d < 15.5 ? [a1] : [n1], 0.5, 0.5]
  })
  part('wallpaper_space', [0.85, 0.05, { lift: 0 }], (x, y) => {
    const planet = lattice(x, y, 64, 64, 16, 18), ring = Math.abs(Math.hypot((x - 46), (y - 46) * 3) - 11) < 1.2, body = lattice(x, y, 64, 64, 46, 46) < 6
    if (planet < 7) return [[r2, a2, a3], 0.8 - (x - 10 + y - 12) * 0.05, 0.5]
    if (ring || body) return [body && !ring ? [p2, p3] : [a4], 0.7 - (x + y - 92) * 0.05, 0.5]
    return [[14, 70, 203, 377, 530, 661, 890].some(k => mod(x * 7 + y * 29, 997) === k) ? [a4, white] : [ink, b2, b2], 0.4 + soft(x, y) * 0.3, 0.5]
  })
  const panel = (name, ramp, r, seed) => {
    const g = grain(seed, 6, 7, 0.8)
    part(name, [r, 2, { fit: 'strip' }], (x, y) => {
      // Cap rail, sunk panel with a raised field, skirting
      const inner = box(mod(x, 32), y, 4, 14, 27, 50), v = g(y, x)
      const h = y < 4 ? 1 : y < 7 ? 0.8 : y > 56 ? 1 : y > 53 ? 0.8 : inner > 0 ? (inner < 3 ? 0.55 - inner * 0.15 : 0.1 + up(inner - 3, 4) * 0.45) : 0.6
      return [ramp, 0.12 + v * 0.8, h]
    })
  }
  panel('panel_oak', tone.oak, 0.55, 1051)
  panel('panel_walnut', tone.brown, 0.4, 1053)
  panel('panel_white', tone.pale, 0.5, 1055)
  part('panel_beadboard', [0.5, 1], (x, y) => [tone.white, 0.6 + (fine(x, y) - 0.5) * 0.15, mod(x, 8) === 0 ? 0 : mod(x, 8) === 1 || mod(x, 8) === 7 ? 0.7 : mod(x, 8) === 2 ? 0.5 : 1])
  const flaked = (x, y) => soft(x, y) * 0.7 + rough(x, y) * 0.3
  part('paint_white', [0.55, 0.3], (x, y) => [[g5, g6, white], 0.65 + (fine(x, y) - 0.5) * 0.4, fine(x, y)])
  part('paint_peeling', [0.6, 1.2], (x, y) => (flaked(x, y) > 0.54 ? [tone.stone, 0.35 + rough(x, y) * 0.5, 0.1 + rough(x, y) * 0.2, { rough: 0.95 }] : [[gr2, gr3, gr4], 0.6, flaked(x, y) > 0.51 ? 1 : 0.8]))
  part('paint_two_tone', [0.4, 0.3, { fit: 'strip' }], (x, y) => [y < 30 ? [g5, g6, white] : y < 33 ? [ink, g1] : [gr1, gr2, gr3], 0.55 + (fine(x, y) - 0.5) * 0.4, y >= 30 && y < 33 ? 1 : fine(x, y) * 0.4])
  const lines = cracks(1057, 2, 3, 0.03)
  part('plaster_cracked', [0.92, 1], (x, y) => {
    const bare = soft(y, x) > 0.66
    return bare ? [tone.mud, 0.3 + rough(x, y) * 0.6, rough(x, y) * 0.3] : [tone.cream, 0.68 + (rough(x, y) - 0.5) * 0.3 - lines(x, y) * 0.5, 1 - lines(x, y) * 0.5]
  })
  part('tile_metro', [0.1, 1], (x, y) => {
    const row = Math.floor(y / 8), i = mod(x + row * 8, 16), e = Math.min(i, 14 - i, mod(y, 8), 6 - mod(y, 8))
    return e < 0 ? [[g3, g4], 0.5, 0, { rough: 0.9 }] : [tone.white, 0.72, up(e + 1, 2.5)]
  })
  part('timber_frame', [0.9, 1.6], (x, y) => {
    const post = x < 8 || y < 8, brace = Math.abs(x - y) < 5, wood = post || brace
    return wood ? [tone.brown, 0.2 + (x < 8 ? hair(y, x * 2) : hair(x, y * 2)) * 0.6, 1, { rough: 0.8 }] : [tone.cream, 0.65 + (rough(x, y) - 0.5) * 0.5, 0.2 + rough(x, y) * 0.2]
  })
  part('shoji', [0.8, 1.4, { alpha: 'blend', glow: 0.25 }], (x, y) => {
    const bar = mod(x, 32) < 3 || mod(y, 16) < 2
    return bar ? [tone.oak, 0.35 + (hair(x, y) - 0.5) * 0.4, 1, { rough: 0.6 }] : [[n5, n5, white], 0.5 + hair(y, x) * 0.5, 0.2, { alpha: 0.85, glow: n3 }]
  })
  part('acoustic_panel', [0.95, 1.6], (x, y) => [tone.iron, 0.4 + (fine(x, y) - 0.5) * 0.3, (Math.floor(x / 32) + Math.floor(y / 32)) % 2 ? mod(x, 8) / 8 : mod(y, 8) / 8])
  const pit = cells(1059, 12, 12, { jitter: 1 })
  part('ceiling_tile', [0.95, 1], (x, y) => (x < 2 || y < 2 ? [tone.white, 0.8, 1, { rough: 0.5 }] : [[g3, g5, g6, white], pit(x, y).d < 0.22 ? 0.15 : 0.75, pit(x, y).d < 0.22 ? 0 : 0.6]))
  part('ceiling_coffered', [0.6, 5], (x, y) => {
    const e = Math.min(fold(x, 64), fold(y, 64)), d = center(x, y)
    if (d < 9) return [tone.gold, 0.5 + Math.cos(Math.atan2(y - 31.5, x - 31.5) * 8) * 0.2, 0.2 + dome(d, 9) * 0.25, { metal: 1, rough: 0.3 }]
    return e > 8 && e < 11 ? [tone.gold, 0.6, 0.6, { metal: 1, rough: 0.3 }] : [tone.cream, 0.55 + (fine(x, y) - 0.5) * 0.15, e < 8 ? 1 : e < 17 ? 0.6 - Math.floor((e - 11) / 3) * 0.2 : 0.05]
  })
  part('concrete_board', [0.8, 0.8], (x, y) => {
    const bolt = lattice(x, y, 32, 32, 16, 16), seam = y === 63 || x === 63
    return [tone.stone, seam ? 0.1 : bolt < 2.5 ? 0.15 : 0.5 + (soft(x, y) - 0.5) * 0.7 + (fine(x, y) - 0.5) * 0.2, seam || bolt < 2.5 ? 0 : 1]
  })
}

section('fabric')
{
  const nap = field(1061, [6, 10], 3)
  const velvet = (name, ramp) => part(name, [0.85, 1], (x, y) => [ramp, 0.25 + nap(x, y) * 0.75 + (fine(x, y) - 0.5) * 0.15, nap(x, y)])
  velvet('velvet_red', [r1, r1, r2, r3])
  velvet('velvet_green', [ink, gr1, gr2, gr3])
  velvet('velvet_blue', [ink, b1, b2, b3])
  const tuft = (name, ramp, r) => part(name, [r, 5], (x, y) => {
    // Buttons on a diamond net with a pleat along each side
    const button = Math.min(lattice(x, y, 32, 32, 0, 0), lattice(x, y, 32, 32, 16, 16)), pleat = Math.min(fold(x + y, 32), fold(x - y, 32))
    return button < 2.2 ? [ramp, 0.75, 0.15] : [ramp, 0.42 + (fine(x, y) - 0.5) * 0.15, Math.min(up(button, 12), 0.35 + up(pleat + 1, 11) * 0.65)]
  })
  tuft('cushion_leather', [ink, n1, a1, n2, n3], 0.35)
  tuft('cushion_red', [r1, r1, r2, r3], 0.8)
  tuft('cushion_green', [ink, gr1, gr1, gr2, gr3], 0.35)
  tuft('cushion_velvet_blue', [ink, b1, b2, b3], 0.85)
  // Box cushions and bedding: soft in the middle, piped along the edge
  const plump = (x, y, w = 10) => up(Math.min(x, 63 - x) + 1, w) ** 0.6 * up(Math.min(y, 63 - y) + 1, w) ** 0.6
  const folds = field(1063, [3, 5], 3)
  part('pillow_linen', [0.9, 5, { fit: 'face' }], (x, y) => [tone.white, 0.62 + (folds(x, y) - 0.5) * 0.4 + ((x + y) % 2) * 0.04, plump(x, y, 18) + (folds(x, y) - 0.5) * 0.3])
  part('duvet_white', [0.9, 4], (x, y) => [[b5, g5, g6, white], 0.6 + (folds(x, y) - 0.5) * 0.4, 0.4 + folds(x, y) * 0.6 - (fold(x, 32) < 1 || fold(y, 32) < 1 ? 0.25 : 0)])
  part('duvet_blue', [0.9, 4], (x, y) => [[b2, b3, b4, b5], (Math.floor(x / 8) % 4 === 1 ? 0.75 : 0.4) + (folds(x, y) - 0.5) * 0.4, 0.4 + folds(x, y) * 0.6 - (fold(x, 32) < 1 || fold(y, 32) < 1 ? 0.2 : 0)])
  part('mattress_ticking', [0.92, 2], (x, y) => [mod(x, 16) === 4 || mod(x, 16) === 6 || mod(x, 16) === 11 ? [b2, b3] : [n5, g6, white], 0.55, 1 - (lattice(x, y, 32, 32, 16, 16) < 8 ? 1 - lattice(x, y, 32, 32, 16, 16) / 8 : 0)])
  const patches = [[r2, r3], [b3, b4], [n4, n5], [gr2, gr3], [a2, a3], [k1, k2]]
  part('quilt_patchwork', [0.92, 2], (x, y) => {
    const i = Math.floor(x / 16), j = Math.floor(y / 16), k = (i * 7 + j * 5 + i * j) % 6, e = Math.min(fold(x, 16), fold(y, 16)), mark = k % 3 === 0 ? (x + y) % 8 < 3 : k % 3 === 1 ? lattice(x, y, 8, 8, 4, 4) < 1.8 : false
    return [patches[k], mark ? 0.95 : 0.3 + (fine(x, y) - 0.5) * 0.3, up(e + 1, 5)]
  })
  part('gingham_red', [0.95, 0.3, { lift: 0.2 }], (x, y) => {
    const k = (mod(x, 16) < 8 ? 1 : 0) + (mod(y, 16) < 8 ? 1 : 0)
    return [[white, r3, r2], k / 2 * 0.98, (x + y) % 2]
  })
  part('brocade_gold', [0.5, 0.6], (x, y) => {
    const row = Math.floor(y / 32), u = mod(x + row * 16, 32) - 15.5, v = mod(y, 32) - 15.5, d = Math.hypot(u, v), a = Math.atan2(v, u), hit = d < 6 + Math.cos(a * 8) * 4 || Math.abs(d - 13.5) < 1
    return hit ? [tone.gold, 0.5 + ((x + y) % 2) * 0.15, 1, { metal: 0.6, rough: 0.4 }] : [[p1, r1, r1], 0.4 + (x % 2) * 0.2, 0.3]
  })
  part('silk', [0.3, 0.8], (x, y) => [[p1, p2, p3, p4], 0.2 + folds(y, x) * 0.7, folds(y, x)])
  part('felt_green', [1, 0.3], (x, y) => [[gr1, gr2, gr2], 0.5 + (fine(x, y) - 0.5) * 0.7, fine(x, y)])
  part('knit', [1, 1.6], (x, y) => {
    const i = mod(x, 8), j = mod(y + Math.abs(i - 3.5) * 1.2, 8)
    return [[r1, r2, r3, n5], (Math.floor(y / 8) % 4 === 1 ? 0.95 : 0.42) + (fine(x, y) - 0.5) * 0.2, dome(Math.abs(i - 3.5) - 1.8, 2.4) * 0.8 * up(j, 2)]
  })
  part('towel', [1, 1], (x, y) => [[b4, b5, b6], y > 47 && y < 56 ? 0.9 : 0.4 + (fine(x * 2, y * 2) - 0.5) * 0.7, y > 47 && y < 56 ? 0.1 : fine(x * 2, y * 2)])
  const drape = (name, ramp) => part(name, [0.85, 6, { fit: 'strip' }], (x, y) => {
    const s = 0.5 + Math.sin(x * tau * 4 + Math.sin(x * tau) * 1.2 + (soft(x, 3) - 0.5) * 2) * 0.5
    return [ramp, 0.3 + (fine(x, y) - 0.5) * 0.12 + s * 0.22, s]
  })
  drape('curtain_red', [r1, r1, r2, r3])
  drape('curtain_cream', [n3, n4, n5, white])
  drape('curtain_green', [ink, gr1, gr2, gr3])
  part('velcro_hook', [0.9, 1.4], (x, y) => [tone.black, mod(x, 4) < 2 && mod(y, 4) < 2 ? 0.8 : 0.2, mod(x, 4) < 2 && mod(y, 4) < 2 ? 1 : 0])
  const loop = field(1065, 20, 2)
  part('velcro_loop', [1, 1.4], (x, y) => [tone.iron, 0.1 + Math.abs(loop(x, y) - 0.5) * 3.2, Math.abs(loop(x, y) - 0.5) * 2])
  part('rope_coil', [0.95, 3], (x, y) => [tone.oak, 0.35 + (mod(x + y * 2, 8) < 4 ? 0.28 : 0), dome(mod(y, 8) - 3.5, 4.3)])
  part('noren_indigo', [0.95, 0.3, { lift: 0.2 }], (x, y) => {
    const d = center(x, y), hit = Math.abs(d - 18) < 2.5 || (d < 12 && Math.abs(x - 31.5) < 2) || (d < 12 && Math.abs(y - 31.5) < 2)
    return hit ? [[g5, g6, white], 0.7, 0.5] : [[ink, b1, b1, b2], 0.45 + ((x + y) % 2) * 0.1 + (soft(x, y) - 0.5) * 0.4, (x + y) % 2]
  })
  part('seigaiha', [0.7, 0.3, { lift: 0.2 }], (x, y) => {
    // Overlapping waves, nearest row on top
    for (const k of [2, 1, 0]) {
      const row = Math.floor(y / 8) + k, cy = row * 8 + 8, d = Math.hypot(mod(x + (mod(row, 2) ? 0 : 8), 16) - 7.5, y - cy)
      if (d < 8.4 && y <= cy) return [Math.floor(d / 2) % 2 ? [b1, b2] : [g6, white], 0.5, 0.5]
    }
    return [[b2], 0, 0.5]
  })
}

section('synthetic')
{
  const plastic = (name, ramp, base = 0.5) => part(name, [0.32, 0.15, { lift: 0.3 }], (x, y) => [ramp, base + (soft(x, y) - 0.5) * 0.25, fine(x, y)])
  plastic('plastic_white', [g4, g5, g6, white], 0.75)
  plastic('plastic_beige', [n3, n4, n4, n5], 0.6)
  plastic('plastic_grey', [g2, g3, g3, g4])
  plastic('plastic_black', [ink, ink, g1, g2], 0.35)
  plastic('plastic_red', [r1, r2, r2, r3])
  plastic('plastic_yellow', [a2, a3, a3, a4])
  plastic('plastic_blue', [b2, b3, b3, b4])
  plastic('plastic_green', [gr1, gr2, gr2, gr3])
  part('plastic_ribbed', [0.4, 1.6], (x, y) => [tone.steel, 0.45 + (fine(x, y) - 0.5) * 0.1, dome(mod(y, 8) - 3, 3.6)])
  part('plastic_clear', [0.12, 0.2, { alpha: 'blend' }], (x, y) => [[b5, b6, white], 0.5 + soft(x, y) * 0.5, soft(x, y), { alpha: 0.22 + soft(x, y) * 0.16 }])
  part('bubble_wrap', [0.12, 3, { alpha: 'blend' }], (x, y) => {
    const d = Math.min(lattice(x, y, 16, 16, 0, 0), lattice(x, y, 16, 16, 8, 8))
    return [[b4, b5, b6, white], 0.55, dome(d, 5), { alpha: d < 5 ? 0.35 + (d > 3.6 ? 0.3 : 0) : 0.15 }]
  })
  part('rubber', [0.92, 0.3], (x, y) => [tone.black, 0.35 + (fine(x, y) - 0.5) * 0.4, fine(x, y)])
  const open = cells(1071, 14, 14, { jitter: 1 })
  part('foam_sponge', [1, 2], (x, y) => [[a2, a3, a4], open(x, y).d < 0.3 ? 0.1 : 0.6 + (fine(x, y) - 0.5) * 0.4, up(open(x, y).d, 0.5)])
  const bead = cells(1073, 14, 14, { jitter: 0.6 })
  part('polystyrene', [0.9, 0.8], (x, y) => [[g5, g6, white], 0.6 + (bead(x, y).id - 0.5) * 0.3, up(bead(x, y).gap, 0.5)])
  part('bakelite', [0.16, 0.1, { lift: 0.1 }], (x, y) => [[ink, n1, a1, n1], 0.2 + soft(x, y) * 0.7, 0.5])
  part('carbon_fibre', [0.2, 0.4], (x, y) => {
    const over = mod(Math.floor(x / 4) + Math.floor(y / 4), 4) < 2
    return [[ink, ink, g1, g2], over ? 0.3 + mod(x, 4) * 0.14 : 0.2 + mod(y, 4) * 0.08, over ? 1 : 0]
  })
  part('tarpaulin', [0.4, 1.4], (x, y) => (lattice(x, y, 64, 64, 8, 8) < 4 ? [tone.steel, 0.7, lattice(x, y, 64, 64, 8, 8) < 2 ? 0 : 1, { metal: 1, rough: 0.35 }] : [[b2, b2, b3, b4], 0.35 + ((x + y) % 4 < 2 ? 0.08 : 0) + soft(x + y, y) * 0.3, soft(x + y, y)]))
  const gloss = (name, ramp, base) => part(name, [0.1, 0.1, { lift: 0.2 }], (x, y) => [ramp, base + (soft(x, y) - 0.5) * 0.3, 0.5])
  gloss('porcelain', [g5, g6, white, white], 0.75)
  gloss('enamel_white', [g4, g6, white], 0.75)
  gloss('ceramic_blue', [b1, b2, b3, b4], 0.45)
  gloss('ceramic_celadon', [gr3, gr4, g5, white], 0.45)
  part('enamel_chipped', [0.14, 0.4], (x, y) => (rough(x, y) * 0.5 + soft(x, y) * 0.5 > 0.62 ? [[ink, n1, a1], 0.4 + fine(x, y) * 0.5, 0, { rough: 0.9 }] : [[g5, g6, white], 0.75, 1]))
  part('wax', [0.4, 0.8, { glow: 0.15 }], (x, y) => [[n4, n5, white], 0.45 + soft(y, x) * 0.4, soft(y, x), { glow: a1 }])
  part('paper', [0.95, 0.1, { lift: 0.2 }], (x, y) => [[n4, n5, white], 0.6 + (fine(x, y) - 0.5) * 0.4, fine(x, y)])
  part('cardboard', [0.95, 0.4], (x, y) => [[n2, n3, n3], 0.5 + (fine(x, y) - 0.5) * 0.5 + (mod(y, 4) === 0 ? -0.1 : 0), mod(y, 4) === 0 ? 0.4 : 0.8])
  part('sticky_notes', [0.95, 0.5], (x, y) => {
    const i = Math.floor(x / 32), j = Math.floor(y / 32), e = box(mod(x, 32), mod(y, 32), 3, 3 + i, 27, 27 + i), q = random(i * 7 + j * 3 + 2)(), note = [[a3, a4], [k2, k3], [gr3, gr4], [b4, b5]][(i + j * 2) % 4]
    if (e <= 0) return [tone.oak, 0.4 + fine(x, y) * 0.5, 0]
    return [note, e > 3 && mod(y, 5) === 0 && mod(x, 32) < 14 + q * 12 ? 0 : 0.75, 0.6 + mod(y, 32) / 80]
  })
}
