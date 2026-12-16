// What is kept cold, and what was picked: yoghurts, desserts, meat and bacon, then fruit and vegetables. See fresh.mjs for the shapes
import { ink, g1, g4, g5, g6, white, b1, b2, b3, b5, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { range, random, mod } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { center, soft, rough, hair } from './common.mjs'
import { sheet, label, leaf } from './print.mjs'
import { melfood } from './brands.mjs'

// One small picture for each flavour, about r across from its middle
export const FLAVOURS = {
  plain: [b3, b1, (s, x, y, r) => {
    s.oval(x, y + r * 0.3, r * 1.3, r * 0.7, (u, v) => (v < -0.2 ? white : b5))
    s.oval(x, y - r * 0.2, r * 0.7, r * 0.5, white)
    s.set(x, y - r * 0.8, white)
  }],
  vanilla: [a3, a1, (s, x, y, r) => {
    for (const i of range(0, 5)) s.oval(x + Math.sin(i * 1.257) * r * 0.6, y - Math.cos(i * 1.257) * r * 0.6, r * 0.45, r * 0.45, (u, v) => (u + v > 0.8 ? n4 : white))
    s.oval(x, y, r * 0.3, r * 0.3, a2)
    for (const i of range(0, Math.round(r * 1.6))) s.rect(Math.round(x + r * 0.9 + i * 0.4), Math.round(y - r * 0.7 + i), 1, 1, n1)
  }],
  greek_honey: [b2, b1, (s, x, y, r) => {
    for (const [dx, dy] of [[-0.6, -0.35], [0.6, -0.35], [0, 0.55]]) s.oval(x + dx * r, y + dy * r, r * 0.62, r * 0.6, (u, v) => (u * u + v * v > 0.55 ? a1 : a3))
    s.rect(Math.round(x), Math.round(y - r), 1, Math.round(r * 0.7), a4)
  }],
  cherry: [r2, r1, (s, x, y, r) => {
    for (const side of [-1, 1]) {
      for (const i of range(0, Math.round(r * 1.3))) s.set(x + (side * i * i) / (r * 2.6), y - r + i, gr3)
      s.ball(x + side * r * 0.6, y + r * 0.4, r * 0.56, r * 0.56, [r1, r3, white])
    }
  }],
  mango: [a2, r1, (s, x, y, r) => {
    s.oval(x, y, r * 1.1, r * 0.85, (u, v) => (u + v > 0.7 ? r3 : u - v < -0.7 ? gr3 : u + v < -0.7 ? a4 : a3))
    leaf(s, x, y - r * 0.8, 1, r * 0.4)
  }],
  strawberry: [k2, r2, (s, x, y, r) => {
    s.oval(x, y + r * 0.1, r * 0.8, r * 0.95, (u, v, i, j) => (v > 0 && Math.abs(u) > 1 - v * v * 0.95 ? null : (i + j * 2) % 5 === 0 ? a4 : u > 0.5 ? r1 : r3))
    for (const i of [-2, -1, 0, 1, 2]) s.set(x + i, y - r * 0.8 + Math.abs(i) / 2, gr3)
  }],
  peach: [r4, r2, (s, x, y, r) => {
    s.ball(x, y, r * 0.95, r * 0.9, [r3, a3, a4])
    for (const i of range(0, Math.round(r * 1.2))) s.set(x + Math.sin(i / 2.4) * 1.5, y - r * 0.7 + i, r3)
    leaf(s, x, y - r * 0.8, 1, r * 0.4)
  }],
}
// What each picture stands on, as white flowers need something behind them
const ground = name => ({ plain: b2, vanilla: a4 })[name] ?? white
const named = name => name.toUpperCase().split('_')
export const disc = (name, size, back, rim, draw, gloss = 0.3) => {
  const s = sheet(size, size, back), c = (size - 1) / 2
  draw(s, c)
  for (const y of range(0, size)) for (const x of range(0, size)) if (Math.hypot(x - c, y - c) > c - size / 16) s.set(x, y, rim)
  s.paint(name, [gloss, 0.2, { fit: 'face', size: [size, size], lift: 0 }])
}
const mottled = (s, rnd, n, size, colours, rx, ry) => { for (const _ of range(0, n)) s.oval(rnd() * size, rnd() * size, rx[0] + rnd() * rx[1], ry[0] + rnd() * ry[1], colours[Math.floor(rnd() * colours.length)]) }

section('chilled')
{
  for (const name of ['vanilla', 'greek_honey', 'cherry', 'mango', 'strawberry', 'peach']) {
    const [back, deep, draw] = FLAVOURS[name]
    label(`yoghurt_${name}`, { back: ground(name), band: back, trim: deep, text: white, shadow: deep, lines: named(name), side: 'MEL', gloss: 0.32 }, s => draw(s, 48, 23, 6))
    disc(`yoghurt_lid_${name}`, 32, back, g5, (s, c) => draw(s, c, c, 8.5), 0.18)
  }
  // A card sleeve for four pots: 32 rows for the front, then 64 for the top
  for (const [name, [back, deep], shown] of [['vanilla', FLAVOURS.vanilla, ['vanilla']], ['greek_honey', FLAVOURS.greek_honey, ['greek_honey']], ['mixed', [p2, p1], ['cherry', 'mango', 'strawberry', 'peach']]]) {
    const s = sheet(64, 96, back), words = name === 'mixed' ? ['MIXED', 'FRUIT'] : named(name)
    s.oval(32, 80, 40, 26, (u, v, x, y) => (y > 33 ? ground(name) : null))
    melfood(s, 31, 2)
    s.word(words.join(' '), 32, 14, white, { shadow: deep, tall: true })
    s.word('4 X 120G', 32, 24, white)
    s.rect(0, 32, 64, 1, deep)
    melfood(s, 31, 35)
    for (const [i, line] of words.entries()) s.word(line, 32, 46 + i * 8, white, { shadow: deep, tall: true })
    if (shown.length === 1) FLAVOURS[name][2](s, 32, 78, 11)
    else for (const [i, flavour] of shown.entries()) FLAVOURS[flavour][2](s, 11 + i * 14, 78 + (i % 2) * 5, 6)
    s.paint(`yoghurt_sleeve_${name}`, [0.45, 0.2, { fit: 'face', size: [64, 96], lift: 0 }])
  }
  for (const name of ['plain', 'vanilla']) {
    const [back, deep, draw] = FLAVOURS[name]
    label(`yoghurt_tub_${name}`, { back: ground(name), band: back, trim: deep, text: white, shadow: deep, lines: ['FILTERED', name.toUpperCase()], side: '900ML', gloss: 0.34 }, s => draw(s, 48, 23, 6))
    disc(`yoghurt_tub_lid_${name}`, 64, back, white, (s, c) => {
      melfood(s, 31, 10)
      s.word('FILTERED', 32, 22, white, { shadow: deep, tall: true })
      draw(s, c, 43, 9)
    })
  }

  // Desserts one can see into: what shows through the side of the pot, what shows from above, and the lid
  const layers = (name, bands) => {
    const s = sheet(64, 32, bands[0][1]), rnd = random(name.length * 271)
    for (const x of range(0, 64)) {
      const wave = Math.sin((x / 64) * Math.PI * 4) * 0.8 + Math.sin((x / 64) * Math.PI * 10) * 0.6
      for (const [from, c, spots] of bands) for (const y of range(Math.max(0, Math.round(from + wave)), 32)) s.set(x, y, spots && (x * 5 + y * 3) % 11 < 2 ? spots : c)
    }
    for (const _ of range(0, 14)) s.rect(rnd() * 62, rnd() * 30, 2, 1, bands.at(-1)[2] ?? bands[0][1])
    s.paint(`pot_${name}`, [0.14, 0.2, { fit: 'face', size: [64, 32], lift: 0 }])
  }
  layers('custard', [[0, a4], [4, a3], [23, a1, n1], [27, n1, a1]])
  layers('trifle', [[0, white], [7, a4], [8, a3], [15, n4, n3], [21, r2, r3], [25, r3, r2]])
  disc('dessert_custard', 64, a3, a2, (s, c) => {
    mottled(s, random(411), 24, 64, [a3, a4, a4], [3, 7], [1, 3])
    s.oval(c, c, 17, 14, (u, v) => (u * u + v * v > 0.8 ? a1 : n2))
    s.oval(c - 4, c - 4, 6, 3, a1)
  }, 0.16)
  disc('dessert_trifle', 64, white, g5, (s, c) => {
    const rnd = random(412)
    mottled(s, rnd, 34, 64, [white, n5, g6], [3, 6], [2, 4])
    for (const i of range(0, 6)) FLAVOURS.strawberry[2](s, c + Math.sin(i * 1.047) * 18, c + Math.cos(i * 1.047) * 17, 7)
    FLAVOURS.strawberry[2](s, c, c, 8)
    for (const _ of range(0, 50)) s.rect(rnd() * 64, rnd() * 64, 2, 1, [r3, gr3, a3, b3, k2][_ % 5])
  }, 0.4)
  for (const [name, lines, back, deep] of [['custard', ['CUSTARD', 'PUDDING'], a2, n1], ['trifle', ['STRAWBERRY', 'TRIFLE'], r3, r1]]) disc(`pot_lid_${name}`, 64, back, white, (s, c) => {
    melfood(s, 31, 9)
    for (const [i, line] of lines.entries()) s.word(line, 32, 21 + i * 8, white, { shadow: deep, tall: i === 1 })
    if (name === 'trifle') for (const x of [-11, 0, 11]) FLAVOURS.strawberry[2](s, c + x, 46, 6)
    else {
      s.oval(c, 49, 15, 5, g5)
      s.oval(c, 45, 11, 6, (u, v) => (v < -0.3 ? n1 : u > 0.5 ? a3 : a4))
    }
  }, 0.2)

  // Pancakes, brown in the middle where they met the pan
  part('pancake', [0.7, 1, { fit: 'face', size: [32, 32] }], (x, y) => {
    const d = center(x, y, 15.5, 15.5), n = soft(x * 2, y * 2) * 5
    return d + n > 16.5 ? [[a4, n5], 0.5, 0.5] : d + n > 14.5 ? [[a2, n4], 0.5, 0.6] : [[n2, a1, n3], 0.25 + rough(x * 2, y * 2) * 0.6, 0.6 - (rough(x * 2, y * 2) > 0.72 ? 0.3 : 0)]
  })
  part('pancake_edge', [0.8, 0.4, { size: [32, 32] }], (x, y) => [[n4, n5, a4], 0.3 + soft(x * 2, y * 2) * 0.6, soft(x * 2, y * 2)])

  // Meat, from above
  const meat = (name, depth, back, draw, gloss = 0.24) => {
    const s = sheet(64, 64, back), high = Array(4096).fill(0.35), rnd = random(name.length * 691)
    draw(s, rnd, (x, y, v) => { if (x >= 0 && y >= 0 && x < 64 && y < 64) high[Math.floor(y) * 64 + Math.floor(x)] = v })
    s.paint(name, [gloss, depth, { fit: 'face', lift: 0.3 }], (x, y) => high[y * 64 + x])
  }
  meat('food_mince', 3, r1, (s, rnd, lift) => {
    // Strands as they come out of the mincer, all much the same way
    for (const i of range(0, 150)) {
      const [x, y, way, long] = [rnd() * 64, rnd() * 64, (rnd() - 0.5) * 1.6, 5 + rnd() * 8], c = i % 8 === 0 ? [r4, k3] : i % 3 ? [r2, r3] : [r1, r2]
      for (const t of range(0, Math.round(long))) {
        const u = x + Math.cos(way) * t, v = y + Math.sin(way + t * 0.12) * t * 0.7
        for (const j of [0, 1, 2]) {
          s.set(u, v + j, j === 0 ? c[1] : j === 1 ? c[0] : r1)
          lift(u, v + j, [0.8, 0.9, 0.4][j] * (0.6 + i / 400))
        }
      }
    }
  })
  // Back bacon: a round of loin with a tail, and fat along the outside
  const bacon = (name, [dark, lean, light, fat, skin]) => meat(`food_bacon_${name}`, 1.6, fat, (s, rnd, lift) => {
    for (const i of range(-1, 5)) {
      const top = i * 14
      for (const y of range(0, 20)) for (const x of range(0, 64)) {
        const edge = 2 + Math.sin(x / 11 + i) * 1.4, foot = x < 36 ? 17 + Math.sin(x / 9) : 11 + Math.sin(x / 5 + i)
        if (y < edge || y > foot) continue
        const streak = x > 34 && Math.abs((y - edge) - 5 + Math.sin(x / 6)) < 1.3, gap = Math.abs(x - 36 + Math.sin(y / 2) * 1.5) < 1.2
        s.set(x, top + y, y < edge + 1 ? skin : y < edge + 4 || streak || gap ? fat : y > foot - 1 ? dark : (x * 3 + y * 7 + i) % 13 < 2 ? light : lean)
        lift(x, top + y, 0.3 + y / 30)
      }
    }
  })
  bacon('smoked', [r1, r2, r3, n4, a1])
  bacon('unsmoked', [r2, r3, r4, n5, k3])
  part('sausage_raw', [0.2, 0.5, { size: [32, 32] }], (x, y) => {
    const n = rough(x * 2, y * 2)
    return n > 0.76 ? [[k3, n5], 0.6, 0.5] : n < 0.2 ? [[r2, gr1], 0.6, 0.5] : [[r3, r4, k2], 0.3 + soft(x * 2, y * 2) * 0.5, 0.6]
  })
  meat('cut_sirloin', 1.4, r2, (s, rnd, lift) => {
    mottled(s, rnd, 40, 64, [r2, r2, r3], [2, 6], [1, 2])
    for (const i of range(0, 11)) {
      const [x, y, way] = [10 + rnd() * 46, 18 + rnd() * 40, rnd() * 3]
      for (const t of range(0, 9)) {
        const [u, v] = [x + Math.cos(way) * t, y + Math.sin(way + t * 0.2) * t]
        s.rect(u, v, i % 3 ? 1 : 2, 1, i % 2 ? r4 : n5)
        lift(u, v, 0.5)
      }
    }
    // The band of fat along the top
    for (const x of range(0, 64)) for (const y of range(0, 13 + Math.round(Math.sin(x / 8) * 2))) {
      s.set(x, y, y < 9 ? ((x * 3 + y * 5) % 11 ? n5 : white) : n4)
      lift(x, y, 0.75)
    }
  })

  const cold = sheet(96, 32, b1)
  cold.rect(0, 2, 96, 28, b3)
  cold.stroke('CHILLED', 48, 10, { w: 7, h: 12, t: 1.6, fill: white, edge: b1, o: 1.6 })
  part('sign_chilled', [0.3, 0.2, { fit: 'face', size: [96, 32], lift: 0, glow: 1.4 }], (x, y) => [[cold.px[y * 96 + x]], 0.5, 0.5, { glow: y > 1 && y < 30 ? cold.px[y * 96 + x] : undefined }])
}

section('produce')
{
  // Skins run from the stalk at the top to the base, to wrap round a ball, a pixel to every couple of millimetres
  const skin = (name, gloss, depth, at, size = [32, 32]) => part(name, [gloss, depth, { size }], at)
  const dot = (x, y, n, k) => mod(x * 7 + y * 11 + Math.floor(y / 3) * 5, n) < k
  skin('apple_golden', 0.22, 0.2, (x, y) => (y < 2 ? [[gr2, n2, gr3], 0.5, 0.5] : dot(x, y, 29, 1) ? [[n3], 0.5, 0.5] : [[gr4, a4, a3, a4], 0.15 + soft(x * 2, y * 2) * 0.8, 0.5]))
  skin('apple_gala', 0.2, 0.2, (x, y) => (y < 2 ? [[n2, a1], 0.5, 0.5] : [[a3, r4, r3, r2], 0.3 + hair(y * 2, x * 2) * 0.55 + Math.sin((x / 32) * Math.PI * 2) * 0.16, 0.5]))
  skin('lemon_waxed', 0.28, 0.5, (x, y) => (y < 2 ? [[gr3, gr2], 0.5, 0.5] : [[a3, a4, a4], 0.35 + soft(x * 2, y * 2) * 0.5, dot(x, y, 9, 2) ? 0.2 : 0.6]))
  skin('lime', 0.24, 0.5, (x, y) => (y < 2 ? [[n3, gr1], 0.5, 0.5] : [[gr1, gr2, gr3, gr3], 0.3 + soft(x * 2, y * 2) * 0.6, dot(x, y, 9, 2) ? 0.2 : 0.6]))
  // Papery, with lines from the neck to the root
  const onion = (name, ramp, neck) => skin(name, 0.36, 0.6, (x, y) => {
    const line = Math.sin((x / 32) * Math.PI * 16 + soft(x, y) * 2)
    return y < 5 - line * 2 || y > 29 ? [neck, 0.3 + hair(y * 2, x * 2) * 0.5, 0.4] : [ramp, 0.45 + line * 0.16 + (soft(x * 2, y * 2) - 0.5) * 0.7, 0.5 + line * 0.3]
  })
  onion('onion_red', [p1, r1, r1, k1, k1, k2], [n2, n3, k1])
  onion('onion_white', [n4, n5, g6, white], [n3, n4, n5])
  skin('honeydew', 0.4, 0.3, (x, y) => (y < 3 ? [[n3, gr3], 0.4, 0.5] : [[gr4, a4, n5, a4], 0.2 + soft(x * 2, y * 2) * 0.7, 0.5]))
  skin('potato', 0.85, 0.8, (x, y) => {
    const eye = [[6, 9], [19, 6], [27, 17], [12, 21], [22, 26]].some(([i, j]) => Math.abs(x - i) < 2 && y === j)
    return eye ? [[n1, n2], 0.4, 0] : [[n2, n3, n3, n4], 0.25 + rough(x * 2, y * 2) * 0.6, 0.6]
  })
  skin('carrot', 0.5, 0.6, (x, y) => {
    const ring = mod(y * 5 + Math.floor(x / 9) * 7, 23) < 3 && mod(x + y * 3, 16) < 9
    return ring ? [[r2, a1], 0.5, 0.1] : [[r3, a2, a2, a3], 0.35 + hair(y * 2, x * 2) * 0.5, 0.6]
  })
  part('carrot_top', [0.6, 0.6, { size: [32, 32] }], (x, y) => [[gr1, gr2, gr3], 0.2 + hair(x * 2, y * 2) * 0.7, hair(x * 2, y * 2)])
  // Leaves fold over one another, each with a pale rib and veins that branch from it
  skin('cabbage_head', 0.42, 1.4, (x, y) => {
    const u = mod(x + (y > 34 ? 16 : 0), 32) - 16, v = y / 64, rib = Math.abs(u) < 0.8 + v * 1.6, vein = Math.abs(mod(y - Math.abs(u) * 0.9, 11) - 5) < 0.9 && Math.abs(u) < 14, edge = Math.abs(u) > 14.5
    return rib ? [[gr4, n5], 0.6, 1] : vein ? [[gr3, gr4], 0.7, 0.8] : edge ? [[gr1], 0.5, 0] : [[gr2, gr3, gr4], 0.2 + soft(x, y) * 0.4 + v * 0.35, 0.5]
  }, [64, 64])
  part('cabbage_leaf', [0.45, 1.4, { fit: 'face', size: [32, 32] }], (x, y) => {
    const u = x - 15.5, rib = Math.abs(u) < 1.4, vein = Math.abs(mod(y - Math.abs(u) * 0.8, 8) - 4) < 0.8
    return rib ? [[gr3, gr4], 0.8, 1] : vein ? [[gr2, gr3], 0.8, 0.8] : [[gr1, gr2], 0.3 + soft(x * 2, y * 2) * 0.6, 0.4]
  })
  // Thin, with a ridge along each side and black ends
  part('banana_skin', [0.4, 0.3, { fit: 'face', size: [32, 32] }], (x, y) => (y < 2 || y > 30 ? [[ink, n1], 0.4, 0.5] : y < 5 || y > 28 ? [[gr3, gr4, a4], 0.6, 0.5] : mod(x * 5 + y * 3, 47) < 1 ? [[n2], 0.5, 0.5] : [[a3, a3, a4], 0.3 + soft(x * 2, y * 2) * 0.6, 0.5]))

  const net = (name, ramp) => part(name, [0.5, 0.5, { alpha: 'cutout', size: [32, 32] }], (x, y) => {
    const a = mod(x + y, 8), b = mod(x - y, 8)
    return [ramp, a < 1 && b < 1 ? 0.9 : 0.5, 1, { alpha: a < 1 || b < 1 ? 1 : 0 }]
  })
  net('net_red', [r1, r2, r3])
  net('net_yellow', [a2, a3, a4])
  net('net_green', [gr1, gr2, gr3])
  net('net_white', [g4, g6, white])
  net('net_orange', [a1, a2, a2])

  const fresh = sheet(96, 32, gr1)
  fresh.rect(0, 2, 96, 28, gr2)
  fresh.stroke('FRESH', 48, 9, { w: 9, h: 13, t: 1.9, fill: a4, edge: gr1, o: 1.6, slant: 0.12 })
  leaf(fresh, 12, 16, -1, 4)
  leaf(fresh, 84, 16, 1, 4)
  fresh.paint('sign_fresh', [0.5, 0.2, { fit: 'face', size: [96, 32], lift: 0 }])
}

section('tag')
{
  // Stickers for packs and tags for nets, all 64 x 32: the maker, the name, and how much there is
  const tag = (name, back, deep, lines, weight) => {
    const s = sheet(64, 32, back)
    s.rect(0, 23, 64, 9, white)
    melfood(s, 31, 1)
    for (const [i, line] of lines.entries()) s.word(line, 32, lines.length > 1 ? 11 + i * 6 : 13, white, { shadow: deep, tall: lines.length === 1 })
    s.word(weight, 15, 25, deep)
    for (const i of range(0, 26)) if ('1101001011010011'[i % 16] === '1') s.rect(35 + i, 24, 1, 7, ink)
    for (const x of [0, 63]) s.rect(x, 0, 1, 32, deep)
    s.paint(`tag_${name}`, [0.35, 0.2, { fit: 'face', size: [64, 32], lift: 0 }])
  }
  tag('pancakes', a2, n1, ['EGG', 'PANCAKES'], '6 PACK')
  tag('bacon_smoked', n1, ink, ['SMOKED', 'BACK BACON'], '300G')
  tag('bacon_unsmoked', k1, r1, ['UNSMOKED', 'BACK BACON'], '300G')
  tag('mince', r2, r1, ['LEAN BEEF', 'MINCE'], '400G')
  tag('sausages', b2, b1, ['PORK', 'SAUSAGES'], '6 PACK')
  tag('sirloin', g1, ink, ['SIRLOIN', 'STEAK'], '200G')
  tag('apples_golden', gr3, gr1, ['GOLDEN', 'DELICIOUS'], '6 PACK')
  tag('apples_gala', r3, r1, ['GALA', 'APPLES'], '6 PACK')
  tag('lemons', a2, r1, ['LEMONS'], '6 PACK')
  tag('limes', gr1, ink, ['LIMES'], '6 PACK')
  tag('onions_red', p2, p1, ['RED', 'ONIONS'], '6 PACK')
  tag('onions_white', n2, n1, ['WHITE', 'ONIONS'], '6 PACK')
  tag('potatoes', n1, ink, ['POTATOES'], '2 KG')
  tag('carrots', a1, n1, ['CARROTS'], '1 KG')
  tag('cabbages', gr2, gr1, ['CABBAGES'], '3 PACK')
}
