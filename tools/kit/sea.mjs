// The reef and what lives on it: corals, weed, shells, foam and the coats of fish
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { mod, clamp } from '../pixels.mjs'
import { section, part, cells, cracks, tau } from '../texture-lib.mjs'
import { tone, up, dome, lattice, soft, rough, fine } from './common.mjs'

const [t1, t2, t3] = ramps.teal, face = { fit: 'face' }
const polyp = cells(6001, 10, 10, { jitter: 0.7 }), knob = cells(6003, 6, 6, { jitter: 0.8 }), tiny = cells(6005, 16, 16, { jitter: 1 }), net = cracks(6007, 5, 5, 0.16), veil = cracks(6009, 4, 4, 0.14)

section('reef')
{
  const folds = (x, y) => Math.abs(Math.sin((soft(x, y) * 3.4 + rough(x, y) * 0.4) * Math.PI * 1.7))
  part('coral_brain', [0.7, 5], (x, y) => [[r1, k1, r4, n4], 0.1 + folds(x, y) ** 0.7 * 0.75, folds(x, y) ** 0.6])
  part('coral_brain_green', [0.7, 5], (x, y) => [[t1, gr2, gr3, a4], 0.1 + folds(y, x) ** 0.7 * 0.75, folds(y, x) ** 0.6])
  const coral = (name, ramp, mouth) => part(name, [0.75, 4], (x, y) => {
    const c = polyp(x, y)
    return c.d < 0.17 ? [mouth, 0.6, 0.35] : [ramp, 0.3 + dome(c.d, 0.75) * 0.45 + (fine(x, y) - 0.5) * 0.2, dome(c.d, 0.8)]
  })
  coral('coral_red', [r1, r2, r2, r3], [r4, white])
  coral('coral_orange', [r2, a1, a2, a3], [n5, white])
  coral('coral_pink', [p1, k1, k2, k3], [white])
  coral('coral_violet', [p1, p1, p2, p3], [p4, white])
  coral('coral_bleached', [g3, g4, n5, white], [g3, n3])
  part('coral_star', [0.7, 4], (x, y) => {
    const c = knob(x, y), ray = Math.sin(Math.atan2(c.v, c.u) * 10) * 0.5 + 0.5
    return c.d < 0.1 ? [[n5, white], 0.7, 0.5] : c.d < 0.36 ? [[t1, gr2, gr3], 0.2 + ray * 0.6, 0.2 + ray * 0.3 + c.d] : [[b1, t1, t2], 0.35 + (fine(x, y) - 0.5) * 0.4, 0.95]
  })
  part('coral_tube', [0.65, 6], (x, y) => {
    const c = knob(x, y), r = 0.22 + c.id * 0.08
    return c.d < r ? [[ink, p1], 0.2, 0] : c.d < r + 0.14 ? [[a2, a3, a4, n5], 0.7, 1] : [[p1, a1, a2], 0.45 - c.d * 0.3 + (fine(x, y) - 0.5) * 0.2, 0.75 - c.d * 0.7]
  })
  part('coral_fan', [0.7, 2, { alpha: 'cutout' }], (x, y) => {
    const on = net(x, y) > 0.3 || Math.abs(mod(x + Math.sin(y * tau * 2) * 3, 32) - 16) < 1.6
    return [[p1, k1, r3, r4], 0.3 + net(x, y) * 0.4 + (fine(x, y) - 0.5) * 0.3, on ? 0.5 + net(x, y) * 0.5 : 0, { alpha: on ? 1 : 0 }]
  })
  part('anemone', [0.4, 5], (x, y) => {
    const c = polyp(x, y + Math.sin(x * tau * 4) * 2)
    return [c.d < 0.22 ? [k2, k3, white] : [p1, k1, k1, k2], 0.2 + dome(c.d, 0.7) * 0.7, dome(c.d, 0.7)]
  })
  part('sea_sponge', [0.9, 5], (x, y) => {
    const c = polyp(x, y), r = 0.18 + c.id * 0.22
    return c.d < r ? [[n1, a1], 0.2, 0.1] : [[a1, a2, a3, a4], 0.45 + up(c.d - r, 0.4) * 0.35 + (fine(x, y) - 0.5) * 0.3, 0.6 + up(c.d - r, 0.3) * 0.4]
  })
  part('reef_rock', [0.8, 6], (x, y) => {
    const c = knob(x, y), crust = rough(x, y) + c.id * 0.3
    return [crust > 0.8 ? [p1, k1, k2] : crust > 0.66 ? [gr1, gr2, a3] : [ink, g1, g2, n3], 0.25 + dome(c.d, 0.8) * 0.35 + (rough(x * 2, y) - 0.5) * 0.6, dome(c.d, 0.8) * 0.7 + rough(x, y) * 0.3]
  })
  part('reef_garden', [0.75, 6], (x, y) => {
    const c = knob(x, y), kinds = [[r1, r2, r3], [p1, p2, p3], [a1, a2, a3], [t1, t2, t3], [k1, k2, k3], [gr1, gr2, gr3]], i = Math.floor(c.id * 6), spot = tiny(x, y)
    return c.gap < 0.07 ? [[ink, b1], 0.3, 0] : [kinds[i], 0.2 + dome(c.d, 0.8) * 0.5 + (i % 2 ? (spot.d < 0.28 ? 0.35 : 0) : Math.sin(c.d * 30) * 0.15), dome(c.d, 0.85)]
  })
  part('seabed', [0.9, 2], (x, y) => {
    const ripple = Math.sin((y + Math.sin(x * tau) * 4 + soft(x, y) * 8) * tau * 5) * 0.5 + 0.5, light = veil(x, y)
    return [[t1, n3, n4, n5, white], 0.35 + ripple * 0.2 + light * 0.3 + (fine(x, y) - 0.5) * 0.2, ripple]
  })
  part('barnacles', [0.85, 5], (x, y) => {
    const c = polyp(x, y), ridge = Math.sin(Math.atan2(c.v, c.u) * 7) * 0.5 + 0.5
    return c.id < 0.35 ? [[g1, g2, g3], 0.3 + rough(x, y) * 0.4, 0.1] : c.d < 0.14 ? [tone.black, 0.2, 0.5] : c.d < 0.42 ? [[g3, g4, g5, white], 0.4 + ridge * 0.4, 1 - c.d] : [[g1, g2], 0.3, 0.1]
  })
  part('kelp', [0.35, 1.5, { fit: 'strip', alpha: 'cutout' }], (x, y) => {
    const mid = 32 + Math.sin(x * tau) * 3, d = Math.abs(y - mid), wide = 15 + Math.sin(x * tau * 4) * 4 + Math.sin(x * tau * 2) * 4
    return [[ink, gr1, n1, gr2, a3], d < 2 ? 0.9 : 0.5 - d * 0.012 + Math.sin((x + d) * tau * 8) * 0.15, d < 2 ? 1 : 0.5 - d / 60, { alpha: d < wide ? 1 : 0 }]
  })
  part('seaweed', [0.4, 2], (x, y) => {
    const v = mod(x + Math.sin(y * tau * 2) * 4 + (soft(x, y) - 0.5) * 8, 8)
    return [[ink, t1, gr1, gr2, gr3], 0.15 + dome(v - 3.5, 4.4) * 0.55 + (fine(x, y) - 0.5) * 0.2, dome(v - 3.5, 4.4)]
  })
  // Light through waves, to lay over anything under water
  part('caustics', [0.1, 1, { alpha: 'blend', glow: 0.6 }], (x, y) => [[b4, b5, b6, white], veil(x, y), veil(x, y), { alpha: veil(x, y) ** 0.7, glow: veil(x, y) > 0.4 ? b6 : null }])
  part('bubbles', [0.03, 2, { alpha: 'blend' }], (x, y) => {
    const c = knob(x, y), r = 0.12 + c.id * 0.24, shine = Math.hypot(c.u + r * 0.4, c.v + r * 0.4) < 0.07
    return [[b4, b5, b6, white], shine ? 1 : c.d < r ? 0.5 + (c.u + c.v) * 0.8 : 0.5, dome(c.d, r), { alpha: shine ? 1 : Math.abs(c.d - r) < 0.075 ? 0.8 : c.d < r ? 0.2 : 0 }]
  })
  part('wave_foam', [0.6, 1.5, { alpha: 'blend' }], (x, y) => {
    const f = Math.max(veil(x, y), net(x, y) * soft(x, y) * 1.5), cover = clamp(f * 1.3 + (rough(x, y) - 0.6), 0, 1)
    return [[b5, b6, white, white], 0.4 + f * 0.6, cover, { alpha: cover }]
  })
  part('foam_dense', [0.7, 3], (x, y) => {
    const c = tiny(x, y)
    return [[b4, b5, b6, white], 0.45 + up(c.gap, 0.5) * 0.45 + (soft(x, y) - 0.5) * 0.5, up(c.gap, 0.5)]
  })
  // The lace at the edge of a wave running up the sand, which reaches down the strip
  part('foam_shore', [0.6, 1.5, { fit: 'strip', alpha: 'blend' }], (x, y) => {
    const edge = 44 + Math.sin(x * tau * 2) * 7 + Math.sin(x * tau * 3 + 1) * 4, d = edge - y
    const cover = d < 0 ? 0 : d < 5 ? 1 : clamp(0.2 + net(x, y) * 0.9 - (knob(x, y).d < 0.25 ? 0.2 : 0) - Math.max(0, 10 - y) * 0.06, 0, 1)
    return [[b4, b5, b6, white], d < 5 ? 0.95 : 0.35 + net(x, y) * 0.6, cover, { alpha: cover }]
  })
}

