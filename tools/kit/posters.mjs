// Boards, menus, posters and prints for walls, the fronts of shelves and machines, and what is painted on a playground
import { ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3, ramps } from '../lib.mjs'
import { readFileSync } from 'node:fs'
import { decodeRgbaPng } from '../../scripts/lib/png.js'
import { range } from '../pixels.mjs'
import { section } from '../texture-lib.mjs'
import { soft } from './common.mjs'
import { wide } from './print.mjs'
import { all, art, big, border, house, left, line, right } from './signage.mjs'

const [t1, t2, t3, t4] = ramps.teal, TAU = Math.PI * 2
const price = (s, x, y, [whole, part], c) => {
  right(s, part, x, y, c)
  s.set(x - wide(part) - 2, y + 4, c)
  right(s, whole, x - wide(part) - 3, y, c)
}
// What there is, and what it costs
const list = (s, rows, x0, x1, y, step, c, d = c) => all(rows, ([text, cost], i) => {
  left(s, text, x0, y + i * step, c)
  if (!cost) return
  price(s, x1, y + i * step, cost, d)
  for (const x of range(Math.ceil(x0 + wide(text)) + 3, x1 - 18)) if (x % 3 === 0) s.set(x, y + i * step + 4, d)
})
// Things that come up more than once
const cup = (s, x, y, k, body, drink) => {
  s.rect(x - 6 * k, y, 12 * k, 8 * k, body)
  s.oval(x, y + 8 * k, 6 * k, 3 * k, body)
  s.oval(x + 7 * k, y + 4 * k, 3 * k, 3 * k, (u, v) => (u * u + v * v > 0.3 ? body : null))
  s.oval(x, y, 6 * k, 1.6 * k, drink)
}
const crescent = (s, x, y, k) => all(range(0, 9), i => {
  const a = Math.PI * (0.06 + i * 0.11), r = (2 + Math.sin((i / 8) * Math.PI) * 2.6) * k
  s.ball(x - Math.cos(a) * 9 * k, y - Math.sin(a) * 6 * k, r, r, [n2, i % 2 ? n3 : a2, n4])
})
const flower = (s, x, y, r, colours, n = 5) => {
  for (const i of range(0, n)) s.ball(x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r, r * 0.75, r * 0.75, colours)
  s.ball(x, y, r * 0.55, r * 0.55, [a1, a3, a4])
}
const stalk = (s, x, y, to) => {
  line(s, x, y, x, to, gr2)
  for (const [k, d] of [[0.35, 1], [0.6, -1]]) all(range(0, 6), i => s.rect(x + i * d, y + (to - y) * k - i * 0.6, 1, 2, i < 3 ? gr2 : gr3))
}

