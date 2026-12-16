// Parts of great buildings: palace and church interiors, Kyoto temples and the ruins of Assyria
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, n1, n2, n3, n4, n5, k2, k3 } from '../lib.mjs'
import { range, mod, clamp, random } from '../pixels.mjs'
import { section, part, cells, cracks, field, tau } from '../texture-lib.mjs'
import { tone, fold, box, up, dome, lattice, center, grain, soft, rough, fine, hair } from './common.mjs'

const [t1, t2, t3, t4] = ramps.teal, face = { fit: 'face' }, strip = { fit: 'strip' }, TAU = Math.PI * 2
const gilt = (h, t = 0.55) => [tone.gold, t, h, { metal: 1, rough: 0.25 }]
const vein = (x, y, seed = 0) => Math.exp(-Math.abs(Math.sin((x + y) * tau + (soft(x + seed, y) - 0.5) * 12)) * 7)

section('palace')
{
  const marble = (name, ramp, base, k) => part(name, [0.1, 0, { lift: 0 }], (x, y) => [ramp, base + (soft(y, x) - 0.5) * 0.5 + vein(x, y, 9) * k, 0.5])
  marble('marble_green', [ink, gr1, gr1, gr2, gr4], 0.35, 0.6)
  marble('marble_red', [r1, r1, r2, n3, n5], 0.3, 0.7)
  marble('marble_rose', [k2, k3, n5, white], 0.6, -0.5)
  marble('marble_gold', [n2, n3, n4, n5], 0.65, -0.6)
  part('column_fluted', [0.3, 3], (x, y) => [[g3, g4, g5, g6, white], 0.68 - vein(x, y) * 0.25, 1 - dome(mod(x, 8) - 3.5, 3.6) * 0.9])
  part('column_base', [0.3, 5, strip], (x, y) => {
    const h = y < 10 ? 0.35 : y < 24 ? 0.45 + dome(y - 17, 7.5) * 0.45 : y < 28 ? 0.35 : y < 46 ? 0.5 + dome(y - 37, 9.5) * 0.5 : 0.9
    return [[g3, g4, g5, g6, white], 0.62 - vein(x, y) * 0.2 + (y === 45 || y === 27 || y === 10 ? -0.3 : 0), h]
  })
  // A capital to wrap round the top of a column: leaves below, scrolls above
  part('column_capital', [0.35, 6, strip], (x, y) => {
    if (y < 8) return [[g4, g5, g6, white], 0.65, 1]
    const u = mod(x, 16) - 7.5, v = mod(x + 8, 16) - 7.5, curl = Math.hypot(Math.abs(u) - 4, y - 17)
    if (y < 26) return curl < 6 ? gilt(0.7 + Math.sin(curl * 2.2) * 0.2) : [[g3, g4, g5, g6], 0.4, 0.2]
    const leaf = (w, top) => (y > top && Math.abs(w) < 7 * Math.sqrt(clamp((y - top) / 18, 0, 1)) ? 0.5 + dome(w, 8) * 0.4 - (Math.abs(w) < 1 ? 0.2 : 0) - (mod(y + Math.abs(w), 5) < 1 ? 0.15 : 0) : 0)
    const h = Math.max(leaf(u, 26) * 0.8, leaf(v, 38) * 1.1)
    return [[g3, g4, g5, g6, white], h ? 0.55 : 0.2, h]
  })
  part('gilded_panel', [0.25, 3, { ...face, metal: 1 }], (x, y) => {
    const e = Math.min(x, y, 63 - x, 63 - y), u = Math.abs(x - 31.5), v = Math.abs(y - 31.5), curl = Math.sin(Math.hypot(u - 12, v - 12) * 1.1 + Math.atan2(v - 12, u - 12) * 2)
    if (e < 8) return gilt(0.5 + dome(e - 4, 4.5) * 0.5)
    return curl > 0.35 && Math.hypot(u, v) < 24 ? gilt(0.85) : [[g5, g6, white], 0.65, 0.2, { metal: 0, rough: 0.5 }]
  })
  part('gold_leaf', [0.2, 0.2, { metal: 1 }], (x, y) => [tone.gold, (mod(x, 32) === 0 || mod(y, 32) === 0 ? 0.3 : 0.5) + (rough(x, y) - 0.5) * 0.5, rough(x, y)])
  const sky = (x, y) => [[b3, b4, b5, b6, white], clamp(soft(x, y) * 2 - 0.5, 0, 1)]
  part('fresco_sky', [0.9, 0.3], (x, y) => [...(soft(x, y) > 0.62 ? [[k3, n5, white], (soft(x, y) - 0.6) * 6] : sky(x, y)), rough(x, y)])
  part('fresco_figures', [0.9, 0.3, face], (x, y) => {
    for (const [cx, cy, robe] of [[16, 26, [r1, r2, r3]], [33, 20, [b1, b2, b3]], [48, 27, [a1, a2, a3]]]) {
      const d = center(x, y, cx, cy)
      if (d < 3.6) return [[n2, n3, n4], 0.7, 0.5]
      if (Math.abs(d - 6.5) < 1.1) return [[a3, a4], 0.6, 0.6, { metal: 0.6, rough: 0.3 }]
      if (y > cy + 2 && y < cy + 33 && Math.abs(x - cx) < 3 + (y - cy) * 0.2) return [robe, 0.5 + (mod(x * 2 + y * 0.3, 5) < 1.5 ? -0.35 : 0.1), 0.5]
    }
    return y > 52 ? [[gr1, n2, gr2], rough(x, y), 0.5] : [[a1, a2, n3], 0.3 + soft(x, y) * 0.5, 0.5]
  })
  const gold = { metal: 1, rough: 0.25 }
  const trim = (name, depth, at, opts) => part(name, [0.35, depth, { ...strip, ...opts }], at)
  trim('trim_gilded', 4, (x, y) => {
    const v = y < 12 ? dome(y - 6, 6.5) : y < 20 ? 0.2 : y < 44 ? 0.3 + dome(lattice(x, y, 16, 64, 8, 32), 8.5) * 0.6 : y < 52 ? 0.2 : dome(y - 58, 6.5)
    return [tone.gold, 0.5, v, gold]
  })
  trim('trim_egg_dart', 4, (x, y) => {
    const u = mod(x, 16) - 7.5, egg = Math.hypot(u, (y - 30) * 0.5), dart = Math.abs(mod(x + 8, 16) - 7.5) < (54 - y) * 0.08
    return [tone.pale, 0.6, y < 12 ? 1 : y > 54 ? 0.9 : egg < 5 ? 0.3 + dome(egg, 5.2) * 0.6 : Math.abs(egg - 6.5) < 1 ? 0.6 : dart ? 0.6 : 0.1]
  })
  trim('trim_dentil', 5, (x, y) => [tone.pale, 0.6, y < 18 ? 1 : y < 44 ? (mod(x, 16) < 9 ? 0.75 : 0) : y < 48 ? 0.2 : 0.5])
  const key = (x, y) => {
    // A path that turns in on itself, drawn on a grid of 8 by 8
    const rows = ['########', '#......#', '#.####.#', '#.#..#.#', '#.#.##.#', '#.#....#', '#.######', '#.......']
    return rows[Math.floor(y / 4)]?.[Math.floor(mod(x, 32) / 4)] === '#'
  }
  trim('trim_greek_key', 1.5, (x, y) => (y < 10 || y > 53 ? [tone.cream, 0.6, 1] : y > 15 && y < 48 && key(x, y - 16) ? [[b1, b2], 0.4, 0.2] : [tone.cream, 0.65, 0.7]))
  trim('trim_acanthus', 5, (x, y) => {
    const u = Math.abs(mod(x, 32) - 15.5), up1 = (60 - y) / 52, w = 15 * Math.sqrt(clamp(1 - up1, 0, 1)) * (1 - 0.18 * Math.abs(Math.sin(y * 0.55)))
    return [tone.cream, 0.6, y > 59 ? 1 : u < w && y > 8 ? 0.4 + dome(u, w + 1) * 0.5 - (u < 1.5 ? 0.2 : mod(u + y * 0.5, 5) < 1 ? 0.15 : 0) : 0]
  })
  part('tracery_gothic', [0.85, 5, { ...face, alpha: 'cutout' }], (x, y) => {
    const arch = (cx, r, top) => {
      const u = Math.abs(x - cx), v = y - top
      return v >= r * 1.4 ? u : Math.hypot(u + r * 0.55, (v - r * 1.4) * 0.92) - r * 0.55
    }
    const outer = arch(31.5, 29, 1), light = Math.min(arch(17, 11, 25), arch(46, 11, 25)), rose = center(x, y, 31.5, 21), foil = rose < 8 + Math.cos(Math.atan2(y - 21, x - 31.5) * 4) * 2
    const hole = (light < 11 && y < 61) || foil
    const gap = outer > 29 && y < 40
    return [tone.stone, 0.55 + (rough(x, y) - 0.5) * 0.4, hole || gap ? 0 : 0.6 + up(Math.min(Math.abs(light - 11), Math.abs(rose - 9)), 4) * 0.4, { alpha: hole ? 0 : 1 }]
  })
  part('organ_pipes', [0.2, 7, { ...strip, metal: 1 }], (x, y) => {
    const i = mod(x, 8) - 3.5, k = Math.floor(x / 8), mouth = 46 - [0, 4, 8, 12, 12, 8, 4, 0][k]
    return Math.abs(y - mouth) < 2 && Math.abs(i) < 3 ? [tone.bronze, 0.1, 0.3] : [[g2, g4, g5, g6, white], 0.5 + (Math.abs(y - mouth - 5) < 3 && Math.abs(i) < 2 ? -0.2 : 0), dome(i, 4.2)]
  })
  const chant = cells(3001, 14, 14, { jitter: 0.3 })
  part('mosaic_gold', [0.25, 0.5, { metal: 0.9 }], (x, y) => {
    const c = chant(x, y), star = lattice(x, y, 32, 32, 16, 16) < 5
    return c.gap < 0.14 ? [tone.bronze, 0.3, 0, { rough: 0.9, metal: 0 }] : star ? [[b1, b2, b3], c.id, 1, { metal: 0 }] : [tone.gold, 0.2 + c.id * 0.6, 0.7 + c.id * 0.3]
  })
  part('vault_stars', [0.8, 0.2, { glow: 0.15 }], (x, y) => {
    const d = Math.min(lattice(x, y, 32, 32, 0, 0), lattice(x, y, 32, 32, 16, 16)), a = Math.atan2(mod(y + 8, 16) - 8, mod(x + 8, 16) - 8), star = d < 2.4 + Math.cos(a * 4) * 1.6
    return star ? [tone.gold, 0.7, 1, { ...gold, glow: a1 }] : [[ink, b1, b1, b2], 0.4 + soft(x, y) * 0.4, 0.4]
  })
}

