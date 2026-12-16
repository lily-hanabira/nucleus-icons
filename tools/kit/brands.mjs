// Two makers who only exist here. Vorp makes sweets, snacks and Buzz, MelFood makes what is for dinner. Adverts are last
import { ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3, ramps } from '../lib.mjs'
import { range, random } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { sheet, label, packet, liquid, filling, citrus, leaf } from './print.mjs'

const [t1, t2, t3, t4] = ramps.teal

// Every flavour of Vorps as [skin, shade, shine, second colour, pattern]
export const FLAVOURS = {
  cherry: [r3, r1, white], strawberry: [r4, r2, white, r2, 'fleck'], raspberry: [k1, r1, k3], watermelon: [gr3, gr1, gr4, r3, 'end'], orange: [a2, a1, a4], peach: [a4, a2, white, r4, 'end'], mango: [a3, a1, a4, r3, 'end'], lemon: [a4, a3, white],
  banana: [a4, a2, white, n1, 'fleck'], pineapple: [a3, a2, white, gr3, 'end'], pear: [gr4, gr3, white, gr2, 'fleck'], lime: [gr3, gr2, white], apple: [gr4, gr2, white], kiwi: [gr2, gr1, gr4, ink, 'fleck'], mint: [t4, t2, white], bubblegum: [k2, k1, white],
  blueberry: [b2, b1, b4], blue_raspberry: [b4, b2, white], grape: [p2, p1, p4], blackcurrant: [p1, ink, p3], plum: [p2, r1, k2], violet: [p4, p3, white], coconut: [white, g4, white, g4, 'fleck'], marshmallow: [white, k3, white, k2, 'stripe'],
  vanilla: [n5, n4, white, n2, 'fleck'], toffee: [n3, n2, n5], coffee: [n2, n1, n4], chocolate: [n1, ink, n3], cola: [r1, ink, r4], liquorice: [ink, ink, g3], cinnamon: [r2, r1, r4, a2, 'stripe'], popcorn: [a4, n4, white, a2, 'fleck'],
}
const NAMES = Object.keys(FLAVOURS)
const bean = (s, cx, cy, rx, ry, [skin, shade, shine, second, pattern], lean = 0) => {
  s.oval(cx, cy, rx, ry, (u, v, x, y) => {
    // Beans bend in a little underneath
    if (v > 0.55 && Math.abs(u) < 0.25) return null
    if (u + v > 0.75 || v > 0.6) return shade
    if (v < -0.25 && v > -0.75 && u < 0 && u > -0.6) return shine
    if (pattern === 'fleck' && (Math.round(x) * 3 + Math.round(y) * 5 + lean) % 7 === 0) return second
    if (pattern === 'stripe' && (Math.round(x) + Math.round(y)) % 4 === 0) return second
    return pattern === 'end' && u > 0.35 ? second : skin
  })
}
const beans = (s, spots, rx, ry) => { for (const [i, [x, y]] of spots.entries()) bean(s, x, y, rx, ry, FLAVOURS[NAMES[(i * 13) % 32]], i) }

// The badges that go on everything. Both are 7 high
const vorp = (s, cx, y, back = p1, text = a4) => {
  s.rect(cx - 11, y, 23, 9, back)
  s.rect(cx - 12, y + 1, 25, 7, back)
  s.word('VORP', cx, y + 2, text)
}
export const melfood = (s, cx, y, small) => {
  const w = small ? 11 : 20
  s.rect(cx - w + 1, y, w * 2 - 1, small ? 15 : 9, gr2)
  s.rect(cx - w, y + 1, w * 2 + 1, small ? 13 : 7, gr2)
  if (small) for (const [i, text] of ['MEL', 'FOOD'].entries()) s.word(text, cx + 0.5, y + 2 + i * 6, white)
  else s.word('MELFOOD', cx + 0.5, y + 2, white)
}

// Buzz wears a hornet. k is its size, about 10 k high
const hornet = (s, cx, cy, k, [body, stripe, wing, eye]) => {
  for (const side of [-1, 1]) {
    for (const [far, up, rx, ry] of [[5.2, -2.4, 4.6, 1.7], [4.2, 0.6, 3.4, 1.3]]) s.oval(cx + side * far * k, cy + up * k, rx * k, ry * k, (u, v) => (Math.abs(u * side * 0.6 + v) < 0.16 || u * u + v * v > 0.78 ? stripe : wing))
    for (const i of range(0, Math.round(2.4 * k))) s.rect(Math.round(cx + side * (0.6 * k + i * 0.5)), Math.round(cy - 4.6 * k - i * 0.8), Math.max(1, Math.round(k * 0.4)), 1, stripe)
  }
  s.oval(cx, cy + 2.4 * k, 2.3 * k, 4 * k, (u, v) => (v > 0.82 ? stripe : Math.floor((v + 1) * 3.6) % 2 ? stripe : u > 0.5 ? a2 : body))
  s.oval(cx, cy - 1.4 * k, 1.9 * k, 1.8 * k, (u, v) => (u * u + v * v > 0.6 ? stripe : body))
  s.oval(cx, cy - 3.8 * k, 1.9 * k, 1.4 * k, stripe)
  for (const side of [-1, 1]) s.oval(cx + side * 1.1 * k, cy - 3.7 * k, 0.75 * k, 0.6 * k, eye)
}
const comb = (s, x0, y0, w, h, size, line) => {
  const tall = size * 0.866
  for (const y of range(y0, y0 + h)) for (const x of range(x0, x0 + w)) {
    const row = Math.round(y / (tall * 2)), near = [-1, 0, 1].flatMap(j => {
      const cy = (row + j) * tall * 2, shift = (row + j) % 2 ? size : 0, cx = Math.round((x - shift) / (size * 2)) * size * 2 + shift
      return [[cx, cy], [cx + size * 2, cy], [cx - size * 2, cy]].map(([a, b]) => Math.hypot(x - a, y - b))
    }).sort((a, b) => a - b)
    if (near[1] - near[0] < 1.1) s.set(x, y, line)
  }
}
const BUZZ = {
  original: { back: ink, line: g1, text: a3, light: a4, edge: n1, trim: a3, hornet: [a3, ink, a4, r3], halo: a1, words: 'ORIGINAL' },
  white: { back: g6, line: g5, text: b2, light: b4, edge: white, trim: b4, hornet: [white, b1, b5, b3], halo: b6, words: 'WHITE', claim: ['ZERO', 'SUGAR'] },
}
const buzzText = look => ({ fill: v => (v < 0.4 ? look.light : look.text), edge: look.edge, slant: 0.18 })

