// The covers of every book in volumes.mjs. Each is one sheet with the back, the spine and the front side by side, laid out by book.js. What a
// book is should show from its spine alone: gilt and cords on the old ones, signs on the magic ones, loud letters on a thriller, and a
// plain band of colour on what people read for work
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2 } from '../lib.mjs'
import { range, mod, random, dither } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { sheet, wide } from './print.mjs'
import { SHEET, layout } from '../../scripts/lib/book.js'
import { VOLUMES } from './volumes.mjs'
import { TAU, board, soft, fine, eye, skull, flame, flake, tree, crown, dragon, ship, castle, globe, fern, bloom, bird, flask, harp, planet, atom, bear, town, runes, ringed, marbling, palm, sun } from './engravings.mjs'
import './pages.mjs'

const [t1, t2, t3, t4] = ramps.teal, [W, H] = SHEET, small = { small: true }

// Letters down a spine, read with the head to the right. y is the middle, as a share of the height. big only where it fits
const down = (s, text, y, c, { big, shadow } = {}) => {
  const large = big && s.w > 12 && wide(text) * 2 + 4 < s.h * 2 * Math.min(y, 1 - y), long = wide(text) * (large ? 2 : 1) + 4, high = large ? 12 : 9, t = sheet(long, high, null)
  if (large) t.large(text, long / 2, 1, c, shadow)
  else t.word(text, long / 2, 1, c, { tall: true, shadow })
  for (const v of range(0, high)) for (const u of range(0, long)) s.set(Math.round(s.w / 2 + (large ? 5 : 3.5) - v), Math.round(s.h * y - long / 2 + u), t.px[v * long + u])
}
const rules = (s, list, c) => { for (const y of list) s.rect(0, Math.round(s.h * y), s.w, 1, c) }
// A label of another leather, with its words across
const plate = (s, y, h, c, text, lines, edge) => {
  const top = Math.round(s.h * y), high = Math.round(s.h * h)
  s.rect(1, top, s.w - 2, high, c)
  if (edge) for (const v of [top + 1, top + high - 2]) s.rect(1, v, s.w - 2, 1, edge)
  for (const [i, l] of lines.entries()) s.word(l, s.w / 2, top + Math.round(high / 2 - lines.length * 3.5 + i * 7 + 1), text)
}
// A moon with the dark eating into it
const moon = (s, x, y, r, c, dark) => {
  s.oval(x, y, r, r, c)
  s.oval(x + r * 0.43, y - 1, r * 0.86, r * 0.86, dark)
}
// The back of a modern book: what it is about, and a bar code
const blurb = (c, stars) => s => {
  const rnd = random(s.w * 13)
  for (const i of range(0, 11)) for (let x = 10; x < s.w - 12;) {
    const a = 2 + Math.floor(rnd() * 6)
    s.rect(x, 20 + i * 4, Math.min(a, s.w - 12 - x), 1, c)
    x += a + 2
  }
  if (stars) for (const i of range(0, 5)) s.star(14 + i * 7, 12, 3, 5, stars)
  s.bars(s.w - 30, s.h - 22, 22, 13)
}

// ---- What it is bound in. at gives how much lighter or darker the plain colour is, and how high. worn is how much of the edges is rubbed
const SKINS = {
  leather: { rough: 0.48, depth: 0.7, worn: 0.9, at: (x, y) => [(soft(x, y) - 0.5) * 1.6 + (fine(x, y) - 0.5) * 0.7, fine(x, y)] },
  hide: { rough: 0.62, depth: 1.5, worn: 0.5, at: (x, y) => {
    const crack = Math.abs(soft(x, y * 1.4) - 0.5) < 0.044, r = fine(x, y)
    return [(crack ? -0.8 : 0.35) + r - 0.5, crack ? 0.1 : 0.5 + r * 0.3]
  } },
  patches: { rough: 0.7, depth: 1.4, worn: 0.3, at: (x, y) => {
    const u = x + Math.sin(y / 9) * 5, v = y + Math.sin(x / 11) * 6, a = mod(u, 34), b = mod(v, 38), seam = Math.min(a, 33 - a, b, 37 - b), stitch = seam < 4 && (a < 4 || a > 30 ? Math.floor(y) : Math.floor(x)) % 5 === 0
    return [seam < 1 || stitch ? -2 : (mod(Math.floor(u / 34) * 7 + Math.floor(v / 38) * 5, 3) - 1) * 0.7 + (soft(x, y) - 0.5) * 1.4, seam < 1 ? 0 : 0.5 + fine(x, y) * 0.3]
  } },
  cloth: { rough: 0.86, depth: 0.35, worn: 0.7, at: (x, y) => {
    const thread = ((x >> 1) + (y >> 1)) % 2
    return [(thread - 0.5) * 0.32 + (soft(x, y) - 0.5) * 0.7, thread * 0.6 + fine(x, y) * 0.3]
  } },
  marbled: { rough: 0.6, depth: 0.2, worn: 0.2, at: (x, y) => [Math.sin(soft(x, y) * 26) * 1.3, 0.5] },
  wood: { rough: 0.7, depth: 1.2, worn: 0.6, at: (x, y) => {
    const g = Math.sin(x * 0.55 + (soft(x, y * 0.4) - 0.5) * 14)
    return [g * 0.6 + fine(x, y * 0.2) - 0.5, 0.5 + g * 0.2]
  } },
  plate: { rough: 0.4, metal: 0.9, depth: 0.8, worn: 1, at: (x, y) => [(soft(x, y) - 0.5) * 2 + (fine(x, y) - 0.5) * 0.6, 0.5 + (soft(x, y) - 0.5) * 0.4] },
  gloss: { rough: 0.16, depth: 0, worn: 0, printed: true, at: () => [0, 0.5] }, matte: { rough: 0.55, depth: 0, worn: 0, printed: true, at: () => [0, 0.5] },
  worn: { rough: 0.5, depth: 0.2, worn: 1.2, printed: true, tired: true, at: (x, y) => [(soft(x, y) - 0.5) * 0.5, 0.5] },
}
const FOIL = { gold: new Set([a1, a2, a3, a4]), silver: new Set([g3, g4, g5, g6]) }, NONE = new Set()

const DESIGNS = {}
// foil is gold or silver where those colours are metal, glow the colour that gives light, and band the threads of the headband
const cover = (key, look, front, spine, rear) => { DESIGNS[key] = { band: [r2, white], ...look, front, spine, rear } }
const gold = { foil: 'gold' }, silver = { foil: 'silver' }

