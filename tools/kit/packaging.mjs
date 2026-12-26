// What is printed on the boxes that computer parts and games are sold in, each in the manner of its year, and the tickets and
// signs of a shop that sells them. The pictures are photographs of the parts themselves, taken by tools/photographs.mjs
import { readFileSync } from 'node:fs'
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b5, gr1, gr2, a2, a3, a4, r1, r2, r3, n3, n4, n5, p2, k1 } from '../lib.mjs'
import { decodeRgbaPng } from '../../scripts/lib/png.js'
import { mod, range } from '../pixels.mjs'
import { section } from '../texture-lib.mjs'
import { sheet, wide } from './print.mjs'
import { art, big, left, right } from './signage.mjs'
import { GAMES, PRODUCTS } from './products.mjs'

const [, t2, t3] = ramps.teal, RAINBOW = [r3, a2, a3, gr2, t3, b3, p2, k1]
// A photograph with nothing behind it, as something to paste. tones draws it in a few colours, the darkest first
const photo = (name, tones) => {
  const { width: w, height: h, data } = decodeRgbaPng(readFileSync(new URL(`../photographs/product_${name}.png`, import.meta.url)))
  return { w, h, px: range(0, w * h).map(i => {
    if (!data[i * 4 + 3]) return null
    const [r, g, b] = data.slice(i * 4, i * 4 + 3), x = i % w, y = Math.floor(i / w)
    return tones ? tones[Math.min(tones.length - 1, Math.floor(((r * 0.3 + g * 0.59 + b * 0.11) / 256) * tones.length + ((x + y) % 2 ? 0.25 : -0.25)))] ?? tones[0] : `#${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`
  }) }
}
// Into an area, as large as it goes in steps of a quarter, with a shadow below it
const show = (s, p, cx, cy, w, h, shade) => {
  const k = Math.max(0.25, Math.floor(Math.min(w / p.w, h / p.h) * 8) / 8), x = Math.round(cx - (p.w * k) / 2), y = Math.round(cy - (p.h * k) / 2)
  if (shade) s.oval(cx, y + p.h * k - 1, p.w * k * 0.42, 3.5, shade)
  s.paste(p, x, y, k, [0, 0, p.w, p.h])
}
const burst = (s, cx, cy, r, c, edge) => { for (const [grow, colour] of [[1.5, edge], [0, c]]) s.oval(cx, cy, r + grow, r + grow, (u, v) => (Math.hypot(u, v) < 0.78 + 0.22 * Math.cos(Math.atan2(v, u) * 12) ? colour : null)) }
// The widest that a title of so many letters may be, so that short ones are not blown up
const title = (s, text, cx, y, room, h, t, fill, more) => big(s, text, cx, y, Math.min(room, text.length * h * 0.95), h, t, fill, more)
const strip = (s, list, x0, x1, y, c, more) => list.forEach((text, i) => s.word(text, x0 + ((i + 0.5) * (x1 - x0)) / list.length, y, c, more))

