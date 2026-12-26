// What a computer shop has on its hooks and shelves: cards behind blisters, discs, and the sleeves that go with them.
// The old ones shout and the new ones whisper. See blisters.mjs for the shapes
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, a2, a3, a4, r1, r2, r3, p1, p2, p3, k1, k2 } from '../lib.mjs'
import { range, mod, random } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { sheet, wide } from './print.mjs'

const [, t2, t3] = ramps.teal, face = (w, h) => ({ fit: 'face', size: [w, h], lift: 0 })
section('media')

// ---- Cards. The hole they hang by is at the top, and the middle is left for what is in the blister
const hang = (s, back) => {
  s.rect(38, 4, 20, 5, back)
  s.oval(47.5, 6, 4, 4, back)
}
const burst = (s, cx, cy, r, c, edge) => {
  for (const [grow, colour] of [[1.5, edge], [0, c]]) s.oval(cx, cy, r + grow, r + grow, (u, v) => (Math.hypot(u, v) < 0.78 + 0.22 * Math.cos(Math.atan2(v, u) * 12) ? colour : null))
}
// 2003: a yellow star, a swoosh, and every word in capitals
export const loud = (name, [back, deep, light], brand, what, [size, unit], extra, [W, H] = [96, 128]) => {
  const s = sheet(W, H, back), m = W / 2
  s.fade(0, 0, W, H, [light, back, back, deep])
  for (const x of range(0, W)) s.rect(x, 33 + Math.round(Math.sin(x / 22) * 4), 1, 3, white)
  hang(s, ink)
  s.word(brand, m, 13, white, { tall: true, shadow: ink })
  s.word(what, m, 24, a4, { shadow: ink })
  burst(s, W - 24, H - 22, 20, a3, r2)
  s.large(size, W - 24, H - 31, r1)
  s.word(unit, W - 24, H - 17, r1)
  for (const [i, t] of extra.entries()) s.word(t, 25, H - 30 + i * 8, white, { shadow: ink })
  s.paint(name, [0.25, 0, face(W, H)])
}
// 2022: a lot of nothing, one line of colour and the one number that matters
export const quiet = (name, [back, text, line], brand, what, size, extra, [W, H] = [96, 128]) => {
  const s = sheet(W, H, back)
  hang(s, g3)
  s.rect(8, 16, 3, 14, line)
  s.word(brand, 15 + wide(brand) / 2, 17, text, { tall: true })
  s.word(what, 15 + wide(what) / 2, 26, g3)
  s.large(size, 8 + wide(size), H - 30, text)
  for (const [i, t] of extra.entries()) s.word(t, 8 + wide(t) / 2, H - 16 + i * 7, i ? g3 : line)
  s.paint(name, [0.5, 0, face(W, H)])
}
for (const [size, colours, disks] of [['128', [b2, b1, b4], 88], ['256', [gr2, gr1, gr3], 177], ['512', [r2, r1, r3], 355]]) loud(`card_flash_${size}mb`, colours, 'KESTREL', 'USB FLASH DRIVE', [size, 'MB'], ['USB 2.0', `${disks}`, 'FLOPPIES'])
for (const [size, line, speed] of [['16', t2, 100], ['64', b3, 200], ['256', k1, 400]]) quiet(`card_flash_${size}gb`, [white, ink, line], 'KESTREL', 'SLIM DRIVE', `${size}GB`, [`${speed} MB PER SEC`, 'USB 3.2'])
for (const n of [1, 3]) loud(`card_cat5_${n}m`, [a2, r1, a3], 'LINKWELL', 'NETWORK CABLE', [`${n}`, n === 1 ? 'METRE' : 'METRES'], ['CAT 5E', 'RJ45', '100 MBIT'])
for (const [n, line] of [[1, t3], [3, b4], [5, p3]]) quiet(`card_cat7_${n}m`, [ink, white, line], 'LINKWELL', 'CAT 7 SHIELDED', `${n}M`, ['10 GIGABIT', 'RJ45'])
{
  const s = sheet(96, 128, g5)
  hang(s, g2)
  s.word('HOW TO USE', 48, 13, ink)
  for (const y of [22, 48, 74]) s.table(8, y, 80, 22)
  s.bars(50, 104, 38, 18)
  s.word('KEEP DRY', 26, 110, g2)
  s.paint('card_back', [0.6, 0, face(96, 128)])
}
// Thin and stiff, with the light caught along its edges
part('blister_clear', [0.06, 0, { ...face(32, 32), alpha: 'blend' }], (x, y) => {
  const edge = Math.min(x, y, 31 - x, 31 - y), streak = x + y > 18 && x + y < 23
  return [[b6, white], edge < 1 || streak ? 1 : 0, 0.5, { alpha: edge < 1 ? 0.5 : streak ? 0.3 : 0.08 }]
})
part('shrink_wrap', [0.08, 0.5, { size: [32, 32], lift: 0, alpha: 'blend' }], (x, y) => [[b6, white], 0.8, 0.5, { alpha: mod(x * 3 + y, 32) < 2 || mod(x - y * 2, 32) < 1 ? 0.34 : 0.07 }])
for (const [name, back] of [['128mb', b2], ['256mb', gr2], ['512mb', r2], ['16gb', g1], ['64gb', g1], ['256gb', g1]]) {
  const old = name.endsWith('mb'), s = sheet(32, 16, old ? g6 : back)
  s.word(`${parseInt(name, 10)}${old ? 'MB' : 'G'}`, 16, 5, old ? back : white)
  s.paint(`tag_flash_${name}`, [0.4, 0, face(32, 16)])
}