section('board')
{
  const chalk = (name, size, title, draw) => art(`board_${name}`, size, ink, (s, w, h) => {
    for (const i of range(0, 60)) s.set((i * 37) % w, (i * 23) % h, g1)
    border(s, w, h, n2, 0, 2)
    s.word(title, w / 2, 5, a4, { tall: true })
    s.rect(w / 2 - 14, 14, 28, 1, g4)
    draw(s)
  }, { rough: 0.95 })
  chalk('menu_cafe', [96, 64], 'TODAY', s => {
    list(s, [['FLAT WHITE', ['3', '20']], ['MOCHA', ['3', '60']], ['TEA', ['2', '40']], ['SCONE', ['2', '80']], ['SOUP', ['5', '50']]], 5, 68, 20, 8, white, k3)
    cup(s, 80, 36, 0.9, white, n2)
    for (const x of [77, 82]) for (const y of range(0, 7)) s.set(x + Math.sin(y) * 1.4, 24 + y, g4)
  })
  chalk('menu_bakery', [96, 64], 'FROM THE OVEN', s => list(s, [['TIGER LOAF', ['2', '90']], ['SOURDOUGH', ['4', '20']], ['CRUMPETS', ['1', '80']], ['ECCLES CAKE', ['2', '10']], ['CHEESE TWIST', ['2', '30']]], 6, 90, 20, 8, n5, a4))
  chalk('menu_flowers', [64, 64], 'BUNCHES', s => {
    list(s, [['ROSES', ['9', '00']], ['TULIPS', ['5', '00']], ['LILIES', ['7', '50']]], 5, 59, 20, 8, white, k3)
    for (const [x, c] of [[16, [k1, k2, k3]], [32, [r2, r3, r4]], [48, [p2, p3, p4]]]) {
      line(s, x, 50, x, 60, gr3)
      flower(s, x, 50, 2.4, c)
    }
  })
  art('board_menu_chippy', [256, 64], white, s => all([['FISH', r3, [['COD', ['7', '50']], ['HADDOCK', ['7', '90']], ['PLAICE', ['8', '20']], ['SCAMPI', ['6', '80']]]], ['SIDES', b2, [['CHIPS', ['2', '90']], ['MUSHY PEAS', ['1', '40']], ['CURRY SAUCE', ['1', '50']], ['PICKLED EGG', ['0', '90']]]], ['PIES', gr2, [['STEAK PIE', ['4', '20']], ['PASTY', ['3', '80']], ['SAUSAGE', ['2', '40']], ['FISHCAKE', ['2', '60']]]]], ([title, c, rows], i) => {
    s.rect(3 + i * 84, 3, 82, 12, c)
    s.word(title, 44 + i * 84, 6, white, { tall: true })
    list(s, rows, 7 + i * 84, 80 + i * 84, 21, 10, ink, r2)
  }), { glow: [white] })
  art('board_laundry', [96, 64], b1, s => {
    s.word('WASH AND DRY', 48, 5, white, { tall: true })
    list(s, [['SMALL WASH', ['4', '50']], ['BIG WASH', ['7', '00']], ['TEN MIN DRY', ['1', '00']], ['SOAP', ['0', '80']]], 6, 90, 20, 9, b6, a4)
    s.word('CHECK YOUR POCKETS', 48, 57, b5)
  })
  art('board_rates', [96, 64], ink, s => {
    s.word('TODAYS RATES', 48, 5, a4, { tall: true })
    list(s, [['SAVINGS', ['4', '25']], ['HOME LOAN', ['5', '10']], ['CAR LOAN', ['6', '80']], ['EURO', ['1', '17']], ['DOLLAR', ['1', '28']]], 6, 90, 18, 9, a3, gr4)
  }, { glow: [a4, a3, gr4] })
  art('board_cuts', [64, 96], n5, s => {
    s.word('CUTS', 32, 5, r1, { tall: true })
    list(s, [['CUT', ['16', '00']], ['FADE', ['18', '00']], ['SHAVE', ['12', '00']], ['BEARD', ['9', '00']], ['KIDS', ['11', '00']], ['TOWEL', ['5', '00']]], 5, 59, 20, 11, ink, r2)
    border(s, 64, 96, r1, 1)
  })
  // For lessons
  art('board_lesson', [128, 64], gr1, s => {
    for (const i of range(0, 90)) s.rect((i * 53) % 128, (i * 29) % 64, 5, 1, i % 3 ? gr1 : gr2)
    border(s, 128, 64, n2, 0, 2)
    s.word('OUR SOLAR SYSTEM', 64, 6, white, { tall: true })
    s.ball(14, 36, 8, 8, [a2, a3, a4])
    all([[32, 2, g4], [44, 3, n4], [58, 3, b4], [70, 2, r4], [86, 6, n3], [106, 5, a4]], ([x, r, c], i) => {
      s.oval(x, 36, r, r, c)
      s.word('ABCDEF'[i], x, 47, g5)
    })
    s.oval(106, 36, 9, 2, (u, v) => (u * u + v * v > 0.6 ? n4 : null))
    s.word('HOMEWORK PAGE 14', 86, 56, k3)
  }, { rough: 0.95 })
  art('board_formulas', [128, 64], white, s => {
    border(s, 128, 64, g4, 0, 2)
    line(s, 10, 8, 10, 50, b2)
    line(s, 10, 50, 56, 50, b2)
    for (const x of range(0, 44)) s.set(11 + x, 49 - 34 * Math.exp(-(((x - 22) / 9) ** 2)), r3)
    for (const [t, y] of [['E M C 2', 10], ['F M A', 20], ['P V N R T', 30]]) left(s, t, 66, y, b1)
    const ring = [[74, 46], [84, 42], [94, 46], [94, 54], [84, 58], [74, 54]]
    all(ring, ([x, y], i) => {
      s.oval(x, y, 1.5, 1.5, gr2)
      line(s, x, y, ...ring[(i + 1) % 6], gr2)
    })
    s.word('SEE ME', 112, 48, r3)
  }, { rough: 0.2 })
  art('board_plan', [96, 64], white, s => {
    border(s, 96, 64, g4, 0, 2)
    all(['MON', 'TUE', 'WED', 'THU', 'FRI'], (d, i) => s.word(d, 13 + i * 17.5, 5, b1))
    for (const i of range(0, 17)) s.rect(5 + (i % 5) * 18, 14 + Math.floor(i / 5) * 12 + (i % 3), 14, 8, [a4, k3, gr4, b5][(i * 7) % 4])
  }, { rough: 0.2 })
  art('board_notices', [96, 64], n3, s => {
    for (const i of range(0, 400)) s.set((i * 61) % 96, (i * 37) % 64, i % 2 ? n2 : n4)
    border(s, 96, 64, n1, 0, 2)
    all([[5, 6, 18, 24, white], [26, 5, 24, 16, a4], [54, 6, 16, 22, b5], [74, 5, 17, 14, k3], [6, 34, 22, 14, gr4], [32, 25, 18, 26, white], [54, 32, 24, 18, n5], [80, 24, 12, 24, white], [8, 51, 18, 9, a4], [55, 53, 22, 8, white]], ([x, y, w, h, c], i) => {
      s.rect(x + 1, y + 1, w, h, n1)
      s.rect(x, y, w, h, c)
      for (const j of range(0, Math.floor((h - 5) / 3))) s.rect(x + 2, y + 4 + j * 3, w - 4 - ((i + j) % 3) * 3, 1, g2)
      s.rect(x + w / 2 - 1, y, 2, 2, [r3, b3, gr3][i % 3])
    })
  }, { rough: 0.95 })
  art('board_headline', [64, 96], white, s => {
    s.rect(0, 0, 64, 14, b1)
    s.word('THE ORBITER', 32, 4, white, { tall: true })
    all([['LOCAL', 46], ['CAT', 30], ['ELECTED', 56], ['MAYOR', 48]], ([t, w], i) => big(s, t, 32, 22 + i * 18, w, 10, 1.1, ink))
  })
  // Cards in the window of an agent, with a lamp behind them
  art('board_homes', [128, 96], g5, s => {
    for (const n of range(0, 12)) {
      const x = 3 + (n % 4) * 31, y = 3 + Math.floor(n / 4) * 31
      s.rect(x, y, 29, 29, white)
      s.rect(x + 1, y + 1, 27, 15, b5)
      s.rect(x + 1, y + 12, 27, 4, gr3)
      house(s, x + 14, y + 7, 12, [n5, r2, n3, g5][n % 4], [r2, g2, n2][n % 3])
      for (const k of range(0, 3)) s.rect(x + 2, y + 18 + k * 2, 22 - ((n + k) % 4) * 3, 1, g3)
      n === 5 ? s.word('SOLD', x + 15, y + 23, r3) : s.rect(x + 2, y + 25, 14, 2, t2)
    }
  }, { glow: [white, b5] })
}

