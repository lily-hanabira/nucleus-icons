// What people wear and carry: cloth, armour, and whole garments for a knight, a mage, a priest, a villager or a modern town
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3, gr4 } from '../lib.mjs'
import { mod, random } from '../pixels.mjs'
import { section, part, cells, field, tau } from '../texture-lib.mjs'
import { box, tone, up, dome, lattice, center, soft, rough, fine } from './common.mjs'

const [t1, t2, t3, t4] = ramps.teal, face = { fit: 'face' }, strip = { fit: 'strip' }, THIRD = (Math.PI * 2) / 3
const slub = field(7001, [4, 32], 2), warp = field(7003, [32, 4], 2), drape = field(7005, [6, 2], 2), bit = cells(7007, 16, 16, { jitter: 1 }), patch = cells(7009, 4, 4, { jitter: 0.9 })
// Threads over and under, 0 or 1
const over = (x, y) => (x + y) % 2
const weave = (x, y) => 0.5 + (slub(x, y) + warp(x, y) - 1) * 0.6 + (over(x, y) - 0.5) * 0.08
const gold = (t, h = 0.8) => [tone.gold, t, h, { metal: 1, rough: 0.3 }], steel = (t, h = 0.7) => [tone.chrome, t, h, { metal: 1, rough: 0.28 }]