section('kyoto')
{
  part('roof_kawara', [0.45, 7], (x, y) => {
    // Round cover tiles over flat pans
    const i = mod(x, 16), j = mod(y, 16), cover = Math.abs(i - 3.5) < 4
    return cover ? [tone.iron, 0.45 + (rough(x, y) - 0.5) * 0.3, 0.45 + dome(i - 3.5, 4.2) * 0.5 + j / 80] : [tone.iron, 0.35 + (rough(x, y) - 0.5) * 0.3 - (j > 13 ? 0.3 : 0), 0.1 + j / 50]
  })
  part('roof_kawara_end', [0.5, 5, strip], (x, y) => {
    const d = center(mod(x, 16), y, 7.5, 32)
    if (d < 7.5) {
      const a = Math.atan2(y - 32, mod(x, 16) - 7.5)
      return [tone.iron, 0.55, d > 6 ? 1 : Math.sin(a * 3 + d * 0.9) > 0.1 ? 0.8 : 0.5]
    }
    return y < 32 ? [tone.iron, 0.4, 0.5] : y < 44 ? [tone.iron, 0.35, 0.3] : [tone.brown, 0.3 + hair(x, y) * 0.5, 0.1]
  })
  part('bark_roof_hiwada', [0.95, 2], (x, y) => [tone.brown, 0.2 + hair(y, x * 2) * 0.5 + (mod(y, 8) === 0 ? -0.2 : 0), mod(y, 8) / 8])
  // The stacked blocks that carry the eaves
  part('bracket_kumimono', [0.7, 8, strip], (x, y) => {
    const u = Math.abs(mod(x, 32) - 15.5), v = y
    const hit = v < 9 ? 1 : v < 20 ? (u < 4 ? 0.9 : u > 9 ? 0.75 : 0) : v < 29 ? (u < 15 ? 0.8 : 0) : v < 40 ? (u < 6 ? 0.7 : 0) : v < 48 ? 0.55 : 0.15
    return hit > 0.2 ? [v < 9 || (v >= 40 && v < 48) ? [g5, g6, white] : [r1, r2, r3], 0.55 + (hair(x, y) - 0.5) * 0.3, hit] : [tone.cream, 0.5, 0]
  })
  part('beam_vermilion', [0.6, 2, strip], (x, y) => {
    const cap = mod(x, 64) < 7, e = up(Math.min(y, 63 - y) + 1, 4)
    return cap ? gilt(1.1) : [[r1, r2, r2, r3], 0.5 + (hair(x, y) - 0.5) * 0.4, e * 0.8]
  })
  part('wall_shikkui', [0.9, 1.4, strip], (x, y) => (y < 8 || y > 55 || x < 6 ? [tone.brown, 0.25 + hair(x < 6 ? y : x, x < 6 ? x : y) * 0.6, 1] : [[n5, g6, white], 0.65 + (fine(x, y) - 0.5) * 0.3, 0.2]))
  const rake = (x, y) => {
    const d = center(x, y, 31.5, 31.5)
    return d < 25 ? d : y + 8
  }
  part('gravel_raked', [0.95, 1.6], (x, y) => [[g3, g4, g5, g6, white], 0.55 + (fine(x, y) - 0.5) * 0.7, 0.5 + Math.sin((y / 64) * TAU * 8) * 0.4 + fine(x, y) * 0.2])
  part('gravel_raked_ring', [0.95, 1.6, face], (x, y) => [[g3, g4, g5, g6, white], 0.55 + (fine(x, y) - 0.5) * 0.7, 0.5 + Math.sin((rake(x, y) / 8) * TAU) * 0.4 + fine(x, y) * 0.2])
  part('lantern_stone', [0.95, 3, { ...face, glow: 0.8 }], (x, y) => {
    const w = box(x, y, 17, 17, 46, 46), grid = Math.abs(x - 31.5) < 1.5 || Math.abs(y - 31.5) < 1.5
    return w > 0 && !grid ? [[a2, a3, a4], 1 - center(x, y) / 24, 0, { glow: a3 }] : [[g1, g2, gr1, g3, g4], 0.35 + rough(x, y) * 0.5, w > -4 && w <= 0 ? 0.8 : 1]
  })
  part('fence_bamboo', [0.5, 5], (x, y) => {
    const i = mod(x, 8) - 3.5, tie = Math.abs(mod(y, 32) - 12) < 4, node = mod(y + Math.floor(x / 8) * 19, 32) < 2
    return tie ? [tone.brown, 0.45 + (mod(x + y, 4) < 2 ? 0.25 : 0), 0.9 + dome(mod(y, 32) - 12, 4.5) * 0.2] : [[gr2, n2, n3, n4, n5], node ? 0.2 : 0.55 + (hair(y, x) - 0.5) * 0.3, dome(i, 4.2) * 0.8]
  })
  part('torii_paint', [0.5, 0.6], (x, y) => [[r1, r2, r3, a2], y > 56 ? 0 : 0.55 + (hair(y, x) - 0.5) * 0.3 + (soft(x, y) - 0.5) * 0.2, y > 56 ? 0.8 : 0.5])
  part('byobu_gold', [0.35, 0.3, { ...face, metal: 0.7 }], (x, y) => {
    const b = Math.abs(x - 14 - Math.sin(y * 0.13) * 7 - (y < 30 ? (30 - y) * 0.7 : 0)), leaf = [[34, 12], [26, 22], [45, 18], [38, 27], [52, 10]].some(([cx, cy]) => Math.hypot((x - cx) * 0.6, y - cy) < 4.4)
    return leaf ? [[ink, gr1, gr2], 0.3 + fine(x, y) * 0.6, 0.6, { metal: 0 }] : b < 2.6 ? [[ink, n1, n2], 0.4, 0.6, { metal: 0 }] : y > 50 + Math.sin(x * 0.2) * 3 ? [[b1, b2], 0.4, 0.5, { metal: 0 }] : [tone.gold, 0.45 + (fold(x, 16) === 0 || fold(y, 16) === 0 ? -0.12 : 0) + (soft(x, y) - 0.5) * 0.2, 0.5]
  })
  part('bronze_bell', [0.45, 3, { metal: 0.8 }], (x, y) => {
    const stud = y < 28 && lattice(x, y, 8, 8, 4, 4), rib = Math.abs(y - 32) < 2 || Math.abs(y - 56) < 2 || x < 2
    return [[ink, t1, n1, t2, n3], 0.35 + rough(x, y) * 0.4, rib ? 1 : stud !== false && stud < 2.6 ? 0.9 : 0.3]
  })
  part('shimenawa', [0.95, 6, strip], (x, y) => {
    const shape = dome(y - 24, 20), shide = y > 40 && mod(x, 32) > 12 && mod(x, 32) < 21 + (Math.floor((y - 40) / 6) % 2) * 4 - 3
    return shide ? [[g6, white], 0.7, 0.4] : shape ? [tone.sand, 0.4 + (mod(x + y, 16) < 2 ? -0.35 : 0) + (hair(x + y, x - y) - 0.5) * 0.4, shape] : [tone.brown, 0.2 + hair(x, y) * 0.4, 0]
  })
}