const art = {}

section('vorp')
{
  for (const [name, look] of Object.entries(BUZZ)) {
    const s = sheet(96, 64, look.back), l = sheet(96, 32, look.back)
    comb(s, 0, 0, 96, 64, 6, look.line)
    for (const y of [8, 54]) s.rect(0, y, 96, 1, look.trim)
    vorp(s, 48, 10)
    s.oval(48, 38, 15, 11, look.halo)
    s.stroke('BUZZ', 48, 22, { w: 5, h: 8, t: 1.3, o: 1.5, ...buzzText(look) })
    hornet(s, 48, 40, 1.15, look.hornet)
    s.word(look.words, 48, 49, look.text, { shadow: look.edge })
    s.table(3, 14, 18, 34)
    vorp(s, 81, 15)
    for (const [i, line] of (look.claim ?? []).entries()) s.word(line, 83, 25 + i * 6, look.text)
    s.bars(75, 37, 17, 11)
    s.paint(`can_buzz_${name}`, [0.18, 0.2, { fit: 'face', size: [96, 64], lift: 0 }])
    comb(l, 0, 0, 96, 32, 6, look.line)
    for (const y of [0, 30]) l.rect(0, y, 96, 2, look.trim)
    l.table(3, 4, 17, 24)
    vorp(l, 81, 4)
    l.bars(75, 17, 17, 10)
    l.stroke('BUZZ', 50, 6, { w: 5, h: 9, t: 1.4, o: 1.5, ...buzzText(look) })
    l.word(look.claim?.join(' ') ?? look.words, 48, 21, look.text, { shadow: look.edge })
    l.paint(`drink_label_buzz_${name}`, [0.22, 0.2, { fit: 'face', size: [96, 32], lift: 0 }])
    art[`buzz_${name}`] = s
  }
  liquid('drink_buzz_original', [a2, a3, gr4], 0.75, 1)
  liquid('drink_buzz_white', [g5, b6, white], 0.5, 1)

  // Flames from the bottom of an area, hottest at the foot
  const flames = (s, x0, y0, w, h, k) => {
    for (const x of range(0, w)) {
      const tall = h * (0.55 + 0.25 * Math.sin(x / (3.2 * k)) + 0.2 * Math.abs(((x / (7 * k)) % 1) * 2 - 1))
      for (const j of range(0, Math.round(tall))) s.set(x0 + x, y0 + h - 1 - j, j < tall * 0.4 ? a4 : j < tall * 0.7 ? a3 : a2)
    }
  }
  const puffs = (s, spots, k) => {
    for (const [i, [x, y]] of spots.entries()) for (const j of range(0, 5)) {
      const way = i % 2 ? 1 : -1, a = j * 0.5 - 1
      s.ball(x + a * 4.2 * k, y + Math.sin(a * 1.6 * way + i) * 1.6 * k, (2.5 - Math.abs(a) * 0.4) * k, 2.2 * k, j % 2 ? [r2, r3, a3] : [r1, r3, a2])
    }
  }
  // Slanted eyes and a jaw full of teeth
  const beast = (s, cx, cy, k) => {
    for (const side of [-1, 1]) {
      for (const i of range(0, Math.round(9 * k))) s.rect(Math.round(cx + side * (3 * k + i) - (side < 0 ? 1 : 0)), Math.round(cy + 3 * k - i * 0.5), 2, Math.max(1, Math.round(3.4 * k - i * 0.28)), a4)
      s.oval(cx + side * 5.6 * k, cy + 2.6 * k, 0.9 * k, 1.4 * k, ink)
    }
    for (const [row, way] of [[8, 1], [17, -1]]) for (const t of range(-3, 4)) for (const j of range(0, Math.round(3.4 * k))) {
      const half = (3.4 * k - j) * 0.5
      s.rect(Math.round(cx + t * 4 * k - half), Math.round(cy + row * k + way * j + Math.abs(t) * way * -0.4 * k), Math.max(1, Math.round(half * 2)), 1, white)
    }
  }
  const ferosFace = (s, x, y, w, h, k) => {
    s.fade(x, y, w, h, [ink, r1, r2])
    flames(s, x, y + h * 0.45, w, Math.round(h * 0.55), k)
  }
  art.feros = packet('crisps_feros', { back: r2, deep: r1, text: a4, shadow: ink, seal: ink, lines: ['FEROS'] }, () => {}, s => {
    ferosFace(s, 0, 0, 48, 64, 1)
    vorp(s, 24, 5)
    s.stroke('FEROS', 24, 18, { w: 5, h: 8, t: 1.2, o: 1.5, fill: v => (v < 0.45 ? a4 : a3), edge: ink })
    beast(s, 24, 28, 0.85)
    puffs(s, [[10, 50], [37, 50], [23, 48], [15, 55], [32, 55]], 1)
  })
  Object.assign(art, { flames, puffs, beast, ferosFace })

  const PACK = range(0, 34).map(i => [Math.sin(i * 2.4) * Math.sqrt(i / 34) * 19, Math.cos(i * 2.4) * Math.sqrt(i / 34) * 10]).reverse()
  art.vorps = packet('crisps_vorps', { back: p2, deep: p1, text: a4, shadow: ink, seal: a3, lines: ['VORPS', 'ORIGINAL'] }, () => {}, s => {
    s.fade(0, 0, 48, 64, [k1, p2, p1])
    s.stroke('VORPS', 24, 9, { w: 5, h: 10, t: 1.4, o: 1.7, fill: v => (v < 0.45 ? white : a4), edge: ink, slant: 0.1 })
    s.word('32 KINDS', 24, 25, white, { shadow: p1 })
    beans(s, PACK.map(([x, y]) => [23.5 + x, 45 + y]), 4, 2.9)
  })

  // Each flavour has a cell of 8 x 8 to wrap round a bean, eight to a row
  const all = sheet(64, 32, white)
  for (const [i, name] of NAMES.entries()) {
    const [skin, shade, , second, pattern] = FLAVOURS[name], x0 = (i % 8) * 8, y0 = Math.floor(i / 8) * 8
    for (const y of range(0, 8)) for (const x of range(0, 8)) all.set(x0 + x, y0 + y, pattern === 'fleck' && (x * 3 + y * 5) % 7 === 0 ? second : pattern === 'stripe' && y % 3 === 0 ? second : pattern === 'end' && y < 3 ? second : y === 7 ? shade : skin)
  }
  all.paint('vorps_flavours', [0.14, 0.2, { fit: 'face', size: [64, 32], lift: 0 }])
  const heap = sheet(64, 64, p1), rnd = random(3203)
  for (const i of range(0, 150)) {
    const x = rnd() * 64, y = rnd() * 64
    for (const dx of [-64, 0, 64]) for (const dy of [-64, 0, 64]) bean(heap, x + dx, y + dy, 5, 3.6, FLAVOURS[NAMES[i % 32]], i)
  }
  heap.paint('vorps_heap', [0.16, 0.6, { lift: 0 }])
  label('jar_vorps', { back: p2, band: p1, trim: a3, text: a4, lines: ['VORPS'], side: 'SWEET' }, s => beans(s, range(0, 14).map(i => [48 + ((i % 7) - 3) * 6 + (i > 6 ? 3 : 0), 20 + Math.floor(i / 7) * 6]), 3.4, 2.5))
}

