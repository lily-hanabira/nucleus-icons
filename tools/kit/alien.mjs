// Surfaces from elsewhere: grown, carved and machined by nobody we know
import { ramps, ink, g1, g2, g3, g4, g5, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { range, mod, clamp, random } from '../pixels.mjs'
import { section, part, cells, cracks, field, tau } from '../texture-lib.mjs'
import { tone, fold, box, up, dome, lattice, center, soft, rough, fine, hair, hexes } from './common.mjs'

const [t1, t2, t3, t4] = ramps.teal, face = { fit: 'face' }, strip = { fit: 'strip' }, plate = cells(4009, 4, 5, { jitter: 0.9 })

section('alien')
{
  const skin = cells(4001, 7, 7, { jitter: 0.8 }), vessel = cracks(4003, 2, 3, 0.1), small = cracks(4005, 5, 5, 0.07)
  part('alien_flesh', [0.25, 3], (x, y) => [[p1, r1, k1, k2], 0.35 + soft(x, y) * 0.4 - vessel(x, y) * 0.2, soft(x, y) * 0.6 + vessel(x, y) * 0.5])
  part('alien_chitin', [0.18, 4], (x, y) => {
    const row = Math.floor(y / 16), u = mod(x + (row % 2) * 8, 16) - 7.5, v = mod(y, 16), d = Math.hypot(u, (v - 4) * 0.8)
    return d > 9 ? [tone.black, 0, 0] : [[ink, p1, t1, t2, t3], 0.2 + v * 0.035 + (Math.abs(u) < 1 ? 0.15 : 0), 0.9 - v * 0.03 - Math.abs(u) * 0.04]
  })
  part('alien_scales', [0.2, 3, { metal: 0.3 }], (x, y) => {
    const row = Math.floor(y / 8), u = mod(x + (row % 2) * 8, 16) - 7.5, v = mod(y, 8)
    return Math.abs(u) / 8 + v / 9 > 1.02 ? [[ink, b1], 0.2, 0] : [[b1, p2, k1, a2], 0.2 + v / 12 + random(row * 5 + Math.floor((x + (row % 2) * 8) / 16))() * 0.35, 1 - Math.abs(u) / 14 - v / 20]
  })
  part('alien_hive', [0.5, 6, { glow: 0.8 }], (x, y) => {
    const { gap, id } = hexes(x, y), lit = id % 7 === 3
    return gap < 3.4 ? [[n1, a1, a2, a3], 0.3 + gap * 0.18, 1 - gap * 0.06] : [lit ? [gr2, gr3, gr4] : [ink, n1, a1], lit ? gap / 12 : 0.25, 0.1, { glow: lit ? gr3 : null, rough: 0.2 }]
  })
  part('alien_veins', [0.4, 2.5, { glow: 1 }], (x, y) => {
    const v = Math.max(vessel(x, y), small(x, y) * 0.7)
    return v > 0.35 ? [[t2, t3, t4, white], v, 0.7 + v * 0.3, { glow: v > 0.7 ? t3 : t1 }] : [[ink, ink, p1, g1], 0.3 + soft(x, y) * 0.5, 0.4 + soft(x, y) * 0.3]
  })
  part('alien_membrane', [0.12, 1.5, { alpha: 'blend', glow: 0.3 }], (x, y) => {
    const v = vessel(x, y)
    return [[p1, k1, k2, k3], 0.5 + (soft(x, y) - 0.5) * 0.6 - v * 0.45, soft(x, y) * 0.5 + v * 0.5, { alpha: 0.4 + soft(x, y) * 0.2 + v * 0.45, glow: v > 0.5 ? null : p1 }]
  })
  const polyp = cells(4007, 8, 8, { jitter: 0.8 })
  part('alien_coral', [0.7, 4, { glow: 0.5 }], (x, y) => {
    const c = polyp(x, y)
    return c.d < 0.17 ? [[a3, a4], 0.6, 0.3, { glow: a2 }] : [[p1, k1, r3, k3], 0.2 + c.d * 0.9, c.d < 0.4 ? 0.9 : 0.9 - (c.d - 0.4) * 2]
  })
  part('alien_fungus', [0.85, 4, { glow: 0.8 }], (x, y) => {
    const c = skin(x, y), cap = c.d < 0.36
    return cap ? [[b2, t2, t3, t4], 0.85 - c.d * 1.6, 0.5 + dome(c.d, 0.4) * 0.5, { glow: c.d < 0.2 ? t2 : null }] : [[ink, p1, p1, n1], 0.2 + rough(x, y) * 0.7, rough(x, y) * 0.3]
  })
  part('alien_eggs', [0.15, 6, { glow: 0.5 }], (x, y) => {
    const d = Math.min(lattice(x, y, 32, 32, 0, 0), lattice(x, y, 32, 32, 16, 16))
    return d < 11 ? [[gr1, gr2, n4, n5], 0.35 + (1 - d / 11) * 0.5 - (d < 3.6 ? 0.45 : 0), 0.2 + dome(d, 11.4) * 0.8, { glow: d < 8 ? gr1 : null }] : [[ink, p1, r1], 0.3 + rough(x, y) * 0.5, rough(x, y) * 0.2]
  })
  part('alien_eye', [0.05, 4, { ...face, glow: 0.6 }], (x, y) => {
    const d = center(x, y), a = Math.atan2(y - 31.5, x - 31.5), slit = Math.abs(x - 31.5) < 4.5 * Math.sqrt(Math.max(0, 1 - ((y - 31.5) / 15) ** 2)), lid = 24 + Math.sin(a * 3) * 2
    if (d > lid) return [[p1, r1, k1], 0.3 + rough(x, y) * 0.5 - (mod(d, 5) < 1 ? 0.2 : 0), 0.8 + rough(x, y) * 0.2, { rough: 0.4 }]
    if (slit) return [[ink], 0, 0.6]
    return d < 17 ? [[r2, a2, a3, a4], (fine(Math.abs(a) * 20, 3) * 0.6) + (1 - d / 17) * 0.5, 0.6, { glow: a2 }] : [[n4, n5, white], 0.6 - (d - 17) * 0.05, 0.4]
  })
  part('alien_moss', [1, 3, { glow: 0.5 }], (x, y) => [[p1, p2, p3, k3], rough(x, y) * 0.8 + fine(x, y) * 0.3 - 0.1, rough(x, y) * 0.7 + fine(x, y) * 0.3, { glow: fine(x, y) > 0.72 ? p3 : null }])
  part('alien_crystal_rock', [0.5, 5, { glow: 0.8 }], (x, y) => {
    const c = polyp(x, y), gem = c.id > 0.62
    return gem ? [[t1, t2, t3, t4, white], 0.3 + (c.u < 0 ? 0.4 : 0) + (c.v < c.u ? 0.2 : 0), 1 - c.d, { rough: 0.08, glow: c.u < 0 ? t2 : t1 }] : [[ink, p1, g1, g2], 0.2 + c.id * 0.5 + (rough(x, y) - 0.5) * 0.4, c.gap * 0.5]
  })

  // Carved temple stone. The glyphs are laid out in a ring or in columns
  const stone = [ink, p1, g1, g2, g3], glyph = (i, j, u, v) => {
    const bits = random(i * 41 + j * 17 + 7), n = Math.floor(bits() * 512), cx = Math.abs(u), k = Math.floor(v / 2) * 2 + Math.floor(cx / 1.6)
    return u > -4 && u < 4 && v >= 0 && v < 9 && ((n >> (k % 9)) & 1)
  }
  part('alien_glyphs', [0.6, 2, { glow: 1 }], (x, y) => {
    const lit = glyph(Math.floor(x / 12.8), Math.floor(y / 12.8), mod(x, 12.8) - 5.5, mod(y, 12.8) - 2)
    return lit ? [[t2, t3, t4], 0.6, 0, { glow: t3 }] : [stone, 0.35 + (rough(x, y) - 0.5) * 0.4, 0.8 + rough(x, y) * 0.2]
  })
  part('alien_seal', [0.5, 3, { ...face, glow: 1 }], (x, y) => {
    const d = center(x, y), a = Math.atan2(y - 31.5, x - 31.5), k = Math.floor(mod(a / Math.PI * 6, 12)), on = (d > 18 && d < 25 && ((random(k * 7 + Math.floor((d - 18) / 2.4) * 3 + 1)() > 0.45 && mod(a / Math.PI * 6, 1) > 0.2))) || Math.abs(d - 28) < 1 || Math.abs(d - 14 - Math.cos(a * 3) * 3) < 1 || d < 4
    return on ? [[p3, k3, white], 0.6, 0, { glow: d < 5 ? k3 : p3 }] : [stone, 0.35 + (rough(x, y) - 0.5) * 0.4, d < 30 ? 0.7 : 1]
  })
  part('alien_obelisk', [0.06, 1, { glow: 0.9 }], (x, y) => {
    const line = (mod(x, 32) === 8 && mod(y, 64) < 44) || (mod(x, 32) === 20 && mod(y + 20, 64) < 30) || (mod(y, 32) === 11 && mod(x, 32) > 7 && mod(x, 32) < 21)
    return line ? [[r2, r3, a3], 0.6, 0, { glow: r3 }] : [[ink, ink, g1], 0.2 + soft(x, y) * 0.5, 1]
  })
  part('alien_tiles', [0.35, 2.5], (x, y) => {
    // Interlocking five sided slabs
    const u = mod(x, 32), v = mod(y, 32), k = (u > 15 ? 1 : 0) + (v > 15 ? 2 : 0), s = Math.min(Math.abs(u - 15.5 - Math.sin(v * tau * 2) * 4), fold(v, 16))
    return s < 1.2 ? [[ink, t1], 0.1, 0] : [[[p1, g1, g2], [t1, g2, t2], [ink, p1, p2], [g1, b1, b2]][k], 0.4 + (soft(x, y) - 0.5) * 0.5, up(s, 4)]
  })
  part('trim_alien', [0.5, 4, { ...strip, glow: 0.9 }], (x, y) => {
    const w = Math.sin(x * tau * 2) * 10, s = Math.abs(y - 31.5 - w), t = Math.abs(y - 31.5 + w), node = lattice(x, y, 32, 64, 0, 32) < 4
    return y < 6 || y > 57 ? [stone, 0.5, 1] : node ? [[gr3, gr4], 0.7, 1, { glow: gr3 }] : s < 4 ? [stone, 0.55, 0.5 + dome(s, 4.4) * 0.4] : t < 4 ? [stone, 0.5, 0.3 + dome(t, 4.4) * 0.4] : [stone, 0.15, 0]
  })

  // Machines
  part('alien_hull', [0.35, 2, { metal: 0.9 }], (x, y) => {
    const c = plate(x, y), pip = lattice(x, y, 16, 16, 3, 11) < 1.4
    return c.gap < 0.07 ? [tone.black, 0.1, 0] : [[g1, t1, g2, g3, g4], 0.3 + c.id * 0.35 + (hair(x, y) - 0.5) * 0.2, pip ? 0.4 : 0.5 + c.id * 0.5]
  })
  part('alien_hull_lit', [0.35, 2.5, { metal: 0.9, glow: 1 }], (x, y) => {
    const c = plate(x, y)
    return c.gap < 0.05 ? [[b3, b5, white], 0.6, 0, { glow: b4, metal: 0 }] : c.gap < 0.1 ? [tone.black, 0.1, 0.2, { glow: b1 }] : [[ink, g1, g1, g2], 0.35 + c.id * 0.4, 0.6 + c.id * 0.4]
  })
  part('alien_ribs', [0.3, 7, { metal: 0.5 }], (x, y) => {
    const bend = mod(y + Math.sin(x * tau) * 7, 16) - 7.5
    return [[ink, ink, g1, t1, g3], 0.35 + (hair(y, x) - 0.5) * 0.2, dome(bend, 8) * (0.75 + Math.abs(Math.cos(x * tau)) * 0.25)]
  })
  part('alien_iridescent', [0.1, 0.4, { metal: 1 }], (x, y) => [[p2, b3, t3, gr4, a4, k2], 0.5 + Math.sin((soft(x, y) * 2.2 + (x + y) / 64) * Math.PI * 2) * 0.48, soft(x, y)])
  part('alien_conduit', [0.3, 6, { ...strip, glow: 1, metal: 0.6 }], (x, y) => {
    const d = Math.abs(y - 31.5), pulse = mod(x + d * 0.5, 16) < 8
    return d < 8 ? [[gr2, gr3, gr4, white], 1 - d / 12 - (pulse ? 0 : 0.35), 0.5 + dome(d, 8.5) * 0.3, { glow: pulse ? gr4 : gr2, metal: 0 }] : d < 13 ? [tone.iron, 0.6, 1] : mod(x, 16) < 5 && d < 24 ? [tone.iron, 0.5, 0.85] : [tone.black, 0.35, 0.2 + dome(d - 22, 11) * 0.3]
  })
  part('alien_console', [0.2, 2, { ...face, glow: 1 }], (x, y) => {
    const d = center(x, y), node = Math.min(...range(0, 7).map(k => center(x, y, 31.5 + Math.cos(k * 0.898) * 21, 31.5 + Math.sin(k * 0.898) * 21))), near = Math.abs(Math.sin(d * 0.8)) > 0.93 && d < 13
    if (node < 4.5) return [[a2, a3, a4], 1 - node / 8, 1, { glow: node < 3 ? a3 : a2 }]
    if (d < 5 || near) return [[p3, p4, white], 0.6, 0.5 + dome(d, 14) * 0.4, { glow: p3 }]
    return [[ink, p1, g1], 0.3 + soft(x, y) * 0.4, 0.4 + dome(d, 15) * 0.4 + (Math.abs(d - 28) < 1.5 ? 0.4 : 0)]
  })
  part('alien_door', [0.3, 5, { ...face, glow: 1, metal: 0.6 }], (x, y) => {
    // Three leaves that turn into a point
    const d = center(x, y), a = Math.atan2(y - 31.5, x - 31.5) + d * 0.045, leaf = mod((a / (Math.PI * 2)) * 3, 1)
    if (d > 29) return [tone.iron, 0.5, 1]
    if (d > 26.5) return [[k2, k3], 0.6, 0.5, { glow: k2, metal: 0 }]
    return leaf < 0.6 / Math.max(3, d) * 3 ? [tone.black, 0, 0] : [[ink, p1, g1, g2, g3], 0.25 + leaf * 0.45, 0.3 + (1 - leaf) * 0.5]
  })
  const rune = (x, y) => Math.abs(Math.sin(x * Math.PI / 8) + Math.sin(y * Math.PI / 8 + x * Math.PI / 16)) < 0.22
  part('alien_bone', [0.75, 4], (x, y) => [[n1, n2, n4, n5, white], 0.6 + (fine(x, y) - 0.5) * 0.3 - (polyp(x, y).d < 0.2 ? 0.45 : 0), polyp(x, y).d < 0.2 ? 0 : 0.5 + soft(x, y) * 0.5])
  part('alien_sand_glass', [0.3, 1.5, { glow: 0.2 }], (x, y) => [[p1, t1, t2, t3], 0.2 + rough(x, y) * 0.6 + (fine(x, y) > 0.7 ? 0.3 : 0), rough(x, y), { glow: fine(x, y) > 0.74 ? t2 : null }])
  part('alien_tapestry', [0.95, 0.5], (x, y) => [rune(x, y) || rune(63 - x, y) ? [a2, a3] : mod(y, 16) < 3 ? [t1, t2] : [p1, r1], 0.4 + ((x + y) % 2) * 0.3, (x + y) % 2])
}