// ---- Fronts
const FRONT = {
  // Rays, a chrome name, and a star that shouts
  nineties(s, w, h, { brand, title: name, what, facts, colours: [deep, mid, light] }, pic) {
    s.fade(0, 0, w, h, [deep, mid, light])
    for (const y of range(0, h)) for (const x of range(0, w)) if (Math.floor((Math.atan2(y - h * 0.62, x - w / 2) + 7) / 0.22) % 2 && (x + y) % 2) s.set(x, y, light)
    s.rect(0, 0, w, 14, white)
    s.word(brand, w / 2, 4, ink, { tall: true })
    title(s, name, w / 2, 21, w - 14, 16, 1.7, v => (v < 0.45 ? white : v < 0.55 ? deep : a4), { edge: ink, o: 1.6, drop: 2 })
    s.word(what, w / 2, 46, white, { shadow: ink })
    show(s, pic, w / 2, h * 0.64, w - 8, h * 0.42)
    burst(s, w - 19, h - 18, 17, a3, r2)
    const [a, ...b] = facts[0].split(' ')
    s.word(a, w - 18, h - (b.length ? 23 : 20), r1, { tall: !b.length })
    if (b.length) s.word(b.join(' '), w - 18, h - 16, r1)
    facts.slice(1).forEach((t, i) => left(s, t, 4, h - 18 + i * 8, white, { shadow: ink }))
  },
  // Swooshes, a shine, and as many badges as would fit
  noughties(s, w, h, { brand, title: name, what, facts, colours: [deep, mid, light] }, pic) {
    s.fade(0, 0, w, h, [ink, deep, mid, deep])
    for (const [k, c] of [[0, mid], [6, light], [9, white]]) for (const x of range(0, w)) {
      const y = h * 0.66 - Math.sin((x / w) * 2.4 + 0.3) * h * 0.34 + k
      s.rect(x, y, 1, k ? 1 : 6, c)
    }
    s.oval(w * 0.5, h * 0.56, w * 0.36, h * 0.2, (u, v, x, y) => (Math.hypot(u, v) < 0.55 || (x + y) % 2 ? light : null))
    left(s, brand, 5, 6, white, { tall: true, shadow: ink })
    title(s, name, w / 2, 19, w - 16, h > 100 ? 17 : 13, 1.7, v => (v < 0.5 ? white : v < 0.62 ? g3 : g5), { edge: ink, o: 1.5 })
    s.word(what, w / 2, h > 100 ? 43 : 38, a4, { shadow: ink })
    h > 100 ? show(s, pic, w / 2, h * 0.6, w - 8, h * 0.44) : show(s, pic, w / 2, h * 0.65, w - 8, h * 0.36)
    // As many badges as there is room for
    const n = [3, 2, 1].find(n => facts.length >= n && facts.slice(0, n).every(t => wide(t) < (w - 4) / n - 5)), each = (w - 4) / n
    facts.slice(0, n).forEach((t, i) => {
      s.rect(3 + i * each, h - 16, each - 3, 12, i ? g5 : a3)
      s.rect(3 + i * each, h - 16, each - 3, 1, white)
      s.word(t, 2 + (i + 0.5) * each, h - 12, ink)
    })
  },
  // Black, a slash of light, and hardly a word
  dark(s, w, h, { brand, title: name, what, facts, colours: [deep, mid, light] }, pic) {
    const all = facts.includes('RGB') || what.includes('RGB')
    for (const y of range(0, h)) for (const x of range(0, w)) {
      const d = x + y * 0.6 - w * 0.36
      if (mod(x + y * 2, 14) < 1) s.set(x, y, g1)
      if (d > 0 && d < w * 0.5 && (d < 3 || (x + y) % 2 === 0)) s.set(x, y, all ? RAINBOW[Math.floor(mod((x + y) / w, 1) * 8)] : d < 3 ? light : d < w * 0.2 ? mid : deep)
    }
    const high = h > 100 ? 17 : 13
    show(s, pic, w / 2, h * 0.52, w * 0.92, h * 0.56)
    left(s, brand, 6, 6, white, { tall: true, shadow: ink })
    s.rect(0, h - high - 16, w, high + 16, ink)
    s.rect(0, h - high - 17, w, 1, light)
    const room = Math.min(w * 0.6, name.length * high * 0.8)
    big(s, name, 6 + room / 2, h - high - 11, room, high - 2, 1.3, white, { slant: 0.15 })
    left(s, what, 6, h - 8, light)
    facts.slice(0, h > 100 ? 3 : 2).forEach((t, i) => { if (wide(t) < w - room - 16) right(s, t, w - 5, h - high - 11 + i * 8, i ? g4 : light) })
  },
  // White with one colour
  clean(s, w, h, { brand, title: name, what, facts, colours: [deep, mid, light] }, pic) {
    s.oval(w / 2, h * 0.5, w * 0.3, h * 0.3, g5)
    show(s, pic, w / 2, h * 0.48, w * 0.84, h * 0.54, g4)
    s.rect(6, 6, 3, 15, mid)
    left(s, brand, 13, 6, ink, { tall: true })
    left(s, what, 13, 16, g3)
    const high = 13, room = Math.min(w * 0.6, name.length * 11)
    big(s, name, 6 + room / 2, h - 24, room, high, 1.2, deep)
    facts.forEach((t, i) => { if (wide(t) < w - room - 14) right(s, t, w - 6, h - 8 - (facts.length - i) * 7 + 2, i ? g3 : mid) })
    s.rect(0, h - 3, w, 3, light)
  },
  // Brown card, one ink, and a picture with hardly any tones
  plain(s, w, h, { brand, title: name, what, facts, colours: [deep, mid, mark], shot }, pic) {
    for (const y of range(0, h)) for (const x of range(0, w)) if ((x * 7 + y * 13) % 31 === 0) s.set(x, y, n3)
    s.word(brand, w / 2, 5, deep, { tall: true })
    title(s, name, w / 2, 16, w - 16, h > 100 ? 16 : 12, 1.7, mark)
    s.word(what, w / 2, h > 100 ? 38 : 33, deep)
    show(s, pic, w / 2, h * 0.6, w * 0.86, h * 0.48)
    strip(s, facts, 2, w - 2, h - 9, deep)
    s.rect(0, h - 13, w, 1, mid)
  },
}
const BACK = { nineties: p => p.colours[0], noughties: () => ink, dark: () => ink, clean: () => white, plain: () => n4 }, TEXT = { clean: ink, plain: ink }, SHEET = { nineties: white, noughties: ink, dark: ink, clean: white, plain: n4 }
section('packaging')
for (const [name, p] of Object.entries(PRODUCTS)) {
  const { px: [w, h], style, brand, title: called, what, facts, colours: [deep, mid, light], size: [, high, d], shot = name } = p, pic = photo(shot, style === 'plain' && [deep, mid, g3, n5]), text = TEXT[style] ?? white, gloss = { rough: style === 'plain' ? 0.9 : 0.3 }
  art(`box_front_${name}`, [w, h], SHEET[style], s => FRONT[style](s, w, h, p, pic), gloss)
  // The back says it all again in small print, with a table of what it needs and what is in there
  art(`box_back_${name}`, [96, 96], BACK[style](p), s => {
    s.rect(0, 0, 96, 13, style === 'clean' ? light : style === 'plain' ? n4 : mid)
    left(s, brand, 4, 3, style === 'clean' || style === 'plain' ? ink : white, { tall: true })
    show(s, pic, 70, 32, 46, 30)
    left(s, called, 4, 18, text, { tall: true })
    facts.forEach((t, i) => {
      s.rect(4, 30 + i * 8, 3, 3, light)
      left(s, t, 10, 29 + i * 8, text)
    })
    s.table(4, 55, 52, 22)
    s.bars(60, 60, 32, 17)
    s.rect(4, 80, 88, 1, light)
    left(s, what, 4, 84, text)
  }, gloss)
  // The side is read with the head to the right, as the spine of a book is
  const long = high / d > 5 ? 192 : 128, flat = sheet(long, 32, style === 'plain' ? n4 : style === 'clean' ? white : style === 'nineties' ? mid : ink)
  if (style !== 'plain') flat.rect(0, 0, 5, 32, light)
  big(flat, called, long * 0.42, 9, Math.min(long * 0.62, called.length * 13), 14, 1.5, style === 'plain' ? deep : text)
  right(flat, brand, long - 5, 8, text, { tall: true })
  right(flat, facts[0], long - 5, 19, style === 'plain' ? mid : light)
  art(`box_side_${name}`, [32, long], white, s => { for (const y of range(0, long)) for (const x of range(0, 32)) s.set(x, y, flat.px[(31 - x) * long + y]) }, gloss)
}
// Inside the cover: how to begin, with a part for a computer and with something to plug in
for (const [name, back, text, line] of [['dark', ink, white, p2], ['light', g5, ink, b2]]) for (const [more, hello, steps] of [['', 'READY', ['OPEN YOUR CASE', 'PUSH UNTIL IT CLICKS', 'SWITCH ON']], ['_goods', 'HELLO', ['TAKE IT OUT', 'PLUG IT IN', 'HAVE FUN']]]) art(`box_inside_${name}${more}`, [96, 96], back, s => {
  for (const i of range(0, 8)) for (const k of range(0, 96)) s.set(i * 24 - 48 + k, k, name === 'dark' ? g1 : g4)
  big(s, hello, 48, 18, 60, 12, 1.2, text)
  steps.forEach((step, i) => s.word(`${i + 1} ${step}`, 48, 44 + i * 10, text))
  s.rect(28, 78, 40, 1, line)
}, { rough: 0.6 })