// ---- Magic
cover('grimoire_bone', { ...silver, band: [ink, g3] }, s => {
  s.frame(7, g3)
  s.frame(10, g2)
  ringed(s, s.m, 58, 32, g3, 7)
  s.star(s.m, 58, 24, 7, g2, { skip: 3 })
  skull(s, s.m, 55, 13, n5, ink)
  runes(s, s.m - 24, 104, 7, g4, 3)
}, s => {
  skull(s, s.w / 2, s.h * 0.5 - 2, 9, n5, ink)
  for (const y of [0.28, 0.72]) s.star(s.w / 2, s.h * y, 9, 5, g4)
  for (const y of [5, s.h - 11]) runes(s, s.w / 2 - 12, y, 4, g3, y)
}, s => s.star(s.m, 60, 24, 7, g2, { skip: 3 }))
cover('grimoire_stitched', { band: [ink, n4] }, s => {
  s.oval(s.m, 58, 26, 18, n3)
  eye(s, s.m, 58, 15, ink, r2, ink)
  for (const i of range(0, 16)) {
    const u = Math.cos((i / 16) * TAU), v = Math.sin((i / 16) * TAU)
    s.line(s.m + u * 24, 58 + v * 16, s.m + u * 29, 58 + v * 21, ink)
  }
  s.path([[s.m - 24, 100], [s.m - 12, 104], [s.m, 102], [s.m + 12, 105], [s.m + 24, 100]], ink)
  for (const i of range(0, 9)) s.line(s.m - 24 + i * 6, 97, s.m - 23 + i * 6, 107, ink, 0.5)
}, s => {
  for (const i of range(0, 13)) {
    s.line(s.w / 2 - 5, 8 + i * 9, s.w / 2 + 5, 13 + i * 9, ink, 0.8)
    s.line(s.w / 2 + 5, 8 + i * 9, s.w / 2 - 5, 13 + i * 9, n4, 0.6)
  }
})
cover('tome_ember', { ...gold, glow: a3, band: [r2, a3] }, s => {
  s.frame(6, a2, 2)
  s.scrolls(11, 10, a2)
  ringed(s, s.m, 63, 34, a2, 4)
  s.rays(s.m, 63, 14, 25, 16, a2)
  flame(s, s.m, 22, 8, [a1, a3, a4])
  runes(s, s.m - 24, 108, 7, r4, 12)
}, s => {
  s.star(s.w / 2, s.h * 0.5, 9, 5, a3)
  for (const y of [0.28, 0.74]) flame(s, s.w / 2, s.h * y, 7, [a1, a3, a4])
  rules(s, [0.06, 0.94], a3)
})
cover('tome_frost', { ...silver, glow: b5, band: [b3, white] }, s => {
  s.frame(6, g4)
  s.frame(9, g3)
  flake(s, s.m, 63, 34, g5)
  s.circle(s.m, 63, 37, g4)
  for (const x of [18, s.w - 19]) for (const y of [20, 107]) flake(s, x, y, 7, b5)
}, s => {
  for (const y of [0.27, 0.5, 0.73]) flake(s, s.w / 2, s.h * y, 9, y === 0.5 ? b5 : g5)
  rules(s, [0.05, 0.08, 0.92, 0.95], g4)
})
cover('tome_arcane', { ...gold, glow: p4, band: [p3, a3] }, s => {
  s.frame(7, a3)
  ringed(s, s.m, 63, 36, a3, 9)
  s.star(s.m, 63, 27, 7, p4, { skip: 3 })
  for (const y of [15, 112]) moon(s, s.m, y, 7, a3, p1)
  for (const k of [-1, 1]) for (const y of [20, 106]) s.star(s.m + k * 30, y, 5, 4, a4, { skip: 1 })
}, s => {
  eye(s, s.w / 2, s.h * 0.5, 7, a3, p4, ink)
  for (const y of [0.27, 0.73]) moon(s, s.w / 2 - 1, s.h * y, 7, a3, p1)
  rules(s, [0.06, 0.94], a3)
})
cover('tome_grove', { ...gold, band: [gr3, a3] }, s => {
  s.frame(7, a2)
  for (const k of [-1, 1]) {
    s.line(s.m + k * 34, 10, s.m + k * 34, 116, a2)
    for (const i of range(0, 9)) s.leafy(s.m + k * 34, 16 + i * 12, i % 2 ? 1 : -1, 4, a3)
  }
  s.circle(s.m, 63, 27, a3)
  tree(s, s.m, 60, 27, a3)
}, s => {
  tree(s, s.w / 2, s.h * 0.49, 12, a3)
  for (const y of [0.25, 0.75]) for (const k of [-1, 1]) for (const i of [0, 7]) s.leafy(s.w / 2, s.h * y + i, k, 4, i ? a2 : a3)
})
// Folds of paper with the cords that hold them, on an open back
const folds = (thread, at) => s => {
  for (const x of range(0, s.w)) s.rect(x, 0, 1, s.h, x % 5 === 0 ? n3 : x % 5 === 1 ? n4 : n5)
  for (const y of at) {
    s.rect(0, s.h * y, s.w, 2, thread)
    for (const x of range(0, s.w)) if (x % 5 === 0) s.rect(x, s.h * y - 2, 1, 6, thread)
  }
}
cover('witch_herbal', {}, s => {
  s.oval(s.m, 62, 28, 40, n4)
  fern(s, s.m - 8, 62, 30, gr1)
  bloom(s, s.m + 11, 44, 8, p2, a3)
  s.line(s.m + 11, 50, s.m + 4, 90, gr2)
  s.title(['HERBS'], 108, n4, small)
}, folds(gr1, [0.08, 0.28, 0.48, 0.68, 0.88]))
cover('potions', { ...gold, band: [t3, a3] }, s => {
  s.frame(5, a3)
  s.scrolls(8, 9, a3)
  s.title(['BREWS &'], 17, a3, small)
  flask(s, s.m, 66, 24, a4, gr3)
  s.title(['POTIONS'], 104, a3, small)
}, s => {
  down(s, 'POTIONS', 0.38, a3)
  flask(s, s.w / 2, s.h * 0.82, 6, a3, gr3)
  rules(s, [0.06, 0.08, 0.64, 0.93, 0.95], a3)
})
cover('rune_boards', { glow: t3 }, s => {
  s.frame(6, n1, 2)
  s.oval(s.m, 62, 26, 36, n1)
  runes(s, s.m - 5, 35, 3, t3, 21, 15, true)
  for (const k of [-1, 1]) runes(s, s.m + k * 33 - 2, 20, 9, n1, 30 + k, 6, true)
}, folds(r1, [0.1, 0.3, 0.5, 0.7, 0.9]))
cover('star_almanac', { ...gold, band: [b3, a3] }, s => {
  const rnd = random(41), spots = range(0, 9).map(() => [12 + rnd() * (s.w - 24), 14 + rnd() * 92])
  s.frame(5, a3)
  globe(s, s.m, 60, 30, a3)
  s.rays(s.m, 60, 32, 39, 24, a3)
  s.path(spots.slice(0, 5), b4, 0.5)
  for (const [x, y] of spots) s.star(x, y, 2, 4, a4)
  s.title(['ALMANAC'], 108, a3, small)
}, s => {
  s.rays(s.w / 2, s.h * 0.5, 3, 9, 12, a3)
  for (const y of [0.28, 0.72]) moon(s, s.w / 2, s.h * y, 5, a4, b1)
  rules(s, [0.05, 0.95], a3)
})

