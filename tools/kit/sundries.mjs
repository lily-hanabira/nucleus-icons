// What is printed and painted on laptops, peripherals and tools: keys without a number pad, pads to stroke, stickers, labels
// round cans, and the cards that small things hang on. See laptops.mjs, peripherals.mjs and bench.mjs for the shapes
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, gr1, gr2, gr3, a2, a3, a4, r1, r2, r3, p1, p2, p3, k1 } from '../lib.mjs'
import { range } from '../pixels.mjs'
import { section } from '../texture-lib.mjs'
import { sheet } from './print.mjs'
import { loud, quiet } from './media.mjs'

const [t1, t2, t3] = ramps.teal, face = (w, h) => ({ fit: 'face', size: [w, h], lift: 0 }), RAINBOW = [r3, a2, a3, gr3, t3, b4, p3, k1]
section('sundry')

// ---- Six rows of keys on the deck of a laptop, with the short one at the top and the arrows at the bottom right
for (const [name, back, key, mark, edge] of [['black', g1, ink, g4, g2], ['grey', g3, g5, g2, g4], ['white', g5, white, g3, g4], ['lit', ink, g1, null, g2]]) {
  const W = 192, H = 64, s = sheet(W, H, back), tint = x => (name === 'lit' ? RAINBOW[Math.min(7, Math.floor((x / W) * 8))] : mark)
  const cap = (x, y, w, h) => {
    s.rect(x, y, w, h, key)
    s.rect(x, y + h - 1, w, 1, edge)
    s.rect(x + Math.floor(w / 2) - 1, y + Math.floor(h / 2) - 1, w > 20 ? 1 : 3, 2, w > 20 ? key : tint(x))
  }
  for (const i of range(0, 14)) cap(3 + Math.round(i * 13.4), 2, 11, 6)
  // [how many, how wide the first and the last are]
  for (const [j, [n, first, last]] of [[14, 11, 20], [14, 18, 13], [13, 22, 22], [12, 28, 29]].entries()) {
    const each = (186 - first - last) / (n - 2)
    for (const i of range(0, n)) {
      const x = i === 0 ? 3 : Math.round(3 + first + (i - 1) * each), w = i === 0 ? first - 2 : i === n - 1 ? last - 1 : Math.floor(each) - 2
      cap(x, 10 + j * 11, w, 9)
    }
  }
  for (const [x, w] of [[3, 13], [18, 13], [33, 13], [48, 15], [65, 62], [129, 13]]) cap(x, 54, w, 8)
  for (const [x, y] of [[148, 58], [162, 54], [162, 58], [176, 58]]) cap(x, y, 12, 4)
  s.paint(`keys_note_${name}`, [0.5, 1, { ...face(W, H), ...(name === 'lit' && { glow: 0.9 }) }], (x, y) => (s.px[y * W + x] === back ? 0 : 0.8), (x, y) => (name === 'lit' && RAINBOW.includes(s.px[y * W + x]) ? { glow: s.px[y * W + x] } : {}))
}
for (const [name, back, line] of [['touchpad', g4, g3], ['touchpad_dark', g1, g2]]) {
  const s = sheet(64, 32, back)
  for (const y of [0, 31]) s.rect(0, y, 64, 1, line)
  for (const x of [0, 63]) s.rect(x, 0, 1, 32, line)
  s.paint(name, [0.35, 0, face(64, 32)])
}
// What is stuck to a palm rest until the laptop dies
for (const [name, back, line, words] of [['core', b2, b4, ['CORVEX', 'C7']], ['ready', white, gr3, ['HD', 'READY']]]) {
  const s = sheet(32, 32, back)
  for (const k of [0, 31]) {
    s.rect(0, k, 32, 1, line)
    s.rect(k, 0, 1, 32, line)
  }
  s.word(words[0], 16, 8, back === white ? ink : white)
  s.word(words[1], 16, 18, back === white ? gr2 : a3, { tall: true })
  s.paint(`sticker_${name}`, [0.25, 0, face(32, 32)])
}

