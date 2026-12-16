// Labels for tins and cartons. A tin label is 96 x 32 and goes right round, with the front in the middle and the small print
// at the back. Jars and bottles wear the same kind of strip. A cereal box is one 64 x 64 sheet: the front is the left 48 and
// the side is the right 16. A crisp packet is 96 x 64, half for the front and half for the back, and a can is 96 x 64 all round
import { ramps, ink, g2, g4, g5, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { range } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { center, tone } from './common.mjs'
import { sheet, label, heap, PILE, bowl, carton, flake, puff, packet, slice, citrus, leaf, can, liquid, filling } from './print.mjs'

const [t1, t2, t3] = ramps.teal
// Words in other scripts, drawn as they are
const THAI_COCONUT = ['...............###.', '..............#####', '...................', '.####...##..###..##', '#....#.#.#.##.#..##', '##...#..###.###.#.#', '#....#........#.#.#', '#....#.###....##..#', '#....#.#.#.#..##..#', '#....#.####...#...#']
const THAI_TASTY = ['..........#..............', '..........#..............', '.........................', '####...#####.####...###.#', '#...#.#......#...#..#.#.#', '....#.####.......#..###.#', '###.#.....#..###.#..#...#', '#.#.#...###..#.#.#...##.#', '###.#...#.#..###.#..#...#', '.###....###...###...#####']
const JAPANESE_TUNA = ['...#............#....', '#...#...........#....', '.#..#...#.......#....', '.#......#..##########', '........#.......#....', '.......#........#....', '.......#.......#.....', '......#........#.....', '....##........#......', '..##........##.......']
const JAPANESE_TASTY = ['.##............#.................', '...##..........#.......#.........', '...........#########...#.......#.', '..####.........#.......#.......#.', '##....#........#.......#........#', '......#.....#######....#........#', '......#........#.......#........#', '......#........#.......#........#', '.....#......#####.......#.#.....#', '....#......#...#.##.....#.#......', '.###........###....#.....#.......']
const VIETNAMESE_MILK = ['..........##.#........', '.........#.##.........', '................#.....', '.#####.##...###...###.', '##.....##...##....###.', '##.....##...##...##.##', '#####..##...##...##.##', '.#####.##...##..##...##', '....##.##...##..#######', '#####...#####...##...##']
const VIETNAMESE_THICK = ['.........#..#........', '..........##.........', '.....................', '#####.....###....####', '##..##....###...##...', '##...##..##.##..##...', '####.##..##.##..##...', '##...##.##...##.##...', '##..##..#######.##...', '#####...##...##..####', '.....................', '..........##.........']
section('tin')
{
  // One plain lid for both ends, one with a ring to pull, and the ribbed side of a tin that has lost its label
  const metal = { metal: 1, fit: 'face', size: [32, 32], lift: 0.9 }, lid = (x, y) => {
    const d = center(x, y, 15.5, 15.5)
    return { d, high: d > 14.6 ? 1 : d > 13 ? 0.2 : Math.abs(d - 11) < 0.8 ? 0.75 : Math.abs(d - 8.6) < 0.7 ? 0.35 : 0.5 }
  }
  part('tin_lid', [0.3, 1, metal], (x, y) => {
    const { high } = lid(x, y)
    return [tone.steel, high === 0.2 ? 0.5 : 0.75, high]
  })
  part('tin_lid_pull', [0.3, 1, metal], (x, y) => {
    const { d, high } = lid(x, y), ring = center(x, y, 15.5, 17.5), tab = Math.abs(x - 15.5) < 2 && y > 6 && y < 13, loop = ring > 2.6 && ring < 5
    return tab || loop ? [tone.chrome, 0.72, 1] : Math.abs(d - 12.4) < 0.6 ? [tone.steel, 0.2, 0.2] : [tone.steel, 0.75, high * 0.8]
  })
  part('tin_side', [0.32, 1.2, { metal: 1, size: [32, 32], lift: 0.9 }], (x, y) => {
    const rib = y > 5 && y < 26 ? 0.5 + Math.sin(((y - 5) / 21) * Math.PI * 10) * 0.5 : 0.5
    return [tone.steel, x < 2 ? 0.5 : 0.75, rib]
  })

  label('tin_baked_beans', { back: t2, band: t1, trim: a3, lines: ['BAKED', 'BEANS'] }, s => {
    s.oval(48, 24, 17, 6, a1)
    heap(s, PILE.map(([x, y]) => [x, y - 1]), 3.4, 2.3, [r2, a2, a3])
  })
  label('tin_tomatoes', { back: n5, band: r2, trim: gr2, lines: ['TOMATOES'] }, s => {
    for (const [x, y, r] of [[-9, 22, 6], [9, 22, 6], [0, 23, 6.5]]) {
      s.ball(48 + x, y, r, r * 0.9, [r1, r3, r4])
      for (const [i, j] of [[0, 0], [-1, 0], [1, 0], [-2, 1], [2, 1], [0, 1], [0, -1]]) s.set(48 + x + i, Math.round(y - r * 0.8) + j, gr2)
    }
  })
  label('tin_chilli', { back: r1, band: ink, trim: a2, text: a3, shadow: r2, lines: ['CHILLI'] }, s => {
    s.oval(48, 25, 17, 5, n1)
    heap(s, [[-12, 25], [-5, 27], [4, 27], [11, 26], [0, 24]], 3, 2, [ink, r2, r4])
    // Two crossed peppers
    for (const side of [-1, 1]) for (const i of range(0, 15)) s.rect(Math.round(48 + side * (i - 7)), Math.round(17 + i * 0.45 + Math.sin(i / 4.5) * 1.2), 1, i < 11 ? 3 : i < 13 ? 2 : 1, i < 2 ? gr3 : side > 0 ? r3 : r4)
  })
  label('tin_hot_dogs', { back: a3, band: r3, trim: white, lines: ['HOT', 'DOGS'] }, s => {
    for (const [i, y] of [19, 23, 27].entries()) {
      const x = 35 + (i % 2) * 2
      s.rect(x, y - 1, 24, 2, a1)
      s.rect(x + 1, y - 2, 22, 4, a1)
      s.rect(x + 2, y - 2, 20, 1, n4)
      s.rect(x + 2, y + 1, 20, 1, r1)
      for (const k of range(0, 4)) s.rect(x + 4 + k * 5, y - 1, 1, 2, r1)
    }
  })
  label('tin_tomato_soup', { back: r3, band: white, trim: r1, text: r2, shadow: n4, lines: ['TOMATO', 'SOUP'] }, s => bowl(s, r2, n5, white, g4))
  label('tin_chicken_soup', { back: b2, band: a3, trim: b1, text: b1, shadow: n5, lines: ['CHICKEN', 'SOUP'] }, s => bowl(s, a3, a1, white, g4))
  label('tin_mushroom_soup', { back: n2, band: n5, trim: n1, text: n1, shadow: n4, lines: ['MUSHROOM', 'SOUP'] }, s => {
    for (const [x, y, r] of [[-10, 22, 5], [9, 23, 5], [0, 21, 7]]) {
      s.rect(Math.round(48 + x - r * 0.3), y, Math.round(r * 0.7), 8, n5)
      s.oval(48 + x, y, r, r * 0.8, (u, v) => (v > 0.15 ? null : u + v < -0.7 ? white : u > 0.5 ? n3 : n4))
      s.rect(Math.round(48 + x - r * 0.8), y + 1, Math.round(r * 1.6), 1, n1)
    }
  })
  label('tin_chickpeas', { back: gr2, band: gr1, trim: n4, lines: ['CHICK', 'PEAS'] }, s => {
    heap(s, PILE, 3.3, 2.8, [n2, n4, n5])
    for (const [x, y] of PILE) s.set(48 + x + 1, y, n2)
  })
  label('tin_lentils', { back: a4, band: p1, trim: a2, lines: ['LENTILS'] }, (s, rnd) => {
    for (const _ of range(0, 62)) {
      const a = rnd() * 6.3, d = Math.sqrt(rnd())
      s.ball(48 + Math.cos(a) * d * 15, 23 + Math.sin(a) * d * 5, 1.6, 1.2, rnd() > 0.5 ? [a1, a2, a3] : [n1, a1, a2])
    }
  })
  label('tin_kidney_beans', { back: n5, band: r1, trim: gr1, lines: ['KIDNEY', 'BEANS'] }, s => {
    heap(s, PILE, 3.8, 2.4, [ink, r1, r3])
    for (const [x, y] of PILE) s.set(48 + x, y + 1, n4)
  })
  label('tin_sweetcorn', { back: gr3, band: gr1, trim: a3, text: a4, lines: ['SWEET', 'CORN'] }, s => {
    s.oval(48, 23, 17, 4.8, (u, v, x, y) => ((x + y) % 2 ? a2 : (x * 3 + y) % 4 ? a3 : a4))
    for (const side of [-1, 1]) for (const i of range(0, 12)) s.rect(48 + side * (18 - i) - (side > 0 ? 0 : 1), Math.round(23 + side * 4 - side * i * 0.1), 2, 2, i % 3 ? gr2 : gr4)
  })
  label('tin_peaches', { back: b4, band: b2, trim: k2, text: n5, lines: ['PEACHES'] }, s => {
    for (const [x, r] of [[-9, 6], [9, 6], [0, 7]]) {
      s.ball(48 + x, 22.5, r, r * 0.95, [a1, a2, a4])
      for (const i of range(0, 8)) s.set(48 + x + Math.round(Math.sin(i / 2.4) * 1.5), 18 + i, r3)
    }
    for (const [x, y] of [[2, 15], [3, 15], [4, 14], [5, 15], [4, 15], [3, 16]]) s.set(48 + x, y, gr3)
  })

  // From further away: Thai, Vietnamese, German, Spanish and Japanese
  label('tin_coconut_milk', { back: gr4, band: gr1, trim: n4, side: THAI_TASTY, print: s => s.print(THAI_COCONUT, 48, 3, white, ink) }, s => {
    for (const side of [-1, 1]) for (const i of range(0, 14)) s.rect(48 + side * (6 + i), 18 + Math.round((i * i) / 26), 1, i < 11 ? 2 + (i % 2) * 2 : 1, i % 2 ? gr2 : gr3)
    for (const [x, r] of [[-7, 6], [7, 6]]) {
      s.ball(48 + x, 24, r, r, [n1, n2, n3])
      s.oval(48 + x, 23.5, r - 1.2, r - 1.6, (u, v) => (u * u + v * v > 0.45 ? white : u + v < -0.1 ? g4 : g5))
    }
  })
  label('tin_condensed_milk', { back: white, band: b2, trim: r3, text: white, side: 'NGON', print: s => {
    s.print(VIETNAMESE_MILK, 36, 4, white, b1)
    s.print(VIETNAMESE_THICK, 61, 4, white, b1)
  } }, s => {
    // A cow with a bell
    for (const side of [-1, 1]) {
      s.oval(48 + side * 8, 20, 3, 1.8, side < 0 ? ink : n4)
      s.rect(48 + side * 5 - (side < 0 ? 1 : 0), 16, 2, 2, n3)
    }
    s.oval(48, 22, 6, 5.5, (u) => (u < -0.15 ? ink : g5))
    s.oval(48, 27, 5.4, 3, k3)
    for (const x of [45, 50]) {
      s.rect(x, 27, 1, 1, r1)
      s.rect(x, 20, 2, 2, x < 48 ? white : ink)
    }
    s.set(46, 21, ink)
    for (const side of [-1, 1]) s.ball(48 + side * 17, 24, 4, 4, [b3, b5, white])
  })
  label('tin_rice_pudding', { back: b4, band: white, trim: a3, text: b1, shadow: b5, lines: ['MILCHREIS'], side: 'GUT' }, s => {
    bowl(s, white, n5, r3, r1)
    for (const [x, y] of [[-5, 20], [-3, 21], [0, 20], [2, 21], [5, 21], [-1, 22]]) s.set(48 + x, y, n2)
    for (const i of range(0, 9)) s.rect(53 + i, 20 - Math.floor(i / 2), 1, 2, i % 3 ? n2 : n1)
  })
  label('tin_fruit_cocktail', { back: p1, band: k2, trim: a3, text: white, shadow: p1, lines: ['CÓCTEL', 'DE FRUTAS'], side: 'RICO' }, s => {
    const kinds = [[a1, a3, a4], [r1, r3, r4], [gr2, gr4, white], [a1, a2, a4], [p1, p3, p4]]
    for (const [i, [x, y]] of [[-15, 27], [15, 27], ...PILE].entries()) s.ball(48 + x, y, 3.6, 3, kinds[i % 5])
    for (const i of range(0, 5)) s.set(47 - Math.round(i / 2), 17 - i + 1, gr4)
  })
  const fish = (s, cx, cy, k) => {
    s.oval(cx, cy, 8 * k, 3.4 * k, (u, v) => (v < -0.1 ? b2 : v < 0.25 ? b4 : g5))
    for (const i of range(0, Math.round(4 * k))) s.rect(Math.round(cx + 7 * k + i), Math.round(cy - i), 1, i * 2 + 1, b2)
    s.rect(Math.round(cx - 1), Math.round(cy - 4.5 * k), 3, 2, a3)
    s.rect(Math.round(cx - 5.4 * k), Math.round(cy - 1), 1, 1, white)
  }
  {
    // Tuna comes in a flat tin, so half the height goes round, and the lid has a picture of its own
    const s = sheet(96, 16, b1), top = sheet(32, 32, b1)
    for (const y of [0, 15]) s.rect(0, y, 96, 1, a3)
    s.print(JAPANESE_TUNA, 37, 3, white, r3)
    fish(s, 58, 8, 0.95)
    s.table(2, 2, 17, 12)
    s.bars(75, 3, 17, 10)
    s.rect(0, 0, 1, 16, g4)
    s.paint('tin_tuna', [0.42, 0.2, { fit: 'face', size: [96, 16], lift: 0 }])
    top.oval(15.5, 15.5, 13.2, 13.2, (u, v) => (u * u + v * v > 0.86 ? a3 : v > 0.25 ? b2 : b3))
    top.print(JAPANESE_TUNA, 16, 5, white, b1)
    fish(top, 14.5, 21, 1)
    top.oval(15.5, 27, 2.6, 1.6, g4)
    part('tin_lid_tuna', [0.32, 1, { fit: 'face', size: [32, 32], lift: 0.5 }], (x, y) => {
      const d = center(x, y, 15.5, 15.5), high = d > 14.6 ? 1 : d > 13.2 ? 0.2 : 0.6
      return d > 13.2 ? [tone.steel, high === 1 ? 0.75 : 0.5, high] : [[top.px[y * 32 + x]], 0.5, high]
    })
  }
}

section('cereal')
{
  const ear = (s, x, y, lean) => {
    for (const i of range(-3, 6)) {
      const cx = Math.round(x + lean * i * 0.9), cy = Math.round(y - i * 1.8)
      if (i < 0) s.rect(cx, cy, 1, 2, n1)
      else for (const side of [-1, 1]) {
        s.rect(cx + (side < 0 ? -3 : 1), cy - 1, 3, 2, n1)
        s.rect(cx + (side < 0 ? -2 : 1), cy - 2, 2, 2, side < 0 ? a4 : a3)
      }
    }
  }

  carton('cereal_malted_wheats', { back: a2, deep: a1, text: n5, shadow: n1, lines: ['MALTED', 'WHEATS'], dish: n5, rim: n3 }, (s, x, y, i) => {
    // Plump little pillows of shredded wheat
    if (i % 3 === 1) return
    s.rect(Math.round(x) - 3, Math.round(y) - 2, 7, 5, n1)
    s.rect(Math.round(x) - 3, Math.round(y) - 2, 6, 4, n3)
    s.rect(Math.round(x) - 3, Math.round(y) - 2, 6, 1, n5)
    for (const j of [0, 2, 4]) s.set(Math.round(x) - 2 + j, Math.round(y), n2)
  }, s => {
    for (const [x, y, lean] of [[14, 40, -0.9], [23, 38, 0], [32, 40, 0.9]]) ear(s, x, y, lean)
  })
  carton('cereal_sugary_puffs', { back: a3, deep: a4, text: r3, shadow: white, lines: ['SUGARY', 'PUFFS'], dish: r3, rim: r1 }, puff([a1, a2, a4]), s => {
    // A bee with her eye on the bowl
    for (const x of [21, 26]) s.oval(x, 27, 3, 3.4, (u, v) => (u * u + v * v > 0.6 ? b4 : b6))
    s.oval(24, 33, 8, 5, (u, v, x) => (x % 5 < 2 ? ink : v < -0.4 ? n5 : a2))
    s.oval(31, 32, 4, 4, n4)
    s.rect(31, 30, 2, 3, ink)
    s.set(31, 30, white)
    s.rect(32, 34, 3, 1, r2)
    for (const [x, y] of [[32, 27], [33, 26], [35, 28], [36, 27]]) s.set(x, y, ink)
  })
  carton('cereal_wheat_biscuits', { back: a4, deep: n5, text: white, shadow: b1, plate: b2, lines: ['WHEAT', 'BISCUITS'], dish: white, rim: g4 }, (s, x, y, i) => {
    if (i % 9) return
    s.ball(x, y - 1, 7, 3.2, [n1, n3, n4])
    for (const k of range(0, 8)) s.set(x - 5 + k * 1.4, y - 2 + (k % 3), n2)
  }, s => {
    s.oval(23.5, 33, 13, 6.5, (u, v, x, y) => (u * u + v * v > 0.8 ? n1 : (x * 3 + y * 5) % 7 < 2 ? n2 : (x + y * 2) % 5 ? n3 : n4))
  })
  carton('cereal_frosted_flakes', { back: b3, deep: b2, text: white, shadow: b1, lines: ['FROSTED', 'FLAKES'], dish: r3, rim: r1 }, (s, x, y, i) => {
    flake([a1, a3, a4])(s, x, y, i)
    if (i % 2) s.set(x, y - 1, white)
  }, s => {
    for (const [x, y] of [[5, 28], [42, 29], [7, 38], [41, 39], [12, 26], [36, 25]]) for (const [i, j] of [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]]) s.set(x + i, y + j, white)
    // A penguin in a red scarf
    s.oval(23.5, 34, 8, 9, (u, v) => (Math.abs(u) < 0.62 && v > -0.55 ? white : ink))
    for (const x of [21, 26]) s.rect(x, 30, 1, 2, ink)
    s.rect(22, 33, 4, 1, a3)
    s.rect(23, 34, 2, 1, a2)
    s.rect(17, 37, 14, 2, r3)
    s.rect(28, 39, 2, 3, r2)
  })
  const hues = [r3, a2, a4, gr3, b3, p3]
  carton('cereal_rainbow_mix', { back: b5, deep: b6, text: white, shadow: p2, plate: p3, lines: ['RAINBOW', 'MIX'], dish: k2, rim: k1 }, (s, x, y, i) => {
    s.oval(x, y, 2.4, 2.1, hues[i % 6])
    s.set(x, y, white)
  }, s => {
    s.oval(23.5, 44, 20, 18, (u, v) => {
      const d = Math.hypot(u, v)
      return v > 0 || d < 0.52 ? null : hues[Math.min(5, Math.floor((1 - d) / 0.08))]
    })
    for (const x of [5, 41]) for (const [i, j, r] of [[0, 0, 4], [-3, 1, 3], [3, 1, 3]]) s.oval(x + i, 41 + j, r, r * 0.8, white)
  })
  carton('cereal_bran_flakes', { back: n5, deep: white, text: white, shadow: gr1, plate: gr2, lines: ['BRAN', 'FLAKES'], dish: gr3, rim: gr1 }, flake([n1, n2, n3]), s => {
    for (const [x, y, side] of [[10, 33, -1], [37, 33, 1]]) {
      s.oval(x, y, 6, 3.6, (u, v) => (Math.abs(v) < 0.2 ? gr1 : v < 0 ? gr4 : gr3))
      s.rect(x - side * 8, y, 3, 1, gr1)
    }
    for (const [x, y] of [[21, 30], [27, 33], [22, 37]]) s.ball(x, y, 3.4, 2.4, [n1, n2, n3])
  })
  const berry = (s, x, y, r) => {
    s.oval(x, y, r, r * 1.15, (u, v, i, j) => (v > 0 && Math.abs(u) > 1 - v * v * 0.95 ? null : (i + j * 2) % 5 === 0 ? a4 : u + v > 0.7 ? r1 : u + v < -0.6 ? r4 : r3))
    for (const i of [-2, -1, 0, 1, 2]) s.set(x + i, y - r * 1.1 + (Math.abs(i) > 1 ? 1 : 0), gr3)
    s.set(x, y - r * 1.1 - 1, gr1)
  }
  carton('cereal_strawberry_rice_flakes', { back: white, deep: k3, text: r3, shadow: k3, lines: ['RICE', 'FLAKES'], dish: r3, rim: r1 }, (s, x, y, i) => {
    if (i % 5 === 2) s.ball(x, y, 2.6, 2, [r2, r3, k3])
    else flake([n3, n5, white])(s, x, y, i)
  }, s => {
    berry(s, 12, 33, 6)
    berry(s, 35, 33, 6)
    berry(s, 23.5, 32, 7)
  })
  carton('cereal_chocolate_puffs', { back: n1, deep: r1, text: a4, shadow: ink, lines: ['CHOCOLATE', 'PUFFS'], dish: a3, rim: a1 }, puff([ink, n1, n3]), s => {
    for (const [x, y] of [[5, 28], [42, 30], [8, 37], [39, 39], [13, 27]]) s.set(x, y, a4)
    // An owl who should be in bed
    s.oval(23.5, 34, 9, 9, (u, v) => (v > 0.1 && Math.abs(u) < 0.6 ? n4 : n2))
    for (const x of [16, 30]) for (const i of range(0, 3)) s.rect(x + (x < 20 ? 0 : i), 24 + i, 3 - (x < 20 ? 0 : i), 1, n2)
    for (const x of [19.5, 27.5]) {
      s.oval(x, 31, 3.6, 3.6, a4)
      s.oval(x, 31, 1.6, 1.6, ink)
      s.set(x - 1, 30, white)
    }
    s.rect(23, 33, 2, 2, a2)
    for (const [x, y] of [[20, 38], [23, 37], [26, 38], [22, 40], [25, 40]]) s.set(x, y, n2)
  })

  carton('cereal_muesli', { back: gr4, deep: gr3, text: white, shadow: gr1, plate: gr1, lines: ['ALPINE', 'MUESLI'], dish: n5, rim: n3 }, (s, x, y, i) => {
    if (i % 5 === 0) s.ball(x, y - 1, 2, 1.8, [ink, p1, p2])
    else if (i % 7 === 3) s.ball(x, y - 1, 2.2, 2, [r2, r3, r4])
    else if (i % 7 === 5) s.oval(x, y, 2.4, 1.3, (u) => (u > 0.2 ? n2 : n5))
    else s.ball(x, y, 2.2, 1.6, [n2, n4, n5])
  }, s => {
    s.rect(0, 24, 48, 14, b5)
    for (const [cx, top, half, dark] of [[8, 30, 11, b2], [41, 29, 11, b2], [24, 25, 16, b1]]) for (const j of range(0, half)) {
      const k = Math.round(j * 0.95)
      s.rect(cx - k, top + j, k * 2 + 1, 1, j < 4 || (j < 6 && j % 2) ? white : dark)
      s.rect(cx - k, top + j, k, 1, j < 4 ? white : b3)
    }
    s.rect(0, 38, 48, 4, gr3)
  })
  carton('cereal_granola', { back: r2, deep: r1, text: a4, shadow: ink, lines: ['HONEY', 'GRANOLA'], dish: b4, rim: b2 }, (s, x, y, i) => {
    if (i % 6 === 1) s.ball(x, y - 1, 1.7, 1.7, [b1, b2, b4])
    else s.ball(x, y - (i % 2), 3, 2.3, [n1, a1, a3])
  }, s => {
    // A honey dipper, dripping
    for (const i of range(0, 12)) s.rect(31 + i, 33 - i, 2, 2, i % 3 ? n3 : n4)
    s.oval(26, 35, 6, 5.5, (u, v, x, y) => ((x - y + 60) % 3 ? a3 : a1))
    for (const [x, h] of [[21, 4], [24, 9], [28, 6]]) s.rect(x, 38, 2, h, a3)
    s.rect(24, 38, 1, 8, a4)
    for (const [x, y] of [[8, 30], [12, 34], [6, 36]]) {
      s.ball(x, y, 2.6, 2.4, [a1, a2, a4])
      s.set(x, y, n1)
    }
  })
}