// ---- And what everyone else reads there
cover('bestiary', gold, s => {
  s.frame(7, a3, 2)
  s.frame(11, a2)
  dragon(s, s.m, 56, 30, a3, ink)
  s.title(['BEASTS'], 98, a3, small)
}, s => {
  dragon(s, s.w / 2, s.h * 0.5, 11, a3, ink)
  plate(s, 0.21, 0.13, ink, a3, ['BEAST'], a3)
  rules(s, [0.06, 0.94], a3)
})
cover('chronicle_kings', { ...gold, band: [b3, a3] }, s => {
  s.frame(6, a3, 2)
  s.scrolls(11, 11, a3)
  crown(s, s.m, 48, 22, a3, r2)
  s.title(['THE', 'KINGS'], 78, a3, { step: 12, small: true })
}, s => {
  for (const y of [0.25, 0.75]) crown(s, s.w / 2, s.h * y, 9, a3, r2)
  plate(s, 0.35, 0.13, r1, a4, ['KINGS'], a3)
  plate(s, 0.52, 0.13, ink, a4, ['II'], a3)
  rules(s, [0.05, 0.07, 0.93, 0.95], a3)
})
cover('scripture_sun', { ...gold, band: [a3, r2] }, s => {
  s.frame(6, a3, 2)
  s.scrolls(10, 9, a2)
  sun(s, s.m, 62, 13)
}, s => {
  for (const y of [0.27, 0.5, 0.73]) {
    s.oval(s.w / 2, s.h * y, 4, 4, a3)
    s.rays(s.w / 2, s.h * y, 5, 10, 16, a2)
  }
  rules(s, [0.06, 0.94], a3)
})
cover('ironbound', { ...gold, band: [a2, ink] }, s => {
  for (const [d, c] of [[8, g1], [14, a2], [20, g1]]) s.poly([[s.m, 20 + d], [s.w - 12 - d * 0.7, 62], [s.m, 106 - d], [12 + d * 0.7, 62]], c)
  s.frame(4, g1, 2)
  // A hammer
  s.rect(s.m - 2, 44, 5, 36, a3)
  s.rect(s.m - 10, 44, 21, 12, a3)
}, s => {
  for (const y of [0.29, 0.5, 0.71]) for (const [d, c] of [[0, a2], [4, g1]]) s.poly([[s.w / 2, s.h * y - 11 + d], [s.w - 3 - d, s.h * y], [s.w / 2, s.h * y + 11 - d], [2 + d, s.h * y]], c)
})
cover('leaf_verse', gold, s => {
  for (const k of [-1, 1]) s.path(range(0, 30).map(i => [s.m + k * Math.sin(i / 6) * 13, 22 + i * 2.8]), a1)
  for (const i of range(0, 10)) s.leafy(s.m + Math.sin(i * 0.9) * 10, 24 + i * 8, i % 2 ? 1 : -1, 5, a1)
  s.star(s.m, 14, 5, 8, a1, { skip: 3 })
}, s => {
  s.path(range(0, 40).map(i => [s.w / 2 + Math.sin(i / 4) * 3, 12 + i * 2.6]), a1)
  for (const i of range(0, 8)) s.leafy(s.w / 2, 18 + i * 13, i % 2 ? 1 : -1, 2, a1)
})
cover('bard_songs', gold, s => {
  s.frame(5, a3)
  harp(s, s.m, 54, 25, a3)
  s.title(['SONGS'], 98, a3)
}, s => {
  harp(s, s.w / 2, s.h * 0.18, 7, a3)
  down(s, 'SONGS', 0.56, a3, { big: true })
  rules(s, [0.05, 0.31, 0.82, 0.95], a3)
})
cover('tavern_ledger', {}, s => {
  s.rect(14, 24, s.w - 28, 26, n5)
  s.frame(4, n1)
  s.title(['THE BOAR'], 28, ink, small)
  s.title(['DEBTS'], 39, r1, small)
  for (const d of [0, 3]) s.circle(s.w - 24 - d, 92 - d, 12, n1, 0.8)
}, folds(ink, [0.12, 0.3, 0.5, 0.7, 0.88]))
cover('traveller_journal', {}, s => {
  s.star(s.m, 56, 18, 8, n3, { skip: 3 })
  for (const r of [5, 20]) s.circle(s.m, 56, r, n3)
  s.title(['N'], 25, n3, small)
}, folds(r2, [0.15, 0.38, 0.62, 0.85]))