// ---- Games. The picture fills the front, the name is at the top and the maker at the bottom
for (const [name, [called, says, [low, mid, high], gold]] of Object.entries(GAMES)) {
  const pic = photo(`game_${name}`)
  art(`game_front_${name}`, [96, 128], low, s => {
    s.fade(0, 0, 96, 128, [low, mid, high, low])
    for (const i of range(0, 40)) s.set((i * 37) % 96, (i * 53) % 70, i % 3 ? mid : white)
    s.oval(48, 74, 40, 34, (u, v, x, y) => (Math.hypot(u, v) < 0.6 || (x + y) % 2 ? high : null))
    show(s, pic, 48, 74, 92, 84, low)
    big(s, called, 48, 8, 82, 17, 1.8, v => (v < 0.5 ? white : gold), { edge: ink, o: 1.8, drop: 2 })
    s.word(says, 48, 32, white, { shadow: ink })
    s.rect(0, 116, 96, 12, ink)
    left(s, 'NUCLEUS GAMES', 3, 119, g5)
    s.rect(80, 117, 13, 10, white)
    s.word('PC', 86, 119, ink)
  }, { rough: 0.25 })
  const flat = sheet(128, 32, low)
  flat.rect(0, 0, 128, 3, high)
  big(flat, called, 54, 10, 84, 13, 1.5, gold)
  flat.word('PC', 116, 13, white, { tall: true })
  art(`game_side_${name}`, [32, 128], low, s => { for (const y of range(0, 128)) for (const x of range(0, 32)) s.set(x, y, flat.px[(31 - x) * 128 + y]) }, { rough: 0.25 })
}