section('poster')
{
  const P = [64, 96], poster = (name, back, draw, size = P, more) => art(`poster_${name}`, size, back, draw, more)
  // Rays from a point, two colours by turns
  const rays = (s, w, h, cx, cy, n, c, d) => {
    for (const y of range(0, h)) for (const x of range(0, w)) s.set(x, y, Math.floor((Math.atan2(y - cy, x - cx) / TAU + 1) * n * 2) % 2 ? c : d)
  }
  poster('beans', n1, s => {
    for (const i of range(0, 40)) {
      const x = (i * 29) % 64, y = 20 + ((i * 47) % 70)
      s.ball(x, y, 6, 4, [n1, n2, n3])
      line(s, x - 4, y + 1, x + 4, y - 1, ink)
    }
    s.rect(0, 0, 64, 20, n5)
    s.word('SINGLE', 32, 3, n1, { tall: true })
    s.word('ORIGIN', 32, 12, r2, { tall: true })
  })
  poster('wheat', n5, s => {
    for (const d of [-10, 0, 10]) {
      line(s, 32, 84, 32 + d, 30, a2)
      for (const i of range(0, 9)) for (const k of [-1, 1]) s.ball(32 + d + (d * (4 - i)) / 14 + k * 3, 14 + i * 4, 2, 3, [a1, a2, a3])
    }
    border(s, 64, 96, a2, 3)
  })
  poster('read', b1, s => {
    for (const i of range(0, 30)) s.set((i * 23) % 64, (i * 31) % 50, i % 4 ? b4 : white)
    s.ball(48, 16, 7, 7, [a3, a4, white])
    for (const d of [-1, 1]) all(range(0, 24), i => s.rect(32 + d * i - (d < 0 ? 1 : 0), 58 - Math.sin((i / 24) * Math.PI) * 6, 1, 14, i > 22 ? n3 : n5))
    for (const [x, y, c] of [[22, 40, r3], [32, 30, gr3], [42, 42, a3]]) s.ball(x, y, 4, 4, [ink, c, white])
    big(s, 'READ', 32, 80, 40, 9, 1.4, a4)
  })
  poster('story', p1, s => {
    s.oval(32, 40, 22, 22, p3)
    // An owl with a lot to say
    s.ball(32, 46, 13, 16, [n1, n2, n3])
    for (const x of [27, 37]) {
      s.oval(x, 38, 5, 5, n5)
      s.oval(x, 38, 2, 2, ink)
    }
    s.rect(31, 42, 2, 4, a2)
    for (const i of range(0, 6)) s.rect(26 + (i % 3) * 5, 50 + Math.floor(i / 3) * 4, 3, 1, n4)
    s.word('STORY TIME', 32, 72, a4, { tall: true })
    s.word('SATURDAY AT 10', 32, 84, k3)
  })
  poster('poets', n4, s => {
    big(s, 'POETS', 32, 8, 48, 14, 1.6, r2)
    big(s, 'NIGHT', 32, 28, 48, 14, 1.6, b1)
    line(s, 14, 82, 48, 50, g1, 1)
    all(range(0, 14), i => line(s, 34 + i, 64 - i, 40 + i, 68 - i * 1.8, i % 2 ? white : g5))
  })
  poster('map', n4, s => {
    for (const i of range(0, 200)) s.set((i * 71) % 128, (i * 43) % 96, n3)
    for (const [x, y, a, b] of [[28, 28, 18, 12], [34, 58, 9, 16], [68, 24, 14, 9], [70, 50, 12, 18], [98, 28, 22, 14], [106, 64, 10, 7]]) s.oval(x, y, a, b, (u, v, i, j) => (u * u + v * v + (soft(i * 2, j * 2) - 0.5) * 1.6 < 0.8 ? (soft(j, i) > 0.5 ? gr2 : n2) : null))
    for (const x of range(0, 5)) line(s, x * 32, 4, x * 32, 92, n3)
    for (const y of [24, 48, 72]) line(s, 4, y, 124, y, n3)
    border(s, 128, 96, n1, 2, 2)
  }, [128, 96])
  // Plants, as they are drawn in old books
  const plate = (name, label, draw) => poster(name, n5, s => {
    draw(s)
    s.word(label, 32, 84, n2)
    border(s, 64, 96, n3, 3)
  })
  plate('rose', 'ROSA', s => {
    for (const [x, y, r] of [[32, 24, 9], [19, 42, 6], [46, 46, 6]]) {
      stalk(s, x, y + r, 76)
      s.ball(x, y, r, r, [r1, r3, r4])
      for (const k of [0.3, 0.6]) s.oval(x, y - 1, r * k, r * k, (u, v) => (u * u + v * v > 0.5 ? r2 : null))
    }
  })
  plate('tulip', 'TULIPA', s => {
    for (const [x, y, c] of [[18, 30, [k1, k2, k3]], [32, 20, [p2, p3, p4]], [46, 32, [a2, a3, a4]]]) {
      stalk(s, x, y + 8, 76)
      for (const d of [-4, 4, 0]) s.ball(x + d, y + (d ? 0 : 1), 4, 9, c)
    }
  })
  plate('fern', 'FILIX', s => {
    for (const [x, d] of [[32, 0], [24, -9], [40, 9]]) for (const i of range(0, 20)) {
      const u = x + d * ((20 - i) / 20) * 1.4, y = 14 + i * 3 + Math.abs(d)
      for (const k of [-1, 1]) line(s, u, y, u + k * Math.min(9, 1 + i * 0.6), y - 3, i % 2 ? gr2 : gr3)
      s.rect(u, y, 1, 3, gr1)
    }
  })
  poster('bouquet', k3, s => {
    for (const x of [22, 25, 28, 31, 34, 37, 40, 43]) line(s, x, 46, 32 + (x - 32) * 0.3, 76, gr2)
    for (const [x, y, r, c] of [[20, 34, 4, [r2, r3, r4]], [32, 26, 5, [k1, k2, k3]], [44, 34, 4, [p2, p3, p4]], [27, 44, 4, [a2, a3, a4]], [38, 45, 4, [g5, white, white]]]) flower(s, x, y, r, c)
    all(range(0, 16), i => s.rect(20 + i * 0.6, 56 + i, 24 - i * 1.2, 1, i % 4 ? n5 : n4))
    s.rect(26, 70, 12, 3, r3)
    s.word('SAY IT WITH', 32, 6, r2)
    big(s, 'FLOWERS', 32, 80, 50, 8, 0.8, r2)
  })
  // Films and games
  poster('space_game', ink, s => {
    for (const i of range(0, 50)) s.set((i * 37) % 64, (i * 53) % 96, i % 3 ? g3 : white)
    big(s, 'VOID', 32, 8, 46, 12, 2, t4)
    big(s, 'RUN', 32, 28, 36, 12, 2, k2)
    for (const i of range(0, 6)) s.print(['.#..#.', '######', '#.##.#', '######', '#....#'], 14 + (i % 3) * 18, 50 + Math.floor(i / 3) * 10, i < 3 ? gr4 : a3)
    s.print(['...#...', '..###..', '.#####.', '#######'], 32, 84, white)
    s.rect(31, 72, 1, 9, r4)
  }, P, { glow: [t4, k2, gr4, a3] })
  poster('race_game', p1, s => {
    s.fade(0, 0, 64, 50, [p1, p2, k2, a3])
    s.oval(32, 42, 12, 12, (u, v, x, y) => (y % 4 ? a4 : null))
    s.rect(0, 50, 64, 46, ink)
    for (const x of range(-5, 6)) line(s, 32 + x * 4, 50, 32 + x * 16, 96, p3)
    for (const y of [52, 56, 62, 71, 84]) s.rect(0, y, 64, 1, p3)
    s.rect(20, 72, 24, 8, r3)
    s.rect(24, 66, 16, 7, r2)
    s.rect(26, 68, 12, 4, b5)
    for (const x of [21, 39]) s.rect(x, 79, 5, 5, g2)
    big(s, 'TURBO', 32, 8, 50, 11, 1.6, white, { slant: 0.2 })
  }, P, { glow: [a4, p3] })
  // What shops want you to want
  poster('lollies', b5, s => {
    all([[16, [r2, r3, r4]], [32, [a2, a3, a4]], [48, [gr2, gr3, gr4]]], ([x, c]) => {
      s.rect(x - 1, 58, 3, 14, n4)
      s.ball(x, 36, 6, 8, c)
      s.rect(x - 6, 36, 13, 22, c[1])
      s.rect(x - 4, 38, 2, 18, c[2])
      s.rect(x - 6, 50, 13, 8, c[0])
    })
    big(s, 'ICES', 32, 8, 46, 14, 2, r3)
    s.word('IN THE FREEZER', 32, 82, b1)
  })
  poster('lucky', a3, s => {
    rays(s, 64, 96, 32, 48, 10, a3, a4)
    big(s, 'LUCKY', 32, 8, 50, 11, 1.6, r2)
    big(s, 'SIX', 32, 26, 34, 11, 1.8, r2)
    all([4, 11, 19, 23, 38, 42], (n, i) => {
      const x = 15 + (i % 3) * 17, y = 55 + Math.floor(i / 3) * 17
      s.ball(x, y, 7, 7, [[r2, r3, r4], [b2, b3, b4], [gr2, gr3, gr4]][i % 3])
      s.word(String(n), x, y - 2, white)
    })
    s.word('DRAW TONIGHT', 32, 86, r1)
  })
  poster('top_up', gr3, s => {
    s.rect(20, 30, 24, 42, ink)
    s.rect(22, 34, 20, 32, white)
    s.word('10', 32, 46, gr2, { tall: true })
    big(s, 'TOP UP', 32, 8, 50, 12, 1.2, white)
    s.word('SIM CARDS HERE', 32, 82, gr1)
  })
  poster('jab', b5, s => {
    s.rect(0, 70, 64, 26, gr2)
    s.ball(32, 42, 20, 20, [b4, white, white])
    s.rect(29, 30, 7, 24, gr3)
    s.rect(20, 39, 25, 7, gr3)
    s.word('FLU JABS', 32, 8, b1, { tall: true })
    s.word('BOOK', 32, 74, white, { tall: true })
    s.word('AT THE COUNTER', 32, 86, gr4)
  })
  poster('sun_care', a4, s => {
    rays(s, 64, 60, 32, 30, 8, a4, a3)
    s.ball(32, 30, 11, 11, [a2, a3, a4])
    s.rect(0, 60, 64, 36, b4)
    s.rect(26, 46, 12, 30, r3)
    s.rect(28, 40, 8, 6, white)
    s.word('50', 32, 56, white, { tall: true })
    s.word('COVER UP', 32, 82, white, { tall: true })
  })
  poster('eye_chart', white, s => {
    big(s, 'E', 32, 8, 12, 14, 1.6, ink)
    big(s, 'FP', 32, 32, 26, 9, 1.2, ink)
    big(s, 'TOZ', 32, 49, 28, 6, 0.9, ink)
    s.word('L P E D', 32, 64, ink, { tall: true })
    s.word('P E C F D', 32, 76, ink)
    s.word('E D F C Z P', 32, 86, g3)
  })
  poster('cracked', g5, s => {
    s.rect(16, 14, 32, 54, ink)
    s.rect(18, 18, 28, 46, b3)
    for (const [x, y] of [[18, 24], [46, 20], [18, 50], [46, 44], [30, 64], [26, 18]]) line(s, 32, 34, x, y, white)
    s.word('OH NO', 32, 74, r2, { tall: true })
    s.word('WE CAN FIX IT', 32, 86, ink)
  })
  poster('savings', t2, s => {
    // A pig, with a coin on the way in
    s.ball(32, 50, 19, 14, [k1, k2, k3])
    s.ball(50, 50, 5, 5, [k1, k2, k3])
    for (const x of [20, 28, 36, 43]) s.rect(x, 61, 4, 8, k1)
    s.rect(26, 37, 12, 1, r1)
    s.oval(32, 28, 6, 6, a3)
    s.oval(32, 28, 4, 4, a4)
    s.rect(44, 44, 2, 2, ink)
    s.word('LITTLE', 32, 6, white, { tall: true })
    s.word('BY LITTLE', 32, 15, white, { tall: true })
    s.word('HARBOUR SAVER', 32, 82, white)
  })
  poster('fish', b3, s => {
    s.fade(0, 0, 64, 96, [b4, b3, b1])
    s.ball(30, 46, 18, 10, [g3, g5, white])
    all(range(0, 9), i => s.rect(46 + i, 46 - i, 1, i * 2 + 1, g4))
    s.oval(19, 43, 2, 2, ink)
    for (const i of range(0, 9)) s.rect(24 + (i % 3) * 6, 42 + Math.floor(i / 3) * 4, 3, 1, b4)
    s.rect(30, 34, 12, 2, g4)
    s.word('CAUGHT', 32, 8, white, { tall: true })
    s.word('THIS MORNING', 32, 80, a4, { tall: true })
  })
  // For classrooms
  poster('alphabet', white, s => all([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], (l, i) => {
    s.rect((i % 13) * 19 + 5, Math.floor(i / 13) * 15 + 1, 17, 14, [r3, a2, gr2, b3, p3][(i * 3) % 5])
    s.word(l, (i % 13) * 19 + 13, Math.floor(i / 13) * 15 + 4, white, { tall: true })
  }), [256, 32])
  poster('paintings', b6, s => {
    for (const i of range(0, 8)) {
      const x = 3 + (i % 4) * 31, y = 3 + Math.floor(i / 4) * 31, m = x + 14
      s.rect(x, y, 29, 28, white)
      if (i % 4 === 0) house(s, m, y + 12, 12, a3, r3)
      if (i % 4 === 1) {
        s.rect(x + 2, y + 2, 25, 6, b4)
        s.oval(m, y + 12, 4, 4, k3)
        for (const [a, b] of [[0, 8], [-6, 12], [6, 11]]) line(s, m, y + 15, m + a, y + 13 + b, r3, 1)
        s.rect(x + 2, y + 25, 25, 1, gr3)
      }
      if (i % 4 === 2) all([r3, a3, a4, gr3, b3, p3, white], (c, k) => s.oval(m, y + 22, 12 - k * 1.6, 14 - k * 1.8, (u, v) => (v < 0 ? c : null)))
      if (i % 4 === 3) {
        s.oval(m, y + 14, 8, 6, gr3)
        for (const d of [-6, -2, 2, 6]) s.rect(m + d, y + 19, 2, 5, gr2)
        s.oval(m + 9, y + 9, 3, 3, gr3)
      }
    }
  }, [128, 64])
  poster('planets', ink, s => {
    for (const i of range(0, 60)) s.set((i * 37) % 128, (i * 29) % 64, g3)
    s.ball(-6, 34, 18, 18, [a2, a3, a4])
    all([[22, 2, [g2, g3, g4]], [32, 3, [a1, a2, n4]], [43, 4, [b2, b3, gr3]], [54, 3, [r1, r2, r3]], [71, 9, [n2, n3, n4]], [92, 7, [a2, n4, n5]], [108, 5, [t2, t3, t4]], [120, 5, [b1, b2, b3]]], ([x, r, c]) => s.ball(x, 34, r, r, c))
    s.oval(92, 34, 12, 3, (u, v) => (u * u + v * v > 0.6 ? n4 : null))
    s.word('THE PLANETS', 64, 6, white, { tall: true })
  }, [128, 64])
  poster('elements', white, s => {
    for (const j of range(0, 7)) for (const i of range(0, 18)) if ((j || i === 0 || i === 17) && !(j < 3 && i > 1 && i < 12)) s.rect(2 + i * 7, 12 + j * 7, 6, 6, i < 2 ? r4 : i < 12 ? a4 : i < 16 ? gr3 : b4)
    s.word('THE ELEMENTS', 64, 3, ink, { tall: true })
  }, [128, 64])
  poster('certificate', n5, s => {
    border(s, 64, 64, a2, 2)
    s.word('AWARDED TO', 32, 10, n2)
    s.rect(14, 26, 36, 1, ink)
    for (const i of range(0, 22)) s.set(18 + i, 24 - Math.abs(Math.sin(i * 0.9)) * 3, b1)
    s.ball(48, 48, 6, 6, [r1, r3, r4])
    for (const y of [34, 39, 44, 49]) s.rect(10, y, 26, 1, g4)
  }, [64, 64])
  poster('abstract', n5, s => {
    s.oval(22, 34, 16, 20, n3)
    s.oval(42, 52, 16, 18, t2)
    s.oval(40, 22, 9, 9, r2)
    for (const i of range(0, 5)) s.rect(10 + i * 3, 60, 1, 24, ink)
  })
  poster('skyline', b5, s => {
    s.fade(0, 0, 128, 64, [b3, b5, k3, a4])
    for (const i of range(0, 16)) {
      const h = 14 + ((i * 17) % 30)
      s.rect(i * 8, 64 - h, 7, h, i % 2 ? b2 : b1)
      for (const k of range(0, Math.floor(h / 4))) if ((i + k) % 3) s.rect(i * 8 + 2, 66 - h + k * 4, 1, 2, a4)
    }
  }, [128, 64])
  poster('travel', b4, s => {
    s.fade(0, 0, 64, 56, [b3, b4, b6])
    s.ball(46, 18, 7, 7, [a3, a4, white])
    s.rect(0, 56, 64, 12, t2)
    s.rect(0, 66, 64, 30, n4)
    line(s, 20, 72, 24, 34, n2, 1.4)
    for (const a of range(0, 7)) line(s, 24, 34, 24 + Math.cos(a) * 14, 36 + Math.sin(a) * 8, gr2, 1.2)
    big(s, 'ELSEWHERE', 32, 80, 56, 8, 0.8, r2)
  })
}