// ---- 1850 to 1949. Leather on the spine and the corners, with marbled paper between
const MARBLE = [n1, r1, n3, ink, n4]
for (const [i, letters] of [1, 2, 3, 4].map(n => [n, VOLUMES[`encyclopaedia_${n}`].letters])) {
  const half = way => s => {
    for (const y of range(0, s.h)) for (const x of range(0, s.w)) {
      const u = way > 0 ? x : s.w - 1 - x, line = Math.round(s.w * 0.26), corner = u - s.w + 24 + Math.abs(y - (s.h - 1) / 2) - s.h / 2
      if (u === line || Math.abs(corner) < 0.6) s.set(x, y, a3)
      else if (u > line && corner < 0) s.set(x, y, marbling(x, y, MARBLE))
    }
  }
  cover(`encyclopaedia_${i}`, { ...gold, band: [r2, a3] }, half(1), s => {
    rules(s, [0.03, 0.05, 0.95, 0.97], a3)
    plate(s, 0.205, 0.15, ink, a4, ['ENCYC', 'LOPED'], a3)
    plate(s, 0.43, 0.13, gr1, a4, [letters.replace(' TO ', '-')], a3)
    s.word(['I', 'II', 'III', 'IV'][i - 1], s.w / 2, Math.round(s.h * 0.69), a3, { tall: true })
    s.star(s.w / 2, s.h * 0.89, 5, 8, a3, { skip: 3 })
  }, half(-1))
}
cover('dictionary_great', gold, s => {
  s.frame(6, n1)
  s.frame(9, n1)
  s.title(['THE GREAT', 'DICTIONARY'], 40, n1, { ...small, step: 13 })
  s.star(s.m, 92, 10, 8, n1, { skip: 3 })
}, s => {
  plate(s, 0.2, 0.11, r1, a4, ['GREAT'], a3)
  plate(s, 0.355, 0.12, ink, a4, ['DICTION', 'ARY'], a3)
  s.word('A TO Z', s.w / 2, Math.round(s.h * 0.555), r1, { tall: true })
  s.star(s.w / 2, s.h * 0.75, 8, 8, r1, { skip: 3 })
  s.word('1884', s.w / 2, Math.round(s.h * 0.9), n1)
})
cover('law_reports', gold, s => {
  for (const d of [5, 7]) s.frame(d, n2)
  s.title(['REPORTS'], 48, n1, small)
}, s => {
  plate(s, 0.21, 0.13, r1, a4, ['LAW'], a3)
  plate(s, 0.43, 0.14, ink, a4, ['VOL', '12'], a3)
  rules(s, [0.04, 0.06, 0.94, 0.96], n2)
  s.word('1871', s.w / 2, Math.round(s.h * 0.88), n1)
})
cover('anatomy', { ...silver, band: [g3, r2] }, s => {
  s.frame(5, g4)
  s.title(['ANATOMY'], 13, g5, small)
  skull(s, s.m, 44, 15, g5, ink)
  for (const i of range(0, 7)) for (const k of [-1, 1]) s.path([[s.m, 76 + i * 5], [s.m + k * (14 + i), 74 + i * 5], [s.m + k * (16 + i), 79 + i * 5]], g4)
  s.line(s.m, 66, s.m, 112, g5, 1)
}, s => {
  down(s, 'ANATOMY', 0.38, g5, { big: true })
  skull(s, s.w / 2, s.h * 0.82, 8, g5, ink)
  rules(s, [0.04, 0.06, 0.94, 0.96], g4)
})
cover('botany', { ...gold, band: [gr3, white] }, s => {
  s.frame(5, a3)
  fern(s, s.m - 12, 72, 38, a3)
  fern(s, s.m + 16, 80, 28, a2)
  s.rect(14, 12, s.w - 28, 13, gr1)
  s.title(['BOTANY'], 15, a3, small)
}, s => {
  down(s, 'BOTANY', 0.28, a3, { big: true })
  fern(s, s.w / 2, s.h * 0.73, 14, a3)
  rules(s, [0.04, 0.06, 0.94, 0.96], a3)
})
cover('atlas_world', { ...gold, band: [b3, white] }, s => {
  s.frame(4, a3, 2)
  s.title(['ATLAS'], 13, a3)
  globe(s, s.m, 68, 33, a3, a2)
  s.title(['OF THE WORLD'], 110, a3, small)
}, s => {
  down(s, 'ATLAS', 0.4, a3)
  rules(s, [0.05, 0.07, 0.93, 0.95], a3)
})
cover('account_ledger', gold, s => {
  s.rect(0, 0, 14, s.h, r1)
  for (const y of range(0, 18)) for (const v of [y, s.h - 1 - y]) s.rect(s.w - 18 + y, v, 18 - y, 1, r1)
  s.rect(20, 26, s.w - 28, 28, n5)
  s.word('ACCOUNTS', (s.w + 12) / 2, 31, ink)
  s.word('1912', (s.w + 12) / 2, 42, r1, { tall: true })
}, s => {
  s.rect(0, 0, s.w, s.h, r1)
  down(s, 'ACCOUNTS', 0.42, a3)
  rules(s, [0.06, 0.08, 0.68, 0.92, 0.94], a3)
}, s => s.rect(s.w - 14, 0, 14, s.h, r1))
cover('gothic_novel', { ...gold, band: [gr3, a3] }, s => {
  s.frame(4, a3)
  s.frame(6, a2)
  s.scrolls(8, 11, a3)
  s.circle(s.m, 56, 21, a3)
  // A window with a pointed arch
  s.poly([[s.m - 12, 70], [s.m - 12, 50], [s.m, 37], [s.m + 12, 50], [s.m + 12, 70]], a3)
  for (const [x, y, h] of [[-8, 52, 16], [-1, 46, 22], [6, 52, 16]]) s.rect(s.m + x, y, 3, h, gr1)
  s.title(['RAVENMOOR'], 88, a3, small)
}, s => {
  down(s, 'RAVENMOOR', 0.39, a3)
  s.star(s.w / 2, s.h * 0.82, 6, 8, a3, { skip: 3 })
  rules(s, [0.04, 0.06, 0.7, 0.94, 0.96], a3)
})
cover('sea_adventure', { ...gold, band: [b4, white] }, s => {
  s.frame(4, ink)
  s.oval(s.m, 54, 30, 30, a3)
  ship(s, s.m, 56, 20, ink, n5)
  s.title(['SALT &', 'STORM'], 94, a4, { ...small, step: 11 })
}, s => {
  down(s, 'SALT & STORM', 0.4, a4)
  ship(s, s.w / 2, s.h * 0.86, 6, ink, a4)
  rules(s, [0.04, 0.06, 0.95], ink)
})
cover('garden_romance', { ...gold, band: [k1, white] }, s => {
  for (const k of [-1, 1]) {
    s.path(range(0, 34).map(i => [s.m + k * (30 - Math.sin(i / 5) * 5), 118 - i * 3.1]), gr1)
    for (const i of range(0, 5)) {
      bloom(s, s.m + k * (30 - Math.sin(i * 1.3) * 5), 20 + i * 21, 6, white, a3)
      s.leafy(s.m + k * 27, 31 + i * 21, -k, 3, gr1)
    }
  }
  s.title(['ROSE', 'GARDEN'], 50, r1, small)
  bloom(s, s.m, 82, 8, r2, a3)
}, s => {
  bloom(s, s.w / 2, 11, 5, white, a3)
  down(s, 'ROSE GARDEN', 0.5, r1)
  bloom(s, s.w / 2, s.h - 12, 5, r2, a3)
})
cover('fairy_tales', { ...gold, band: [p3, a3] }, s => {
  s.frame(4, a3, 2)
  s.oval(s.m + 18, 32, 9, 9, a4)
  castle(s, s.m, 60, 27, a3, p1)
  s.title(['FAIRY', 'TALES'], 90, a4, { step: 13 })
  for (const [x, y] of [[16, 20], [28, 14], [20, 42], [s.w - 18, 52]]) s.star(x, y, 3, 4, a4)
}, s => {
  down(s, 'FAIRY TALES', 0.4, a4)
  castle(s, s.w / 2, s.h * 0.85, 9, a3, p1)
  rules(s, [0.05, 0.95], a3)
})
cover('poems_slim', { ...gold, band: [gr2, white] }, s => {
  s.frame(7, gr1)
  s.title(['POEMS'], 34, gr1)
  for (const k of [-1, 1]) s.leafy(s.m, 70, k, 6, gr1)
  s.word('1921', s.m, 104, gr1)
}, s => down(s, 'POEMS', 0.4, gr1))
cover('hymnal', { ...gold, band: [r2, r3] }, s => {
  s.frame(5, a1)
  s.rect(s.m - 2, 30, 5, 44, a3)
  s.rect(s.m - 13, 42, 27, 5, a3)
  s.title(['HYMNS'], 94, a3)
}, s => {
  s.rect(s.w / 2 - 2, s.h * 0.1, 4, 24, a3)
  s.rect(s.w / 2 - 8, s.h * 0.15, 16, 4, a3)
  down(s, 'HYMNS', 0.62, a3, { big: true })
})
cover('school_arithmetic', { band: [white, ink] }, s => {
  for (const d of [5, 7]) s.frame(d, ink)
  s.title(['NEW SCHOOL', 'ARITHMETIC'], 16, ink, { ...small, step: 12 })
  s.title(['2 & 2'], 62, ink)
  s.title(['BOOK III'], 106, ink, small)
}, s => down(s, 'ARITHMETIC III', 0.5, ink))
cover('household_cookery', { ...gold, band: [white, r2] }, s => {
  s.frame(4, ink)
  s.title(['HOUSEHOLD', 'COOKERY'], 14, ink, { ...small, step: 11 })
  // A pot on three legs
  s.oval(s.m, 78, 25, 17, ink)
  s.oval(s.m, 62, 25, 6, ink)
  s.oval(s.m, 61, 20, 4, r1)
  for (const k of [-1, 1]) s.circle(s.m + k * 28, 72, 5, ink, 1.2)
  for (const k of [-16, 12]) s.rect(s.m + k, 92, 4, 8, ink)
  s.word('1001 DISHES', s.m, 110, ink)
}, s => {
  plate(s, 0.08, 0.14, ink, a4, ['HOUSE', 'HOLD'], a3)
  down(s, 'COOKERY', 0.57, ink, { big: true })
  rules(s, [0.04, 0.92, 0.95], ink)
})
cover('wireless_handbook', { band: [ink, white] }, s => {
  s.title(['WIRELESS', 'FOR ALL'], 12, ink, { ...small, step: 11 })
  for (const r of [14, 22, 30]) for (const i of range(0, 90)) s.oval(s.m + Math.cos((i / 89) * Math.PI) * r, 70 - Math.sin((i / 89) * Math.PI) * r, 1, 1, r2)
  for (const k of [-1, 1]) s.line(s.m, 68, s.m + k * 12, 110, ink, 1)
  for (const i of range(1, 5)) s.line(s.m - i * 2.6, 68 + i * 9, s.m + i * 2.6, 68 + i * 9, ink)
  s.rect(6, 110, s.w - 12, 2, ink)
}, s => down(s, 'WIRELESS FOR ALL', 0.5, ink))
cover('detective_1934', { band: [ink, white] }, s => {
  s.poly([[0, 0], [s.w, 0], [s.w, 30], [0, 42]], ink)
  s.title(['THE BLUE', 'LAMP'], 7, a4, { ...small, step: 11 })
  // Someone in a hat, with a torch
  s.poly([[s.m - 14, 128], [s.m - 18, 78], [s.m - 9, 69], [s.m + 10, 69], [s.m + 18, 78], [s.m + 14, 128]], ink)
  s.oval(s.m, 60, 8, 9, ink)
  s.rect(s.m - 16, 54, 33, 3, ink)
  s.rect(s.m - 8, 44, 17, 11, ink)
  s.rect(s.m - 8, 51, 17, 2, r2)
  s.poly([[s.m + 18, 86], [s.w, 70], [s.w, 112]], white)
}, s => {
  s.rect(0, 0, s.w, 34, ink)
  s.word('BLUE', s.w / 2, 9, a4)
  s.word('LAMP', s.w / 2, 18, a4)
  down(s, 'A MYSTERY', 0.56, ink)
  s.rect(0, 108, s.w, 10, r2)
})
cover('bird_guide', { band: [gr2, white] }, s => {
  s.rect(0, 0, s.w, 26, gr1)
  s.title(['BIRDS'], 8, white)
  bird(s, s.m - 2, 66, 16, [a1, r3, n1])
  s.line(8, 85, s.w - 8, 89, n1, 1.4)
  for (const i of range(0, 5)) s.leafy(16 + i * 14, 92 + (i % 2) * 4, i % 2 ? 1 : -1, 4, gr2)
  s.word('A POCKET GUIDE', s.m, 112, gr1)
}, s => {
  s.rect(0, 0, s.w, 26, gr1)
  bird(s, s.w / 2 - 1, 44, 5, [a1, r3, n1])
  down(s, 'BIRDS', 0.68, gr1, { big: true })
})
cover('pocket_mystery', {}, s => {
  s.title(['MYSTERY'], 10, n5, small)
  s.rect(0, 30, s.w, 44, n5)
  s.oval(s.m, 52, s.w * 0.42, 18, t1)
  s.title(['THE LAST', 'TRAM'], 43, n5, { ...small, step: 10 })
  s.rect(s.m - 20, 86, 40, 16, t1)
  for (const i of range(0, 5)) s.rect(s.m - 17 + i * 7, 89, 5, 5, a4)
  s.word('1946', s.m, 112, n5)
}, s => {
  s.rect(0, s.h * 0.24, s.w, s.h * 0.42, n5)
  down(s, 'LAST TRAM', 0.45, t1)
})