// ---- A mat with a beast on it, as if that made the hand faster
{
  const W = 128, H = 128, s = sheet(W, H, ink)
  for (const y of range(0, H)) for (const x of range(0, W)) {
    const r = Math.hypot(x - 74, y - 58), a = Math.atan2(y - 58, x - 74)
    if (Math.sin(a * 3 + r * 0.14) > 0.62 && r > 20 && (x + y) % 2) s.set(x, y, r < 52 ? r2 : r1)
  }
  // A head made of slabs: jaw, horns and one eye
  const slab = (points, c) => { for (const y of range(0, H)) for (const x of range(0, W)) if (points.every(([x0, y0], i) => { const [x1, y1] = points[(i + 1) % points.length]; return (x1 - x0) * (y - y0) - (y1 - y0) * (x - x0) >= 0 })) s.set(x, y, c) }
  slab([[40, 50], [86, 34], [98, 58], [70, 72]], r2)
  slab([[26, 58], [44, 48], [72, 70], [34, 68]], r3)
  slab([[34, 72], [72, 72], [84, 88], [46, 80]], r2)
  slab([[84, 36], [112, 14], [98, 54]], a3)
  slab([[74, 38], [92, 12], [86, 38]], a2)
  for (const i of range(0, 5)) slab([[36 + i * 7, 68], [41 + i * 7, 68], [38 + i * 7, 74]], white)
  s.rect(62, 50, 10, 4, a4)
  s.rect(65, 50, 3, 4, ink)
  s.word('VOLTARI', 28, 112, white, { tall: true })
  s.rect(8, 122, 40, 1, r2)
  s.paint('mat_dragon', [0.9, 0.2, face(W, H)])
}
// The page that every printer makes first
{
  const s = sheet(96, 64, white)
  s.word('TEST PAGE', 48, 6, ink, { tall: true })
  for (const [i, c] of [ink, b4, k1, a3, r2, gr2].entries()) s.rect(8 + i * 14, 18, 12, 12, c)
  for (const i of range(0, 6)) s.rect(8, 36 + i * 4, i === 5 ? 40 : 80, 1, g4)
  s.paint('print_test', [0.9, 0, face(96, 64)])
}
// ---- Floppies. A label with lines to write on, and the card round ten of them
{
  const s = sheet(96, 96, ink)
  s.rect(0, 0, 96, 96, g1)
  s.rect(12, 46, 72, 50, white)
  s.rect(12, 46, 72, 9, b2)
  s.word('HD 1.44 MB', 48, 48, white)
  for (const y of [64, 73, 82]) s.rect(17, y, 62, 1, g4)
  s.paint('floppy_label', [0.4, 0, face(96, 96)])
  const t = sheet(128, 64, b2)
  t.fade(0, 0, 128, 64, [b3, b2, b1])
  t.word('MIRADISC', 64, 6, white, { tall: true, shadow: ink })
  t.stroke('FLOPPY', 46, 20, { w: 9, h: 14, t: 1.6, fill: a3, edge: ink, o: 1.2 })
  t.oval(104, 30, 17, 17, r2)
  t.large('10', 104, 22, white)
  t.word('PACK', 104, 35, white)
  t.word('1.44 MB FORMATTED', 46, 45, white, { shadow: ink })
  t.word('HIGH DENSITY', 46, 54, b5)
  t.paint('floppy_card', [0.3, 0, face(128, 64)])
}