section('textile')
{
  const cloth = (name, ramp, base = 0.5, r = 0.95, depth = 0.5) => part(name, [r, depth], (x, y) => [ramp, base + (weave(x, y) - 0.5) * 0.9, over(x, y) * 0.5 + weave(x, y) * 0.5])
  cloth('cotton_white', [g4, g5, g6, white], 0.75)
  cloth('cotton_black', [ink, ink, g1], 0.35)
  cloth('cotton_red', [r1, r2, r2, r3])
  cloth('cotton_blue', [b1, b2, b2, b3])
  cloth('cotton_green', [gr1, gr1, gr2, gr3])
  cloth('cotton_yellow', [a2, a3, a3, a4])
  cloth('cotton_teal', [t1, t2, t2, t3])
  cloth('linen_natural', [n2, n3, n4, n5], 0.65, 0.95, 0.8)
  cloth('homespun_brown', [ink, n1, n1, n2], 0.55, 1, 1)
  cloth('homespun_green', [ink, gr1, n1, gr2], 0.5, 1, 1)
  cloth('homespun_rust', [r1, n1, a1, n2], 0.5, 1, 1)
  cloth('wool_grey', [g1, g2, g3, g4], 0.5, 1, 1)
  cloth('wool_navy', [ink, b1, b1, b2], 0.4, 1, 0.8)
  part('tweed', [1, 0.8], (x, y) => {
    const s = bit(x, y), way = Math.floor(y / 8) % 2 ? y : -y
    return [s.d < 0.18 && s.id > 0.7 ? [a2, r3] : [n1, g2, n2, n3], (mod(x + way, 4) < 2 ? 0.35 : 0.65) + (fine(x, y) - 0.5) * 0.3, over(x, y)]
  })
  const twill = (x, y) => mod(x * (Math.floor(x / 8) % 2 ? 1 : -1) + y, 4)
  part('herringbone', [0.95, 0.6], (x, y) => [[g1, g2, g4, g5], twill(x, y) < 2 ? 0.25 : 0.8, twill(x, y) / 4])
  part('houndstooth', [0.95, 0.4, { lift: 0.2 }], (x, y) => {
    const a = mod(x, 16) < 8, b = mod(y, 16) < 8
    return [(a === b ? a : mod(x + y, 8) < 4) ? [ink, ink, g1] : [g5, g6, white], 0.5, over(x, y)]
  })
  part('pinstripe', [0.8, 0.3, { lift: 0.2 }], (x, y) => (mod(x, 8) === 3 ? [[g2, g3], y % 2 ? 0.8 : 0.3, 0.6] : [[ink, ink, g1], 0.4 + (fine(x, y) - 0.5) * 0.3, over(x, y)]))
  part('flannel_plaid', [1, 0.4, { lift: 0.2 }], (x, y) => {
    const bar = v => (mod(v, 32) < 12 ? 1 : mod(v, 32) === 21 || mod(v, 32) === 22 ? 2 : 0), k = over(x, y) ? bar(x) : bar(y)
    return [k === 2 ? [a3] : k === 1 ? [ink, ink, g1] : [r1, r2, r2], 0.55 + (fine(x, y) - 0.5) * 0.3, over(x, y)]
  })
  part('polka_dot', [0.8, 0.2, { lift: 0.2 }], (x, y) => [Math.min(lattice(x, y, 16, 16, 0, 0), lattice(x, y, 16, 16, 8, 8)) < 2.8 ? [g6, white] : [b1, b2, b2], 0.6, over(x, y)])
  part('corduroy', [1, 2.5], (x, y) => [[n1, a1, n2, n3], 0.15 + dome(mod(x, 4) - 1.5, 2.6) * 0.55 + (fine(x, y) - 0.5) * 0.15, dome(mod(x, 4) - 1.5, 2.6)])
  part('floral_print', [0.8, 0.2, { lift: 0.2 }], (x, y) => {
    const c = patch(x, y), petal = 0.24 + Math.cos(Math.atan2(c.v, c.u) * 5) * 0.07
    return [c.d < 0.08 ? [a3, a4] : c.d < petal ? (c.id > 0.5 ? [r2, r3, r4] : [k1, k2, k3]) : bit(x, y).d < 0.2 && bit(x, y).id > 0.6 ? [gr2, gr3] : [n5, white], 0.65, over(x, y)]
  })
  const blobs = (name, kinds) => part(name, [0.95, 0.4, { lift: 0.2 }], (x, y) => {
    const a = soft(x, y), b = rough(y, x)
    return [kinds[a > 0.58 ? 0 : b > 0.56 ? 1 : a < 0.42 ? 2 : 3], 0.5 + (weave(x, y) - 0.5) * 0.4, over(x, y)]
  })
  blobs('camouflage', [[ink, g1], [n1, n2], [n3, n4], [gr1, gr2]])
  blobs('camouflage_desert', [[n1, n2], [n2, n3], [n5, white], [n3, n4]])
  part('satin_gold', [0.25, 2], (x, y) => [[n2, a2, a3, a4, white], 0.15 + drape(x, y) * 0.75, drape(x, y)])
  part('satin_violet', [0.25, 2], (x, y) => [[ink, p1, p2, p3, p4], 0.15 + drape(x, y) * 0.7, drape(x, y)])
  part('chiffon', [0.5, 0.6, { alpha: 'blend' }], (x, y) => [[k2, k3, white], 0.4 + drape(x, y) * 0.5, drape(x, y), { alpha: 0.35 + drape(x, y) * 0.4 + over(x, y) * 0.08 }])
  part('fishnet', [0.8, 0.5, { alpha: 'cutout' }], (x, y) => [tone.black, 0.4, 1, { alpha: mod(x + y, 8) < 1 || mod(x - y, 8) < 1 ? 1 : 0 }])
  part('sequins', [0.12, 1.5, { metal: 0.8 }], (x, y) => {
    const row = Math.floor(y / 4), sx = x + (row % 2) * 2, t = random((Math.floor(sx / 4) % 16) * 17 + row * 5 + 1)()
    return [[r1, k1, k2, k3, white], 0.15 + t * 0.8, 1 - mod(y, 4) * 0.2 - Math.abs(mod(sx, 4) - 1.5) * 0.15]
  })
  part('puffer_nylon', [0.35, 5], (x, y) => {
    const puff = dome(mod(y, 16) - 8, 8.6)
    return [[r1, r2, r2, r3, r4], mod(y, 16) < 1 ? 0.1 : 0.3 + puff * 0.3 + (rough(x, y) - 0.5) * 0.4, mod(y, 16) < 1 ? 0 : puff * 0.8 + rough(x, y) * 0.2]
  })
  part('fleece', [1, 2.5], (x, y) => [[t1, t1, t2, t3], 0.2 + bit(x, y).d * 0.6 + (soft(x, y) - 0.5) * 0.3, 1 - bit(x, y).d])
  part('jersey_rib', [1, 1.2], (x, y) => [tone.stone, 0.3 + dome(mod(x, 4) - 1.5, 2.4) * 0.45 - (mod(y + mod(x, 4), 4) < 1 ? 0.15 : 0), dome(mod(x, 4) - 1.5, 2.4)])
  part('aran_cable', [1, 4], (x, y) => {
    const u = mod(x, 32), v = y * tau * 4, rope = [1, -1].map(s => ({ d: Math.abs(u - 16 - Math.sin(v) * 5 * s), z: Math.cos(v) * s })).sort((a, b) => b.z - a.z).find(q => q.d < 3.6)
    return rope ? [[n3, n4, n5, white], 0.4 + dome(rope.d, 4) * 0.45, 0.5 + dome(rope.d, 4) * 0.4 + rope.z * 0.1] : [[n3, n4, n5], (mod(x, 4) < 2 ? 0.35 : 0.6) - (y % 4 === 0 ? 0.15 : 0), mod(x, 4) < 2 ? 0.2 : 0.35]
  })
  part('hi_vis', [0.6, 0.4], (x, y) => (mod(y, 32) > 12 && mod(y, 32) < 22 ? [[g3, g4, g5, white], 0.6 + over(x >> 1, y >> 1) * 0.3, 0.8, { rough: 0.2 }] : [[gr3, a4, a4], 0.6 + over(x, y) * 0.15, 0.4]))
  part('ripstop', [0.5, 0.4], (x, y) => (mod(x, 8) === 0 || mod(y, 8) === 0 ? [[a1, a2, a3], 0.9, 1] : [[a1, a2, a2, a3], 0.5 + (soft(x, y) - 0.5) * 0.3, 0.3]))
  part('webbing', [0.8, 1.5, strip], (x, y) => {
    const v = mod(x + Math.abs(mod(y, 16) - 8), 8)
    return y < 4 || y > 59 ? [tone.black, 0.4, 0.5] : [[ink, g1, g1, g2], v < 4 ? 0.8 : 0.3, v / 8]
  })
  const hide = (name, ramp, r) => part(name, [r, 1], (x, y) => [ramp, 0.2 + soft(x, y) * 0.4 + up(bit(x, y).gap, 0.4) * 0.2, up(bit(x, y).gap, 0.4)])
  hide('leather_black', [ink, ink, g1, g2, g3], 0.35)
  hide('leather_brown', [ink, n1, a1, n2], 0.45)
  hide('leather_tan', [n1, a1, n2, n3, n4], 0.5)
  part('leather_studded', [0.45, 3], (x, y) => {
    const d = Math.min(lattice(x, y, 16, 16, 0, 0), lattice(x, y, 16, 16, 8, 8))
    return d < 2.8 ? steel(0.5, 0.5 + dome(d, 3) * 0.5) : [[ink, n1, a1, n2], 0.3 + soft(x, y) * 0.4 - (d < 4 ? 0.2 : 0), 0.35]
  })
  part('suede', [1, 0.5], (x, y) => [[n1, n2, n2, n3], 0.3 + soft(x, y) * 0.5 + (fine(x, y) - 0.5) * 0.3, fine(x, y)])
  part('straw_woven', [0.9, 2], (x, y) => {
    const v = (Math.floor(x / 4) + Math.floor(y / 4)) % 2 ? mod(y, 4) : mod(x, 4)
    return [[n2, n3, a4, n5], v < 1 ? 0.2 : 0.5 + v * 0.08 + (fine(x, y) - 0.5) * 0.3, v < 1 ? 0 : 1 - v * 0.12]
  })
}