// ---- Now
cover('thriller', {}, s => {
  s.fade(0, 40, s.w, 88, [ink, g1, r1, r2])
  s.stroke('ZERO', s.m, 12, { w: 11, h: 20, t: 2, fill: r2 })
  s.stroke('HOUR', s.m, 42, { w: 11, h: 20, t: 2, fill: white })
  town(s, 116, ink, a3, 5, 34)
  s.rect(0, 114, s.w, 14, ink)
  s.word('K. STROUD', s.m, 118, white)
}, s => {
  s.rect(0, 0, s.w, 20, r2)
  down(s, 'ZERO HOUR', 0.56, white, { big: true })
}, blurb(g3, a3))
cover('romance_beach', {}, s => {
  s.fade(0, 0, s.w, 78, [k1, k2, a4, n5])
  s.oval(s.m, 70, 13, 13, white)
  s.fade(0, 78, s.w, 24, [t2, t3, t4])
  s.fade(0, 102, s.w, 26, [n5, n4])
  palm(s, 22, 60, 17, n1, gr1)
  s.title(['ONE MORE', 'SUMMER'], 14, white, { ...small, shadow: k1 })
}, s => {
  down(s, 'ONE MORE SUMMER', 0.45, white, { shadow: k1 })
  s.oval(s.w / 2, s.h - 12, 5, 5, a4)
}, blurb(white))
const stars = (s, n, seed) => {
  const rnd = random(seed)
  for (const _ of range(0, n)) s.set(Math.floor(rnd() * s.w), Math.floor(rnd() * s.h), [white, b5, p4][Math.floor(rnd() * 3)])
}
cover('space_opera', {}, s => {
  s.fade(0, 0, s.w, s.h, [ink, ink, p1, p2])
  stars(s, 60, 77)
  planet(s, s.m + 8, 70, 20, [b1, t2, t3], a4)
  s.poly([[8, 112], [40, 100], [52, 102], [44, 108], [20, 116]], g5)
  s.rect(3, 112, 9, 3, a3)
  s.stroke('ORBIT', s.m, 12, { w: 9, h: 15, t: 1.4, fill: a4, edge: r1, o: 1 })
}, s => {
  s.fade(0, 0, s.w, s.h, [ink, p1, p2])
  stars(s, 20, 9)
  planet(s, s.w / 2, 18, 7, [b1, t2, t3], a4)
  down(s, 'ORBIT', 0.6, a4, { big: true })
}, blurb(p4))
cover('horror', {}, s => {
  s.fade(0, 0, s.w, s.h, [ink, ink, r1])
  s.oval(s.m, 46, 22, 22, n5)
  s.poly([[s.m - 34, 128], [s.m - 26, 84], [s.m - 8, 84], [s.m - 8, 66], [s.m, 56], [s.m + 8, 66], [s.m + 8, 84], [s.m + 30, 84], [s.m + 36, 128]], ink)
  s.rect(s.m - 2, 74, 4, 6, a3)
  s.stroke('GNAW', s.m, 98, { w: 11, h: 16, t: 1.8, fill: r3 })
  for (const [x, l] of [[0.22, 6], [0.4, 9], [0.62, 5], [0.8, 8]]) s.rect(s.w * x, 114, 1, l, r3)
}, s => {
  down(s, 'GNAW', 0.36, r3, { big: true })
  skull(s, s.w / 2, s.h * 0.8, 8, n5, ink)
}, blurb(r3))
cover('dragon_saga', { ...gold, band: [gr3, white] }, s => {
  s.fade(0, 0, s.w, s.h, [ink, gr1, gr1, ink])
  s.circle(s.m, 70, 33, a2, 1)
  dragon(s, s.m + 1, 70, 26, a3, ink)
  s.title(['EMBER &', 'CROWN'], 10, a4, { ...small, shadow: ink })
  s.word('BOOK THREE', s.m, 114, a3)
}, s => {
  s.fade(0, 0, s.w, s.h, [ink, gr1, ink])
  dragon(s, s.w / 2, 20, 12, a3, ink)
  down(s, 'EMBER & CROWN', 0.59, a4)
  s.word('3', s.w / 2, s.h - 10, a3)
}, blurb(gr3))
cover('literary_shapes', { band: [r2, white] }, s => {
  s.oval(s.m - 14, 80, 26, 26, r3)
  s.poly([[s.m - 6, 44], [s.w - 8, 44], [s.w - 8, 92], [s.m + 12, 92]], b2)
  s.oval(s.m + 18, 104, 12, 12, a3)
  s.title(['A QUIET', 'GEOMETRY'], 10, ink, { ...small, step: 12 })
}, s => {
  down(s, 'QUIET GEOMETRY', 0.4, ink)
  s.oval(s.w / 2, s.h - 20, 6, 6, r3)
  s.rect(s.w / 2 - 6, s.h - 11, 12, 5, b2)
}, blurb(g3))
cover('crime_house', { band: [ink, white] }, s => {
  s.fade(0, 0, s.w, s.h, [b1, b2, b1, ink])
  s.poly([[20, 100], [20, 70], [14, 70], [s.m, 46], [s.w - 14, 70], [s.w - 20, 70], [s.w - 20, 100]], ink)
  s.rect(0, 100, s.w, 28, ink)
  s.poly([[s.m + 6, 100], [s.m + 18, 100], [s.m + 34, 128], [s.m, 128]], a1)
  s.rect(s.m + 6, 76, 11, 12, a4)
  s.rect(s.m + 11, 76, 1, 12, ink)
  s.title(['SHE LEFT', 'A LIGHT ON'], 12, white, { ...small, step: 12 })
}, s => {
  down(s, 'SHE LEFT A LIGHT ON', 0.45, white)
  s.rect(s.w / 2 - 4, s.h - 18, 8, 10, a4)
}, blurb(b5, a3))
cover('classic_pocket', {}, s => {
  s.fade(0, 0, s.w, 76, [a4, n4, a1, n1])
  s.oval(s.w * 0.7, 30, 8, 8, n5)
  s.poly([[0, 76], [0, 60], [22, 50], [46, 62], [70, 54], [s.w, 64], [s.w, 76]], gr1)
  s.rect(0, 76, s.w, 4, n5)
  s.title(['THE MILL', 'ROAD'], 88, n5, { ...small, step: 11 })
  s.word('CLASSICS', s.m, 116, a3)
}, s => {
  down(s, 'THE MILL ROAD', 0.5, n5)
  for (const y of [12, s.h - 15]) s.rect(0, y, s.w, 3, n5)
}, blurb(g3))
cover('manga', {}, s => {
  s.rays(s.m, 76, 24, 90, 40, k2, 1)
  s.poly([[s.m - 22, 128], [s.m - 14, 98], [s.m + 14, 98], [s.m + 22, 128]], r2)
  s.oval(s.m, 78, 19, 20, n5)
  s.poly([[s.m - 22, 82], [s.m - 26, 52], [s.m - 14, 58], [s.m - 10, 42], [s.m, 54], [s.m + 10, 40], [s.m + 14, 56], [s.m + 28, 48], [s.m + 22, 82], [s.m + 17, 68], [s.m, 70], [s.m - 16, 68]], b2)
  for (const k of [-1, 1]) {
    s.oval(s.m + k * 8, 82, 4, 5, ink)
    s.oval(s.m + k * 8 - 1, 80, 1.5, 1.5, white)
  }
  s.line(s.m - 3, 92, s.m + 3, 92, r1)
  s.stroke('KAZE', s.m, 8, { w: 10, h: 15, t: 2, fill: r2, edge: ink, o: 1.4 })
  s.word('7', s.w - 8, 116, ink, { tall: true })
}, s => {
  s.rect(0, 0, s.w, 20, r2)
  s.word('7', s.w / 2, 7, white, { tall: true })
  down(s, 'KAZE', 0.5, ink, { big: true })
  s.oval(s.w / 2, s.h - 14, 5, 5, b2)
}, blurb(g3))
cover('maths_textbook', { band: [b3, white] }, s => {
  for (const i of range(0, 9)) for (const j of range(0, 7)) s.rect(i * 12, 46 + j * 12, 11, 11, [b3, b2, b4, t3][(i * 3 + j * 5) % 4])
  s.rect(0, 88, s.w, 1, white)
  s.path(range(0, s.w).map(x => [x, 88 - Math.sin(x / 13) * 24]), a4, 1.4)
  s.title(['PURE', 'MATHS'], 8, white, { step: 16 })
}, s => {
  s.rect(0, 0, s.w, 18, a3)
  s.word('2', s.w / 2, 6, b1, { tall: true })
  down(s, 'PURE MATHS', 0.57, white, { big: true })
}, blurb(b5))
cover('biology_textbook', { band: [gr3, white] }, s => {
  s.oval(s.m, 80, 38, 34, gr3)
  s.oval(s.m, 80, 35, 31, gr4)
  s.ball(s.m + 8, 76, 12, 11, [p1, p2, p3])
  for (const [x, y] of [[-20, -8], [-16, 12], [4, 20], [22, 12], [-4, -20]]) for (const [a, b, c] of [[6, 3.4, gr1], [4, 1.8, gr3]]) s.oval(s.m + x, 80 + y, a, b, c)
  s.title(['BIOLOGY'], 12, white, { shadow: gr1 })
  s.word('FOURTH EDITION', s.m, 30, gr4)
}, s => {
  s.rect(0, 12, s.w, 5, gr4)
  down(s, 'BIOLOGY', 0.48, white, { big: true })
  s.ball(s.w / 2, s.h - 14, 7, 7, [p1, p2, p3])
}, blurb(gr4))
cover('chemistry_revision', {}, s => {
  s.poly([[0, 70], [s.w, 44], [s.w, 128], [0, 128]], r2)
  atom(s, s.m, 86, 28, white, a4)
  s.title(['CHEMISTRY'], 12, r1, small)
  s.title(['REVISION'], 24, r1, small)
  s.oval(s.w - 18, 110, 13, 13, white)
  s.word('GCSE', s.w - 17, 108, r1)
}, s => down(s, 'CHEMISTRY', 0.4, r1))
cover('software_systems', {}, s => {
  const at = [[20, 58], [50, 46], [78, 60], [34, 84], [66, 90], [86, 102]].map(([x, y]) => [(x * s.w) / 98, y])
  s.rect(0, 0, s.w, 5, t2)
  for (const [a, b] of [[0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4], [4, 5], [3, 4]]) s.line(...at[a], ...at[b], g3, 0.7)
  for (const [i, [x, y]] of at.entries()) s.oval(x, y, i === 1 ? 7 : 5, i === 1 ? 7 : 5, i === 1 ? t2 : g1)
  s.title(['DISTRIBUTED', 'SYSTEMS'], 14, ink, { ...small, step: 11 })
  s.word('IN PRACTICE', s.m, 116, t1)
}, s => {
  s.rect(0, 0, s.w, 16, t2)
  down(s, 'DISTRIBUTED SYSTEMS', 0.55, ink)
}, blurb(g3))
cover('clinical_medicine', { band: [b3, white] }, s => {
  s.rect(0, 0, s.w, 44, b1)
  s.title(['CLINICAL', 'MEDICINE'], 12, white, { ...small, step: 13 })
  s.rect(0, 44, s.w, 3, r2)
  s.path([[0, 84], [24, 84], [30, 78], [35, 84], [40, 84], [44, 58], [50, 106], [55, 84], [64, 84], [70, 79], [76, 84], [s.w, 84]], r2, 1.2)
  s.word('12TH EDITION', s.m, 114, b1)
}, s => {
  s.rect(0, 0, s.w, s.h * 0.7, b1)
  down(s, 'MEDICINE', 0.35, white, { big: true })
  s.rect(0, s.h * 0.7, s.w, 3, r2)
  s.rect(s.w / 2 - 2, s.h * 0.8, 5, 17, r2)
  s.rect(s.w / 2 - 8, s.h * 0.8 + 6, 17, 5, r2)
}, blurb(g3))
// A pair of scales
const scales = (s, x, y, r, c) => {
  s.line(x, y, x, y + r * 1.5, c, r > 12 ? 1 : 0.6)
  s.line(x - r, y + r * 0.2, x + r, y + r * 0.2, c, r > 12 ? 1 : 0.6)
  for (const k of [-1, 1]) {
    for (const d of [-1, 1]) s.line(x + k * r, y + r * 0.2, x + k * r + d * r * 0.36, y + r * 0.95, c, 0.5)
    s.oval(x + k * r, y + r * 0.95, r * 0.4, r * 0.26, (u, v) => (v >= 0 ? c : null))
  }
  s.rect(x - r * 0.4, y + r * 1.5, r * 0.85, 2, c)
}
cover('contract_law', {}, s => {
  s.title(['CONTRACT', 'LAW'], 18, white, { ...small, step: 12 })
  s.rect(12, 46, s.w - 24, 1, a3)
  scales(s, s.m, 60, 22, a3)
  s.word('TEXT AND CASES', s.m, 112, g5)
}, s => {
  scales(s, s.w / 2, 8, 8, a3)
  down(s, 'CONTRACT LAW', 0.57, white)
  rules(s, [0.22, 0.9, 0.92], a3)
}, blurb(g4))
cover('think_bigger', { band: [ink, white] }, s => {
  s.stroke('THINK', s.m, 14, { w: 9, h: 18, t: 1.8, fill: ink })
  s.stroke('BIGGER', s.m, 42, { w: 8, h: 24, t: 1.8, fill: r2 })
  s.poly([[s.m - 22, 112], [s.m + 12, 92], [s.m + 6, 86], [s.m + 26, 82], [s.m + 24, 102], [s.m + 18, 96], [s.m - 14, 118]], ink)
}, s => down(s, 'THINK BIGGER', 0.5, ink, { big: true }), blurb(a1, r2))
cover('kitchen_table', { band: [gr2, white] }, s => {
  s.oval(s.m, 80, 37, 35, g4)
  s.oval(s.m, 79, 36, 34, b6)
  s.oval(s.m, 79, 27, 25, white)
  for (const [x, y, r] of [[-8, 2, 10], [10, -6, 9], [6, 12, 8]]) {
    s.ball(s.m + x, 78 + y, r, r, [r1, r2, r3])
    s.star(s.m + x, 78 + y, 3, 5, gr2)
  }
  for (const [x, y] of [[-14, -10], [-2, 16], [15, 4]]) s.leafy(s.m + x, 78 + y, 1, 5, gr2)
  s.title(['KITCHEN', 'TABLE'], 9, r2, { ...small, step: 11 })
}, s => {
  down(s, 'KITCHEN TABLE', 0.42, r2)
  s.ball(s.w / 2, s.h - 16, 6, 6, [r1, r2, r3])
}, blurb(g3))
cover('city_guide', {}, s => {
  s.fade(0, 26, s.w, 74, [b3, b4, b6])
  town(s, 100, b1, a4, 9, 30)
  s.poly([[s.m - 9, 100], [s.m - 2, 44], [s.m + 2, 44], [s.m + 9, 100]], g1)
  s.rect(0, 98, s.w, 30, a2)
  s.title(['HARBOUR', 'CITY'], 103, white, { ...small, step: 11 })
  s.title(['GUIDE'], 8, white)
}, s => {
  s.rect(0, 0, s.w, 24, b1)
  down(s, 'HARBOUR CITY', 0.6, white)
}, blurb(white))
cover('photograph_album', { ...gold, band: [g4, white] }, s => {
  for (const d of [9, 11]) s.frame(d, a2)
  s.title(['OUR', 'ALBUM'], 44, a2, { step: 16 })
}, s => {
  down(s, 'ALBUM', 0.5, a2, { big: true })
  rules(s, [0.08, 0.1, 0.9, 0.92], a2)
})
cover('bear_picture_book', {}, s => {
  s.fade(0, 0, s.w, 80, [b3, b4, b5])
  s.oval(s.w - 20, 24, 11, 11, a4)
  s.oval(s.m, 136, 90, 46, gr3)
  bear(s, s.m, 60, 20, [n1, n2, n4])
  for (const [x, y] of [[20, 98], [s.w - 22, 102], [34, 112]]) bloom(s, x, y, 5, white, a3)
  s.title(['BEAR FINDS A FRIEND'], 10, white, { ...small, shadow: b1 })
}, s => down(s, 'BEAR FINDS A FRIEND', 0.5, b1), s => {
  s.oval(s.m, 136, 90, 46, gr3)
  bear(s, s.m, 76, 10, [n1, n2, n4])
})
cover('modern_art', { band: [r2, white] }, s => {
  for (const [x, y, w, h, c] of [[14, 30, 34, 44, r2], [50, 30, s.w - 64, 18, ink], [50, 50, 20, 24, a3], [72, 50, s.w - 86, 46, b2], [14, 76, 56, 20, g4]]) s.rect(x, y, w, h, c)
  s.title(['MODERN'], 10, ink)
  s.word('A CENTURY OF ART', s.m, 106, ink)
}, s => {
  down(s, 'MODERN', 0.36, ink, { big: true })
  for (const [i, c] of [r2, ink, a3, b2].entries()) s.rect(0, s.h - 34 + i * 7, s.w, 6, c)
}, blurb(g3))
cover('lab_notebook', {}, s => {
  s.rect(18, 24, s.w - 36, 34, white)
  s.word('NAME', 32, 30, g2)
  s.word('LAB', 30, 42, g2)
  for (const y of [36, 48]) s.rect(44, y, s.w - 68, 1, g3)
  s.rect(0, 108, s.w, 4, t2)
})