section('crisps')
{
  const gold = [a2, a4, n5]
  packet('crisps_ready_salted', { back: r3, deep: r2, shadow: r1, lines: ['READY', 'SALTED'] }, slice(gold), (s, rnd) => { for (const _ of range(0, 16)) s.set(3 + rnd() * 42, 27 + rnd() * 30, white) })
  packet('crisps_salt_vinegar', { back: b4, deep: b2, shadow: b1, lines: ['SALT', 'VINEGAR'] }, slice(gold), s => {
    s.rect(37, 34, 2, 4, n1)
    s.oval(38, 44, 4, 6, (u) => (u < -0.3 ? n4 : n2))
    s.rect(35, 42, 6, 4, white)
  })
  packet('crisps_cheese_onion', { back: gr3, deep: gr1, shadow: gr1, lines: ['CHEESE', 'ONION'] }, slice(gold), s => {
    for (const j of range(0, 9)) s.rect(33, 35 + j, Math.min(13, 4 + j * 2), 1, j > 6 ? a2 : a3)
    for (const [x, y] of [[35, 40], [39, 42], [42, 41]]) s.rect(x, y, 2, 1, a1)
    s.ball(8, 40, 5, 4.6, [n2, n4, n5])
    s.rect(8, 33, 1, 3, gr4)
  })
  packet('crisps_prawn_cocktail', { back: k2, deep: k1, shadow: r1, seal: r1, lines: ['PRAWN', 'COCKTAIL'] }, slice([k1, k3, white]), s => {
    for (const i of range(0, 11)) {
      const a = i * 0.42 - 0.6
      s.ball(38 + Math.cos(a) * 5, 39 + Math.sin(a) * 5, 2.6 - i * 0.12, 2.6 - i * 0.12, i % 2 ? [r3, r4, white] : [r2, r4, k3])
    }
    s.set(42, 34, ink)
  })
  packet('crisps_sweet_chilli', { back: p2, deep: p1, shadow: ink, lines: ['SWEET', 'CHILLI'] }, slice([a1, a2, a3], r3), s => {
    for (const side of [-1, 1]) for (const i of range(0, 13)) s.rect(side < 0 ? 5 + i : 42 - i, Math.round(31 + i * 0.7 - Math.sin(i / 4) * 2), 1, i < 9 ? 3 : 2, i < 2 ? gr3 : i % 4 === 2 ? r4 : r3)
  })
  packet('crisps_smoky_bacon', { back: n2, deep: n1, text: a4, lines: ['SMOKY', 'BACON'] }, slice([a1, a2, a4], r2), s => {
    for (const j of range(0, 5)) for (const i of range(0, 18)) s.set(27 + i, 33 + j + Math.round(Math.sin(i / 2.4) * 1.6), [r2, r3, k3, r3, r1][j])
  })
  packet('crisps_nacho_cheese', { back: a2, deep: r2, shadow: r1, seal: r1, lines: ['NACHO', 'CHEESE'] }, (s, x, y, i) => {
    if (i % 2) return
    for (const j of range(0, 12)) s.rect(Math.round(x - j * 0.65), Math.round(y - 7 + j), Math.round(j * 1.3) + 1, 1, j === 11 ? n1 : a1)
    for (const j of range(1, 11)) s.rect(Math.round(x - j * 0.65) + 1, Math.round(y - 7 + j), Math.max(0, Math.round(j * 1.3) - 2), 1, j < 4 ? a4 : a3)
    for (const [dx, dy] of [[0, -1], [-2, 2], [3, 2], [1, 1]]) s.set(x + dx, y + dy, r3)
  })
  packet('crisps_seaweed', { back: gr1, deep: t1, text: white, shadow: ink, seal: ink, lines: ['SEAWEED'] }, slice([a2, a4, n5], gr2), s => {
    // Nori, as it says in Japan
    s.print(['....#####........#...#....', '..##..#..##......#....#...', '.#....#....#.....#.....#..', '#.....#.....#....#.....#..', '#....#......#....#.#...#..', '#....#......#....##....#..', '#...#.......#.........#...', '.#.#.......#..........#...', '..#.......#..........#....', '.......###.........##.....'], 23.5, 20, a3, ink)
    s.print(JAPANESE_TASTY, 71.5, 13, a3, ink)
  })
}