section('armour')
{
  const plate = (name, ramp, r, trim) => part(name, [r, 2.5, { metal: 1 }], (x, y) => {
    const v = mod(y, 32), bolt = lattice(x, y, 16, 32, 8, 5)
    if (v < 2) return [tone.black, 0.2, 0, { rough: 0.6 }]
    if (bolt < 2) return [trim ?? ramp, 0.75, 0.75 + dome(bolt, 2.2) * 0.25]
    return [trim && v < 5 ? trim : ramp, 0.3 + dome(v - 15, 22) * 0.35 + (soft(x, y) - 0.5) * 0.25 + (slub(x, y) - 0.5) * 0.15, 0.4 + dome(v - 15, 20) * 0.3]
  })
  plate('plate_steel', [g1, g3, g4, g5, white], 0.4)
  plate('plate_gilt', [g1, g3, g4, g5, white], 0.4, [a1, a2, a3, a4])
  plate('plate_black', [ink, ink, g1, g2], 0.45, [r1, r2])
  plate('plate_rusted', [ink, n1, a1, g2, g3], 0.75)
  part('chainmail', [0.45, 4, { metal: 1 }], (x, y) => {
    const row = Math.floor(y / 4), d = Math.hypot(mod(x + (row % 2) * 4, 8) - 3.5, (mod(y, 4) - 1.5) * 1.3)
    return Math.abs(d - 2.9) < 1 ? [[g1, g3, g4, white], 0.65 - (mod(y, 4) - 1.5) * 0.12, 0.6 + over(x >> 2, row) * 0.4] : [tone.black, 0.25, 0, { rough: 0.8 }]
  })
  const scaled = (name, ramp, w, h) => part(name, [0.45, 4, { metal: 1 }], (x, y) => {
    const row = Math.floor(y / h), sx = x + (row % 2) * (w / 2), u = mod(sx, w) - w / 2 + 0.5, v = mod(y, h)
    if (Math.abs(u) > w / 2 - 1 || v > h - 1 - (u / w) ** 2 * h * 0.9) return [tone.black, 0.15, 0, { rough: 0.8 }]
    return Math.hypot(u, v - 2.5) < 1.2 ? [[ink, g1], 0.3, 0.4] : [ramp, 0.8 - (v / h) * 0.45 + (random(row * 9 + (Math.floor(sx / w) % (64 / w)))() - 0.5) * 0.25, 1 - Math.abs(u) / w]
  })
  scaled('armour_scale', [g1, g2, g3, g4, white], 8, 8)
  scaled('armour_scale_bronze', [ink, n1, a1, a2, n4], 16, 16)
  part('armour_lamellar', [0.4, 3], (x, y) => {
    const v = mod(y, 16), u = mod(x, 8)
    return v < 1 || u < 1 ? [tone.black, 0.1, 0] : (v > 3 && v < 6 && u > 2 && u < 6) || (v === 12 && u > 1) ? [[r1, r2, r3], 0.6, 1] : [[ink, ink, r1, g1], 0.75 - v * 0.02, 0.7 - v * 0.01, { rough: 0.25 }]
  })
  part('brigandine', [0.8, 2.5], (x, y) => {
    const d = Math.min(lattice(x, y, 8, 16, 4, 4), lattice(x, y, 8, 16, 4, 7)), seam = mod(y, 16) < 1
    return d < 1.6 ? gold(0.6, 1) : [[r1, r1, r2, r2], 0.45 + (weave(x, y) - 0.5) * 0.8 - (seam ? 0.3 : 0), seam ? 0 : 0.4]
  })
  part('gambeson', [1, 5], (x, y) => [[n2, n3, n4, n5], (mod(x, 8) === 0 ? (y % 4 < 2 ? 0 : 0.1) : 0.45) + (weave(x, y) - 0.5) * 0.4, dome(mod(x, 8) - 4, 4.6)])
  // Round the whole chest, with the front in the middle
  part('armour_breastplate', [0.35, 4, { ...face, metal: 1 }], (x, y) => {
    const u = Math.abs(x - 31.5), ridge = Math.max(0, 1 - u / 12)
    if (y < 5 || y > 58) return gold(0.4 + dome(mod(x, 8) - 3.5, 4) * 0.4, 0.9)
    if (Math.abs(u - 17) < 0.9 && y > 8) return [tone.black, 0.2, 0.2, { rough: 0.6 }]
    if (lattice(u, y, 64, 12, 20, 8) < 1.6) return [[g4, white], 0.7, 1]
    return [[g1, g3, g4, g5, white], 0.35 + ridge * 0.3 - Math.abs(y - 26) * 0.006 + (soft(x, y) - 0.5) * 0.2 - (Math.abs(y - 42 - u * 0.5) < 1 && u < 17 ? 0.35 : 0), 0.5 + ridge * 0.3]
  })
  part('armour_visor', [0.35, 4, { ...face, metal: 1 }], (x, y) => {
    const u = Math.abs(x - 31.5), slot = Math.abs(y - 28 + u * 0.06) < 2.5 && u > 2 && u < 26, hole = u > 4 && u < 24 && y > 38 && y < 56 && lattice(x, y, 6, 6, 0, 0) < 1.5
    if (slot || hole) return [[ink], 0, 0, { metal: 0, rough: 0.9 }]
    if (u < 2 || Math.abs(y - 21) < 1.6 || Math.abs(y - 34) < 1.2) return gold(0.6, 1)
    return [[g1, g3, g4, g5, white], 0.62 - u * 0.012 + (soft(x, y) - 0.5) * 0.25, 0.8 - u * 0.012]
  })
  const shield = (name, ground, art) => part(name, [0.45, 3, { ...face, alpha: 'cutout' }], (x, y) => {
    const u = Math.abs(x - 31.5), w = y < 26 ? 29 : 29 * Math.sqrt(Math.max(0, 1 - ((y - 26) / 37) ** 2)), d = Math.min(w - u, y - 1)
    return d < 0 ? [tone.iron, 0.5, 0, { alpha: 0 }] : d < 4 ? steel(0.6 + (lattice(x, y, 12, 12, 2, 2) < 1.5 ? 0.3 : 0), 1) : [...(art(u, y, x) ?? [ground(x, y), 0.55 + (soft(x, y) - 0.5) * 0.3]), 0.6]
  })
  shield('shield_cross', () => [g5, g6, white], (u, y) => (u < 5 || Math.abs(y - 24) < 5 ? [[r1, r2, r2, r3], 0.55] : null))
  shield('shield_quartered', (x, y) => (x < 32 === y < 28 ? [b1, b1, b2] : [a2, a3, a4]), (u, y) => (Math.abs(Math.hypot(u - 13, y - (y < 28 ? 16 : 38)) - 5) < 1.6 ? [[g6, white], 0.7] : null))
  shield('shield_chevron', () => [gr1, gr1, gr2], (u, y) => (Math.abs(y - 22 - u * 0.7) < 5 ? [[a2, a3, a4], 0.6] : null))
  part('shield_round', [0.6, 4, face], (x, y) => {
    const d = center(x, y), a = Math.atan2(y - 31.5, x - 31.5)
    if (d < 8) return steel(0.5 + dome(d, 8) * 0.35, 0.6 + dome(d, 9) * 0.4)
    if (d > 27) return steel(mod(a * 5, 1) < 0.25 ? 0.95 : 0.5, 0.8)
    return [mod(Math.floor((a + d * 0.02) / (Math.PI / 4)), 2) ? [r1, r2, r2] : [n4, n5, white], 0.5 + (warp(x, y) - 0.5) * 0.5, mod(x, 10) < 1 ? 0.2 : 0.45]
  })
  part('sword_blade', [0.25, 2, { ...strip, metal: 1 }], (x, y) => {
    const d = Math.abs(y - 31.5)
    return [[g2, g3, g4, g5, white], d < 8 ? 0.3 + d * 0.03 : 0.85 - (d - 8) * 0.012 + (y < 32 ? 0.1 : -0.2) + (slub(x, y) - 0.5) * 0.15, d < 8 ? 0.6 : 1 - (d - 8) / 26]
  })
  part('hilt_wrap', [0.75, 3], (x, y) => [[ink, n1, n1, a1], 0.15 + dome(mod(y + x * 0.5, 8) - 3.5, 4.2) * 0.6, dome(mod(y + x * 0.5, 8) - 3.5, 4.2)])
}