// ---- From drawings to textures
section('book')
for (const [key, { base, skin, size }] of Object.entries(VOLUMES)) {
  const { foil, glow, band, front, spine, rear } = DESIGNS[key], { rough, metal, depth, at: grain, worn, printed, tired } = SKINS[skin], { high, front: fw, spine: sw } = layout(size), shine = FOIL[foil] ?? NONE, mid = base[1], starts = [0, fw, fw + sw]
  const sides = [[fw, rear], [sw, spine], [fw, front]].map(([w, draw]) => {
    const s = board(w, high)
    draw?.(s)
    return s
  }), own = metal && { metal }
  part(`book_${key}`, [rough, depth, { fit: 'face', size: [W, H], lift: 0, vary: 0.3, ...(glow && { glow: 0.8 }) }], (x, y) => {
    // The patches: plain colour, what is under the cover, and the headband
    if (x >= 248) return [[y < 42 ? mid : y < 86 ? (printed ? white : mid) : band[(y >> 1) % 2]], 0.5, 0.5, y < 42 ? own : undefined]
    const k = starts.findLastIndex(v => x >= v), s = sides[k], u = x - starts[k]
    if (u >= s.w || y >= high) return [[mid], 0.5, 0.5]
    // Edges are rubbed, and corners most of all
    const drawn = s.px[y * s.w + u], [shift, rise] = grain(x, y), across = Math.min(u, s.w - 1 - u), along = Math.min(y, high - 1 - y), tip = k === 1 ? along * 0.6 : Math.min(across, along, Math.hypot(across, along) * 0.6), rub = worn * Math.max(0, 1 - tip / 4) * (0.5 + fine(x * 3, y * 3))
    // A paperback that has been read has creases down its back
    if (tired && k === 1 && [0.3, 0.55, 0.75].some(v => Math.abs(u - s.w * v) < 0.5) && fine(y, x) > 0.42) return [[n5], 0.5, 0.3, { rough: 0.8 }]
    const light = drawn === glow && glow && { glow }
    if (!drawn) return [[dither(base, 1 + shift + rub, x, y)], 0.5, rise, { rough: rough + rub * 0.2, ...own }]
    if (shine.has(drawn)) return [[rub > 0.55 ? mid : drawn], 0.5, Math.max(0, rise - 0.3), { rough: 0.28, metal: rub > 0.55 ? 0 : 0.85, ...light }]
    return [[tired && rub > 0.9 ? n5 : drawn], 0.5, printed ? 0.5 : Math.max(0, rise - 0.15), { rough, ...light }]
  })
}