// One picture for each drink, about r across from its middle, for cans and bottles alike
const DRINKS = {
  cola: [{ back: r1, band: ink, trim: a3, text: a4, shadow: r2, lines: ['COLA'] }, (s, x, y, r) => {
    for (const [dx, dy, k] of [[0, 0, 0.62], [-0.95, 0.3, 0.36], [0.9, -0.35, 0.42], [0.75, 0.6, 0.28], [-0.7, -0.6, 0.24], [1.5, 0.2, 0.2], [-1.5, -0.2, 0.2]]) s.oval(x + dx * r, y + dy * r, Math.max(1, k * r), Math.max(1, k * r), (u, v) => (u * u + v * v > 0.6 ? a3 : u + v < -0.3 ? white : r3))
  }],
  orange: [{ back: a2, band: a1, trim: white, shadow: r1, lines: ['ORANGE'] }, (s, x, y, r) => {
    leaf(s, x + r * 0.4, y - r * 0.7, 1, r * 0.5)
    leaf(s, x - r * 0.4, y - r * 0.7, -1, r * 0.5)
    citrus(s, x, y, r, [r3, n5, a3])
  }],
  lemon_lime: [{ back: gr2, band: gr1, trim: a3, shadow: ink, lines: ['LEMON', 'LIME'] }, (s, x, y, r) => {
    citrus(s, x - r * 0.75, y, r * 0.95, [a2, white, a4])
    citrus(s, x + r * 0.75, y, r * 0.95, [gr3, white, gr4])
  }],
  cherry: [{ back: k3, band: r2, trim: r1, shadow: r1, lines: ['CHERRY'] }, (s, x, y, r) => {
    for (const side of [-1, 1]) {
      for (const i of range(0, Math.round(r * 1.3))) s.set(x + (side * i * i) / (r * 2.6), y - r + i, gr1)
      s.ball(x + side * r * 0.6, y + r * 0.4, r * 0.56, r * 0.56, [r1, r3, white])
    }
    leaf(s, x, y - r * 0.85, 1, r * 0.4)
  }],
  ginger_beer: [{ back: n5, band: gr1, trim: a2, text: a4, shadow: ink, lines: ['GINGER', 'BEER'] }, (s, x, y, r) => {
    for (const [dx, dy, a, b] of [[-0.9, 0.2, 0.6, 0.4], [0.9, 0.15, 0.6, 0.45], [0.5, -0.5, 0.3, 0.5], [-0.45, -0.4, 0.3, 0.45], [0, 0.1, 0.75, 0.5]]) s.ball(x + dx * r, y + dy * r, a * r, b * r, [n2, n3, n4])
    for (const k of [-0.8, -0.2, 0.4, 1]) s.rect(Math.round(x + k * r), Math.round(y), 1, Math.max(2, Math.round(r * 0.3)), n2)
  }],
  grape: [{ back: p4, band: p1, trim: p3, shadow: ink, lines: ['GRAPE'] }, (s, x, y, r) => {
    for (const [j, n] of [4, 3, 2, 1].entries()) for (const i of range(0, n)) {
      const gx = x + (i - (n - 1) / 2) * r * 0.54, gy = y - r * 0.5 + j * r * 0.46
      s.oval(gx, gy, r * 0.34, r * 0.34, (u, v) => (u * u + v * v > 0.5 && u + v > 0 ? p1 : p2))
      s.set(gx - r * 0.1, gy - r * 0.1, p4)
    }
    leaf(s, x, y - r * 0.9, 1, r * 0.4)
  }],
  energy: [{ back: ink, band: ink, trim: gr4, text: gr4, shadow: gr1, lines: ['ENERGY'] }, (s, x, y, r) => {
    for (const j of range(0, Math.round(r * 2))) {
      const t = j / (r * 2), left = t < 0.55 ? 0.35 - t * 1.1 : 0.15 - (t - 0.55) * 0.9, wide0 = t < 0.4 ? 0.6 : t < 0.55 ? 0.95 : 0.75 * (1 - t) / 0.45
      s.rect(Math.round(x + left * r), Math.round(y - r + j), Math.max(1, Math.round(wide0 * r)), 1, t < 0.3 ? a4 : a3)
    }
  }],
  iced_tea: [{ back: a3, band: t1, trim: n5, shadow: ink, lines: ['ICED', 'TEA'] }, (s, x, y, r) => {
    leaf(s, x - r * 0.1, y + r * 0.2, -1, r * 0.62)
    leaf(s, x - r * 0.3, y - r * 0.45, -1, r * 0.45)
    citrus(s, x + r * 0.5, y, r * 0.85, [a1, white, a4])
  }],
  water: [{ back: b5, band: b2, trim: white, shadow: b1, lines: ['WATER'] }, (s, x, y, r) => {
    for (const [dx, k, c] of [[-0.9, 1.1, b3], [0.95, 1.2, b3], [0, 1.7, b2]]) for (const j of range(0, Math.round(r * k))) {
      const w = Math.round(j * 0.75)
      s.rect(Math.round(x + dx * r) - w, Math.round(y + r * 0.9 - r * k + j), w * 2 + 1, 1, j < r * k * 0.4 ? white : c)
    }
  }],
  apple_juice: [{ back: gr4, band: gr2, trim: r3, shadow: gr1, lines: ['APPLE'] }, (s, x, y, r) => {
    for (const side of [1, -1]) s.ball(x + side * r * 0.32, y + r * 0.1, r * 0.66, r * 0.8, [r1, r3, side < 0 ? r4 : r3])
    s.rect(Math.round(x), Math.round(y - r), 1, Math.max(2, Math.round(r * 0.5)), n1)
    leaf(s, x, y - r * 0.8, 1, r * 0.42)
  }],
}