section('melfood')
{
  // Seen from above, at any size. Toppings are drawn in the order given
  const at = (n, far, turn = 0) => range(0, n).map(i => [Math.sin(i * 2.4 + turn) * Math.sqrt((i + 0.6) / n) * far, Math.cos(i * 2.4 + turn) * Math.sqrt((i + 0.6) / n) * far])
  const basil = (s, x, y, k) => s.oval(x, y, 3.4 * k, 2 * k, (u, v) => (Math.abs(v) < 0.2 ? gr1 : v < 0 ? gr3 : gr2))
  const TOPPINGS = {
    hawaiian: (s, x, y, r, k) => {
      for (const [a, b] of at(14, r)) s.rect(Math.round(x + a - 2 * k), Math.round(y + b - 1.4 * k), Math.round(4.4 * k), Math.round(3.4 * k), (Math.round(a) % 2 ? k2 : k1))
      for (const [a, b] of at(12, r, 1.1)) s.oval(x + a, y + b, 3 * k, 2.4 * k, (u, v) => (v > 0.4 ? a2 : u * u + v * v < 0.2 ? a2 : a3))
    },
    margherita: (s, x, y, r, k) => {
      for (const [a, b] of at(9, r)) s.oval(x + a, y + b, 4.6 * k, 3.8 * k, (u, v) => (u + v > 0.8 ? n5 : white))
      for (const [a, b] of at(7, r * 0.9, 2)) basil(s, x + a, y + b, k * 1.1)
    },
    meat_feast: (s, x, y, r, k) => {
      for (const [a, b] of at(10, r)) s.oval(x + a, y + b, 4 * k, 3.8 * k, (u, v) => (u * u + v * v > 0.72 ? r1 : (Math.round(u * 5) + Math.round(v * 5) * 2) % 5 === 0 ? r4 : r2))
      for (const [a, b] of at(12, r, 0.9)) s.ball(x + a, y + b, 2 * k, 1.8 * k, [n1, n2, n3])
      for (const [a, b] of at(8, r, 2.1)) s.rect(Math.round(x + a), Math.round(y + b), Math.round(4 * k), Math.round(2 * k), k2)
    },
    feta_pepper_mushroom: (s, x, y, r, k) => {
      for (const [i, [a, b]] of at(9, r).entries()) s.oval(x + a, y + b, 3.8 * k, 3 * k, (u, v) => (u * u + v * v > 0.45 ? (i % 2 ? gr2 : r3) : null))
      for (const [a, b] of at(8, r, 1)) {
        s.oval(x + a, y + b, 3.2 * k, 2.2 * k, (u, v) => (v > 0.1 ? null : u * u + v * v > 0.55 ? n2 : n5))
        s.rect(Math.round(x + a - 0.8 * k), Math.round(y + b), Math.max(1, Math.round(1.6 * k)), Math.round(2.4 * k), n5)
      }
      for (const [a, b] of at(11, r, 2.2)) s.rect(Math.round(x + a), Math.round(y + b), Math.round(2.6 * k), Math.round(2.2 * k), white)
    },
  }
  const pizza = (s, x, y, r, kind) => {
    const k = r / 26
    s.oval(x, y, r, r, (u, v, i, j) => (u + v > 0.9 ? n2 : (i * 5 + j * 3) % 11 === 0 ? n2 : u + v < -0.7 ? n4 : n3))
    s.oval(x, y, r * 0.86, r * 0.86, r2)
    s.oval(x, y, r * 0.82, r * 0.82, (u, v, i, j) => {
      const n = Math.sin(i / (3.1 * k)) + Math.sin(j / (2.6 * k) + i / (5 * k))
      return kind === 'margherita' ? (n > 0.9 ? a3 : n > -0.6 ? r3 : r2) : n > 1 ? a3 : n < -1.2 ? r3 : a4
    })
    TOPPINGS[kind](s, x, y, r * 0.72, k)
  }
  const PIZZAS = { hawaiian: [['HAWAIIAN'], a2, a4, r1], margherita: [['MARGHERITA'], gr1, gr3, ink], meat_feast: [['MEAT FEAST'], r1, r3, ink], feta_pepper_mushroom: [['FETA PEPPER', '& MUSHROOM'], b2, b4, b1] }
  // Boxes are 64 x 96: the front, then a strip for the four sides, then the back
  const foot = (s, y, tall, back, lines, text = white) => {
    s.rect(0, y, 64, tall, back)
    s.word(lines[0], 32, y + Math.floor((tall - 5) / 2), text)
    s.rect(0, y + tall, 64, 96 - y - tall, n5)
    s.table(3, y + tall + 3, 34, 96 - y - tall - 6)
    s.bars(42, y + tall + 3, 19, 12)
  }
  for (const [name, [lines, back, light, shadow]] of Object.entries(PIZZAS)) {
    const s = sheet(64, 96, back), plain = sheet(64, 64, n3)
    for (const y of range(0, 64)) for (const x of range(0, 64)) if (Math.floor((Math.atan2(y - 44, x - 31.5) + 7) / 0.26) % 2) s.set(x, y, light)
    s.rect(0, 0, 64, lines.length > 1 ? 26 : 22, back)
    melfood(s, 31, 2)
    for (const [i, line] of lines.entries()) s.word(line, 32, 13 + i * 6, white, { shadow, tall: lines.length === 1 })
    s.oval(31.5, 49, 25.5, 25.5, shadow)
    pizza(s, 31.5, 48, 24, name)
    foot(s, 64, 8, back, lines)
    s.paint(`pizza_box_${name}`, [0.45, 0.2, { fit: 'face', size: [64, 96], lift: 0 }])
    pizza(plain, 31.5, 31.5, 32, name)
    plain.paint(`pizza_${name}`, [0.62, 0.8, { fit: 'face', lift: 0 }])
    art[`pizza_${name}`] = s
  }

  const tray = (s, x, y, w, h, fill) => {
    s.oval(x, y + 1.5, w, h, ink)
    s.oval(x, y, w, h, g1)
    s.oval(x, y - 0.5, w - 2, h - 2, fill)
  }
  const MEALS = {
    lasagne: [['LASAGNE'], r2, r1, (s, rnd) => {
      tray(s, 32, 33, 25, 12, r2)
      for (const [j, c] of [a4, a3, r2, n5, r3, n4, r2, n5, r1].entries()) s.rect(17 + (j < 2 ? 1 : 0), 24 + j * 2, 30 - (j < 2 ? 2 : 0), 2, c)
      for (const _ of range(0, 26)) s.set(18 + rnd() * 28, 24 + rnd() * 4, rnd() > 0.5 ? a2 : n2)
      for (const x of [21, 33, 42]) s.rect(x, 27, 2, 4, a4)
      basil(s, 32, 23, 0.9)
    }],
    carbonara: [['CARBONARA'], b2, b1, (s, rnd) => {
      tray(s, 32, 33, 25, 12, n4)
      for (const i of range(0, 9)) s.oval(32 + Math.sin(i * 2.4) * 12, 32 + Math.cos(i * 2.4) * 4.5, 9 - (i % 3), 4.6, (u, v) => {
        const d = Math.hypot(u, v) * 4
        return d % 1 < 0.45 ? a3 : d % 1 < 0.6 ? n3 : a4
      })
      for (const [x, y] of [[20, 31], [28, 28], [38, 30], [45, 34], [33, 36], [24, 37]]) {
        s.rect(x, y, 4, 2, r3)
        s.rect(x, y + 1, 4, 1, k3)
      }
      for (const _ of range(0, 14)) s.set(16 + rnd() * 32, 26 + rnd() * 12, ink)
    }],
    chicken_korma: [['CHICKEN KORMA', '& PILAU RICE'], a1, n1, (s, rnd) => {
      tray(s, 32, 34, 25, 11, a3)
      s.oval(32, 33.5, 23, 9, (u) => (u > 0.05 ? n5 : u > -0.02 ? g1 : a3))
      for (const _ of range(0, 70)) {
        const a = rnd() * 6.3, d = Math.sqrt(rnd())
        s.rect(44 + Math.cos(a) * d * 8.5, 33 + Math.sin(a) * d * 6, 2, 1, [white, white, n4, a3, r4][Math.floor(rnd() * 5)])
      }
      for (const [x, y] of [[17, 31], [24, 29], [21, 36], [28, 34]]) s.ball(x, y, 3.6, 2.6, [a1, n3, n5])
      for (const [x, y] of [[20, 33], [26, 31], [24, 38]]) s.rect(x, y, 2, 1, gr2)
    }],
    beef_onion_mash: [['BEEF & ONION', '& POTATO MASH'], p1, ink, (s) => {
      tray(s, 32, 34, 25, 11, n1)
      s.oval(44, 32, 11, 7.5, (u, v, x, y) => (u + v > 0.8 ? n4 : (x + y * 2) % 6 === 0 ? n4 : u + v < -0.5 ? white : n5))
      for (const i of range(0, 4)) s.rect(37 + i * 3, 30 + (i % 2), 5, 1, n4)
      for (const [x, y] of [[15, 32], [22, 29], [20, 37], [28, 34], [29, 39]]) s.ball(x, y, 3.8, 2.8, [ink, n2, n3])
      for (const [x, y] of [[18, 34], [26, 31], [24, 39]]) s.oval(x, y, 3, 1.8, (u, v) => (u * u + v * v > 0.4 ? n5 : null))
    }],
    tiramisu: [['TIRAMISU'], n1, ink, (s, rnd) => {
      tray(s, 32, 33, 25, 12, n4)
      for (const [j, c] of [n1, n1, n5, white, n3, n2, n5, white, n3, n2].entries()) s.rect(17, 23 + j * 2, 30, 2, c)
      for (const _ of range(0, 30)) s.set(17 + rnd() * 30, 22 + rnd() * 5, rnd() > 0.5 ? n2 : ink)
    }, '300G'],
  }
  for (const [name, [lines, back, shadow, draw, weight = '450G']] of Object.entries(MEALS)) {
    const s = sheet(64, 96, n5)
    for (const y of range(0, 48)) for (const x of range(0, 64)) if ((x >> 2) % 2 && y > 20) s.set(x, y, n4)
    s.rect(0, 0, 64, 22, back)
    melfood(s, 31, 1)
    for (const [i, line] of lines.entries()) s.word(line, 32, 11 + i * 6, white, { shadow, tall: lines.length === 1 })
    draw(s, random(name.length * 419))
    s.word(weight, 52, 42, white, { shadow: ink })
    foot(s, 48, 12, back, lines)
    s.paint(`meal_${name}`, [0.42, 0.2, { fit: 'face', size: [64, 96], lift: 0 }])
    art[`meal_${name}`] = s
  }

  // What is in the trays once the sleeve and the film are off, from above
  const food = (name, depth, back, draw, gloss = 0.35) => {
    const s = sheet(64, 64, back), high = Array(4096).fill(0.4)
    draw(s, random(name.length * 577), (cx, cy, rx, ry, up = 0.5) => {
      for (const y of range(Math.floor(cy - ry), Math.ceil(cy + ry))) for (const x of range(Math.floor(cx - rx), Math.ceil(cx + rx))) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
        if (d < 1 && x >= 0 && y >= 0 && x < 64 && y < 64) high[y * 64 + x] = Math.max(high[y * 64 + x], 0.4 + up * Math.sqrt(1 - d))
      }
    })
    s.paint(`food_${name}`, [gloss, depth, { fit: 'face', lift: 0.35 }], (x, y) => high[y * 64 + x])
  }
  food('lasagne', 2, a4, (s, rnd, lump) => {
    for (const _ of range(0, 22)) s.oval(rnd() * 64, rnd() * 64, 3 + rnd() * 6, 2 + rnd() * 4, rnd() > 0.45 ? a3 : n5)
    for (const _ of range(0, 13)) {
      const [x, y, k] = [rnd() * 64, rnd() * 64, 2 + rnd() * 3]
      s.oval(x, y, k * 1.3, k, (u, v) => (u * u + v * v < 0.45 ? n1 : a1))
      lump(x, y, k * 1.3, k, 0.4)
    }
    // Sauce comes through at the edges
    for (const i of range(0, 64)) for (const [x, y] of [[i, 0], [i, 63], [0, i], [63, i]]) s.oval(x, y, 1 + ((i * 7) % 5) * 0.7, 1 + ((i * 3) % 4) * 0.8, (i * 5) % 7 < 2 ? r1 : r2)
    for (const _ of range(0, 24)) s.rect(rnd() * 64, rnd() * 64, 2, 1, gr2)
  })
  food('carbonara', 2.4, n4, (s, rnd, lump) => {
    for (const i of range(0, 34)) {
      const [x, y, k, way] = [rnd() * 64, rnd() * 64, 7 + rnd() * 9, rnd() * 6.3]
      for (const a of range(0, 46)) {
        const t = way + a * 0.07, [u, v] = [x + Math.cos(t) * k, y + Math.sin(t) * k * 0.8]
        s.rect(u, v, 2, 2, i % 3 ? a4 : n5)
        s.set(u + 1, v + 2, n3)
        if (a % 4 === 0) lump(u + 1, v + 1, 2, 2, 0.12 + i * 0.008)
      }
    }
    for (const _ of range(0, 15)) {
      const [x, y] = [rnd() * 60, rnd() * 60]
      s.rect(x, y, 6, 4, r2)
      s.rect(x, y, 5, 3, r4)
      s.rect(x, y + 1, 5, 1, k3)
      lump(x + 3, y + 2, 4, 3, 0.55)
    }
    for (const _ of range(0, 40)) s.set(rnd() * 64, rnd() * 64, ink)
  })
  const chunks = (s, rnd, lump, n, colours) => {
    for (const _ of range(0, n)) {
      const [x, y, k] = [rnd() * 64, rnd() * 64, 5 + rnd() * 3]
      s.ball(x, y, k * 1.2, k, colours)
      lump(x, y, k * 1.2, k, 0.6)
    }
  }
  food('korma', 3, a3, (s, rnd, lump) => {
    for (const _ of range(0, 30)) s.oval(rnd() * 64, rnd() * 64, 2 + rnd() * 5, 1.5 + rnd() * 2, rnd() > 0.5 ? a4 : a2)
    chunks(s, rnd, lump, 19, [a2, a4, n5])
    for (const _ of range(0, 16)) s.rect(rnd() * 62, rnd() * 62, 3, 1, gr2)
    for (const _ of range(0, 9)) s.oval(rnd() * 64, rnd() * 64, 2.4, 1.3, n5)
  })
  food('beef_onion', 3, n1, (s, rnd, lump) => {
    for (const _ of range(0, 24)) s.oval(rnd() * 64, rnd() * 64, 2 + rnd() * 5, 1.5 + rnd() * 2, rnd() > 0.6 ? r1 : ink)
    chunks(s, rnd, lump, 22, [ink, n2, n3])
    for (const _ of range(0, 11)) s.oval(rnd() * 64, rnd() * 64, 5, 3, (u, v) => (u * u + v * v > 0.5 ? (u + v > 0.4 ? n3 : n5) : null))
  }, 0.25)
  food('pilau', 1.6, n5, (s, rnd, lump) => {
    for (const i of range(0, 620)) {
      const [x, y] = [Math.floor(rnd() * 64), Math.floor(rnd() * 64)], c = i % 17 === 0 ? r4 : i % 9 === 0 ? a3 : i % 3 ? white : n5
      if (i % 2) s.rect(x, y, 4, 1, c)
      else s.rect(x, y, 1, 3, c)
      s.set(x + 1, y + (i % 2 ? 1 : 3), n4)
      if (i % 5 === 0) lump(x + 1, y + 1, 2, 2, 0.4)
    }
    for (const _ of range(0, 5)) s.ball(rnd() * 64, rnd() * 64, 2, 1.6, [n1, n2, gr2])
  }, 0.55)
  food('mash', 2.4, n5, (s, rnd, lump) => {
    // Drawn over with a fork
    for (const y of range(0, 64)) for (const x of range(0, 64)) {
      const v = (y + Math.sin(x / 9) * 4 + 64) % 8
      s.set(x, y, v < 1.4 ? n4 : v < 4.5 ? white : n5)
      if (v > 2 && v < 3 && x % 2) lump(x, y, 2.4, 2.4, 0.5)
    }
    for (const _ of range(0, 12)) s.oval(rnd() * 64, rnd() * 64, 3, 1.6, a4)
    for (const _ of range(0, 30)) s.set(rnd() * 64, rnd() * 64, (_ % 3) ? gr2 : g2)
  }, 0.6)
  food('tiramisu', 2, n2, (s, rnd, lump) => {
    // Cocoa through a sieve, thin enough in places to see the cream
    for (const i of range(0, 900)) s.set(rnd() * 64, rnd() * 64, [n1, n1, n2, n3, ink][i % 5])
    for (const _ of range(0, 9)) {
      const [x, y, k] = [rnd() * 64, rnd() * 64, 3 + rnd() * 4]
      for (const _ of range(0, 26)) s.set(x + (rnd() - 0.5) * k * 3, y + (rnd() - 0.5) * k * 2, rnd() > 0.4 ? n4 : n5)
      lump(x, y, k * 1.6, k, 0.4)
    }
  }, 0.85)
  // Film pulled tight, with creases toward the corners and a little mist under it
  part('meal_film', [0.06, 0.8, { alpha: 'blend', fit: 'face', lift: 0.6 }], (x, y) => {
    const u = Math.abs(x - 31.5), v = Math.abs(y - 31.5), edge = Math.max(u, v) > 29, crease = Math.abs(u - v + Math.sin((x + y) / 7) * 3) < 0.8 && u > 14, shine = Math.abs(x + y * 0.6 - 34) < 3 || Math.abs(x + y * 0.6 - 43) < 1
    return [edge ? [g5] : [white], 0.6, crease ? 0.9 : edge ? 0.7 : 0.4, { alpha: edge ? 0.55 : shine ? 0.42 : crease ? 0.35 : 0.12 + ((x * 7 + y * 13) % 11 === 0 ? 0.16 : 0) }]
  })

  // Juice is 64 x 96, the front on the left and the side on the right
  const JUICE = { orange: [['ORANGE'], a2, a1, [r3, n5, a3]], apple: [['APPLE'], gr3, gr1, null], grapefruit: [['GRAPE', 'FRUIT'], k2, r2, [a2, n5, r4]] }
  for (const [name, [lines, back, deep, cut]] of Object.entries(JUICE)) {
    const s = sheet(64, 96, back)
    s.rect(0, 0, 64, 8, deep)
    s.oval(16, 98, 30, 40, (u, v, x) => (x < 32 ? white : null))
    melfood(s, 15, 11, true)
    for (const [i, line] of lines.entries()) s.word(line, 16, 30 + i * 9, white, { tall: true, shadow: deep })
    s.word('JUICE', 16, 30 + lines.length * 9, deep)
    if (cut) {
      citrus(s, 11, 73, 10.5, cut)
      s.oval(23, 80, 8, 8, (u, v) => (u + v > 0.8 ? deep : u + v < -0.7 ? cut[2] : name === 'orange' ? a2 : k2))
    } else {
      for (const side of [1, -1]) s.ball(15.5 + side * 4, 76, 8, 10, [r1, r3, side < 0 ? r4 : r3])
      s.rect(15, 63, 2, 6, n1)
    }
    leaf(s, 16, 66, 1, 5)
    s.rect(32, 0, 1, 96, deep)
    s.table(35, 12, 26, 42)
    s.word('1 L', 48, 60, white)
    s.bars(37, 72, 22, 14)
    s.paint(`juice_${name}`, [0.4, 0.2, { fit: 'face', size: [64, 96], lift: 0 }])
  }

  // Dry goods in a clear packet: 96 x 64, front and back, printed round a window
  const spiral = (s, x, y, i) => { for (const j of range(0, 5)) s.oval(x + (j - 2) * 2 * (i % 2 ? 0.7 : 1), y + (j - 2) * 1.3 * (i % 3 - 1), 1.9, 2.3, (u, v) => (u + v > 0.5 ? a1 : u + v < -0.3 ? n5 : a3)) }
  const quill = (s, x, y, i) => { for (const j of range(0, 8)) s.rect(Math.round(x + j - 4), Math.round(y + (j - 4) * (i % 3 - 1) * 0.6), 1, 3, j === 7 ? a1 : j % 2 ? a3 : a4) }
  const grain = colours => (s, x, y, i) => { for (const j of range(0, 4)) s.rect(Math.round(x + j * 2.2 - 4), Math.round(y + ((i * 7 + j * 5) % 5) - 2), 3, 1, colours[(i + j) % colours.length]) }
  const DRY = { fusilli: [['FUSILLI'], b2, b1, n4, spiral, 46], penne: [['PENNE'], gr1, ink, n4, quill, 80], white_rice: [['LONG GRAIN', 'WHITE RICE'], t2, t1, g5, grain([white, white, g4, g6]), 90], brown_rice: [['BROWN', 'RICE'], n2, n1, n3, grain([n3, n4, n2, n5]), 90], couscous: [['COUSCOUS'], a2, r1, a3, grain([a3, a4, n4]), 90] }
  for (const [name, [lines, back, deep, under, piece, many]] of Object.entries(DRY)) {
    packet(`dry_${name}`, { back, deep, text: white, shadow: deep, seal: back, lines }, () => {}, (s, rnd) => {
      const inside = sheet(48, 64, under)
      for (const i of range(0, many)) piece(inside, rnd() * 48, 26 + rnd() * 34, i)
      s.paste(inside, 0, 0, 1, [0, 0, 48, 64])
      s.rect(0, 0, 48, 28, back)
      for (const x of range(0, 48)) s.rect(x, 28, 1, Math.round(2 + Math.sin((x / 47) * Math.PI) * 2), x % 2 ? back : deep)
      s.rect(0, 54, 48, 10, back)
      melfood(s, 23, 5)
      for (const [i, line] of lines.entries()) s.word(line, 24, (lines.length > 1 ? 15 : 17) + i * 6, white, { shadow: deep, tall: lines.length === 1 })
    })
  }
  {
    // Spaghetti is 64 x 128, with the name running up the packet
    const s = sheet(64, 128, r2), name = sheet(60, 12, null)
    for (const x of range(0, 32)) for (const y of range(34, 118)) s.set(x, y, [a3, a4, n4, a3, a2][(x + Math.floor(y / 40)) % 5])
    melfood(s, 15, 8, true)
    s.rect(6, 34, 20, 62, r2)
    s.rect(5, 35, 22, 60, r2)
    name.word('SPAGHETTI', 29, 1, white, { shadow: r1, tall: true })
    for (const y of range(0, 12)) for (const x of range(0, 60)) s.set(11 + y, 94 - x, name.px[y * 60 + x])
    s.rect(32, 0, 32, 128, r1)
    s.table(36, 14, 24, 60)
    s.bars(37, 84, 22, 14)
    const seam = y => y < 5 || y > 122
    s.paint('dry_spaghetti', [0.24, 1.4, { fit: 'face', size: [64, 128], lift: 0.3 }], (x, y) => (seam(y) ? (x % 2 ? 0.75 : 0.25) : 0.5))
  }
  // Paper bags are 64 x 64, with 40 for the front and 24 for the side
  for (const [name, back, deep, light] of [['sugar', b3, b1, white], ['brown_sugar', n2, n1, n4], ['salt', r2, r1, white], ['flour', a2, a1, n5]]) {
    const s = sheet(64, 64, back), lines = name.toUpperCase().split('_')
    s.oval(19.5, 66, 24, 26, (u, v, x) => (x < 40 ? n5 : null))
    melfood(s, 19, 6)
    for (const [i, line] of lines.entries()) s.word(line, 20, 19 + i * 9, white, { tall: true, shadow: deep })
    for (const j of range(0, 13)) s.rect(19 - j, 45 + j, j * 2 + 2, 1, (j + 2) % 5 ? light : n4)
    for (const [x, y] of [[8, 50], [31, 49], [14, 45], [26, 44]]) s.rect(x, y, 2, 2, light)
    s.rect(0, 58, 40, 6, back)
    s.rect(40, 0, 1, 64, deep)
    s.table(43, 12, 18, 26)
    s.bars(43, 44, 18, 11)
    s.paint(`bag_${name}`, [0.72, 0.2, { fit: 'face', lift: 0 }])
  }

  // The spice rack. Every jar has the same label but for the colour, and the name says the rest
  const SPICES = {
    salt: [b3, [g5, white, white], []], sea_salt: [t2, [g4, g6, white], [[white, 1.6]]], black_pepper: [ink, [ink, g1, g3], [[n3, 0.7]]], paprika: [r2, [r1, r2, r3], []], cinnamon: [n2, [n1, n2, n3], []], cumin: [n1, [n1, n2, n4], [[n3, 1]]], basil: [gr1, [gr1, gr2, gr3], [[gr1, 1.3]]],
    garlic_powder: [p2, [n4, n5, white], []], chilli_powder: [r1, [r1, r2, a1], []], red_pepper: [r3, [r1, r3, r4], [[a3, 0.8], [r1, 1.2]]], ginger: [a2, [n3, n4, n5], []], poppy_seed: [b1, [ink, b1, g2], [[g3, 0.6]]], nutmeg: [a1, [n1, n2, a1], []], rosemary: [gr2, [gr1, gr2, g3], [[gr4, 0.9]]],
    mixed_herbs: [gr2, [gr1, gr2, gr3], [[n4, 1], [gr1, 1.4]]], curry_powder: [a2, [a1, a2, a3], [[r3, 0.7]]],
  }
  for (const [name, [colour, ramp, bits]] of Object.entries(SPICES)) {
    const lines = name.toUpperCase().split('_')
    label(`spice_${name}`, { back: n5, band: colour, trim: gr2, text: white, shadow: ink, lines, side: 'MEL' }, (s, rnd) => {
      s.oval(48, 27, 15, 3.4, ramp[0])
      for (const _ of range(0, 70)) {
        const a = rnd() * 6.3, d = Math.sqrt(rnd())
        s.rect(48 + Math.cos(a) * d * 13, 25 + Math.sin(a) * d * 3.6 - (1 - d) * 4, 2, 1, ramp[Math.floor(rnd() * 3)])
      }
      for (const [i, [c]] of bits.entries()) for (const j of range(0, 5)) s.set(40 + j * 4 + i, 24 + ((j * 3 + i) % 4), c)
    })
    filling(`spice_fill_${name}`, ramp, bits)
  }
}

