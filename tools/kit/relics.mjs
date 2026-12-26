// What fine weapons are made of: polished metals, lacquered woods, stones that glow and the engraving down the middle of a blade
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p2, p3, p4, n1, n2, n3, n4, n5, k3 } from '../lib.mjs'
import { mod } from '../pixels.mjs'
import { section, part, field, tau } from '../texture-lib.mjs'
import { center, fine, fold, grain, soft } from './common.mjs'

const [t1, t2, t3, t4] = ramps.teal, sheen = field(8301, 3, 2), veins = field(8302, 5, 3)

section('relic')
{
  // Polished metal has next to no pattern, so that what shows is the light on it
  const polished = (name, ramp, base = 0.6, rough = 0.2, metal = 1) => part(`${name}_polished`, [rough, 0.05, { metal, lift: 0.1, vary: 0.3 }], (x, y) => [ramp, base + (sheen(x, y) - 0.5) * 0.12, sheen(x, y)])
  polished('silver', [g5, g6, g6], 0.6, 0.2, 0.6)
  polished('gold', [a2, a3, a3], 0.75)
  polished('steel', [g3, g4, g4], 0.75, 0.3, 0.45)
  polished('moonsteel', [g4, b6, g6], 0.5, 0.28, 0.45)
  polished('rose_gold', [n2, k3, n4, n5], 0.5)
  polished('nightsteel', [ink, ink, ink, g1], 0.3, 0.22)
  part('bone_polished', [0.35, 0.3, { soft: 0.2, lift: 0.2 }], (x, y) => [[n4, n5, n5, white], 0.5 + (soft(x, y) - 0.5) * 0.6 - (Math.abs(veins(x, y) - 0.5) < 0.012 ? 0.3 : 0), soft(x, y)])
  part('horn_polished', [0.2, 0.3, { lift: 0.15 }], (x, y) => [[ink, n1, n1, n2], 0.45 + Math.sin(y * tau / 16 + soft(x, y) * 3) * 0.2 + (soft(x, y) - 0.5) * 0.4, soft(x, y)])
  part('leather_night', [0.5, 0.5, { lift: 0.2 }], (x, y) => [[ink, ink, ink, g1], 0.4 + (fine(x, y) - 0.5) * 0.5, fine(x, y)])
  part('leather_moss', [0.5, 0.5, { lift: 0.2 }], (x, y) => [[ink, gr1, gr1, gr1], 0.6 + (fine(x, y) - 0.5) * 0.5, fine(x, y)])
  part('leather_cream', [0.5, 0.5, { lift: 0.2 }], (x, y) => [[n4, n5, n5, white], 0.5 + (fine(x, y) - 0.5) * 0.5, fine(x, y)])
  part('bark_smooth', [0.45, 0.8, { lift: 0.25 }], (x, y) => [[n1, n1, n2, n2], 0.5 + (veins(x * 2, y) - 0.5) * 0.9, veins(x * 2, y)])
  // Lacquered wood, with its grain along the handle
  const lacquer = (name, ramp, seed, base = 0.5) => {
    const lines = grain(seed, 4, 5, 0.8)
    part(`lacquer_${name}`, [0.18, 0.2, { lift: 0.1, vary: 0.4 }], (x, y) => [ramp, base + (lines(y, x) - 0.5) * 0.5, lines(y, x)])
  }
  lacquer('pale', [n5, n5, n5, n4], 8311)
  lacquer('heart', [n1, n1, n1, n2], 8313, 0.45)
  lacquer('night', [ink, ink, ink, g1], 8315, 0.4)
  lacquer('ash', [g4, g5, g5, g6], 8317)
  const enamel = (name, ramp) => part(`enamel_${name}`, [0.08, 0.05, { lift: 0.05, vary: 0.3 }], (x, y) => [ramp, 0.5 + (sheen(x, y) - 0.5) * 0.5, sheen(x, y)])
  enamel('pearl', [white])
  enamel('green', [gr1])
  enamel('red', [r2])
  enamel('teal', [t3])
  enamel('blue', [b1])
  // A leaf for its whole length, from the stalk down, with veins
  const blade = (name, ramp, opts) => part(`leaf_${name}`, [0.3, 0.4, { fit: 'face', lift: 0.25, ...opts }], (x, y) => {
    const u = Math.abs(x - 31.5), vein = u < 1.5 || mod(y - u * 0.8, 11) < 1.2
    return [ramp, 0.5 + (vein ? 0.4 : 0) - u * 0.004 + (soft(x, y) - 0.5) * 0.3, vein ? 1 : 0.5]
  })
  // Feathers, from the quill down, with barbs that slant and a dark tip
  const quill = (name, ramp, dark) => part(`quill_${name}`, [0.7, 0.4, { fit: 'face', lift: 0.2 }], (x, y) => {
    const u = Math.abs(x - 31.5), quill = u < 1.5, barb = mod(y - u * 0.9, 4) < 1
    return [quill ? [n4, n5, white] : y > 44 + fine(x, y) * 5 ? dark : ramp, 0.65 - (barb ? 0.25 : 0) + (soft(x, y) - 0.5) * 0.3, quill ? 1 : barb ? 0.3 : 0.5]
  })
  quill('white', [g5, g6, white, white], [ink, g1, g1])
  quill('red', [r1, r2, r2, r3], [ink, r1, r1])
  quill('blue', [b2, t2, t2, t3], [ink, b1, b1])
  blade('spring', [gr1, gr2, gr3, gr4])
  blade('silver', [g4, g5, g6, white], { metal: 1 })
  blade('gold', [a2, a3, a4, n5], { metal: 1 })
  // Stones lit from within, lighter where the light gathers
  const stone = (name, ramp, glow, strength = 0.75) => part(`crystal_${name}`, [0.05, 0.3, { glow: strength, lift: 0.05, vary: 0.3 }], (x, y) => {
    // A slow cloud of light, and no pattern, so that the cut of the stone shows
    const t = 0.5 + (sheen(x, y) - 0.5) * 0.55
    return [ramp, t, sheen(x, y), { glow: t > 0.6 ? glow[1] : glow[0] }]
  })
  stone('ember', [r2, a2, a2, a3], [r2, a2])
  stone('frost', [b4, b4, b5, b6], [b2, b4], 0.6)
  stone('storm', [p3, p4, p4, b6], [p2, b4])
  stone('tide', [t1, t2, t3, t4], [t1, t2], 0.65)
  stone('sap', [gr2, gr3, gr3, gr4], [gr1, gr3])
  stone('soul', [gr2, gr3, gr4, gr4], [t1, gr3], 0.9)
  stone('spirit', [t2, t3, t3, t4], [t1, t3])
  stone('sun', [a3, a4, a4, n5], [a1, a3])
  stone('moon', [b6, b6, g6, white], [g2, b4], 0.5)
  // Flames, from the root down to the tip
  const flame = (name, ramp, glows) => part(`flame_${name}`, [0.6, 0.1, { fit: 'face', glow: 0.95, lift: 0 }], (x, y) => {
    const t = Math.max(0, Math.min(1, 1 - y / 63 + (soft(x, y) - 0.5) * 0.35 - Math.abs(x - 31.5) / 90))
    return [ramp, t, 0.5, { glow: glows[Math.min(glows.length - 1, Math.floor(t * glows.length))] }]
  })
  flame('ember', [r1, r2, a1, a2, a3, a4], [r1, r2, a1, a2, a3])
  flame('soul', [t1, t2, gr3, gr4, white], [t1, t1, t2, gr3, gr4])

  // What is cut down the middle of a blade, as wide as the hollow. at gives how far a pixel is from the nearest line
  const line = (x, y, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
    return Math.hypot(x - ax - t * dx, y - ay - t * dy)
  }
  const engraved = (name, metal, ramp, glow, at, { strength = 1, wide = 3 } = {}) => part(`engraved_${name}`, [0.15, 1, { metal: 1, ...(glow && { glow: strength }), lift: 0.2 }], (x, y) => {
    const d = at(x, y)
    return d < wide ? [ramp, 1 - d / wide, 0, { metal: glow ? 0 : 1, rough: 0.3, ...(glow && { glow }) }] : [metal, d < wide + 2 ? 0.2 : 0.6, 1]
  })
  // Three signs to a tile, each of a few straight strokes. They stand for nothing
  const signs = [[[18, 4, 18, 17], [18, 4, 44, 11], [18, 11, 44, 17]], [[18, 4, 44, 4], [31, 4, 31, 17], [31, 17, 46, 10]], [[18, 10, 31, 4], [31, 4, 44, 10], [44, 10, 31, 17], [31, 17, 18, 10]]]
  const runes = (x, y) => Math.min(...signs[Math.floor(mod(y, 63.9) / 21.3)].map(s => line(x, mod(y, 21.3), ...s)))
  const flakes = (x, y) => {
    const u = Math.abs(x - 31.5), v = Math.abs(mod(y, 32) - 16)
    return Math.min(line(u, v, 0, 0, 0, 14), line(u, v, 0, 0, 20, 8), line(u, v, 0, 8, 8, 13), line(u, v, 11, 4.5, 14, 12))
  }
  const bolts = (x, y) => Math.abs(x - 31.5 - (Math.abs(mod(y, 32) - 16) - 8) * 1.6) * 0.6, waves = (x, y) => Math.min(...[-14, 0, 14].map(k => Math.abs(x - 31.5 - k - Math.sin(y * tau / 32) * 6)))
  const keys = (x, y) => {
    const v = mod(y, 32)
    return Math.min(line(x, v, 14, 2, 49, 2), line(x, v, 49, 2, 49, 26), line(x, v, 49, 26, 24, 26), line(x, v, 24, 26, 24, 12), line(x, v, 24, 12, 38, 12), line(x, v, 38, 12, 38, 18))
  }
  // A stem that winds up the blade, with a leaf in every bend
  const vine = (x, y) => {
    const v = mod(y, 64), stem = Math.abs(x - 31.5 - Math.sin(v * tau / 64) * 13) * 0.8, leaf = (cx, cy, s) => Math.max(0, Math.hypot((x - cx + s * (v - cy) * 0.5) * 0.9, (v - cy) * 0.5) - 4.5)
    return Math.min(stem, leaf(33, 16, 1), leaf(30, 48, -1), line(x, v, 44, 16, 33, 16), line(x, v, 19, 48, 30, 48))
  }
  const steel = [g3, g4, g5, g6], moon = [b5, b6, g6, white]
  engraved('ember', [ink, ink, g1], [a2, a3, a4], a1, runes, { wide: 3.5 })
  engraved('frost', [b4, b5, b6, white], [b6, white], b4, flakes, { strength: 0.8 })
  engraved('storm', steel, [p3, p4, white], p3, bolts, { wide: 4 })
  engraved('earth', [n1, a1, a2, n3], [gr2, gr3, gr4], gr2, keys, { strength: 0.8 })
  engraved('tide', moon, [t2, t3, t4], t2, waves, { strength: 0.8 })
  engraved('soul', [ink, ink, g1], [gr3, gr4, white], gr3, runes, { wide: 3.5 })
  engraved('vine', moon, [a2, a3, a4], null, vine)
  engraved('vine_gold', [a2, a3, a4, n5], [g6, white], null, vine)
}
