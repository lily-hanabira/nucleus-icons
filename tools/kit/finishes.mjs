// What expensive things are made of: aluminium in quiet colours, pearl, and plastic one can see into. All of it is plain,
// as whoever pays for this does not want to see how it was made. See atelier.mjs for the shapes
import { ramps, ink, g1, g2, g3, g5, g6, white, b4, b6, gr4, a1, a2, a3, a4, r4, p1, p2, p3 } from '../lib.mjs'
import { range, mod } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { sheet } from './print.mjs'

const [t1, t2, t3] = ramps.teal, face = (w, h) => ({ fit: 'face', size: [w, h], lift: 0 }), small = { size: [32, 32], lift: 0, vary: 0 }
section('finish')
// One colour from edge to edge, blasted with fine beads and dipped
for (const [name, colour] of [['silver', g5], ['graphite', g1], ['blue', b4], ['coral', r4], ['sage', gr4], ['lilac', p3], ['gold', a4]]) part(`aluminium_${name}`, [0.34, 0, { ...small, metal: 0.25 }], () => [[colour], 0.5, 0.5])
part('pearl_white', [0.16, 0, small], () => [[g6], 0.5, 0.5])
part('piano_black', [0.06, 0, small], () => [[ink], 0.5, 0.5])
// Seen into, with a fine line in it all the way round
for (const [name, ramp] of [['teal', [t1, t2, t3]], ['tangerine', [a1, a2, a3]], ['grape', [p1, p2, p3]]]) part(`shell_${name}`, [0.1, 0, { ...small, alpha: 'blend' }], (x, y) => [ramp, y % 4 === 0 ? 0.75 : 0.5, 0.5, { alpha: y % 4 === 0 ? 0.78 : 0.7 }])
part('acrylic_clear', [0.04, 0, { ...small, alpha: 'blend' }], () => [[b6], 0.5, 0.5, { alpha: 0.16 }])
// Round holes in a thick plate, close together, with a deeper one behind each gap
part('lattice_silver', [0.32, 1.2, { size: [64, 64], metal: 0.25, lift: 0.25 }], (x, y) => {
  const at = (u, v) => Math.hypot(mod(u, 32) - 16, mod(v, 32) - 16), near = Math.min(at(x + 16, y + 16), at(x, y)), inner = Math.min(at(x, y + 16), at(x + 16, y))
  return near < 8.6 ? [[ink, g1], near > 7.4 ? 0.8 : 0.1, 0] : inner < 4 ? [[g2, g3], 0.4, 0.4] : [[g5], 0.5, 1]
})
// A ring round a dot
{
  const s = sheet(32, 32, g5)
  s.oval(15.5, 15.5, 13, 13, (u, v) => (u * u + v * v > 0.66 || u * u + v * v < 0.12 ? g3 : null))
  s.paint('emblem_silver', [0.2, 0, { ...face(32, 32), metal: 0.3, alpha: 'cutout' }], null, (x, y) => ({ alpha: s.px[y * 32 + x] === g3 ? 1 : 0 }))
}
for (const [name, back, key, mark] of [['white', g5, white, g3], ['black', g1, ink, g5]]) {
  const s = sheet(192, 64, back)
  for (const [j, [n, first, last]] of [[14, 0, 0], [14, 0, 5], [13, 5, 0], [12, 8, 8]].entries()) {
    const w = (186 - first - last) / n, y = 2 + j * 12
    for (const i of range(0, n)) {
      const x = Math.round(3 + (i ? first : 0) + i * w), long = (i === 0 ? first : 0) + (i === n - 1 ? last : 0) + Math.floor(w) - 2
      s.rect(x + 1, y, long - 2, 10, key)
      s.rect(x, y + 1, long, 8, key)
      s.rect(x + Math.floor(long / 2) - 1, y + 4, 3, 2, mark)
    }
  }
  for (const [x, w] of [[3, 13], [18, 13], [33, 13], [48, 19], [69, 62], [133, 19], [154, 10], [166, 10], [178, 11]]) s.rect(x, 50, w, 11, key)
  s.paint(`keys_slim_${name}`, [0.5, 0.6, face(192, 64)], (x, y) => (s.px[y * 192 + x] === back ? 0 : 0.8))
}