// ---- Discs, seen from above and from below. The hole and what is round the disc are not there at all
const N = 128, spot = (x, y) => [Math.hypot(x - 63.5, y - 63.5) / 64, Math.atan2(y - 63.5, x - 63.5)], gone = r => (r > 1 || r < 0.125 ? 0 : 1)
for (const [name, title, lines, [back, band, ring]] of [['cdr', 'CD-R', ['700MB', '80 MIN', '52X'], [g5, b2, a3]], ['dvdr', 'DVD-R', ['4.7GB', '120 MIN', '16X'], [g4, p2, t3]]]) {
  const s = sheet(N, N, back)
  s.rect(0, 22, N, 22, band)
  s.rect(0, 44, N, 2, ring)
  s.large(title, 64, 28, white)
  s.word('MIRADISC', 64, 13, ink)
  for (const i of range(0, 3)) s.rect(26, 96 + i * 7, 76, 1, g3)
  for (const [t, x, y] of [[lines[0], 21, 62], [lines[2], 107, 62], [lines[1], 64, 88]]) s.word(t, x, y, ink)
  s.oval(63.5, 63.5, 21, 21, (u, v) => (Math.hypot(u, v) > 0.92 ? g3 : g6))
  s.oval(63.5, 63.5, 13, 13, g4)
  s.paint(`disc_${name}`, [0.3, 0, { ...face(N, N), alpha: 'cutout' }], null, (x, y) => ({ alpha: gone(spot(x, y)[0]) }))
}
// The side that is read: dye with the colours of the rainbow in it, in wedges
for (const [name, dye] of [['cdr', [gr3, t3, b5, white]], ['dvdr', [p1, p2, p3, k2]]]) part(`disc_${name}_under`, [0.12, 0, { ...face(N, N), metal: 0.3, alpha: 'cutout' }], (x, y) => {
  const [r, a] = spot(x, y), wedge = Math.cos(a * 2 + 0.6)
  return [r < 0.3 ? [g4, g5] : wedge > 0.93 ? [r3, a4, gr3, t3, b4, p3] : dye, r < 0.3 ? 0.5 : wedge > 0.93 ? r : 0.3 + Math.max(0, wedge) * 0.5, 0.5, { alpha: gone(r) }]
})
// The edge of many of them in a pile
part('disc_stack', [0.2, 0.6, { size: [32, 32], lift: 0.2 }], (x, y) => [[b5, b6, white], y % 4 === 3 ? 0 : 0.7, y % 4 === 3 ? 0 : 1])
// Paper for the case of a disc, and the big label round a tub of them
for (const [name, title, size, speed, [back, deep, light], w, count] of [['cdr', 'CD-R', '700MB', '80 MINUTES', [b2, b1, b4], 128, 50], ['dvdr', 'DVD-R', '4.7GB', '120 MINUTES', [p2, p1, p3], 96, 25]]) {
  const h = 128, s = sheet(w, h, back), m = w / 2
  s.fade(0, 0, w, h, [light, back, deep])
  for (const i of range(0, 5)) s.oval(w * 0.72, h * 0.62, 46 - i * 8, 46 - i * 8, (u, v) => (Math.hypot(u, v) > 0.94 ? light : null))
  s.rect(0, 9, w, 23, white)
  s.word('MIRADISC', m, 13, ink, { tall: true })
  s.word('BLANK DISC', m, 24, r2)
  s.stroke(title, m, 44, { w: name === 'cdr' ? 18 : 10, h: 24, t: 2.2, fill: white, edge: ink, o: 1.5 })
  s.large(size, m, 84, a3, ink)
  s.word(speed, m, 100, white, { shadow: ink })
  s.word('RECORD ONCE', m, 115, light)
  s.paint(`insert_${name}`, [0.25, 0, face(w, h)])
  const t = sheet(128, 64, back)
  t.fade(0, 0, 128, 64, [light, back, deep])
  for (const x of [32, 96]) {
    t.word('MIRADISC', x, 6, white, { tall: true, shadow: ink })
    t.large(title, x, 20, white, ink)
    t.word(speed, x, 36, a4, { shadow: ink })
    t.rect(x - 20, 46, 40, 12, a3)
    t.word(`${count} PACK`, x, 50, ink)
  }
  t.paint(`wrap_${name}`, [0.3, 0, face(128, 64)])
}
{
  const s = sheet(96, 64, white), rnd = random(77)
  for (const i of range(0, 9)) s.rect(8, 8 + i * 6, Math.floor(40 + rnd() * 40), 1, i ? g4 : ink)
  s.paint('insert_notes', [0.6, 0, face(96, 64)])
}
