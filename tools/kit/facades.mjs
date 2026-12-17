// Textures for buildings: glass to see through, roofs, blinds and the signs found on doors and in lobbies. The shapes that
// wear them are in structures.mjs
import { ink, g1, g2, g3, g4, g5, g6, white, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a2, a3, a4, r3, n2, n3, n4, n5 } from '../lib.mjs'
import { range, mod } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { tone, soft, fine, hair } from './common.mjs'
import { sheet } from './print.mjs'

const face = { fit: 'face' }
section('building')
{
  // Clear enough for the room behind it, with a streak or two of sky
  part('window_clear', [0.05, 0, { alpha: 'blend', vary: 0 }], (x, y) => {
    const streak = mod(x + y, 64)
    return [[b4, b5, b6, white], streak < 9 ? 0.9 : 0.45, 0, { alpha: streak < 7 || (streak > 12 && streak < 15) ? 0.3 : 0.12 }]
  })
  // A whole wall of it holds more of the sky
  part('window_tower', [0.04, 0, { alpha: 'blend', vary: 0 }], (x, y) => [[b2, b3, b4, b5, b6], 0.25 + (soft(x + y, y) - 0.3) * 0.9, 0, { alpha: 0.42 }])
  // Still water on a hard floor: dark, smooth, and thin at the edges
  part('puddle', [0.03, 0.1, { alpha: 'blend', vary: 0 }], (x, y) => [[g1, g2, g3, b4], 0.3 + (soft(x, y) - 0.5) * 0.9, 0, { alpha: 0.5 + (soft(y, x) - 0.5) * 0.3 }])
  part('aluminium', [0.35, 0.3, { metal: 0.7, lift: 0.1 }], (x, y) => [[g3, g4, g5, g6], 0.55 + (hair(x, y) - 0.5) * 0.2, 0.5])
  part('roof_felt', [0.96, 1], (x, y) => [[ink, g1, g2, g3], (mod(y, 32) < 2 ? 0.15 : 0.4) + (fine(x, y) - 0.5) * 0.5 + (soft(x, y) - 0.5) * 0.25, mod(y, 32) < 2 ? 1 : 0.4 + fine(x, y) * 0.2])
  part('blind_venetian', [0.6, 3], (x, y) => {
    const s = mod(y, 8)
    return Math.abs(mod(x, 32) - 15.5) < 1 ? [tone.cream, 0.4, 1] : [[g3, g5, g6, white], s > 6 ? 0.05 : 0.9 - s * 0.07, s > 6 ? 0 : 1 - s / 9]
  })
  part('letter_boxes', [0.4, 2, { ...face, metal: 0.8 }], (x, y) => {
    const u = mod(x, 16), v = mod(y, 13), edge = u < 1 || v < 1, slot = v > 2 && v < 5 && u > 3 && u < 13, plate = v > 7 && v < 10 && u > 4 && u < 10
    return [edge ? tone.black : plate ? [n5, white] : [g2, g3, g4], edge || slot ? 0.05 : 0.6 + (soft(x, y) - 0.5) * 0.3, edge || slot ? 0 : 1, slot || plate ? { metal: 0 } : {}]
  })
  part('doorbells', [0.4, 2, { ...face, size: [32, 64], metal: 0.8 }], (x, y) => {
    const v = mod(y - 14, 10), row = y > 13 && y < 62, push = row && Math.hypot(x - 24, v - 4.5) < 2.6, label = row && x > 4 && x < 18 && v > 2 && v < 7, grille = y > 3 && y < 11 && mod(x, 3) === 0
    return push ? [[a2, a3, a4], 0.8, 1] : label ? [[n4, n5, white], v > 3 && v < 6 && mod(x * 7 + y * 3, 5) < 3 && x < 15 ? 0 : 0.9, 0.4, { metal: 0 }] : [[g3, g4, g5, g6], grille ? 0 : 0.6, grille ? 0 : 0.7]
  })
}
{
  const sign = (name, w, h, back, draw, glow) => {
    const s = sheet(w, h, back)
    draw(s)
    s.paint(name, [0.4, 0.4, { ...face, size: [w, h], lift: 0.1, ...(glow && { glow: 0.8 }) }], null, (x, y) => ({ glow: glow?.includes(s.px[y * w + x]) ? s.px[y * w + x] : null }))
  }
  sign('sign_keep_clear', 64, 64, a3, s => {
    s.rect(2, 2, 60, 60, ink)
    s.rect(4, 4, 56, 56, a3)
    s.word('KEEP', 32, 14, ink, { tall: true })
    s.word('CLEAR', 32, 34, ink, { tall: true })
  })
  sign('sign_fire_exit', 64, 32, gr2, s => {
    s.rect(1, 1, 62, 30, gr3)
    s.rect(2, 2, 60, 28, gr2)
    s.word('EXIT', 24, 10, white, { tall: true })
    for (const i of range(0, 7)) s.rect(46 + i, 9 + i, 1, 14 - i * 2, white)
  }, [white, gr3])
  sign('sign_deliveries', 128, 32, b3, s => {
    s.rect(2, 2, 124, 1, white)
    s.rect(2, 29, 124, 1, white)
    s.stroke('DELIVERIES', 64, 9, { w: 8, h: 14, t: 1.6, fill: white, o: 0 })
  })
  sign('sign_reception', 128, 32, n2, s => {
    s.rect(0, 0, 128, 2, n4)
    s.rect(0, 30, 128, 2, n3)
    s.stroke('RECEPTION', 64, 9, { w: 9, h: 14, t: 1.8, fill: a4, o: 0 })
  }, [a4])
  sign('sticker_waste', 32, 32, white, s => {
    s.rect(0, 0, 32, 9, gr2)
    s.rect(0, 29, 32, 3, r3)
    for (const [x, y, w, h] of [[10, 14, 12, 2], [11, 16, 10, 11], [14, 12, 4, 2]]) s.rect(x, y, w, h, gr1)
    for (const x of [13, 16, 19]) s.rect(x, 18, 1, 7, gr4)
    s.rect(4, 3, 24, 3, white)
  })
}