section('jar')
{
  // The label of each jar, and what can be seen through the glass above and below it
  const jar = (name, look, ramp, bits, draw) => {
    label(`jar_${name}`, look, draw)
    filling(`jar_fill_${name}`, ramp, bits)
  }
  // Clear enough to see the contents, with a window or two reflected in it
  part('jar_glass', [0.05, 0.2, { alpha: 'blend', size: [32, 32], lift: 0 }], x => {
    const shine = x === 9 || x === 10 || x === 26
    return [[shine ? white : b6], 0.5, 0.5, { alpha: shine ? 0.5 : 0.07 }]
  })
  const blob = (s, c, light) => {
    s.oval(48, 25, 15, 4.5, c)
    s.oval(44, 22, 7, 4, c)
    s.oval(52, 21, 5, 3.4, c)
    s.rect(41, 20, 5, 1, light)
    s.rect(50, 19, 3, 1, light)
  }
  jar('strawberry_jam', { back: white, band: r3, trim: r1, shadow: r1, lines: ['BERRY', 'JAM'], side: 'FRUIT' }, [r1, r2, r3], [[a3, 0.6]], s => {
    for (const x of [-10, 0, 10]) {
      s.oval(48 + x, 23.5, 4.5, 5.2, (u, v, i, j) => (v > 0 && Math.abs(u) > 1 - v * v * 0.95 ? null : (i + j * 2) % 5 === 0 ? a4 : u > 0.5 ? r1 : r3))
      for (const i of [-2, -1, 0, 1, 2]) s.set(48 + x + i, 18 + Math.abs(i) / 2, gr3)
    }
  })
  jar('marmalade', { back: a4, band: a1, trim: r3, shadow: r1, lines: ['MARMALADE'], side: 'PEEL' }, [a1, a2, a3], [[a4, 1.4]], s => {
    for (const x of [-11, 0, 11]) citrus(s, 48 + x, 22.5, 5.6, [r3, n5, a3])
  })
  jar('honey', { back: a3, band: n1, trim: a2, text: a4, lines: ['HONEY'], side: 'PURE' }, [a2, a2, a3], [], s => {
    for (const [x, y] of [[-14, 19], [-7, 23], [0, 19], [7, 23], [14, 19], [-14, 27], [0, 27], [14, 27]]) s.oval(48 + x, y, 4, 3.6, (u, v) => (u * u + v * v > 0.55 ? a1 : a4))
    s.oval(48, 22, 3.6, 2.4, (u, v, x) => (x % 3 ? a2 : ink))
    for (const side of [-1, 1]) s.oval(48 + side * 2, 19, 2, 1.8, white)
  })
  jar('peanut_butter', { back: b3, band: r2, trim: a3, shadow: r1, lines: ['PEANUT', 'BUTTER'] }, [n2, n3, n4], [[n5, 1.2], [n1, 0.8]], s => {
    for (const [x, y] of [[-9, 22], [8, 23]]) {
      for (const [dx, dy] of [[-3.4, 1.4], [3.4, -1.4]]) s.ball(48 + x + dx, y + dy, 4.4, 3.6, [n1, n3, n4])
      for (const i of range(0, 5)) s.set(48 + x - 5 + i * 2.4, y + (i % 2 ? -1 : 1), n2)
    }
  })
  jar('chocolate_spread', { back: n5, band: n1, trim: a2, lines: ['CHOCO', 'SPREAD'], side: 'RICH' }, [n1, n1, n2], [], s => {
    blob(s, n1, n3)
    for (const x of [-15, 15]) s.ball(48 + x, 26, 3, 3, [n1, n2, n4])
  })
  const basil = (s, x, y) => {
    leaf(s, x, y, 1, 4)
    leaf(s, x, y, -1, 4)
    s.oval(x, y - 2, 2, 3, gr4)
  }
  jar('pesto', { back: n5, band: gr1, trim: gr3, lines: ['PESTO'], side: 'BUONO' }, [gr1, gr2, gr3], [[n4, 1], [gr1, 1.2]], s => {
    blob(s, gr2, gr4)
    basil(s, 48, 20)
  })
  jar('tomato_sauce', { back: gr1, band: r2, trim: n5, lines: ['TOMATO', 'SAUCE'], side: 'BUONO' }, [r1, r2, r3], [[r4, 1], [gr2, 0.8]], s => {
    for (const [x, r] of [[-10, 5], [10, 5], [0, 6]]) s.ball(48 + x, 23, r, r * 0.9, [r1, r3, r4])
    basil(s, 48, 18)
  })
  jar('creamy_sauce', { back: b4, band: white, trim: b2, text: b2, shadow: b5, lines: ['CREAMY', 'SAUCE'], side: 'SAUCE' }, [n4, n5, white], [[gr3, 0.6], [g2, 0.5]], s => {
    blob(s, n5, white)
    for (const [x, y] of [[40, 23], [47, 25], [54, 23], [58, 26]]) s.set(x, y, gr2)
  })
  jar('curry_sauce', { back: p1, band: a2, trim: r3, text: white, shadow: r1, lines: ['TIKKA', 'CURRY'], side: 'SPICY' }, [a1, a2, a3], [[r3, 1], [gr2, 0.8]], s => {
    blob(s, a2, a4)
    for (const [x, y] of [[41, 24], [49, 22], [55, 25]]) s.ball(x, y, 3, 2, [n1, a1, n4])
    for (const [x, y] of [[45, 21], [52, 26]]) s.rect(x, y, 2, 1, gr3)
  })
  jar('sweet_sour', { back: a3, band: r3, trim: gr2, shadow: r1, lines: ['SWEET', 'SOUR'], side: 'SAUCE' }, [r2, r3, a2], [[a3, 2], [gr3, 1.6]], s => {
    for (const [i, [x, y]] of PILE.entries()) s.rect(46 + x, y - 2, 5, 4, [a4, gr3, r3][i % 3])
    for (const [i, [x, y]] of PILE.entries()) s.rect(46 + x, y + 1, 5, 1, [a2, gr1, r1][i % 3])
  })
  jar('salsa', { back: gr3, band: ink, trim: r3, text: a4, shadow: r2, lines: ['SALSA'], side: 'HOT' }, [r1, r3, r3], [[gr3, 1.5], [white, 1], [r1, 1.4]], s => {
    for (const [dx, y] of [[-10, 24], [0, 26], [10, 24]]) for (const j of range(0, 7)) s.rect(48 + dx - j, y - 4 + j, j * 2 + 1, 1, j === 6 ? a1 : (dx + j * 2) % 5 ? a3 : a2)
    s.ball(48, 20, 5, 3, [r1, r3, r4])
  })
  jar('gherkins', { back: n5, band: gr2, trim: a3, shadow: gr1, lines: ['GHERKINS'], side: 'DILL' }, [gr2, gr3, gr3], [[gr4, 1.6], [gr1, 2.2], [a4, 0.8]], s => {
    for (const [x, y, k] of [[-8, 25, 0], [7, 25, 1], [0, 21, 2]]) s.oval(48 + x, y, 8, 2.8, (u, v, i, j) => ((i * 3 + j * 5 + k) % 7 === 0 ? gr1 : v < -0.3 ? gr4 : gr2))
  })
}