// ---- Posters for two of them, twenty-five years apart
art('poster_accelerator', [128, 192], a2, s => {
  s.fade(0, 0, 128, 192, [r1, r2, a2, a3])
  for (const y of range(0, 192)) for (const x of range(0, 128)) if (Math.floor((Math.atan2(y - 108, x - 64) + 7) / 0.2) % 2 && (x + y) % 2) s.set(x, y, a3)
  big(s, 'SEE IT', 64, 10, 96, 20, 2.4, white, { edge: ink, o: 2, drop: 3 })
  big(s, 'IN 3D', 64, 40, 84, 22, 2.6, v => (v < 0.5 ? a4 : white), { edge: ink, o: 2, drop: 3 })
  show(s, photo('graphics_accelerator'), 64, 112, 124, 70, r1)
  burst(s, 100, 150, 20, a4, r2)
  s.word('2 GAMES', 100, 144, r1)
  s.word('FREE', 100, 153, r1, { tall: true })
  s.rect(0, 172, 128, 20, ink)
  s.word('VOLTARI BLAZE 3D', 64, 178, white, { tall: true })
})
art('poster_flagship', [128, 192], ink, s => {
  for (const y of range(0, 192)) for (const x of range(0, 128)) {
    const d = x + y * 0.5 - 60
    if (d > 0 && d < 64 && (d < 3 || (x + y) % 2)) s.set(x, y, RAINBOW[Math.floor(y / 24)])
  }
  big(s, 'V90', 64, 14, 92, 34, 3, white, { slant: 0.15, edge: ink, o: 2 })
  big(s, 'TITAN', 64, 56, 84, 12, 1.4, a3, { slant: 0.15, edge: ink, o: 1.5 })
  show(s, photo('graphics_flagship'), 64, 112, 124, 80)
  s.rect(0, 152, 128, 40, ink)
  s.word('NOTHING IS FASTER', 64, 160, white, { tall: true })
  s.word('UNTIL NEXT YEAR', 64, 174, g4)
})