// Posters printed from photographs, which tools/photographs.mjs takes of the kit's own people and things. Twice as fine as the
// drawn ones. Words given to behind are covered by whoever stands in front of them
section('poster')
{
  const photo = name => {
    const { width, height, data } = decodeRgbaPng(readFileSync(new URL(`../photographs/${name}.png`, import.meta.url)))
    return { w: width, h: height, at: (x, y) => [0, 1, 2].reduce((hex, c) => hex + data[(y * width + x) * 4 + c].toString(16).padStart(2, '0'), '#'), near: (x, y) => data[(y * width + x) * 4 + 3] === 255 }
  }
  const paste = (s, { w, h, at, near }, x0, y0, only) => all(range(0, h), y => all(range(0, w), x => (only && !near(x, y) ? null : s.set(x0 + x, y0 + y, at(x, y)))))
  const print = (name, shot, over, behind, more) => {
    const p = photo(shot)
    art(`poster_${name}`, [p.w, p.h], ink, (s, w, h) => {
      paste(s, p, 0, 0)
      if (behind) {
        behind(s, w, h)
        paste(s, p, 0, 0, true)
      }
      over?.(s, w, h)
    }, { rough: 0.35, ...more })
  }
  const edge = c => (s, w, h) => border(s, w, h, c, 4, 1)
  print('fashion_coat', 'odette_coat', (s, w) => {
    s.rect(0, 162, w, 30, b1)
    edge(n5)(s, w, 192)
    s.word('THE WINTER COAT', w / 2, 167, n5, { tall: true })
    s.word('WOOL   NIGHT SCARF', w / 2, 179, n4)
  }, (s, w) => big(s, 'ODETTE', w / 2, 14, 108, 26, 2.4, n5))
  print('fashion_dress', 'odette_gown', (s, w) => {
    s.word('GOLD', 25, 72, a4, { tall: true })
    s.word('AFTER', 25, 84, a4, { tall: true })
    s.word('DARK', 25, 96, a4, { tall: true })
  }, (s, w) => big(s, 'ODETTE', w / 2, 12, 112, 20, 1.2, white))
  print('fashion_portrait', 'odette_portrait', (s, w) => {
    s.rect(0, 170, w, 22, white)
    s.word('MAISON ODETTE', w / 2, 177, ink, { tall: true })
  }, (s, w) => big(s, 'NOIR', w / 2, 10, 112, 34, 3, r3))
  print('fashion_wide', 'odette_wide', (s, w) => {
    s.word('MAISON ODETTE', w - 36, 114, white, { tall: true })
  }, (s, w) => big(s, 'THE RED EDIT', w / 2, 8, 236, 40, 3, white))
  print('film', 'lighthouse', (s, w) => {
    big(s, 'THE LAST', w / 2, 14, 74, 9, 1, white)
    big(s, 'LIGHTHOUSE', w / 2, 28, 112, 13, 1.4, a4)
    s.word('SOMEONE HAS TO STAY', w / 2, 172, n5)
    s.word('IN CINEMAS FRIDAY', w / 2, 182, a4)
  })
  print('teeth', 'smile', (s, w) => {
    big(s, 'SMILE', w / 2, 164, 84, 18, 2.4, t1)
    s.word('NEW PATIENTS WELCOME', w / 2, 8, t1)
  })
  print('phone', 'phone', (s, w) => {
    big(s, 'PEBBLE 9', w / 2, 12, 108, 14, 1.4, white)
    s.word('NOW SMALLER   SOMEHOW', w / 2, 32, white)
    s.word('FROM 18 A MONTH', w / 2, 180, white)
  })
  print('moving', 'new_home', (s, w) => {
    big(s, 'HOME', w / 2, 10, 84, 24, 3, r2)
    s.rect(0, 172, w, 20, t1)
    s.word('NEST AND KEY', w / 2, 178, white, { tall: true })
  })
  print('car', 'roadster', (s, w) => {
    big(s, 'MERIDIAN GT', 92, 8, 160, 14, 1.6, white)
    s.word('FROM 199 A MONTH', 48, 116, a4)
  })
  print('coffee', 'coffee', (s, w) => {
    big(s, 'SLOW', w / 2, 10, 96, 22, 3, r1)
    s.word('MORNINGS', w / 2, 38, r1, { tall: true })
  })
  print('croissant', 'croissant', (s, w) => {
    s.rect(0, 160, w, 32, n5)
    big(s, 'BUTTERY', w / 2, 166, 100, 12, 1.6, r1)
    s.word('SINCE DAWN', w / 2, 182, r2)
  })
  print('cake', 'cake', (s, w) => big(s, 'ANY EXCUSE', w / 2, 12, 112, 14, 1.4, white))
  // Four from the chair, on one sheet
  art('poster_haircuts', [128, 192], n5, (s, w) => {
    all(['cut_swept', 'cut_afro', 'cut_mohawk', 'cut_beard'].map(photo), (p, i) => all(range(0, 80), y => all(range(0, 58), x => s.set(4 + (i % 2) * 62 + x, 22 + Math.floor(i / 2) * 84 + y, p.at(x + 3, y + 16)))))
    big(s, 'PICK ONE', w / 2, 6, 100, 11, 1.4, r1)
  }, { rough: 0.35 })
}

