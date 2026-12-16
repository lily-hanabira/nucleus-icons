// The rest of a shop: sweets by the till, what a household runs out of, and the signs, screens and surfaces. See shop.mjs for the shapes
import { ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { range, random, mod } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { soft, rough } from './common.mjs'
import { sheet, label, packet, leaf } from './print.mjs'
import { melfood } from './brands.mjs'
import { FLAVOURS, disc } from './market.mjs'

const face = (w, h) => ({ fit: 'face', size: [w, h], lift: 0 })
// Big lettering made to fit a width
const fitted = (s, text, cx, y, width, h, t, colours) => {
  const gap = t * 2 + 1
  s.stroke(text, cx, y, { w: Math.min(h, (width - gap * (text.length - 1)) / text.length), h, t, gap, ...colours })
}

section('sweets')
{
  // Bars: the front is the top 21 rows of the sheet, the back the rest
  const bar = (name, [back, deep, fill, edge], words, draw) => {
    const s = sheet(64, 32, back)
    for (const y of range(0, 21)) for (const x of range(0, 64)) if (x + y * 0.8 > 54) s.set(x, y, deep)
    draw?.(s)
    fitted(s, name.toUpperCase(), 31, 4, 50, 7, 1, { fill, edge, o: 1.5, slant: 0.16 })
    s.word(words, 31, 14, white, { shadow: edge })
    s.rect(0, 21, 64, 11, deep)
    s.table(6, 22, 26, 9)
    s.bars(38, 22, 20, 9)
    for (const x of [0, 1, 2, 61, 62, 63]) for (const y of range(0, 32)) s.set(x, y, (x + y) % 2 ? deep : back)
    s.paint(`bar_${name}`, [0.2, 1, { ...face(64, 32), lift: 0.3 }], (x, y) => (x < 3 || x > 60 ? (y % 2 ? 0.8 : 0.2) : 0.5 + Math.sin(x / 4 + y / 3) * 0.1))
  }
  const dots = (c, n) => s => { for (const i of range(0, n)) s.ball(5 + ((i * 23) % 56), 3 + ((i * 7) % 16), 2, 1.6, c) }
  bar('kronk', [n1, ink, a3, ink], 'CARAMEL NUT', dots([n1, n2, n3], 9))
  bar('luno', [b1, p1, white, p1], 'MALT', s => { for (const i of range(0, 22)) s.set(4 + (i * 29) % 56, 2 + (i * 11) % 18, i % 3 ? a4 : white) })
  bar('hazlo', [a2, a1, white, n1], 'HAZELNUT', dots([n1, n2, n4], 8))
  bar('cocova', [b4, b2, white, b1], 'COCONUT', s => { for (const i of range(0, 8)) s.oval(i * 9, 22, 6, 3, white) })
  bar('mintor', [gr1, ink, gr4, ink], 'DARK MINT', s => { for (const x of [7, 55]) leaf(s, x, 5, x < 30 ? 1 : -1, 3) })
  bar('zigga', [r2, r1, a4, r1], 'WAFER', s => { for (const x of range(0, 64)) s.rect(x, 10 + Math.abs((x % 12) - 6), 1, 2, a2) })
  bar('bublo', [p2, p1, white, p1], 'AERATED', s => { for (const i of range(0, 12)) s.oval(4 + (i * 19) % 58, 2 + (i * 7) % 17, 2, 2, (u, v) => (u * u + v * v > 0.5 ? p3 : null)) })
  bar('bisko', [k2, k1, white, r1], 'BISCUIT', dots([a1, n3, n4], 7))

  // Slabs, the front over the back
  for (const [name, back, deep, piece] of [['milk', b2, b1, [n1, n2, n3]], ['dark', g1, ink, [ink, n1, n2]], ['white', n4, a1, [n4, n5, white]], ['hazelnut', gr1, ink, [n1, n2, a2]]]) {
    const s = sheet(64, 64, back)
    s.rect(0, 22, 64, 10, deep)
    melfood(s, 31, 2)
    s.word(name.toUpperCase(), 22, 13, white, { shadow: deep, tall: true })
    s.word('CHOCOLATE', 32, 24, white)
    for (const i of range(0, 4)) {
      const [x, y] = [46 + (i % 2) * 8, 10 + Math.floor(i / 2) * 6]
      s.rect(x, y, 7, 5, piece[1])
      s.rect(x, y, 7, 1, piece[2])
      s.rect(x, y + 4, 7, 1, piece[0])
      if (name === 'hazelnut') s.ball(x + 3, y + 2, 1.5, 1.5, [n2, a2, a4])
    }
    s.rect(0, 32, 64, 32, deep)
    s.table(5, 36, 30, 24)
    s.bars(40, 44, 20, 14)
    s.paint(`choc_${name}`, [0.3, 0.2, face(64, 64)])
  }
  part('chocolate', [0.34, 1.6, { size: [32, 32] }], (x, y) => {
    const [u, v] = [mod(x, 16), mod(y, 16)], edge = Math.min(u, v, 15 - u, 15 - v)
    return [[ink, n1, n2], edge < 1 ? 0.1 : u < 3 || v < 3 ? 0.95 : u > 12 || v > 12 ? 0.35 : 0.6, edge < 1 ? 0 : edge < 3 ? 0.6 : 1]
  })
  for (const [name, back, deep, word] of [['mint', b4, b1, 'COOL MINT'], ['berry', p2, p1, 'WILD BERRY'], ['lemon', a3, a1, 'LEMON']]) {
    const s = sheet(64, 32, back)
    s.rect(0, 20, 64, 12, deep)
    fitted(s, 'CHOOBA', 31, 5, 52, 10, 1.4, { fill: white, edge: deep, o: 1.6, slant: 0.12 })
    s.word(word, 31, 23, white)
    s.paint(`gum_${name}`, [0.3, 0.2, face(64, 32)])
  }
  const mints = sheet(64, 32, white)
  for (const y of range(0, 32)) for (const x of range(0, 64)) if (mod(x + y, 16) < 8) mints.set(x, y, b6)
  fitted(mints, 'BRRR', 31, 5, 44, 12, 1.8, { fill: b3, edge: b1, o: 1.6 })
  mints.word('MINTS', 31, 23, b1, { tall: true })
  mints.paint('mints_lid', [0.3, 0.2, face(64, 32)])
  for (const [name, c] of [['red', [r2, white]], ['green', [gr2, a4]], ['violet', [p2, k3]]]) part(`lolly_${name}`, [0.12, 0.3, face(32, 32)], (x, y) => {
    const [u, v] = [x - 15.5, y - 15.5]
    return [[c[Math.floor(mod(Math.atan2(v, u) / 6.283 * 4 + Math.hypot(u, v) / 9, 1) * 2)]], 0.5, 0.5]
  })
}

section('everyday')
{
  const foam = (s, x, y, c) => { for (const [dx, dy, r] of [[-6, 1, 3], [0, -3, 2.5], [5, 1, 4], [-1, 4, 2]]) s.oval(x + dx, y + dy, r, r, (u, v) => (u * u + v * v > 0.6 ? c : u + v < -0.7 ? white : b6)) }
  const bubbles = c => s => foam(s, 48, 23, c), drop = c => s => s.oval(48, 23, 4, 6, (u, v) => (Math.abs(u) > 0.35 + v * 0.7 ? null : u < -0.3 ? white : c))
  const splash = s => {
    s.rect(44, 18, 9, 11, b5)
    s.rect(45, 20, 7, 8, white)
    for (const [x, y] of [[41, 20], [55, 19], [40, 25], [56, 25]]) s.set(x, y, b3)
  }
  for (const [name, band, trim] of [['whole', b2, b1], ['semi', gr2, gr1], ['skimmed', r2, r1]]) label(`milk_${name}`, { back: b6, band, trim, lines: [{ whole: 'WHOLE', semi: 'SEMI', skimmed: 'SKIM' }[name], 'MILK'], shadow: trim, side: 'MEL' }, splash)
  label('washing_up_liquid', { back: gr4, band: gr1, trim: a3, lines: ['WASHING', 'UP'], side: 'SUDSO', gloss: 0.25 }, bubbles(gr2))
  label('bleach', { back: a3, band: b1, trim: r2, lines: ['BLEACH'], side: 'SUDSO', gloss: 0.25 }, drop(b2))
  label('shampoo', { back: k3, band: p1, trim: p3, lines: ['SHAMPOO'], side: 'MEL', gloss: 0.25 }, bubbles(p2))
  label('shower_gel', { back: b6, band: b2, trim: b4, lines: ['SHOWER', 'GEL'], side: 'MEL', gloss: 0.25 }, drop(b3))
  label('ketchup', { back: r3, band: r1, trim: a3, lines: ['KETCHUP'], side: 'MEL', gloss: 0.25 }, s => {
    s.ball(48, 23, 6, 5.5, [r1, r2, r4])
    leaf(s, 48, 18, 1, 3)
    leaf(s, 48, 18, -1, 3)
  })
  label('mayonnaise', { back: b6, band: b1, trim: a3, lines: ['MAYO'], side: 'MEL', gloss: 0.25 }, s => s.oval(48, 23, 5, 6, (u, v) => (u + v > 0.8 ? n4 : n5)))
  label('mustard', { back: a3, band: n1, trim: r2, lines: ['MUSTARD'], side: 'MEL', gloss: 0.25 }, s => {
    for (const i of range(0, 9)) s.ball(42 + (i % 5) * 3 + (i > 4 ? 1.5 : 0), 21 + (i > 4 ? 4 : 0), 1.4, 1.4, [n1, a1, a4])
  })
  label('brown_sauce', { back: n4, band: n1, trim: r2, lines: ['BROWN', 'SAUCE'], side: 'MEL', gloss: 0.25 }, drop(n1))
  label('barbecue_sauce', { back: a2, band: r1, trim: ink, lines: ['BARBECUE', 'SAUCE'], side: 'MEL', gloss: 0.25 }, s => s.oval(48, 23, 5, 6.5, (u, v) => (v < -0.2 && Math.abs(u) > (v + 1) * 0.9 ? null : v > 0.1 && Math.abs(u) < 0.5 ? a4 : r2)))
  label('salad_cream', { back: gr4, band: gr1, trim: a3, lines: ['SALAD', 'CREAM'], side: 'MEL', gloss: 0.25 }, s => {
    leaf(s, 48, 23, 1, 5)
    leaf(s, 48, 23, -1, 5)
  })
  label('soy_sauce', { back: n5, band: r2, trim: ink, lines: ['SOY', 'SAUCE'], side: 'MEL' }, drop(ink))
  label('vinegar', { back: n5, band: n1, trim: a2, lines: ['MALT', 'VINEGAR'], side: 'MEL' }, drop(n2))
  label('coffee', { back: n4, band: n1, trim: a2, lines: ['INSTANT', 'COFFEE'], side: 'MEL' }, s => { for (const [x, y] of [[43, 23], [49, 20], [54, 25], [48, 27]]) s.oval(x, y, 3.4, 2.4, (u, v) => (Math.abs(v - u * 0.3) < 0.25 ? ink : v < 0 ? n2 : n1)) })
  label('oil_sunflower', { back: a4, band: a1, trim: n1, lines: ['SUNFLOWER', 'OIL'], side: 'MEL' }, s => {
    for (const i of range(0, 10)) s.oval(48 + Math.cos(i * 0.628) * 5, 23 + Math.sin(i * 0.628) * 4.4, 2, 2, a2)
    s.oval(48, 23, 3.4, 3, n1)
  })
  // Rolls of biscuits
  label('biscuits_oat', { back: n4, band: r2, trim: a3, lines: ['OAT', 'BISCUITS'], shadow: r1, side: 'MEL', gloss: 0.25 }, s => { for (const x of [41, 48, 55]) s.oval(x, 23, 4, 5, (u, v, i, j) => ((i * 3 + j * 5) % 7 < 1 ? n1 : u * u + v * v > 0.7 ? n2 : n3)) })
  label('biscuits_chocolate', { back: a2, band: n1, trim: a4, lines: ['CHOCOLATE', 'BISCUITS'], side: 'MEL', gloss: 0.25 }, s => { for (const x of [41, 48, 55]) s.oval(x, 23, 4, 5, (u, v) => (v > 0.4 ? n3 : u + v < -0.7 ? n2 : n1)) })
  for (const [name, lines, art] of [['vanilla', ['VANILLA'], 'vanilla'], ['strawberry', ['STRAWBERRY'], 'strawberry'], ['chocolate', ['CHOCOLATE'], null]]) {
    const [back, deep, picture] = art ? FLAVOURS[art] : [n2, n1, null], draw = picture ?? ((s, x, y, r) => {
      s.rect(x - r * 0.8, y - r * 0.6, r * 1.6, r * 1.3, n1)
      s.rect(x - r * 0.8, y - r * 0.6, r * 1.6, 1, n3)
      s.rect(x, y - r * 0.6, 1, r * 1.3, ink)
    })
    label(`ice_cream_${name}`, { back: art === 'vanilla' ? a4 : white, band: back, trim: deep, shadow: deep, lines, side: 'MEL', gloss: 0.34 }, s => draw(s, 48, 23, 6))
    disc(`ice_cream_lid_${name}`, 64, back, white, (s, c) => {
      melfood(s, 31, 10)
      s.word('ICE CREAM', 32, 22, white, { shadow: deep, tall: true })
      draw(s, c, 43, 9)
    })
  }

  // Cartons: three quarters of the sheet for the front, and the rest for the sides
  const pack = (name, back, deep, lines, draw) => {
    const s = sheet(64, 64, back)
    for (const y of range(24, 64)) for (const x of range(0, 48)) if (Math.hypot(x - 23.5, y - 44) < 17) s.set(x, y, white)
    for (const [i, line] of lines.entries()) s.word(line, 23.5, 5 + i * 9, white, { tall: true, shadow: deep })
    draw(s, 23.5, 43)
    s.rect(48, 0, 1, 64, deep)
    s.table(50, 14, 13, 28)
    s.bars(50, 48, 13, 10)
    s.paint(name, [0.48, 0.2, face(64, 64)])
  }
  const tooth = (s, x, y) => s.oval(x, y, 8, 9, (u, v) => (v > 0.2 && Math.abs(u) < 0.2 ? null : u + v > 0.7 ? b5 : b6))
  pack('washing_powder', b2, b1, ['SUDSO', 'POWDER'], (s, x, y) => {
    foam(s, x - 1, y - 6, b3)
    foam(s, x + 1, y + 6, b2)
  })
  pack('tea', r2, r1, ['TEA', '80 BAGS'], (s, x, y) => {
    s.oval(x, y + 9, 13, 3, g5)
    s.oval(x + 9, y + 2, 5, 5, (u, v) => (u * u + v * v > 0.4 ? b3 : null))
    s.oval(x, y - 2, 10, 11, (u, v) => (v < 0 ? null : b3))
    s.oval(x, y - 2, 10, 3, n2)
    for (const i of range(0, 7)) s.rect(x - 3 + Math.sin(i) * 1.4, y - 6 - i, 1, 1, g4)
  })
  pack('tissues', k2, k1, ['TISSUES'], (s, x, y) => {
    s.oval(x, y + 6, 12, 4, k1)
    for (const i of range(0, 16)) s.rect(x - i / 2 - 2, y - 9 + i, i + 4, 1, i % 5 === 4 ? g5 : b6)
  })
  pack('dishwasher_tablets', gr2, gr1, ['DISH', 'TABLETS'], (s, x, y) => {
    for (const i of range(0, 4)) {
      const [u, v] = [x - 9 + (i % 2) * 10, y - 8 + (i >> 1) * 9]
      s.rect(u, v, 8, 7, b5)
      s.rect(u, v, 8, 2, b3)
      s.oval(u + 3.5, v + 4, 2, 2, r3)
    }
  })
  pack('toothpaste', b3, r2, ['FRESH', 'MINT'], tooth)
  pack('nappies', b4, b2, ['NAPPIES', '40'], (s, x, y) => {
    s.ball(x, y - 2, 9, 9, [n3, n4, n5])
    for (const i of [-3, 3]) s.rect(x + i, y - 3, 1, 2, ink)
    s.rect(x - 2, y + 2, 5, 1, r2)
    s.rect(x - 1, y - 12, 3, 3, n2)
  })
  const kibble = colours => (s, x, y, i) => s.ball(x, y, 2.6, 2.2, i % 3 ? colours : [r1, r2, r3])
  const paw = s => {
    s.oval(23.5, 34, 3.4, 3, white)
    for (const x of [-4, 0, 4]) s.oval(23.5 + x, 29 + Math.abs(x) / 4, 1.3, 1.5, white)
  }
  packet('kibble_dog', { back: a1, deep: n1, seal: n2, lines: ['DOG', 'FOOD'] }, kibble([n1, n2, n3]), paw)
  packet('kibble_cat', { back: p2, deep: p1, seal: p3, lines: ['CAT', 'FOOD'] }, kibble([n2, n3, n4]), paw)

  // Boxes and blocks 64 x 32, the same on every side
  const block = (name, back, deep, lines, weight, gloss = 0.3) => {
    const s = sheet(64, 32, back)
    s.rect(0, 23, 64, 9, deep)
    melfood(s, 31, 1)
    for (const [i, line] of lines.entries()) s.word(line, 32, lines.length > 1 ? 11 + i * 6 : 13, white, { shadow: deep, tall: lines.length === 1 })
    s.word(weight, 32, 25, white)
    s.paint(name, [gloss, 0.2, face(64, 32)])
  }
  block('butter', a3, a1, ['BUTTER'], '250G')
  block('cheddar', a2, r1, ['MATURE', 'CHEDDAR'], '350G', 0.2)
  block('eggs_label', gr2, gr1, ['FREE RANGE', 'EGGS'], '6 LARGE')
  block('loaf_white', r3, r1, ['WHITE', 'BREAD'], '800G', 0.2)
  block('loaf_wholemeal', n2, n1, ['WHOLEMEAL', 'BREAD'], '800G', 0.2)
  block('crumpets', a1, n1, ['CRUMPETS'], '6 PACK', 0.2)
  block('burger_buns', r2, r1, ['BURGER', 'BUNS'], '4 PACK', 0.2)
  block('hot_cross_buns', p2, p1, ['HOT CROSS', 'BUNS'], '4 PACK', 0.2)
  block('croissants', b2, b1, ['BUTTER', 'CROISSANTS'], '4 PACK', 0.2)
  block('toilet_roll', b3, b1, ['TOILET', 'ROLL'], '4 PACK')
  block('kitchen_roll', gr2, gr1, ['KITCHEN', 'ROLL'], '2 PACK')
  block('soap', k2, k1, ['SOAP'], '3 BARS')
  block('bin_bags', g2, ink, ['BIN BAGS'], '30')
  block('batteries', g1, a1, ['BATTERIES'], '4 X AA')
  part('cheese_cheddar', [0.4, 0.3, { size: [32, 32] }], (x, y) => [[a2, a3, a3], 0.3 + soft(x * 2, y * 2) * 0.6, 0.5])
  part('tissue_roll', [0.95, 0.5, { size: [32, 32] }], (x, y) => [mod(y, 16) < 1 ? [g5] : (mod(x, 8) - 4) ** 2 + (mod(y, 8) - 4) ** 2 < 3 ? [g6] : [white], 0.5, 0.5])
  part('tissue_roll_end', [0.95, 0.5, face(32, 32)], (x, y) => {
    const d = Math.hypot(x - 15.5, y - 15.5)
    return d < 4 ? [[n1], 0.5, 0] : d < 5.6 ? [[n3], 0.5, 0.4] : [[mod(d, 3) < 1 ? g6 : white], 0.5, 0.5]
  })
  part('pastry', [0.45, 0.8, { size: [32, 32] }], (x, y) => [[n2, a1, a2, n3, n4], 0.2 + soft(x * 2, y * 2) * 0.5 + Math.sin((y / 32) * Math.PI * 8) * 0.22, 0.5 + Math.sin((y / 32) * Math.PI * 8) * 0.4])
  part('crust', [0.75, 0.8, { size: [32, 32] }], (x, y) => (mod(x + y * 2, 32) < 4 ? [[n4, n5], 0.5, 0.9] : [[n2, a1, n3, a2], 0.3 + rough(x * 2, y * 2) * 0.6, 0.4]))
  // Full of holes, from above
  part('crumpet', [0.85, 1.4, face(32, 32)], (x, y) => {
    const d = Math.hypot(x - 15.5, y - 15.5), hole = mod(x * 5 + y * 3 + ((x >> 2) + (y >> 2)) * 3, 13) < 3 && d < 13.5
    return d > 14.4 ? [[a1, n3], 0.5, 0.5] : hole ? [[n2, a1], 0.4, 0] : [[n3, n4, n5], 0.4 + soft(x * 2, y * 2) * 0.5, 0.8]
  })
  // A glazed bun from above, plain with seeds, or with a cross and currants
  const glazed = (name, at) => part(name, [0.3, 0.6, face(32, 32)], (x, y) => at(x, y) ?? [[n1, n2, a1, a2], 0.75 - Math.hypot(x - 12, y - 12) / 34 + (soft(x * 2, y * 2) - 0.5) * 0.2, 0.5])
  glazed('bun_seeded', (x, y) => (mod(x * 5 + y * 8, 27) < 2 && Math.hypot(x - 15.5, y - 15.5) < 12 ? [[n5], 0.5, 1] : null))
  glazed('bun_crossed', (x, y) => (Math.abs(x - 15.5) < 1.6 || Math.abs(y - 15.5) < 1.6 ? [[n5, white], 0.4, 1] : mod(x * 11 + y * 7, 41) < 2 ? [[ink], 0.5, 0.8] : null))
  part('egg_shell', [0.6, 0.3, { size: [32, 32] }], (x, y) => (mod(x * 7 + y * 11, 53) < 1 ? [[n2], 0.5, 0.5] : [[n3, n4, n4, n5], 0.3 + soft(x * 2, y * 2) * 0.6, 0.5]))
  const icing = (name, ramp) => part(name, [0.2, 0.3, { size: [32, 32] }], (x, y) => (mod(x * 7 + y * 13 + (y >> 2) * 5, 37) < 2 ? [[[white, b3, a3, gr3][mod(x * 3 + y, 4)]], 0.5, 1] : [ramp, 0.3 + soft(x * 2, y * 2) * 0.5, 0.4]))
  icing('icing_pink', [k1, k2, k2])
  icing('icing_chocolate', [ink, n1, n1])
}

section('store')
{
  // What the aisles are called, on boards that hang from the ceiling
  const board = (name, text, back, deep) => {
    const s = sheet(96, 32, back)
    for (const y of [0, 1, 30, 31]) s.rect(0, y, 96, 1, deep)
    if (text.length < 10) s.large(text, 48, 11, white, deep)
    s.paint(`sign_${name}`, [0.4, 0.2, face(96, 32)])
  }
  for (const [name, text] of Object.entries({ dairy: 'DAIRY', bakery: 'BAKERY', snacks: 'SNACKS', drinks: 'DRINKS', tins: 'TINS', cereal: 'CEREAL', household: 'HOUSEHOLD', pets: 'PETS', frozen_aisle: 'FROZEN', meat: 'MEAT', produce: 'PRODUCE', sweets: 'SWEETS' })) board(name, text, gr1, ink)
  board('checkout', 'CHECKOUT', r2, r1)
  board('hot_food', 'HOT FOOD', a1, r1)
  board('coffee', 'COFFEE', n1, ink)
  board('cash', 'CASH', b2, b1)

  const open = sheet(64, 32, ink), lit = sheet(64, 32, null)
  for (const s of [open, lit]) {
    s.oval(31.5, 15.5, 30, 14, (u, v) => (u * u + v * v > 0.86 ? b4 : null))
    fitted(s, 'OPEN', 31.5, 10, 36, 10, 0.9, { fill: r3 })
  }
  open.paint('sign_open', [0.3, 0.2, { ...face(64, 32), glow: 1.8 }], null, (x, y) => ({ glow: lit.px[y * 64 + x] ?? undefined }))
  const poster = (name, back, deep, small, big, foot) => {
    const s = sheet(64, 96, back)
    for (const y of range(0, 96)) for (const x of range(0, 64)) if (mod(Math.atan2(y - 46, x - 31.5) / 6.283 * 16, 1) < 0.5) s.set(x, y, deep)
    s.oval(31.5, 46, 28, 25, a4)
    s.word(small, 32, 8, white, { tall: true, shadow: ink })
    for (const [i, line] of big.entries()) fitted(s, line, 31.5, big.length > 1 ? 27 + i * 21 : 37, big.length > 1 ? 46 : 40, big.length > 1 ? 14 : 18, big.length > 1 ? 1.7 : 2.2, { fill: deep, edge: white, o: 2 })
    s.word(foot, 32, 82, white, { tall: true, shadow: ink })
    s.paint(`poster_${name}`, [0.5, 0.2, face(64, 96)])
  }
  poster('sale', r3, r2, 'BIG', ['SALE'], 'THIS WEEK')
  poster('two_for_one', p2, p1, 'MIX & MATCH', ['2 FOR', 'ONE'], 'ALL CRISPS')
  poster('half_price', b3, b2, 'MELFOOD', ['HALF', 'PRICE'], 'PIZZA')

  // Tickets along the edge of a shelf, a strip as long as the shelf
  const strip = sheet(512, 16, r2), prices = random(88)
  strip.rect(0, 0, 512, 1, r3)
  for (const i of range(0, 10)) {
    const x = 8 + i * 51 + Math.floor(prices() * 14), offer = i % 4 === 2
    strip.rect(x, 2, 24, 12, offer ? a3 : white)
    const pence = `${Math.floor(prices() * 9)}${['0', '5', '9'][Math.floor(prices() * 3)]}`
    strip.word(`${1 + Math.floor(prices() * 4)}`, x + 5, 4, ink, { tall: true })
    strip.rect(x + 8, 10, 1, 1, ink)
    strip.word(pence, x + 16, 4, ink, { tall: true })
  }
  strip.paint('price_strip', [0.4, 0.2, face(512, 16)])

  // Screens and keys
  const screen = (name, w, h, draw, glow = 1.1) => {
    const s = sheet(w, h, b1)
    draw(s)
    s.paint(name, [0.18, 0.2, { ...face(w, h), glow }], null, (x, y) => ({ glow: s.px[y * w + x] }))
  }
  screen('till_screen', 96, 64, s => {
    s.rect(0, 0, 96, 10, gr2)
    melfood(s, 24, 0)
    s.word('TILL 2', 78, 3, white)
    s.rect(3, 13, 54, 48, white)
    for (const [i, [item, price]] of [['MILK', '145'], ['BREAD', '110'], ['APPLES', '199'], ['BUZZ', '120']].entries()) {
      s.word(item, 18, 16 + i * 7, b1)
      s.word(price, 48, 16 + i * 7, ink)
      s.set(43, 20 + i * 7, ink)
    }
    s.rect(3, 45, 54, 1, g4)
    s.word('TOTAL', 17, 50, r2, { tall: true })
    s.word('574', 47, 50, r2, { tall: true })
    for (const i of range(0, 9)) s.rect(61 + (i % 3) * 11, 13 + Math.floor(i / 3) * 12, 9, 10, [a3, b4, gr3, k2, p3, a2, b4, r4, g4][i])
    s.rect(61, 50, 31, 11, gr2)
    s.word('PAY', 76, 53, white)
  })
  screen('self_checkout_screen', 64, 96, s => {
    s.fade(0, 0, 64, 96, [b1, b3])
    melfood(s, 31, 4)
    for (const [i, line] of ['PLEASE', 'SCAN YOUR', 'ITEMS'].entries()) s.word(line, 32, 19 + i * 8, white)
    s.bars(18, 48, 28, 18)
    s.rect(14, 57, 36, 1, r3)
    s.rect(10, 76, 44, 13, gr2)
    s.word('START', 32, 79, white, { tall: true })
  })
  screen('cash_machine_screen', 64, 32, s => {
    s.word('INSERT CARD', 32, 7, white)
    s.rect(22, 16, 20, 11, a3)
    s.rect(22, 18, 20, 2, ink)
    s.rect(25, 22, 4, 3, a4)
  })
  screen('till_total', 64, 32, s => {
    s.word('TOTAL', 32, 5, b5)
    s.large('574', 32, 14, gr4)
    s.rect(25, 23, 2, 2, gr4)
  })
  screen('till_number', 32, 32, s => {
    s.rect(0, 0, 32, 32, gr2)
    s.stroke('2', 16, 8, { w: 10, h: 15, t: 2, fill: white })
  })
  const keys = (name, w, h, back, colour) => {
    const s = sheet(w, h, back), up = Array(w * h).fill(0.3)
    for (const j of range(0, Math.floor(h / 8))) for (const i of range(0, Math.floor(w / 8))) {
      s.rect(i * 8 + 1, j * 8 + 1, 6, 6, colour(i, j))
      s.rect(i * 8 + 1, j * 8 + 6, 6, 1, g3)
      for (const v of range(1, 7)) for (const u of range(1, 7)) up[(j * 8 + v) * w + i * 8 + u] = 0.9
    }
    s.paint(name, [0.5, 1.4, face(w, h)], (x, y) => up[y * w + x])
  }
  keys('till_keys', 64, 32, g1, (i, j) => (i === 7 ? (j > 1 ? gr3 : r3) : i > 4 ? [b4, a3, b4, g5][j] : g5))
  const reader = sheet(32, 64, g1)
  reader.rect(4, 5, 24, 20, gr4)
  reader.word('TAP', 16, 9, gr1)
  for (const i of [0, 1, 2]) reader.rect(12 + i * 3, 17 - i, 1, 3 + i * 2, gr1)
  for (const i of range(0, 15)) reader.rect(6 + (i % 3) * 7, 29 + Math.floor(i / 3) * 6, 5, 4, i > 11 ? [r3, a3, gr3][i - 12] : g5)
  reader.paint('card_reader', [0.35, 0.4, { ...face(32, 64), glow: 0.8 }], null, (x, y) => (x > 3 && x < 28 && y > 4 && y < 25 ? { glow: reader.px[y * 32 + x] } : undefined))
  const scan = sheet(32, 32, g4)
  scan.rect(5, 5, 22, 22, ink)
  for (const i of range(0, 22)) for (const [x, y] of [[5 + i, 5 + i], [5 + i, 26 - i], [5 + i, 15]]) scan.set(x, y, r2)
  scan.paint('scanner_glass', [0.1, 0.2, { ...face(32, 32), glow: 1.6 }], null, (x, y) => ({ glow: scan.px[y * 32 + x] === r2 ? r3 : undefined }))
  const receipt = sheet(32, 64, white)
  receipt.word('MEL', 16, 3, ink)
  for (const j of range(0, 13)) {
    receipt.rect(3, 12 + j * 3, 9 + (j * 5) % 8, 1, g3)
    receipt.rect(24, 12 + j * 3, 5, 1, g2)
  }
  receipt.bars(4, 52, 24, 9)
  receipt.paint('receipt', [0.9, 0.2, face(32, 64)])
  part('conveyor_belt', [0.6, 0.6, { size: [32, 32] }], (x, y) => [mod(x, 8) < 1 ? [ink] : [ink, g1, g1], 0.45 + rough(x * 2, y * 2) * 0.4, mod(x, 8) < 1 ? 0 : 0.6])

  // Baskets and trolleys
  const slots = (name, ramp) => part(name, [0.4, 0.6, { alpha: 'cutout', size: [32, 32] }], (x, y) => {
    const hole = mod(x, 8) > 2 && mod(y, 16) > 3
    return [ramp, mod(x, 8) < 1 || mod(y, 16) < 1 ? 0.9 : 0.5, 1, { alpha: hole ? 0 : 1 }]
  })
  slots('basket_red', [r1, r2, r3])
  slots('basket_green', [gr1, gr2, gr3])
  part('trolley_wire', [0.25, 0.6, { alpha: 'cutout', size: [32, 32], metal: 1 }], (x, y) => [[g3, g4, g5, g6], mod(x, 8) < 1 ? 0.8 : 0.5, 1, { alpha: mod(x, 8) < 1 || mod(y, 16) < 2 ? 1 : 0, metal: 1 }])
  const bag = sheet(64, 64, white)
  bag.rect(0, 44, 64, 20, gr2)
  for (const x of range(0, 64)) bag.rect(x, 42 + Math.round(Math.sin(x / 8) * 3), 1, 5, gr3)
  melfood(bag, 31, 18)
  bag.word('THANK YOU', 32, 33, gr1)
  bag.paint('carrier_bag', [0.35, 1, { ...face(64, 64), lift: 0.3 }], (x, y) => 0.5 + Math.sin(x / 3 + Math.sin(y / 9) * 2) * 0.25)

  // Four covers side by side, and the front of a newspaper
  const covers = sheet(128, 64, white)
  for (const [i, [back, deep, title, words]] of [[b3, b1, 'PIXEL', ['TOP 32', 'GAMES']], [k2, r1, 'LOOK', ['NEW', 'STYLES']], [gr2, gr1, 'GARDEN', ['GROW', 'BIG']], [ink, r2, 'MOTOR', ['FAST', 'CARS']]].entries()) {
    const x = i * 32
    covers.rect(x, 0, 32, 64, back)
    covers.rect(x, 0, 32, 12, deep)
    covers.word(title, x + 16, 3, i % 2 ? white : a4, { tall: true })
    if (i === 0) for (const [j, row] of ['..#..#..', '.######.', '##.##.##', '########', '#.####.#', '..#..#..'].entries()) for (const [k, dot] of [...row].entries()) if (dot === '#') covers.rect(x + 4 + k * 3, 19 + j * 3, 3, 3, white)
    if (i === 1) {
      covers.oval(x + 16, 28, 8, 10, n1)
      covers.oval(x + 16, 29, 5.5, 7, n4)
      covers.rect(x + 6, 38, 20, 8, p2)
      covers.rect(x + 14, 33, 4, 1, r2)
    }
    if (i === 2) {
      for (const a of range(0, 8)) covers.oval(x + 16 + Math.cos(a * 0.785) * 7, 27 + Math.sin(a * 0.785) * 7, 4, 4, a3)
      covers.oval(x + 16, 27, 5, 5, n1)
      covers.rect(x + 15, 37, 2, 9, gr1)
    }
    if (i === 3) {
      covers.rect(x + 3, 30, 26, 7, r3)
      covers.oval(x + 16, 30, 8, 6, (u, v) => (v > 0 ? null : b5))
      for (const u of [8, 24]) covers.oval(x + u, 37, 3.6, 3.6, (a, b) => (a * a + b * b > 0.4 ? g1 : g5))
    }
    for (const [j, line] of words.entries()) covers.word(line, x + 16, 49 + j * 7, white)
  }
  covers.paint('magazine_covers', [0.25, 0.2, face(128, 64)])
  const wet = sheet(64, 96, a3)
  for (const y of [0, 1, 94, 95]) wet.rect(0, y, 64, 1, ink)
  wet.word('CAUTION', 32, 6, ink, { tall: true })
  wet.oval(31.5, 42, 27, 22, (u, v) => (Math.abs(u) > (v + 1) / 2 ? null : Math.abs(u) > (v + 1) / 2 - 0.12 || v > 0.86 ? ink : a4))
  wet.ball(34, 34, 3, 3, [ink, ink, ink])
  for (const [x, y, w, h] of [[32, 38, 5, 9], [28, 46, 5, 3], [26, 48, 4, 8], [35, 46, 3, 7], [37, 52, 4, 3], [26, 38, 7, 2]]) wet.rect(x, y, w, h, ink)
  wet.word('WET', 32, 70, ink, { tall: true })
  wet.word('FLOOR', 32, 80, ink, { tall: true })
  wet.paint('sign_wet_floor', [0.4, 0.2, face(64, 96)])

  // The fronts of machines
  const coffee = sheet(64, 96, g1)
  coffee.rect(2, 2, 60, 30, n1)
  coffee.large('COFFEE', 32, 6, a4, ink)
  coffee.word('FRESH GROUND', 32, 22, n5)
  for (const i of range(0, 6)) {
    const [x, y] = [6 + (i % 2) * 28, 36 + Math.floor(i / 2) * 9]
    coffee.rect(x, y, 24, 7, [n2, n3, a1, n1, r2, b2][i])
    coffee.word(['LATTE', 'WHITE', 'MOCHA', 'BLACK', 'CHOC', 'WATER'][i], x + 12, y + 1, white)
  }
  coffee.rect(14, 65, 36, 28, ink)
  coffee.rect(16, 90, 32, 2, g3)
  coffee.paint('coffee_machine', [0.3, 0.4, { ...face(64, 96), glow: 0.8 }], null, (x, y) => (y > 1 && y < 32 ? { glow: coffee.px[y * 64 + x] } : undefined))
  for (const [name, ramp] of [['red', [r2, r3, r4, white]], ['blue', [b2, b3, b4, b6]]]) part(`slush_${name}`, [0.2, 0.8, { size: [32, 32] }], (x, y) => [ramp, 0.2 + rough(x * 2, y * 2) * 0.75, rough(x * 2, y * 2)])
  // Large pale tiles with a fleck in them
  part('floor_shop', [0.3, 0.5, { size: [64, 64] }], (x, y) => {
    const line = mod(x, 32) < 1 || mod(y, 32) < 1
    return line ? [[g4, g5], 0.4, 0] : mod(x * 13 + y * 29 + (y >> 2) * 7, 61) < 1 ? [[g4], 0.5, 0.6] : [[g5, g6, g6], (mod((x >> 5) + (y >> 5), 2) ? 0.35 : 0.55) + soft(x, y) * 0.35, 0.6]
  })
  part('wall_shop', [0.6, 0.2, { size: [64, 64] }], (x, y) => [y > 22 && y < 31 ? [gr2] : y > 32 && y < 35 ? [a3] : [g6, white, white], 0.3 + soft(x, y) * 0.5, 0.5])
}
