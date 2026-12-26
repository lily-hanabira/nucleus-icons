// What shoes and socks are made of. Shoe leather is smooth, so it has hardly any grain, and patent leather has a hard shine on top
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b5, gr1, gr2, gr3, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { mod } from '../pixels.mjs'
import { section, part, cells, field } from '../texture-lib.mjs'
import { center, dome, fine, lattice, soft } from './common.mjs'

const [t1, t2] = ramps.teal, clear = [[n3], 0, 0, { alpha: 0 }], crease = field(8201, 5, 3), over = (x, y) => (x + y) % 2

section('shoe')
{
  const calf = (name, ramp, base = 0.5) => part(`calf_${name}`, [0.42, 0.25, { lift: 0.15 }], (x, y) => [ramp, base + (crease(x, y) - 0.5) * 0.35 + (fine(x, y) - 0.5) * 0.12, 0.5 + (fine(x, y) - 0.5) * 0.5])
  calf('black', [ink, ink, ink, g1], 0.4)
  calf('brown', [ink, n1, n1, n1, a1], 0.55)
  calf('tan', [n1, n2, n2, n2, n3])
  calf('red', [r1, r1, r1, r2])
  calf('navy', [ink, b1, b1, b1], 0.6)
  calf('cream', [n5, n5, g6, white], 0.4)
  calf('pink', [k2, k3, k3, k3, g6], 0.45)
  const patent = (name, ramp) => part(`patent_${name}`, [0.07, 0.12, { lift: 0.1, vary: 0.4 }], (x, y) => [ramp, 0.35 + (crease(x, y) - 0.5) * 0.4, crease(x, y)])
  patent('black', [ink])
  patent('red', [r1, r2])
  patent('white', [g5, g6, white])
  const canvas = (name, ramp, base = 0.5) => part(`canvas_${name}`, [0.95, 0.7, { lift: 0.25 }], (x, y) => [ramp, base + (over(x >> 1, y) - 0.5) * 0.3 + (fine(x, y) - 0.5) * 0.25, over(x >> 1, y)])
  canvas('black', [ink, ink, ink, g1])
  canvas('navy', [ink, b1, b1, b1], 0.6)
  canvas('red', [r1, r2, r2])
  canvas('white', [g5, g6, white], 0.65)
  const gum = (name, ramp, base = 0.5) => part(`gum_${name}`, [0.7, 0.4, { lift: 0.2 }], (x, y) => [ramp, base + (soft(x, y) - 0.5) * 0.25 + (fine(x, y) - 0.5) * 0.15, fine(x, y)])
  gum('black', [ink, ink, ink, g1], 0.35)
  gum('cream', [n5, n5, g6])
  gum('white', [g5, g6, white], 0.7)
  // The front of the rim of a sneaker, in small diamonds
  part('gum_diamond', [0.7, 2.2, { lift: 0.4 }], (x, y) => {
    const d = Math.abs(mod(x + y, 8) - 4) + Math.abs(mod(x - y, 8) - 4)
    return [[g4, g5, g6, white], 0.3 + d * 0.09, d / 8]
  })
  // A round patch for the ankle: a moon and a star in a red ring
  part('patch_moon', [0.7, 0.5, { fit: 'face', alpha: 'cutout', lift: 0.2 }], (x, y) => {
    const d = center(x, y), moon = center(x, y, 29, 31.5) < 14 && center(x, y, 35.5, 28.5) > 11.5, a = Math.atan2(y - 25, x - 41), star = center(x, y, 41, 25) < 3.4 + Math.cos(a * 5 + Math.PI / 2) * 1.5
    if (d > 31) return clear
    if (d > 26 && d < 28.5) return [[r2, r3], 0.4, 0.7]
    return moon || star ? [[b1, b2], 0.5, 0.8] : [[g6, white], 0.7 + (fine(x, y) - 0.5) * 0.3, 0.5]
  })
  part('petal_pink', [0.7, 0.8, { alpha: 'cutout', lift: 0.2 }], (x, y) => [[k2, k3, k3, g6], 0.55 + (crease(x, y) - 0.5) * 0.8, crease(x, y), { alpha: 1 }])
}