// ---- Tickets that hang on a shelf or stand before a thing, and what hangs over it all
const ticket = (name, back, draw) => art(`ticket_${name}`, [64, 32], back, s => {
  draw(s)
  for (const y of [0, 31]) s.rect(0, y, 64, 1, g4)
})
for (const [name, line, price] of [['9', 'EACH', '9.99'], ['19', 'TOP PICK', '19.99'], ['499', 'NEW IN', '499.99'], ['999', 'IN STOCK', '999'], ['39', 'WAS 49.99', '39.99'], ['89', 'WAS 99.99', '89.99'], ['149', 'IN STOCK', '149.99'], ['329', 'IN STOCK', '329.99'], ['799', 'NEW IN', '799.99'], ['1899', 'FLAGSHIP', '1899']]) ticket(name, white, s => {
  s.rect(0, 0, 64, 9, b2)
  s.word(line, 32, 2, white)
  s.large(price, 32, 14, ink)
})
ticket('sold_out', r2, s => big(s, 'SOLD OUT', 32, 9, 56, 13, 1.2, white))
ticket('sale', a3, s => {
  big(s, 'SALE', 32, 5, 46, 14, 1.8, r1)
  s.word('LAST FEW', 32, 25, ink)
})
ticket('written', n5, s => {
  // With a marker, by someone in a hurry
  big(s, '15.00', 32, 5, 46, 13, 1.2, r2, { slant: 0.2 })
  s.word('TESTED OK', 32, 24, b1)
})
const sign = (name, size, back, draw, glow) => art(`sign_${name}`, size, back, draw, { glow, rough: 0.5 })
for (const [name, text, c] of [['graphics', 'GRAPHICS', p2], ['parts', 'COMPONENTS', t2], ['screens', 'MONITORS', b2], ['gaming', 'GAMING', k1], ['laptops', 'LAPTOPS', gr2], ['desk', 'FOR YOUR DESK', r2]]) sign(`aisle_${name}`, [192, 32], white, s => {
  s.rect(0, 0, 8, 32, c)
  big(s, text, 100, 8, Math.min(160, text.length * 18), 16, 1.9, ink)
})
sign('build_a_pc', [256, 64], ink, s => {
  for (const x of range(0, 256)) s.rect(x, 58, 1, 6, RAINBOW[Math.floor(x / 32)])
  big(s, 'BUILD YOUR OWN', 128, 8, 220, 20, 2.4, white)
  s.word('PICK THE PARTS. WE PUT THEM TOGETHER WHILE YOU WAIT', 128, 40, a3)
}, [white, a3, ...RAINBOW])
sign('repairs', [128, 64], n5, s => {
  big(s, 'REPAIRS', 64, 6, 104, 16, 1.9, r2)
  s.word('NO FIX NO FEE', 64, 29, ink, { tall: true })
  s.word('VIRUSES REMOVED', 64, 41, b1)
  s.word('DATA SAVED IF WE CAN', 64, 50, b1)
})
sign('bargains', [128, 64], a3, s => {
  big(s, 'BARGAIN BIN', 64, 8, 112, 15, 1.6, r1)
  big(s, '5.00', 64, 32, 54, 20, 2.6, ink)
})
sign('play_now', [192, 32], ink, s => {
  big(s, 'PLAY IT HERE', 96, 8, 160, 15, 1.8, t3)
  for (const x of [8, 178]) s.word('1UP', x, 13, k1)
}, [t3, k1])
// The mat on a bench where electronics are mended
art('mat_bench', [128, 64], b2, s => {
  for (const x of range(0, 128)) if (x % 16 === 0) s.rect(x, 0, 1, 64, b3)
  for (const y of range(0, 64)) if (y % 16 === 0) s.rect(0, y, 128, 1, b3)
  s.oval(118, 54, 4, 4, g4)
  left(s, 'ANTISTATIC', 4, 55, b5)
}, { rough: 0.9 })