// ---- Round a can, a bottle and a tub, with the front in the middle and again at the back
const wrap = (name, w, h, back, draw) => {
  const s = sheet(w, h, back)
  for (const x of [w * 0.25, w * 0.75]) draw(s, x)
  s.paint(`label_${name}`, [0.25, 0, face(w, h)])
}
wrap('duster', 192, 128, b2, (s, m) => {
  s.fade(m - 48, 0, 96, 128, [b4, b3, b2, b1])
  for (const i of range(0, 7)) for (const k of range(0, 34)) s.set(m - 40 + k * 2 + i * 3, 66 + i * 3 - Math.round(Math.sin(k / 6 + i) * 3), i % 2 ? white : b5)
  s.word('PUFFIN', m, 10, white, { tall: true, shadow: ink })
  s.stroke('AIR', m, 24, { w: 18, h: 22, t: 3, fill: white, edge: ink, o: 1.6 })
  s.word('DUSTER', m, 53, a3, { tall: true, shadow: ink })
  s.rect(m - 34, 92, 68, 13, r2)
  s.word('HOLD UPRIGHT', m, 96, white)
  s.word('400 ML', m, 112, white, { tall: true })
})
wrap('spray', 128, 64, white, (s, m) => {
  s.rect(m - 32, 0, 64, 14, t2)
  s.word('PUFFIN', m, 4, white, { tall: true })
  s.large('SCREEN', m, 19, t1)
  s.word('CLEANER', m, 33, ink)
  s.rect(m - 26, 43, 52, 1, t3)
  s.word('NO STREAKS', m, 48, g2)
  s.word('100 ML', m, 56, g2)
})
wrap('wipes', 192, 96, g6, (s, m) => {
  s.rect(m - 48, 0, 96, 20, b2)
  s.word('PUFFIN', m, 7, white, { tall: true })
  s.stroke('WIPES', m, 28, { w: 11, h: 16, t: 2, fill: b1 })
  s.word('FOR SCREENS AND KEYS', m, 52, ink)
  s.oval(m, 76, 15, 13, a3)
  s.large('100', m, 71, ink)
})
{
  const s = sheet(128, 64, ink)
  s.rect(0, 0, 128, 3, r2)
  s.stroke('IRONWORK', 64, 13, { w: 10, h: 14, t: 1.8, fill: white })
  s.word('64 BITS FOR EVERY SCREW', 64, 38, g4)
  s.word('PRO', 64, 50, r3, { tall: true })
  s.paint('label_toolkit', [0.5, 0, face(128, 64)])
}

// ---- Cards. The old ones shout and the new ones whisper, as in media.mjs
loud('card_driver_ph2', [r2, r1, r3], 'IRONWORK', 'SCREWDRIVER', ['PH2', 'CROSS'], ['STEEL', 'MAGNET', '100 MM'], [96, 320])
loud('card_driver_slot_6', [b2, b1, b4], 'IRONWORK', 'SCREWDRIVER', ['6MM', 'FLAT'], ['STEEL', 'MAGNET', '120 MM'], [96, 320])
loud('card_driver_torx_t8', [gr2, gr1, gr3], 'IRONWORK', 'SCREWDRIVER', ['T8', 'STAR'], ['STEEL', 'MAGNET', '70 MM'], [96, 320])
loud('card_drivers_small', [a2, r1, a3], 'IRONWORK', 'PRECISION SET', ['6', 'PIECES'], ['FOR TINY', 'SCREWS'])
loud('card_mouse_beige', [b2, b1, b4], 'TAPWELL', 'WHEEL MOUSE', ['3', 'BUTTONS'], ['PLUG IN', 'AND GO'], [128, 192])
loud('card_headset', [p2, p1, p3], 'SONORA', 'TALK HEADSET', ['2M', 'CABLE'], ['FOR CALLS', 'IN STEREO'])
loud('card_strap', [gr2, gr1, gr3], 'IRONWORK', 'WRIST STRAP', ['1M', 'CORD'], ['SAVES', 'CHIPS'])
quiet('card_paste', [ink, white, t3], 'VOLTARI', 'THERMAL PASTE', '4G', ['12 W PER MK'], [96, 192])
quiet('card_tweezers', [white, ink, r2], 'IRONWORK', 'TWEEZERS', 'ESD', ['FINE TIP'], [96, 192])
quiet('card_ties', [white, ink, b3], 'LINKWELL', 'CABLE TIES', '100', ['IN 3 COLOURS'], [96, 192])
quiet('card_hub', [white, ink, b3], 'LINKWELL', 'USB HUB', '4 PORT', ['5 GB PER SEC'])
quiet('card_webcam', [ink, white, gr3], 'SONORA', 'WEBCAM', '1080P', ['60 PICTURES', 'TWO MICS'])
quiet('card_mouse', [ink, white, k1], 'VOLTARI', 'GAMING MOUSE', '26000', ['DOTS PER INCH'], [128, 192])
quiet('card_ink_black', [white, ink, ink], 'INKWELL', 'BLACK INK', '12ML', ['220 PAGES'])
quiet('card_ink_colour', [white, ink, k1], 'INKWELL', 'COLOUR INK', '3X4ML', ['160 PAGES'])
{
  const s = sheet(64, 32, white)
  s.rect(0, 0, 64, 8, b2)
  s.word('INKWELL', 32, 2, white)
  s.table(4, 12, 34, 16)
  s.bars(42, 12, 18, 15)
  s.paint('label_ink', [0.5, 0, face(64, 32)])
}