// A leg is about four of these round, and goes up them
section('hosiery')
{
  const rib = x => dome(mod(x, 4) - 1.5, 2.4), knit = (x, y) => rib(x) * 0.25 - (mod(y + mod(x, 4), 4) < 1 ? 0.08 : 0)
  const ribbed = (name, ramp, base = 0.35) => part(`sock_${name}`, [1, 1, { lift: 0.2 }], (x, y) => [ramp, base + knit(x, y), rib(x)])
  ribbed('white', [g5, g6, white, white], 0.5)
  ribbed('black', [ink, ink, g1])
  ribbed('grey', [g2, g3, g4])
  ribbed('navy', [ink, b1, b1, g1])
  ribbed('cream', [n5, n5, g6, white], 0.4)
  ribbed('pink', [k2, k3, g6], 0.45)
  ribbed('red', [r1, r2, r3])
  const bands = (name, one, two) => part(`sock_${name}`, [1, 0.7, { lift: 0.2 }], (x, y) => [mod(y, 16) < 8 ? one : two, 0.4 + rib(x) * 0.35, rib(x)])
  bands('striped', [g5, g6, white], [ink, ink, g1])
  bands('candy', [k1, k2, k3], [g5, g6, white])
  bands('bee', [a2, a3, a4], [ink, ink, g1])
  part('sock_argyle', [1, 0.6, { lift: 0.2 }], (x, y) => {
    const d = Math.abs(mod(x, 32) - 16) / 16 + Math.abs(mod(y, 64) - 32) / 32, line = Math.abs(mod(x + y / 2, 32) - 16) < 0.8 || Math.abs(mod(x - y / 2, 32) - 16) < 0.8
    return [line ? [g5, g6] : d < 1 ? [r1, r2] : [ink, b1], 0.5 + (fine(x, y) - 0.5) * 0.3, over(x, y)]
  })

  // Tights are thin and even. A sheer one lets the skin through, more so in front, and is darker at the sides through its rim
  const opaque = (name, ramp, base = 0.5) => part(`tights_${name}`, [0.6, 0.2, { lift: 0.15 }], (x, y) => [ramp, base + (fine(x, y) - 0.5) * 0.2, over(x, y)])
  opaque('black', [ink])
  opaque('grey', [g1, g2, g2, g3])
  opaque('white', [g6, white])
  opaque('navy', [ink, b1, b1])
  opaque('red', [r1, r2, r2])
  opaque('plum', [p1, p1, p2])
  opaque('green', [gr1, gr1, gr2])
  opaque('mustard', [a1, a2, a2, a3])
  opaque('pink', [k2, k3, k3])
  opaque('lilac', [p3, p3, p4])
  opaque('teal', [t1, t1, t2])
  const sheer = (name, ramp, strength, also = () => null) => part(`tights_${name}`, [0.45, 0.2, { alpha: 'blend', lift: 0.1 }], (x, y) => [ramp, 0.5 + (fine(x, y) - 0.5) * 0.2, over(x, y), { alpha: also(x, y) ?? strength }])
  sheer('sheer_black', [ink], 0.62)
  sheer('sheer_grey', [g1, g2], 0.5)
  sheer('sheer_white', [g6, white], 0.5)
  sheer('tan', [n1, n2], 0.38)
  sheer('bronze', [n1, a1], 0.6)
  sheer('nude', [n4, n3], 0.3)
  // What is woven in is as good as solid, on a sheer ground
  sheer('dotted', [ink], 0.35, (x, y) => (Math.min(lattice(x, y, 16, 16, 0, 0), lattice(x, y, 16, 16, 8, 8)) < 2.4 ? 1 : null))
  sheer('striped', [ink], 0.3, x => (mod(x, 8) < 3 ? 1 : null))
  sheer('diamond', [ink], 0.3, (x, y) => (mod(x + y, 16) < 2 || mod(x - y, 16) < 2 ? 1 : null))
  sheer('hearts', [ink], 0.3, (x, y) => {
    const u = (mod(x + (Math.floor(y / 16) % 2) * 8, 16) - 7.5) / 4.2, v = (6.5 - mod(y, 16)) / 4.2 + Math.sqrt(Math.abs(u)) * -0.75 + 0.25
    return u * u + v * v < 1 ? 1 : null
  })
  const blossom = cells(8207, 5, 5, { jitter: 0.6 })
  sheer('floral', [ink], 0.22, (x, y) => {
    const c = blossom(x, y), petal = 0.27 + Math.cos(Math.atan2(c.v, c.u) * 5) * 0.11
    return (c.d < petal && c.d > 0.08) || (c.d > 0.44 && c.d < 0.48) ? 1 : null
  })
  const net = (name, ramp, wide, thick) => part(`fishnet_${name}`, [0.8, 0.5, { alpha: 'cutout' }], (x, y) => [ramp, 0.5, 1, { alpha: mod(x + y, wide) < thick || mod(x - y, wide) < thick ? 1 : 0 }])
  net('black', [ink], 8, 2)
  net('wide', [ink], 16, 2)
  net('white', [g6, white], 8, 2)
  net('red', [r1, r2], 8, 2)
  // Lace from its sewn edge at the top to its scallops
  const lace = (name, ramp) => part(`lace_${name}`, [0.9, 0.8, { fit: 'strip', alpha: 'cutout', lift: 0.2 }], (x, y) => {
    const u = mod(x, 16) - 7.5, edge = 47 + Math.sqrt(Math.max(0, 64 - u * u)) * 1.9, hole = center(u, y, 0, 46) < 3.6 || Math.hypot(Math.abs(u) - 5, y - 37) < 1.9 || (y > 18 && y < 30 && mod(x + y, 6) > 1.6 && mod(x - y, 6) > 1.6)
    return y > edge || hole ? [ramp, 0.5, 0, { alpha: 0 }] : [ramp, 0.65 + (fine(x, y) - 0.5) * 0.4, y > edge - 3 ? 1 : 0.5, { alpha: 1 }]
  })
  lace('white', [g4, g5, g6, white])
  lace('black', [ink, ink, g1])
}