section('garment')
{
  // Cloth round a whole body: the front runs down the middle and the back is where the sides meet. u is how far round from the front
  const worn = (name, ramp, art, opts = {}) => part(name, [0.92, 1.5, { ...face, ...opts }], (x, y) => {
    const u = Math.abs(x - 31.5), fall = drape(x, y * 0.5)
    return art(u, y, x) ?? [typeof ramp === 'function' ? ramp(u, y, x) : ramp, 0.28 + fall * 0.5 + (over(x, y) - 0.5) * 0.06, fall * 0.8]
  })
  const buttons = (u, y, gap, ramp = [g4, white], from = 8) => (y > from && Math.hypot(u, mod(y, gap) - gap / 2) < 1.7 ? [ramp, 0.7, 1] : null)
  const belt = (u, y, at, clasp = 4) => (Math.abs(y - at) > 3 ? null : u < clasp && !(u < clasp - 1.6 && Math.abs(y - at) < 1.6) ? gold(0.6, 1) : [tone.brown, 0.5, 0.9])
  const star = (x, y, cx, cy, r) => Math.abs(x - cx) * Math.abs(y - cy) < r * 0.4 && Math.hypot(x - cx, y - cy) < r
  // Collars leave the neck open, for a shirt or the skin below, in the colour of linen
  const shirt = [n4, n5, white]
  // Knight
  worn('garment_surcoat', [r1, r2, r2, r3], (u, y) => belt(u, y, 46) ?? (u > 14 && u < 17 ? [tone.gold, 0.5, 0.8] : u < 11 && (u < 2.2 || Math.abs(y - 18) < 2.2) && y > 6 && y < 36 ? [[a3, a4, n5], 0.6, 0.9] : null))
  worn('garment_surcoat_blue', [b1, b1, b2, b3], (u, y, x) => belt(u, y, 46) ?? (u > 14 && u < 17 ? [tone.white, 0.7, 0.8] : star(x, y, 31.5, 22, 12) ? [[a3, a4, n5], 0.6, 0.9] : null))
  // Mage
  const stars = cells(7011, 6, 6, { jitter: 0.9 })
  worn('garment_robe_mage', [ink, b1, p1, p2], (u, y, x) => {
    const s = stars(x, y)
    return belt(u, y, 26, 3) ?? (u < 3 || y > 58 ? [tone.gold, 0.4 + (mod(x + y, 6) < 3 ? 0.35 : 0), 0.9] : s.d < 0.13 && s.id > 0.3 ? [[a4, white], 0.6, 0.8, { glow: a4 }] : null)
  }, { glow: 0.6 })
  worn('garment_robe_necromancer', [ink, ink, g1], (u, y) => belt(u, y, 26, 3) ?? (u < 2 || y > 58 ? [[gr1, gr2, gr3], 0.6, 0.9, { glow: gr2 }] : y < 23 && y > 5 && Math.abs(mod(y, 6) - 3) < 1 && u < 10 && u > 3 ? [[g3, g4, g5], 0.5, 1] : null), { glow: 0.6 })
  worn('garment_robe_crimson', [ink, r1, r1, r2], (u, y) => belt(u, y, 26, 3) ?? (u < 4 || y > 59 ? [tone.gold, 0.4 + (mod(y, 8) < 4 ? 0.3 : 0), 0.9] : null))
  // Priest
  worn('garment_vestment', [g4, g5, g6, white], (u, y) => {
    if (u >= 8) return y > 57 ? gold(0.5, 0.8) : null
    if ((u < 1.6 && y > 10 && y < 34) || (Math.abs(y - 18) < 1.6 && u < 5) || u > 6.4) return [[r1, r2], 0.65, 1]
    return gold(0.45 + (over(u >> 1, y >> 1) ? 0.2 : 0), 0.9)
  })
  worn('garment_cassock', [ink, ink, ink, g1], (u, y) => (y < 3 ? (u < 3 ? [[white], 0, 1] : [[ink, g1], 0.5, 1]) : Math.abs(y - 26) < 3 ? [[ink, g1, g2], 0.7, 0.9] : buttons(u, y, 4, [g2, g3], 4)))
  worn('garment_habit', [n1, n1, n2, n3], (u, y, x) => (Math.abs(y - 26) < 1.6 ? [[n4, n5, white], mod(x, 4) < 2 ? 0.4 : 0.8, 1] : u > 6 && u < 8.5 && y > 26 && y < 48 ? [[n4, n5, white], y % 4 < 2 ? 0.4 : 0.8, 1] : null))
  worn('garment_kesa', [g1, g2, g2, g3], (u, y, x) => {
    const d = (x - 31.5) * 0.9 + (y - 20)
    return Math.abs(d) < 13 && x > 3 && x < 60 ? (mod(x, 14) < 1.2 || mod(y, 12) < 1.2 || Math.abs(d) > 11.6 ? [[a1, n1], 0.5, 1] : [[a1, a2, a2, a3], 0.55, 0.9]) : null
  })
  // Villager
  worn('garment_tunic', [gr1, gr1, n1, gr2], (u, y) => belt(u, y, 50) ?? (u < (14 - y) * 0.35 ? [shirt, 0.7, 0.3] : y > 2 && y < 16 && u < 5 && Math.abs(mod(y, 5) - u * 0.6) < 0.9 ? [[n3, n4], 0.6, 1] : null))
  worn('garment_shirt_laced', [n3, n4, n5, white], (u, y) => belt(u, y, 58) ?? (y < 26 && u < 6 && Math.abs(mod(y, 7) - u) < 0.9 ? [[n1, n2], 0.5, 1] : y < 24 && u < 1 ? [[n2], 0, 0] : null))
  worn('garment_apron', [b1, b2, g3, b3], (u, y) => {
    if (u < 14 && y > 16) return [u > 12.5 || y < 18 ? [g4, g5] : [n4, n5, g6, white], 0.6 + (drape(u * 2, y) - 0.5) * 0.3, 1]
    return Math.abs(u - 9) < 1.6 && y < 17 ? [[n5, white], 0.6, 1] : Math.abs(y - 48) < 1.6 ? [[n5, white], 0.5, 0.9] : null
  })
  worn('garment_bodice', (u, y) => (y < 14 || u > 24 ? [n4, n5, white] : [r1, r1, n1, r2]), (u, y) => (y > 14 && u < 5 ? (Math.abs(Math.abs(mod(y, 8) - 4) - u * 0.8) < 0.8 ? [[n2, n3], 0.5, 1] : [[n5, white], 0.6, 0.4]) : null))
  const sewn = [[12, 18, b2, b3], [40, 40, r1, r2], [52, 12, gr1, gr2], [24, 46, n4, n5]]
  worn('garment_patched', [n1, n2, n2, n3], (u, y, x) => {
    for (const [cx, cy, ...c] of sewn) {
      const d = Math.max(Math.abs(x - cx), Math.abs(y - cy))
      if (d < 6) return [d > 4.6 && over(x >> 1, y >> 1) ? [n5] : c, 0.5 + (weave(x, y) - 0.5) * 0.5, 1]
    }
    return belt(u, y, 57)
  })
  // Modern
  worn('garment_tshirt', [t1, t2, t2, t3], (u, y, x) => {
    const d = center(x, y, 31.5, 25)
    return y < 3 ? [[t1], 0, 0.8] : d < 8 ? (y > 25 && y % 3 === 0 ? null : [[r2, a2, a3, a4], 1 - (y - 17) / 18, 0.5]) : null
  })
  worn('garment_hoodie', [g2, g3, g3, g4], (u, y) => {
    if (u < 1) return [tone.chrome, y % 2 ? 0.7 : 0.2, 0.9, { metal: 1, rough: 0.35 }]
    if (Math.abs(u - 4) < 0.9 && y < 20) return [[g6, white], 0.8, 1]
    return y > 58 ? [tone.iron, mod(u, 2) ? 0.9 : 0.5, 0.7] : y > 36 && y < 54 && Math.abs(u - 15 + (y - 36) * 0.25) < 0.9 ? [tone.iron, 0.6, 0.3] : null
  })
  worn('garment_suit', [ink, ink, b1, g1], (u, y) => {
    const open = (34 - y) * 0.24
    if (u < open) return u < 1.8 + y * 0.03 ? [[r1, r2, r3], mod(y + u, 6) < 2 ? 0.9 : 0.4, 0.8] : [tone.white, 0.75, 0.4]
    if (u < open + 3 && y < 34) return [[ink, g1, g2], u > open + 2 ? 0.2 : 0.65, 1]
    return (y === 42 || y === 50) && u < 1.8 ? [[g2], 0, 1] : Math.abs(y - 18) < 1 && u > 9 && u < 13 ? [tone.white, 0.8, 0.9] : u < 0.8 ? [[ink], 0, 0] : null
  })
  worn('garment_labcoat', [g4, g5, g6, white], (u, y, x) => {
    const open = (28 - y) * 0.28
    if (u < open) return u < 1.6 ? [[b1, b2], 0.6, 0.8] : [[b4, b5, b6], 0.5, 0.4]
    if (u < open + 3 && y < 28) return [[g3, g5, white], u > open + 2 ? 0 : 0.8, 1]
    if (u < 0.8) return [[g3], 0, 0.2]
    if (x > 38 && x < 46 && y > 18 && y < 28) return y < 20 ? [[g3], 0, 0.9] : x === 42 && y < 25 ? [[r2], 0, 1] : [tone.white, 0.8, 0.9]
    return buttons(u, y, 12, [g2, g3], 30)
  })
  worn('garment_uniform', [ink, b1, b1, b2], (u, y, x) => belt(u, y, 58) ?? (y < 4 && u < 6 ? [[b2, b3], 0.6, 1] : center(x, y, 41, 18) < 3 ? gold(0.7, 1) : u < 1 ? [[ink], 0, 0.3] : buttons(u - 1, y, 10, [a2, a4], 6)))
  worn('garment_spacesuit', [g3, g4, g5, g6, white], (u, y, x) => {
    const pack = box(x, y, 19, 22, 44, 42)
    if (pack > 0) return pack === 1 ? [[g1, g2], 0.5, 0.9] : y < 28 && x > 22 && x < 41 ? [[[r2, r3], [a3, a4], [gr3, gr4]][Math.floor((x - 22) / 6.4)], 0.6, 1] : x > 33 && y > 31 && y < 39 ? [[b1, b3], mod(y, 3) ? 0.2 : 0.9, 0.8] : [[g3, g4, g5], 0.5, 1]
    return Math.abs(y - 52) < 2 ? [[r1, r2, r3], 0.6, 0.8] : Math.abs(u - 24) < 1.5 ? [[g2, g3], 0.5, 0.2] : mod(y, 10) === 0 ? [[g3, g4], 0.4, 0.2] : null
  })
  worn('garment_flightsuit', [r1, a1, a1, a2, a3], (u, y, x) => (Math.abs(u - y * 0.16 - 6) < 1.6 ? [[ink, g1, g2], 0.6, 0.95] : u < 1 ? [tone.steel, mod(y, 2) ? 0.2 : 0.8, 0.8] : center(x, y, 44, 17) < 4 ? [[b1, b3, white], 1 - center(x, y, 44, 17) / 5, 1] : belt(u, y, 56)))
  worn('garment_exosuit', [ink, g1, g1, g2, g3], (u, y) => (Math.abs(u - 13) < 1 && y < 46 ? [[t2, t3, t4], 0.6, 0.8] : y < 40 && u > 2 && u < 11 ? [[g1, g2, g3, g4], 0.5, mod(y, 13) === 12 ? 0.1 : 1] : mod(y, 4) === 0 ? [[ink], 0, 0.1] : null))
  worn('garment_shirt_flannel', (u, y, x) => (mod(x, 16) < 6 && mod(y, 16) < 6 ? [ink] : mod(x, 16) < 6 || mod(y, 16) < 6 ? [ink, r1, r1] : [r1, r2, r3]), (u, y) => (y < 10 && u < (10 - y) * 0.5 ? [tone.white, 0.7, 0.2] : buttons(u, y, 11, [n4, white], 8)))
  worn('garment_vest_hi_vis', [a3, a4, a4], (u, y) => (u < 0.9 ? [[g1], 0, 0.8] : (Math.abs(u - 10) < 2 && y < 42) || Math.abs(y - 44) < 3 ? [tone.pale, 0.75, 0.9, { rough: 0.2 }] : null))
  worn('garment_dress', [ink, r1, r2, r3], (u, y) => (Math.abs(y - 26) < 1.6 ? [[ink, g1], 0.5, 0.9] : null))
  worn('garment_kimono', (u, y, x) => (y > 30 && lattice(x, y, 16, 16, 4, 4) < 4 ? [k2, k3, white] : [b1, b1, b2, b3]), (u, y, x) => {
    if (Math.abs(y - 24) < 6) return [Math.abs(y - 24) < 1.2 ? [r2, r3] : [a1, a2, a3, a4], 0.45 + (mod(x, 8) < 4 ? 0.2 : 0), 1]
    return y < 18 && Math.abs(u - (18 - y) * 0.4) < 1.5 ? [tone.white, 0.8, 0.9] : null
  })
  // Legs and feet
  part('denim_seam', [0.95, 1.5, face], (x, y) => {
    const u = Math.abs(x - 31.5), seam = Math.abs(u - 30) < 1 || Math.abs(u - 1) < 0.6
    return [seam && y % 3 ? [a2, n4] : [b1, b1, b2, b3, b4], seam ? 0.6 : 0.4 + (warp(x, y) - 0.5) * 0.6 + Math.max(0, 0.3 - Math.abs(y - 26) * 0.02) - (mod(x + y, 3) === 0 ? 0.12 : 0), seam ? 1 : 0.5 + drape(x, y) * 0.3]
  })
  part('boot_leather', [0.4, 2, face], (x, y) => {
    const u = Math.abs(x - 31.5)
    if (y > 56) return [tone.black, 0.3, 0.9]
    if (y < 5) return [[n1, a1, n2], 0.7, 1]
    return u < 8 && y < 42 ? (mod(y, 8) < 2 && u < 7 ? [[n3, n4], 0.5, 1] : [[ink, n1], 0.5, 0.3]) : [[ink, n1, a1, n2], 0.3 + soft(x, y) * 0.5, 0.6]
  })
  part('shoe_canvas', [0.8, 1.5, face], (x, y) => {
    const u = Math.abs(x - 31.5)
    if (y > 46) return Math.abs(y - 51) < 1.2 ? [[r2], 0, 0.9] : [tone.white, 0.8, 1]
    return u < 7 ? (mod(y, 8) < 3 ? [[g6, white], 0.8, 1] : [[g4, g5], 0.4, 0.3]) : [[r1, r2, r2, r3], 0.5 + (weave(x, y) - 0.5) * 0.6, 0.6]
  })
  part('belt_leather', [0.45, 2, strip], (x, y) => {
    const e = Math.min(y, 63 - y)
    return e < 4 ? [[ink, n1], 0.4, 0.6] : e > 7 && e < 10 && mod(x, 6) < 4 ? [[n3, n4], 0.6, 0.9] : lattice(x, y, 16, 64, 8, 31.5) < 4 ? gold(0.6, 1) : [[ink, n1, a1, n2], 0.3 + soft(x, y) * 0.5, 0.7]
  })
  const rune = ['10110', '10100', '11110', '00100', '01110', '10101'].map(v => [...v].map(Number))
  part('trim_runes', [0.7, 1, { ...strip, glow: 0.9 }], (x, y) => {
    if (y < 7 || y > 56) return gold(0.4 + (mod(x, 8) < 4 ? 0.3 : 0), 1)
    const k = Math.floor(x / 16), u = Math.floor((mod(x, 16) - 2) / 2.5), v = Math.floor((y - 14) / 6)
    return u >= 0 && u < 5 && v >= 0 && v < 6 && rune[(v + k * 2) % 6][(u + k) % 5] ? [[t2, t3, t4], 0.8, 0.8, { glow: t3 }] : [[ink, p1], 0.4, 0.4]
  })
  part('trim_vestment', [0.6, 1, strip], (x, y) => {
    const u = Math.abs(mod(x, 32) - 16), v = Math.abs(y - 31.5)
    return v > 26 || (u < 3 && v < 14) || (v < 3 && u < 10) ? gold(0.6, 1) : [[r1, r1, r2], 0.45 + over(x, y) * 0.15, 0.4]
  })
  part('trim_embroidered', [0.85, 1, strip], (x, y) => {
    const vine = Math.abs(y - 31.5 - Math.sin(x * tau * 2) * 11), bud = Math.min(lattice(x, y, 32, 64, 8, 24), lattice(x, y, 32, 64, 24, 39))
    return Math.abs(y - 31.5) > 27 ? [[r1, r2], 0.6, 1] : bud < 5 ? [[r2, a3], bud < 2 ? 1 : 0.2, 1] : vine < 1.8 ? [[gr1, gr2], 0.7, 0.9] : [[n4, n5, white], 0.5 + over(x, y) * 0.2, 0.3]
  })
  // Things carried
  const cover = (name, ramp, art, glow = 0) => part(name, [0.55, 3, { ...face, glow }], (x, y) => {
    const u = Math.min(x, 63 - x), v = Math.min(y, 63 - y)
    return u + v < 13 ? gold(0.45 + dome(u + v - 6, 8) * 0.4, 1) : Math.abs(Math.min(u, v) - 8) < 0.9 ? gold(0.6, 0.8) : art(x, y) ?? [ramp, 0.35 + soft(x, y) * 0.4, 0.5]
  })
  cover('book_spells', [ink, p1, p1, p2], (x, y) => {
    const d = center(x, y), a = Math.atan2(y - 31.5, x - 31.5) + Math.PI / 2
    return Math.abs(d - 17) < 1.2 || (d < 17 && Math.abs(d * Math.cos(mod(a, THIRD) - THIRD / 2) - 8) < 1.1) || d < 3 ? [[t2, t3, t4], 0.7, 0.8, { glow: t3 }] : null
  }, 0.8)
  cover('book_holy', [ink, r1, r1, r2], (x, y) => ((Math.abs(x - 31.5) < 3 && y > 13 && y < 51) || (Math.abs(y - 25) < 3 && Math.abs(x - 31.5) < 12) ? gold(0.65, 1) : null))
  part('book_pages', [0.95, 0.5, face], (x, y) => {
    const u = Math.abs(x - 31.5), line = mod(y, 5) === 2 && y > 8 && y < 57 && u > 5 && u < 27 && fine(x, y) > 0.35
    return line ? [[g1, g2], 0.4, 0.5] : [[n3, n4, n5, white], 0.85 - Math.max(0, 6 - u) * 0.1, 0.5 + Math.min(u, 12) / 30]
  })
  part('backpack', [0.8, 4, face], (x, y) => {
    const u = Math.abs(x - 31.5), pocket = y > 34 && y < 58 && u < 22
    if ((pocket && (u > 20.5 || y < 36 || y > 56)) || Math.abs(y - 10) < 0.9) return [tone.black, 0.3, 0.2]
    if (Math.abs(y - 39) < 1 && u < 18) return [tone.chrome, x % 2 ? 0.7 : 0.2, 0.9, { metal: 1, rough: 0.3 }]
    return Math.abs(u - 14) < 2 && y < 34 ? [tone.iron, 0.6, 0.9] : [pocket ? [b1, b2, b3] : [b1, b1, b2], 0.4 + (weave(x, y) - 0.5) * 0.5, pocket ? 0.9 : 0.5]
  })
  part('phone_screen', [0.08, 0.5, { ...face, glow: 0.9 }], (x, y) => {
    if (Math.min(x, y, 63 - x, 63 - y) < 3) return [tone.black, 0.3, 0.8]
    const i = Math.floor((x - 6) / 13), j = Math.floor((y - 12) / 13), u = mod(x - 6, 13), v = mod(y - 12, 13), icon = x > 5 && y > 12 && y < 51 && i < 4 && u > 1 && u < 11 && v > 1 && v < 11
    const c = icon ? [r3, a3, gr3, b3, p3, k2, t3][(i * 3 + j * 5) % 7] : (y > 53 && y < 58 && Math.abs(x - 31.5) < 12) || (y < 8 && y > 5 && (x < 16 || x > 52)) ? white : y > 32 ? p1 : b1
    return [[c], 0, 0.4, { glow: c }]
  })
}