// What every shop puts its things in, as the front of a bag
section('carrier')
{
  const bag = (name, back, draw, rough = 0.8) => art(`carrier_${name}`, [64, 64], back, (s, w, h) => {
    // Creases, where it was folded flat
    for (const y of range(0, h)) for (const x of [10, 53]) if (y % 3) s.set(x, y, back === white ? g6 : back)
    draw(s)
  }, { rough })
  bag('bakery', n4, s => {
    crescent(s, 32, 34, 1.5)
    s.word('CRUMB AND CO', 32, 44, r1)
    s.word('SINCE DAWN', 32, 54, n1)
  })
  bag('cafe', n3, s => {
    cup(s, 30, 22, 1.5, n5, n1)
    s.word('SECOND CUP', 32, 48, n5)
  })
  bag('books', b1, s => {
    s.rect(14, 22, 17, 18, n5)
    s.rect(33, 22, 17, 18, n5)
    for (const y of [26, 30, 34]) for (const x of [17, 36]) s.rect(x, y, 11, 1, n3)
    s.word('THE QUIET', 32, 8, a4)
    s.word('PAGE', 32, 46, a4, { tall: true })
  }, 0.95)
  bag('flowers', k3, s => {
    for (const [x, y, c] of [[20, 20, [r2, r3, r4]], [32, 14, [p2, p3, p4]], [44, 20, [a1, a3, a4]]]) {
      stalk(s, x, y, 40)
      flower(s, x, y, 4, c)
    }
    s.word('PETAL ROW', 32, 48, gr1)
  })
  bag('boutique', n5, s => {
    border(s, 64, 64, ink, 3)
    s.word('MAISON', 32, 20, ink)
    big(s, 'ODETTE', 32, 32, 46, 10, 1, ink)
  }, 0.2)
  bag('pharmacy', white, s => {
    s.rect(26, 10, 12, 32, gr3)
    s.rect(16, 20, 32, 12, gr3)
    s.word('WELLBECK', 32, 48, gr2)
  })
  bag('electronics', b1, s => {
    for (const i of range(0, 26)) s.rect(36 - i * 0.5 + (i > 11 ? 10 : 0), 8 + i, 7, 1, a3)
    s.word('VOLT AND', 32, 42, white)
    s.word('WIRE', 32, 51, white)
  }, 0.3)
  bag('corner', white, s => {
    for (const x of range(0, 64)) if (x % 12 < 5) s.rect(x, 0, 1, 64, b5)
    s.rect(4, 22, 56, 22, white)
    s.word('THANK YOU', 32, 25, b2)
    s.word('CALL AGAIN', 32, 35, b2)
  }, 0.3)
  bag('chippy', white, s => {
    s.ball(30, 26, 14, 8, [b2, b3, b4])
    all(range(0, 8), i => s.rect(43 + i, 26 - i, 1, i * 2 + 1, b3))
    s.set(22, 24, white)
    s.word('COD FATHER', 32, 46, b1)
  })
  bag('repair', a3, s => {
    big(s, 'FIX IT', 32, 18, 44, 12, 2, ink)
    s.word('GOOD AS NEW', 32, 42, ink)
  }, 0.4)
  bag('arcade', p1, s => {
    for (const [x, y] of [[10, 12], [50, 8], [56, 40], [8, 46], [30, 6], [40, 56]]) s.rect(x, y, 2, 2, k2)
    s.oval(32, 24, 11, 11, a3)
    s.word('1ST', 32, 20, p1, { tall: true })
    s.word('HIGH SCORE', 32, 44, a4)
  }, 0.3)
}