section('dress')
{
  // Cloth that hangs: light, plain or printed, with hardly any weave to see
  const plain = (name, ramp, base = 0.5, r = 0.75) => part(`crepe_${name}`, [r, 0.2, { lift: 0.15 }], (x, y) => [ramp, base + (crease(x, y) - 0.5) * 0.25 + (fine(x, y) - 0.5) * 0.15, over(x, y)])
  plain('black', [ink, ink, ink, g1], 0.35)
  plain('red', [r1, r2, r2, r2])
  plain('navy', [ink, b1, b1, b1])
  plain('green', [gr1, gr1, gr2, gr2])
  plain('blush', [k2, k3, k3, g6])
  plain('lilac', [p3, p4, p4])
  plain('ivory', [n5, g6, white])
  plain('mustard', [a1, a2, a2, a3])
  const bloom = cells(8211, 5, 5, { jitter: 0.7 }), leaf = cells(8213, 9, 9, { jitter: 1 })
  const ditsy = (name, ground, petals, heart) => part(`ditsy_${name}`, [0.75, 0.2, { lift: 0.1 }], (x, y) => {
    const c = bloom(x, y), petal = 0.21 + Math.cos(Math.atan2(c.v, c.u) * 5 + c.id * 6) * 0.07, l = leaf(x, y)
    return [c.d < 0.08 ? heart : c.d < petal ? petals[c.id > 0.5 ? 0 : 1] : l.d < 0.2 && l.id > 0.72 && c.d > 0.36 ? [gr2, gr3] : ground, 0.5 + (fine(x, y) - 0.5) * 0.2, over(x, y)]
  })
  ditsy('navy', [ink, b1, b1], [[k2, k3], [g6, white]], [a3])
  ditsy('cream', [n5, g6, white], [[r2, r3], [k1, k2]], [a3])
  ditsy('pink', [k3, k3, g6], [[r3, r4], [white]], [a2])
  ditsy('black', [ink], [[r2, r3], [k2, k3]], [a3])
  const gingham = (name, deep, pale) => part(`gingham_${name}`, [0.85, 0.2, { lift: 0.15 }], (x, y) => [[white, pale, deep][(mod(x, 16) < 8) + (mod(y, 16) < 8)], 0.5, over(x, y)].map((v, i) => (i ? v : [v])))
  gingham('blue', b2, b5)
  gingham('pink', k1, k3)
  gingham('black', ink, g4)
  const tartan = (name, ground, broad, line) => part(`tartan_${name}`, [0.95, 0.3, { lift: 0.15 }], (x, y) => {
    const v = over(x, y) ? x : y, at = mod(v, 32)
    return [at < 12 ? broad : at === 21 || at === 22 ? line : ground, 0.5 + (fine(x, y) - 0.5) * 0.2, over(x, y)]
  })
  tartan('red', [r1, r2, r2], [ink, b1], [a3, a4])
  tartan('green', [gr1, gr1], [ink, b1], [g5, white])
  tartan('grey', [g2, g3], [ink, g1], [r2])
  part('satin_rose', [0.25, 1.2], (x, y) => [[r4, k2, k3, white], 0.2 + crease(x, y) * 0.65, crease(x, y)])
  part('satin_emerald', [0.25, 1.2], (x, y) => [[ink, gr1, gr1, gr2, gr3], 0.1 + crease(x, y) * 0.7, crease(x, y)])
}