section('can')
{
  for (const [name, [look, draw]] of Object.entries(DRINKS)) can(`can_${name}`, look, draw)
  part('can_lid', [0.28, 1, { metal: 1, fit: 'face', size: [32, 32], lift: 0.9 }], (x, y) => {
    const d = center(x, y, 15.5, 15.5), mouth = center(x, (y - 22) * 1.2 + 15.5, 15.5, 15.5), tab = Math.abs(x - 15.5) < 3.2 && y > 7 && y < 18, hole = center(x, y, 15.5, 10.5) < 1.7
    if (tab) return [tone.chrome, hole ? 0.1 : 0.75, hole ? 0.3 : 1]
    return [tone.steel, Math.abs(mouth - 5.4) < 0.6 ? 0.25 : 0.75, d > 14.4 ? 1 : d > 12.4 ? 0.1 : 0.5]
  })
}

section('drink')
{
  for (const [name, [look, draw]] of Object.entries(DRINKS)) label(`drink_label_${name}`, { ...look, side: 'DRINK', gloss: 0.22 }, s => draw(s, 48, look.lines.length > 1 ? 23 : 22, 6.6))
  // What is in the bottle. Fizz has bubbles, juice is cloudy
  const LIQUID = { cola: [[ink, n1, r1], 0.92, 1], orange: [[a1, a2, a3], 0.8, 1], lemon_lime: [[b6, white, white], 0.34, 1], cherry: [[r1, r2, r3], 0.78, 1], ginger_beer: [[n3, n4, n5], 0.62, 1], grape: [[ink, p1, p2], 0.85, 1], energy: [[a2, a3, gr4], 0.75, 1], iced_tea: [[r1, a1, a2], 0.74, 0], water: [[b4, b5, b6], 0.3, 0], apple_juice: [[a1, a2, a3], 0.6, 0] }
  for (const [name, look] of Object.entries(LIQUID)) liquid(`drink_${name}`, ...look)
  const sign = sheet(96, 32, b1)
  sign.rect(0, 2, 96, 28, b2)
  sign.large('COLD', 24, 11, white, b1)
  sign.word('DRINKS', 71, 12, b6, { tall: true, shadow: b1 })
  for (const [x, y] of [[51, 7], [51, 24], [91, 24], [90, 7]]) for (const [i, j] of [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]]) sign.set(x + i, y + j, b5)
  part('sign_cold_drinks', [0.3, 0.2, { fit: 'face', size: [96, 32], lift: 0, glow: 1.4 }], (x, y) => [[sign.px[y * 96 + x]], 0.5, 0.5, { glow: y > 1 && y < 30 ? sign.px[y * 96 + x] : undefined }])
}