// The fronts of shelves and machines
section('fitting')
{
  art('shelf_medicine', [128, 96], g5, s => {
    for (const j of range(0, 6)) {
      let x = 1
      s.rect(0, j * 16, 128, 14, g4)
      for (const i of range(0, 20)) {
        const w = 5 + ((i * 5 + j * 3) % 5), h = 7 + ((i * 3 + j * 5) % 6), c = [white, b5, gr4, k3, a4, white, r4, t4][(i * 5 + j * 3) % 8]
        if (x + w > 127) break
        s.rect(x, j * 16 + 14 - h, w, h, c)
        s.rect(x, j * 16 + 16 - h, w, 2, c === white ? [b3, gr2, r3][(i + j) % 3] : white)
        x += w + 1
      }
      s.rect(0, j * 16 + 14, 128, 2, white)
    }
  })
  art('shelf_gadgets', [128, 96], g1, s => {
    for (const j of range(0, 4)) {
      let x = 2
      for (const i of range(0, 10)) {
        const w = 12 + ((i * 7 + j * 5) % 9), h = 14 + ((i * 5 + j * 3) % 7), c = [white, ink, b3, a3, p3, white][(i * 5 + j) % 6]
        if (x + w > 126) break
        s.rect(x, j * 24 + 22 - h, w, h, c)
        s.oval(x + w / 2, j * 24 + 21 - h / 2, w / 4, h / 5, c === ink ? b4 : g2)
        s.rect(x + 2, j * 24 + 19, w - 5, 1, c === white ? r3 : white)
        x += w + 1
      }
      s.rect(0, j * 24 + 22, 128, 2, g3)
    }
  })
  art('shelf_spirits', [128, 64], n1, s => {
    for (const j of range(0, 2)) for (const i of range(0, 14)) {
      const x = 2 + i * 9, y = j * 32 + 28, c = [a2, gr2, r2, white, n3, b4, a3][(i * 3 + j * 2) % 7], h = 14 + ((i * 5 + j) % 5)
      s.rect(x, y - h, 6, h, c)
      s.rect(x + 2, y - h - 6, 2, 6, c)
      s.rect(x, y - h + 5, 6, 5, n5)
      s.rect(x + 1, y - h + 1, 1, 4, white)
    }
    for (const y of [28, 60]) s.rect(0, y, 128, 3, n3)
  })
  art('shelf_files', [128, 96], n2, s => {
    for (const j of range(0, 4)) {
      for (const i of range(0, 15)) {
        const x = Math.round(2 + i * 8.3), y = j * 24
        s.rect(x, y + 3, 7, 18, [g1, b2, r2, gr2, g1, n4][(i * 5 + j * 7) % 6])
        s.rect(x + 2, y + 6, 4, 6, white)
        s.oval(x + 3.5, y + 17, 1, 1, g5)
      }
      s.rect(0, j * 24 + 21, 128, 3, n3)
    }
  })
  art('pegboard_tools', [128, 64], n4, s => {
    for (const y of range(0, 16)) for (const x of range(0, 32)) s.set(x * 4 + 1, y * 4 + 1, n2)
    for (const [i, c] of [r3, r3, a3, b3].entries()) {
      s.rect(8 + i * 8, 26, 4, 14, c)
      s.rect(9 + i * 8, 10, 2, 16, g4)
    }
    for (const i of range(0, 4)) {
      s.rect(46 + i * 8, 12, 3, 24 + i * 2, g4)
      for (const y of [10, 36 + i * 2]) s.oval(47 + i * 8, y, 3, 3, (u, v) => (Math.abs(u) < 0.4 && v < 0 ? null : g5))
    }
    s.rect(88, 10, 12, 6, g2)
    s.rect(92, 16, 4, 24, n2)
    for (const [x0, x1] of [[108, 120], [120, 108]]) {
      line(s, x0, 12, x1, 34, g4, 1.4)
      line(s, x1, 34, x1 + (x1 - x0) / 6, 50, r3, 2)
    }
    for (const i of range(0, 9)) s.rect(8 + i * 9, 48, 6, 9, [b2, r2, a2][i % 3])
  })
  const front = (name, back, draw, size = [64, 64], more) => art(name, size, back, draw, { rough: 0.3, ...more })
  const drum = (s, y, r, clothes) => {
    all([[3, g3], [0, ink], [-3, b1]], ([d, c]) => s.oval(32, y, r + d, r + d, c))
    all(clothes, (c, i) => s.ball(32 + Math.cos(i * 1.9) * r * 0.4, y + 4 + Math.sin(i * 1.9) * r * 0.35, r * 0.4, r * 0.3, [ink, c, white]))
    line(s, 24, y - r * 0.5, 30, y - r * 0.75, b5)
  }
  front('washer_front', g6, s => {
    s.rect(0, 0, 64, 14, b1)
    s.rect(4, 3, 18, 8, ink)
    s.word('28', 13, 5, gr4)
    for (const x of [34, 44, 54]) s.oval(x, 7, 3, 3, x === 34 ? r3 : g4)
    drum(s, 38, 17, [r3, white, b4])
    border(s, 64, 64, g4)
  }, [64, 64], { glow: [gr4] })
  front('dryer_front', g5, s => {
    for (const y of [0, 48]) {
      s.rect(0, y, 64, 9, r2)
      s.word('DRY', 12, y + 2, white)
      s.oval(50, y + 4, 2, 2, gr4)
      drum(s, y + 28, 15, y ? [b4, white] : [])
      s.rect(0, y + 47, 64, 1, g3)
    }
  }, [64, 96])
  front('oven_front', g3, s => {
    for (const j of range(0, 3)) {
      s.rect(2, 3 + j * 20, 60, 17, g2)
      s.rect(5, 6 + j * 20, 42, 10, n1)
      for (const i of range(0, 5)) s.ball(10 + i * 8, 12 + j * 20, 3.4, 2.6, [n2, a2, a4])
      s.rect(5, 17 + j * 20, 42, 1, g5)
      s.oval(55, 8 + j * 20, 2, 2, r3)
      s.oval(55, 14 + j * 20, 2, 2, g5)
    }
  }, [64, 64], { glow: [a4, a2], metal: 0.6 })
  front('door_vault', g3, s => {
    s.oval(32, 32, 30, 30, g2)
    s.oval(32, 32, 26, 26, (u, v) => (u + v > 0.4 ? g3 : u + v < -0.4 ? g6 : g4))
    for (const i of range(0, 12)) s.oval(32 + Math.cos((i / 12) * TAU) * 22, 32 + Math.sin((i / 12) * TAU) * 22, 2, 2, g2)
    for (const i of range(0, 5)) line(s, 32, 32, 32 + Math.cos((i / 5) * TAU) * 12, 32 + Math.sin((i / 5) * TAU) * 12, a2, 1.2)
    s.oval(32, 32, 4, 4, a3)
  }, [64, 64], { metal: 0.8 })
  front('lockers_school', b3, s => {
    for (const j of range(0, 2)) for (const i of range(0, 4)) {
      const x = i * 16, y = j * 32
      s.rect(x, y, 16, 32, b1)
      s.rect(x + 1, y + 1, 14, 30, (i + j) % 3 ? b3 : b2)
      for (const k of range(0, 3)) s.rect(x + 4, y + 4 + k * 2, 8, 1, b1)
      s.rect(x + 11, y + 16, 2, 4, g5)
    }
  }, [64, 64], { metal: 0.3 })
  front('jukebox_front', r1, s => {
    all([[28, 20, a3], [22, 15, k2], [17, 11, ink]], ([a, b, c]) => s.oval(32, 22, a, b, c))
    for (const i of range(0, 5)) s.rect(22, 16 + i * 3, 20, 1, i % 2 ? a4 : b5)
    s.rect(10, 48, 44, 40, n1)
    for (const x of range(0, 11)) s.rect(12 + x * 4, 50, 2, 36, a2)
    for (const x of [4, 57]) s.rect(x, 30, 4, 62, gr4)
  }, [64, 96], { glow: [a3, k2, gr4, a4, b5] })
  art('dartboard', [64, 64], null, s => {
    s.oval(32, 32, 31, 31, ink)
    s.oval(32, 32, 26, 26, (u, v) => {
      const k = Math.floor((Math.atan2(v, u) / TAU + 1) * 20 + 0.5) % 2, d = Math.hypot(u, v)
      return d < 0.07 ? r3 : d < 0.16 ? gr2 : d > 0.92 || (d > 0.54 && d < 0.62) ? (k ? r3 : gr2) : k ? ink : n5
    })
  })
  // What is on tonight
  const bright = [g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, k1, k2, k3, n3, n4, n5, p1, p2, p3, t2, t3], screen = (name, draw) => art(name, [128, 64], ink, draw, { glow: bright, rough: 0.1 })
  screen('screen_match', s => {
    for (const x of range(0, 128)) s.rect(x, 14, 1, 50, Math.floor(x / 16) % 2 ? gr2 : gr3)
    for (const i of range(0, 400)) s.set((i * 37) % 128, (i * 11) % 13, [r3, b3, white, a3][i % 4])
    s.oval(64, 38, 14, 10, (u, v) => (u * u + v * v > 0.8 ? white : null))
    s.rect(64, 14, 1, 50, white)
    for (const [x, y, c] of [[30, 30, r3], [44, 48, r3], [58, 24, r3], [76, 44, b1], [92, 28, b1], [104, 50, b1], [70, 34, r3]]) {
      s.rect(x, y, 4, 5, c)
      s.rect(x + 1, y - 3, 2, 3, n4)
      s.rect(x, y + 5, 4, 3, white)
    }
    s.oval(67, 42, 1.5, 1.5, white)
    s.rect(4, 3, 50, 9, b1)
    s.word('ORB 2 1 HAL', 29, 5, white)
  })
  screen('screen_nature', s => {
    s.fade(0, 0, 128, 40, [b3, b4, b5, a4])
    for (const [k, c] of [[0, b2], [1, gr1], [2, gr2]]) for (const x of range(0, 128)) s.rect(x, Math.round(30 + k * 10 + Math.sin(x / (14 - k * 3) + k) * 5), 1, 50, c)
    s.oval(96, 14, 6, 6, white)
    for (const [x, y] of [[40, 14], [50, 18], [60, 12]]) for (const i of range(-4, 5)) s.set(x + i, y - Math.abs(Math.abs(i) - 2), g2)
  })
  screen('screen_cartoon', s => {
    s.rect(0, 0, 128, 64, b4)
    s.rect(0, 46, 128, 18, gr3)
    s.ball(44, 34, 14, 14, [a2, a3, a4])
    for (const x of [39, 49]) {
      s.oval(x, 30, 4, 5, white)
      s.oval(x + 1, 31, 1.5, 2, ink)
    }
    s.oval(44, 40, 6, 3, r2)
    s.ball(88, 38, 9, 12, [p1, p2, p3])
    s.oval(86, 33, 4, 4, white)
    s.oval(85, 33, 1.5, 1.5, ink)
    for (const [x, y] of [[20, 12], [100, 10]]) for (const d of [-6, 0, 6]) s.oval(x + d, y, 6, 4, white)
  })
}

// Painted on the ground
section('court')
{
  const square = (s, x, y, w, h, c) => border({ rect: (a, b, i, j, c) => s.rect(x + a, y + b, i, j, c) }, w, h, c, 0, 2)
  art('hopscotch', [32, 128], null, s => all([[16], [16], [8, 24], [16], [8, 24], [16]], (xs, k) => all(xs, (x, i) => {
    square(s, x - 8, 106 - k * 18, 16, 18, [a3, b4, r4, gr4, k2][(k + i) % 5])
    s.word(String(k + i + 1 + (k > 2) + (k > 4)), x, 112 - k * 18, white, { tall: true })
  })), { rough: 0.9 })
  art('court_lines', [256, 128], null, s => {
    border(s, 256, 128, white, 2, 2)
    s.rect(127, 2, 2, 124, white)
    for (const [x, r] of [[128, 22], [4, 44], [252, 44]]) s.oval(x, 64, r, r, (u, v) => (u * u + v * v > 1 - 4 / r ? white : null))
    for (const x of [4, 206]) square(s, x, 46, 46, 36, a3)
  }, { rough: 0.9 })
}