section('assyria')
{
  const worn = (x, y) => (rough(x, y) - 0.5) * 0.35 + (soft(x, y) - 0.5) * 0.4, gypsum = [n1, n2, n3, n4, n5]
  part('mudbrick', [1, 2], (x, y) => {
    const row = Math.floor(y / 8), gap = mod(y, 8) === 7 || mod(x + (row % 2) * 16, 32) > 30
    return [tone.mud, gap ? 0.15 : 0.5 + worn(x, y) + random(row * 5 + Math.floor((x + (row % 2) * 16) / 32))() * 0.2, gap ? 0 : 0.6 + rough(x, y) * 0.4]
  })
  const glazed = (name, at) => part(name, [0.2, 1.2], (x, y) => {
    const row = Math.floor(y / 8), gap = mod(y, 8) === 7 || mod(x + (row % 2) * 8, 16) === 15, chip = rough(x, y) + soft(y, x) * 0.5 > 0.94
    return gap || chip ? [tone.mud, 0.4, 0, { rough: 0.95 }] : [...at(x, y), 0.8]
  })
  glazed('glazed_brick_blue', (x, y) => [[b1, b2, b2, b3, t3], 0.35 + random(Math.floor(y / 8) * 9 + Math.floor((x + (Math.floor(y / 8) % 2) * 8) / 16))() * 0.45])
  glazed('glazed_brick_gold', (x, y) => [[a1, a2, a3, n4], 0.4 + soft(x, y) * 0.5])
  glazed('glazed_rosettes', (x, y) => {
    const u = mod(x, 32) - 15.5, v = mod(y, 32) - 15.5, d = Math.hypot(u, v), petal = d < 12 && d > 4 && Math.abs(Math.sin(Math.atan2(v, u) * 4)) > 0.35
    return [d < 4 ? [a2, a3] : petal ? [n5, white] : d < 13 ? [a1, a2] : [b1, b2, b2], 0.6]
  })
  const relief = (name, depth, at, opts) => part(name, [0.9, depth, opts], (x, y) => {
    const h = at(x, y)
    return [gypsum, 0.55 + worn(x, y) * 0.6 + (h - 0.5) * 0.12, h + worn(x, y) * 0.12]
  })
  // Feathers of the winged bulls, curls of their beards
  relief('relief_feathers', 2.5, (x, y) => {
    const row = Math.floor(y / 16), u = mod(x + (row % 2) * 4, 8) - 3.5, v = mod(y, 16)
    return Math.hypot(u, Math.max(0, v - 10)) > 4.2 ? 0.1 : 0.9 - v * 0.03 - (Math.abs(u) < 0.8 ? 0.35 : mod(v + Math.abs(u), 4) < 1 ? 0.15 : 0)
  })
  relief('relief_curls', 2.5, (x, y) => {
    const u = mod(x, 16) - 7.5, v = mod(y, 16) - 7.5, d = Math.hypot(u, v)
    return d > 7.8 ? 0 : 0.5 + Math.sin(d * 1.5 - Math.atan2(v, u)) * 0.4
  })
  const rosette = (u, v) => {
    const d = Math.hypot(u, v)
    return d > 14 ? 0.15 : d > 12.5 ? 0.8 : d < 3.5 ? 1 : 0.35 + Math.abs(Math.cos(Math.atan2(v, u) * 6)) * 0.5
  }
  relief('relief_rosette', 2.5, (x, y) => rosette(mod(x, 32) - 15.5, mod(y, 32) - 15.5))
  relief('trim_rosette', 2.5, (x, y) => (y < 10 || y > 53 ? 1 : y < 14 || y > 49 ? 0.1 : rosette(mod(x, 32) - 15.5, y - 31.5)), strip)
  relief('relief_sacred_tree', 3, (x, y) => {
    const u = Math.abs(x - 31.5), trunk = u < 3 && y > 12, bud = range(0, 7).some(k => {
      const a = (k / 6) * Math.PI, px = 31.5 + Math.cos(a) * 22, py = 34 - Math.sin(a) * 24
      return center(x, y, px, py) < 4.6
    }), fan = center(x, y, 31.5, 16) < 9 && y < 18, net = Math.abs(center(x, y, 31.5, 34) - 18) < 1.2 && y < 46, side = y > 34 && Math.abs(mod(y + u * 0.6, 12) - 6) < 1.4 && u < 18
    return Math.min(y, 63 - y) < 3 ? 1 : trunk ? (mod(y, 12) < 2 ? 1 : 0.75) : fan ? 0.6 + Math.abs(Math.cos(Math.atan2(y - 18, x - 31.5) * 5)) * 0.3 : bud ? 0.85 : net || side ? 0.65 : 0.15
  }, face)
  // A winged disc and a line of guards with round shields
  relief('relief_winged_disc', 3, (x, y) => {
    const u = Math.abs(x - 31.5), d = center(x, y, 31.5, 28), wing = u > 7 && u < 30 && y > 20 && y < 38 - u * 0.28, tail = y > 36 && y < 52 && u < (y - 28) * 0.42
    return Math.min(y, 63 - y) < 3 ? 1 : d < 8 ? (Math.abs(d - 5) < 1 ? 0.5 : 1) : wing ? 0.8 - (mod(y, 5) < 1 ? 0.35 : 0) - (mod(u, 8) < 1 ? 0.2 : 0) : tail ? (mod(x, 4) < 1 ? 0.4 : 0.75) : 0.15
  }, face)
  relief('relief_procession', 3, (x, y) => {
    const u = mod(x, 32) - 14, helm = y > 5 && y < 13 && Math.abs(u) < (y - 4) * 0.42, head = Math.hypot(u, y - 15) < 4, beard = y > 14 && y < 23 && u > 0 && u < 5 - (y - 14) * 0.3, robe = y > 19 && y < 56 && Math.abs(u) < 4 + (y - 19) * 0.07, shield = Math.hypot(u - 4, y - 32) < 8, spear = Math.abs(u - 12) < 1
    return Math.min(y, 63 - y) < 3 ? 1 : shield ? (Math.abs(Math.hypot(u - 4, y - 32) - 6) < 1 ? 0.7 : 1) : beard ? (mod(x + y, 3) ? 0.8 : 0.5) : helm || head ? 0.85 : robe ? (mod(y, 9) < 1 || y > 51 ? 0.5 : 0.75) : spear || (Math.abs(u) < 5 && y > 56) ? 0.6 : 0.12
  })
  const wedge = (x, y) => {
    const row = Math.floor(y / 11), j = mod(y, 11), i = Math.floor(x / 8), u = mod(x, 8), q = random(row * 31 + i * 7 + 5), kind = q(), shift = q() * 2
    if (j > 8) return 0
    const down = (cx, from, len) => j >= from && j < from + len && Math.abs(u - cx) < Math.max(0.6, 2.2 - (j - from) * 0.7)
    const across = (cy, from, len) => u >= from && u < from + len && Math.abs(j - cy) < Math.max(0.6, 2.2 - (u - from) * 0.7)
    return kind < 0.35 ? down(2, shift, 6) || down(5, shift, 6) : kind < 0.7 ? across(2, 0, 6) || across(6, 0, 6) : across(4, 0, 4) || down(5, 1, 7)
  }
  relief('cuneiform', 1.4, (x, y) => (mod(y, 11) === 10 ? 0.5 : wedge(x, y) ? 0 : 0.9))
  part('cuneiform_clay', [0.95, 1], (x, y) => [[n1, a1, n2, n3], 0.6 + worn(x, y), wedge(x, y) ? 0 : 0.9])
  const lost = cracks(3021, 2, 2, 0.04)
  part('ruin_wall', [0.95, 5], (x, y) => {
    const row = Math.floor(y / 16), gap = mod(y, 16) === 15 || mod(x + (row % 2) * 16 + row * 5, 32) === 31, gone = soft(x, y) > 0.6
    return gone ? [tone.mud, 0.2 + rough(x, y) * 0.5, rough(x, y) * 0.25] : [gypsum, gap ? 0.05 : 0.55 + worn(x, y) - lost(x, y) * 0.5, gap ? 0.4 : 0.8 + rough(x, y) * 0.2 - lost(x, y) * 0.3]
  })
  part('bronze_gate_band', [0.4, 2, { ...strip, metal: 0.9 }], (x, y) => {
    const nail = lattice(x, y, 8, 52, 4, 6) < 1.8, u = mod(x, 32) - 15.5, cart = y > 20 && y < 46 && (Math.hypot(u + 6, y - 38) < 5.5 || Math.hypot(u - 6, (y - 30) * 0.8) < 5 || (Math.abs(y - 32) < 2 && Math.abs(u) < 13))
    return [[ink, n1, t1, a1, a2, n3], 0.45 + worn(x, y) * 0.7, nail ? 1 : y < 12 || y > 52 ? 0.7 : cart ? 0.8 : 0.3]
  })
  part('paving_processional', [0.9, 1.4], (x, y) => {
    const e = Math.min(fold(x, 32), fold(y, 32)), k = (Math.floor(x / 32) + Math.floor(y / 32)) % 2
    return [k ? [a1, r2, n2, n3] : gypsum, e === 0 ? 0.05 : 0.5 + worn(x, y), e === 0 ? 0 : 0.8 + rough(x, y) * 0.2]
  })
}