section('adverts')
{
  // For over the doors of a freezer
  const cold = sheet(96, 32, gr1)
  cold.rect(0, 2, 96, 28, gr2)
  cold.stroke('FROZEN', 48, 10, { w: 8, h: 12, t: 1.7, fill: white, edge: gr1, o: 1.6 })
  part('sign_frozen', [0.3, 0.2, { fit: 'face', size: [96, 32], lift: 0, glow: 1.4 }], (x, y) => [[cold.px[y * 96 + x]], 0.5, 0.5, { glow: y > 1 && y < 30 ? cold.px[y * 96 + x] : undefined }])

  // Stickers are 96 x 96 and cut to shape, billboards are 128 x 256
  const sticker = (name, shape, draw) => {
    const s = sheet(96, 96, null)
    s.oval(47.5, 47.5, 47.5, 47.5, shape)
    draw(s)
    s.paint(`sticker_${name}`, [0.2, 0.2, { fit: 'face', size: [96, 96], lift: 0, alpha: 'cutout' }], null, (x, y) => ({ alpha: s.px[y * 96 + x] ? 1 : 0 }))
  }
  const billboard = (name, draw) => {
    const s = sheet(128, 256, ink)
    draw(s)
    s.rect(0, 0, 128, 2, white)
    s.rect(0, 254, 128, 2, white)
    for (const x of [0, 126]) s.rect(x, 0, 2, 256, white)
    s.paint(`billboard_${name}`, [0.5, 0.2, { fit: 'face', size: [128, 256], lift: 0 }])
  }
  const disc = (rim, line, inside) => (u, v, x, y) => {
    const d = Math.hypot(u, v)
    return d > 0.95 ? white : d > 0.88 ? rim : d > 0.85 ? line : typeof inside === 'function' ? inside(u, v, x, y) : inside
  }
  const rays = (cx, cy, step, a, b) => (u, v, x, y) => (Math.floor((Math.atan2(y - cy, x - cx) + 7) / step) % 2 ? a : b)
  // The front of the can with its top and foot, twice the size it is printed
  const standing = (s, from, x, y) => {
    const w = 80, h = 118
    for (const j of range(0, 9)) s.rect(x + 9 - j, y - 10 + j, w - 18 + j * 2, 1, j < 2 ? white : j % 3 ? g4 : g3)
    s.rect(x, y - 1, w, 2, g5)
    s.paste(from, x, y, 2, [28, 0, 40, h / 2])
    for (const j of range(0, 5)) s.rect(x + j * 2, y + h + j, w - j * 4, 1, j % 2 ? g3 : g4)
    for (const j of range(0, h)) for (const i of range(0, 8)) if ((i + j) % 2 || i < 2) s.set(x + w - 1 - i, y + j, ink)
    for (const j of range(6, h - 6)) if (j % 12 < 10) s.rect(x + 4, y + j, 2, 1, white)
  }
  for (const [name, look] of Object.entries(BUZZ)) {
    const bright = name === 'white'
    sticker(`buzz_${name}`, disc(look.trim, ink, look.back), s => {
      const inside = sheet(96, 96, null)
      comb(inside, 8, 8, 80, 80, 8, look.line)
      for (const y of range(0, 96)) for (const x of range(0, 96)) if (Math.hypot(x - 47.5, y - 47.5) < 39) s.set(x, y, inside.px[y * 96 + x])
      vorp(s, 47, 11)
      hornet(s, 47.5, 60, 2.7, look.hornet)
      s.stroke('BUZZ', 47.5, 25, { w: 12, h: 17, t: 2.8, o: 2.4, drop: 1, ...buzzText(look), edge: bright ? b1 : ink, fill: v => (v < 0.4 ? (bright ? white : a4) : bright ? b5 : a3) })
      if (bright) s.word('ZERO SUGAR', 48, 78, b1, { shadow: white })
    })
    billboard(`buzz_${name}`, s => {
      s.fade(0, 0, 128, 256, bright ? [b2, b4, b6, white, b5] : [ink, ink, n1, a1, a3])
      comb(s, 0, 0, 128, 256, 12, bright ? b5 : g1)
      for (const i of range(0, 30)) {
        const a = (i / 30) * Math.PI * 2
        for (const d of range(58, 78 + (i % 3) * 10)) s.set(63.5 + Math.cos(a) * d * 0.8, 154 + Math.sin(a) * d, bright ? white : a3)
      }
      s.stroke('BUZZ', 62, 14, { w: 17, h: 30, t: 4.2, o: 3, drop: 3, slant: 0.18, edge: bright ? b1 : ink, fill: v => (v < 0.35 ? (bright ? white : a4) : v < 0.7 ? (bright ? b6 : a3) : bright ? b4 : a2) })
      if (bright) s.stroke('WHITE', 64, 56, { w: 8, h: 10, t: 1.5, o: 2, fill: white, edge: b2 })
      else s.stroke('ORIGINAL', 64, 56, { w: 6, h: 10, t: 1.3, o: 2, fill: a4, edge: r1 })
      standing(s, art[`buzz_${name}`], 24, 90)
      for (const [x, y, k] of [[14, 96, 1.3], [114, 112, 1.5], [13, 172, 1.6], [115, 190, 1.3]]) hornet(s, x, y, k, look.hornet)
      s.rect(2, 224, 124, 30, bright ? b1 : ink)
      if (bright) {
        s.stroke('ZERO SUGAR', 64, 229, { w: 6.6, h: 10, t: 1.5, fill: white, gap: 3.6 })
        s.word('SAME GREAT TASTE', 64, 245, b5, { tall: true })
      } else {
        s.stroke('WAKE', 33, 234, { w: 6, h: 10, t: 1.4, fill: a3 })
        s.stroke('THE SWARM', 88, 235, { w: 4, h: 8, t: 0.9, fill: white })
      }
    })
  }

  const spiky = (u, v) => Math.hypot(u, v) * (1 + 0.1 * Math.cos(Math.atan2(v, u) * 16))
  sticker('feros', (u, v) => {
    const d = spiky(u, v)
    return d > 0.94 ? null : d > 0.87 ? white : d > 0.8 ? ink : d > 0.74 ? a3 : v < -0.1 ? r1 : r2
  }, s => {
    art.beast(s, 47.5, 38, 1.7)
    art.puffs(s, [[30, 76], [64, 76], [47, 81]], 1.7)
    vorp(s, 47, 12, ink)
    s.stroke('FEROS', 47.5, 23, { w: 9, h: 12, t: 2.2, o: 2.2, drop: 1, fill: v => (v < 0.45 ? a4 : a3), edge: ink })
  })
  billboard('feros', s => {
    s.fade(0, 0, 128, 256, [ink, ink, r1, r2, r3])
    art.flames(s, 0, 150, 128, 106, 2.4)
    s.stroke('FEROS', 64, 16, { w: 14, h: 30, t: 4, o: 3, drop: 3, fill: v => (v < 0.35 ? a4 : v < 0.7 ? a3 : a2), edge: r1 })
    art.beast(s, 64, 60, 3.2)
    s.rect(26, 92, 76, 100, ink)
    s.paste(art.feros, 28, 94, 1.5, [0, 0, 48, 64])
    art.puffs(s, [[16, 190], [110, 186], [20, 206], [106, 204], [40, 212], [64, 208], [88, 213]], 2.4)
    s.rect(2, 224, 124, 30, ink)
    s.stroke('IT BITES BACK', 64, 232, { w: 5.4, h: 12, t: 1.3, fill: a3, gap: 3 })
    vorp(s, 64, 212, p1)
  })

  sticker('vorps', disc(a3, p1, (u, v, x, y) => rays(47.5, 47.5, 0.39, p2, p3)(u, v, x, y)), s => {
    const ring = range(0, 32).map(i => [47.5 + Math.sin((i / 16) * Math.PI) * (i % 2 ? 37 : 30), 47.5 - Math.cos((i / 16) * Math.PI) * (i % 2 ? 37 : 30)])
    beans(s, ring, 5, 3.7)
    s.oval(47.5, 47.5, 25, 19, p1)
    s.stroke('VORPS', 47.5, 37, { w: 8, h: 13, t: 2, o: 2.2, drop: 1, slant: 0.1, fill: v => (v < 0.45 ? white : a4), edge: ink })
    s.word('32 KINDS', 48, 57, white)
  })
  billboard('vorps', s => {
    for (const y of range(0, 256)) for (const x of range(0, 128)) s.set(x, y, rays(64, 120, 0.2, k1, k2)(0, 0, x, y))
    s.fade(0, 0, 128, 12, [p1, p1])
    vorp(s, 64, 8)
    s.stroke('VORPS', 64, 26, { w: 14, h: 28, t: 4, o: 3, drop: 3, slant: 0.1, fill: v => (v < 0.35 ? white : v < 0.7 ? a4 : a3), edge: p1 })
    s.paste(art.vorps, 28, 66, 1.5, [0, 0, 48, 64])
    // One of each, spilling out below, and nobody is told which is which
    beans(s, range(0, 32).map(i => [12 + (i % 8) * 15, 168 + Math.floor(i / 8) * 12 + Math.sin(i * 1.9) * 2]), 6.6, 4.8)
    s.rect(2, 212, 124, 42, p1)
    s.stroke('32 FLAVOURS', 64, 219, { w: 5.6, h: 11, t: 1.3, fill: a4, gap: 3.4 })
    s.stroke('NO WARNING', 64, 238, { w: 5, h: 9, t: 1, fill: white, gap: 3.4 })
  })

  sticker('melfood', disc(gr2, gr1, (u, v) => (v > 0.2 ? gr3 : n5)), s => {
    s.paste(art.pizza_margherita, 16, 50, 1, [0, 24, 64, 40])
    s.oval(47.5, 47.5, 47.5, 47.5, (u, v) => {
      const d = Math.hypot(u, v)
      return d > 0.95 ? white : d > 0.88 ? gr2 : d > 0.85 ? gr1 : null
    })
    leaf(s, 47, 17, 1, 8)
    leaf(s, 47, 17, -1, 8)
    s.rect(4, 26, 88, 21, gr2)
    s.stroke('MELFOOD', 47.5, 31, { w: 6.4, h: 11, t: 1.6, fill: white, edge: gr1, o: 1.5 })
  })
  billboard('melfood', s => {
    s.fade(0, 0, 128, 256, [b4, b5, n5, n5, gr4])
    s.rect(2, 12, 124, 42, gr2)
    s.stroke('MELFOOD', 64, 20, { w: 10, h: 20, t: 2.8, fill: white, edge: gr1, o: 2.5, drop: 2 })
    s.word('REAL FOOD FOR REAL DAYS', 64, 46, white)
    s.paste(art.pizza_meat_feast, 8, 64, 1, [0, 0, 64, 64])
    s.paste(art.pizza_feta_pepper_mushroom, 56, 96, 1, [0, 0, 64, 64])
    s.paste(art.meal_lasagne, 6, 148, 1, [0, 0, 64, 48])
    s.paste(art.meal_chicken_korma, 58, 172, 1, [0, 0, 64, 48])
    s.rect(2, 224, 124, 30, gr1)
    s.stroke('DINNER IS DONE', 64, 233, { w: 4.8, h: 11, t: 1.2, fill: white, gap: 3 })
  })
}