section('sealife')
{
  // A fish wrapped along its length: the tail at the left, the head at the right, the back in the middle and the belly at both edges
  const fish = (name, at, r = 0.2) => part(`fish_${name}`, [r, 0.6, { ...face, metal: 0.15 }], (x, y) => {
    const d = Math.abs(y - 31.5), side = 16 - Math.abs(d - 16), gill = Math.abs(x - 48 + Math.abs(d - 15) * 0.35)
    if (gill < 0.8 && d > 7 && d < 24) return [tone.black, 0.4, 0.2]
    const row = Math.floor(y / 4), seam = Math.hypot(mod(x + (row % 2) * 3, 6) - 3, mod(y, 4) - 2) > 2.6 && x < 46
    const [ramp, t] = at(x, d, y, side)
    return [ramp, t - (seam ? 0.16 : 0), seam ? 0.4 : 0.6]
  })
  const belly = (d, a, b, at = 21) => (d > at ? b : a)
  fish('clown', (x, d) => {
    const m = Math.min(...[9, 24, 43].map(c => Math.abs(x - c - Math.sin(d * 0.2) * 2)))
    return m < 3.4 ? [[g5, white], 0.8] : m < 5 ? [[ink], 0] : [[a1, a2, a2, a3], 0.6]
  })
  fish('shark', (x, d) => (x > 47 && Math.abs(d - 24 + (x - 47) * 0.25) < 1.6 ? [x % 3 === 0 ? tone.black : [g5, white], 0.8] : x > 33 && x < 43 && x % 2 === 0 && d > 10 && d < 21 ? [[g1], 0.5] : [belly(d, [g1, g2, g2, g3], [g4, g5, white], 22), 0.6]))
  fish('tang', (x, d) => (x < 8 ? [[a3, a4], 0.6] : Math.abs(d - 10 - Math.sin(x * 0.12) * 3) < 3.5 && x < 46 ? [tone.black, 0.2] : [[b1, b2, b2, b3], 0.6]))
  fish('angel', x => (mod(x, 13) < 4 ? [[b1, b2], 0.5] : [[a2, a3, a4, a4], 0.6]))
  fish('gold', (x, d) => [belly(d, [a1, a2, a2, a3], [a3, a4, n5], 23), 0.6])
  fish('koi', (x, d, y) => (soft(x, y) > 0.55 ? [[r1, r2, r3], 0.6] : rough(x, y) > 0.72 ? [tone.black, 0.3] : [[g5, g6, white], 0.8]))
  fish('tuna', (x, d, y) => [belly(d, [ink, b1, b1, b2], [g4, g5, white], 13 + Math.sin(x * 0.2)), 0.6 + (soft(x, y) - 0.5) * 0.4], 0.12)
  fish('salmon', (x, d, y) => (d < 13 && rough(x * 2, y * 2) > 0.66 ? [tone.black, 0.3] : [belly(d, [g2, t1, g3, r4], [r4, k3, white], 16), 0.5 + d * 0.01]))
  fish('trout', (x, d, y) => (tiny(x, y).d < 0.24 && d < 20 ? [[r1, ink], 0.5] : [belly(d, [gr1, n2, n3], [n4, n5, white], 19), 0.6]))
  fish('mackerel', (x, d) => (d < 15 ? [mod(x + Math.sin(d * 0.6) * 3, 7) < 3 ? [ink, b1] : [t1, t2, b4], 0.6] : [[g4, g5, white], 0.7]), 0.12)
  fish('puffer', (x, d, y) => (d > 18 ? [[n5, white], 0.7] : lattice(x, y, 8, 8, 0, 0) < 1.8 ? [[ink, n1], 0.4] : [[n2, a3, n4], 0.5]), 0.5)
  fish('parrot', (x, d, y, side) => [side % 6 < 2 ? [k1, k2] : x > 47 ? [k1, a3, a4] : [t1, t2, t3, gr3], 0.5 + side * 0.015])
  fish('piranha', (x, d) => (x > 57 && d > 16 ? [[g5, white], x % 2 ? 1 : 0] : [belly(d, [ink, g1, g2, g3], [r1, r2, r3], 18), 0.55]))
  fish('rainbow', (x, d) => [[[p1, p2], [b2, b3], [t1, t2], [gr2, gr3], [a3, a4], [a1, a2], [r2, r3]][Math.min(6, Math.floor(d / 4.6))], 0.6])
  part('fin', [0.35, 1.5, { alpha: 'blend' }], (x, y) => {
    const ray = mod(x, 8) < 2
    return [[a1, a2, a3, a4], ray ? 0.2 : 0.65 + (fine(x, y) - 0.5) * 0.2, ray ? 1 : 0.3, { alpha: ray ? 1 : 0.6 }]
  })
  part('shark_skin', [0.55, 0.4], (x, y) => [tone.stone, 0.4 + (soft(x, y) - 0.5) * 0.35 + (fine(x, y) - 0.5) * 0.25, fine(x, y)])
  part('whale_skin', [0.25, 2], (x, y) => [tiny(x, y).d < 0.2 && tiny(x, y).id > 0.8 ? [g4, white] : [ink, b1, g1, g2], 0.35 + (soft(x, y) - 0.5) * 0.5, 0.5 + soft(x, y) * 0.3])
  part('whale_throat', [0.35, 5], (x, y) => [[g2, g4, g5, white], 0.2 + dome(mod(y, 8) - 3.5, 4.4) * 0.6, dome(mod(y, 8) - 3.5, 4.4)])
  part('octopus_skin', [0.2, 2], (x, y) => [polyp(x, y).d < 0.2 ? [a2, r4] : [r1, r1, r2, r3], 0.3 + soft(x, y) * 0.5, polyp(x, y).d < 0.2 ? 1 : 0.4])
  part('octopus_suckers', [0.2, 4], (x, y) => {
    const d = lattice(x, y, 16, 16, (Math.floor(y / 16) % 2) * 8, 8)
    return d < 2.4 ? [[r1, r2], 0.3, 0.1] : d < 6.5 ? [[r3, r4, k3, white], 0.75, 1 - Math.abs(d - 4.5) / 6] : [[k1, r4, k3], 0.4 + (soft(x, y) - 0.5) * 0.4, 0.3]
  })
  part('jellyfish', [0.05, 2, { alpha: 'blend', glow: 0.7 }], (x, y) => {
    const rib = Math.abs(mod(x, 16) - 8), lit = rib < 1.2 || lattice(x, y, 16, 32, 0, 12) < 3
    return [[p2, p3, k3, white], lit ? 0.8 : 0.35 + soft(x, y) * 0.3, 1 - rib / 10, { alpha: lit ? 0.85 : 0.4, glow: lit ? p3 : p2 }]
  })
  part('starfish', [0.85, 3], (x, y) => (lattice(x, y, 8, 8, (Math.floor(y / 8) % 2) * 4, 4) < 2 ? [[a4, white], 0.6, 1] : [[r2, a1, a2, a3], 0.35 + (rough(x, y) - 0.5) * 0.5, 0.4]))
  part('urchin', [0.5, 5], (x, y) => {
    const { d } = polyp(x, y)
    return [[ink, p1, p1, p2, p4], d < 0.14 ? 0.9 : 0.35 - d * 0.2, d < 0.14 ? 1 : 0.4 - d * 0.4]
  })
  part('crab_shell', [0.35, 2], (x, y) => {
    const c = tiny(x, y), dot = c.d < 0.26 && c.id > 0.4
    return [dot ? [a3, n5] : [r1, r2, a1, r3], 0.3 + soft(x, y) * 0.6, dot ? 1 : 0.4 + soft(x, y) * 0.3]
  })
  part('lobster_shell', [0.25, 4], (x, y) => {
    const v = mod(y, 16)
    return v < 1.5 ? [[ink, r1], 0.4, 0] : [[ink, b1, r1, r2, a1], 0.35 + v * 0.03 + (rough(x, y) - 0.5) * 0.5, 1 - v / 22]
  })
  part('turtle_shell', [0.35, 4], (x, y) => {
    const c = knob(x, y)
    return c.gap < 0.09 ? [[ink, n1], 0.4, 0] : [[n1, gr1, n2, a3], 0.15 + up(c.gap, 0.8) * 0.5 + Math.sin(c.d * 34) * 0.14, 0.4 + up(c.gap, 0.5) * 0.6]
  })
  part('shell_scallop', [0.35, 4, face], (x, y) => {
    const dx = x - 31.5, dy = 60 - y, d = Math.hypot(dx, dy), rib = Math.cos(Math.atan2(dx, dy) * 15) * 0.5 + 0.5
    return [mod(d, 14) < 4 ? [k1, r4, k3] : [r4, k3, n5, white], 0.3 + rib * 0.5, rib * 0.7 + d / 220]
  })
  part('shell_spiral', [0.3, 3], (x, y) => {
    const v = mod(y + x * 0.25, 16), turn = Math.floor((y + x * 0.25) / 16)
    return v < 1.5 ? [[n1, n2], 0.3, 0] : [mod(x + turn * 16, 16) < 6 && v > 5 ? [a1, n2, n3] : [n4, n5, white], 0.3 + dome(v - 8, 8) * 0.5, dome(v - 8, 8)]
  })
}
