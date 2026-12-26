// What is inside the books of volumes.mjs: eight pages for each kind, the edges of all the rest, and the paper stuck to the covers. Kinds are
// shared, so that any book can have any of them. Nobody can read a word of it
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { range, mod, clamp, random, dither } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { TAU, board, soft, fine, eye, skull, dragon, ship, castle, globe, fern, bloom, bird, flask, atom, bear, town, tree, crown, runes, ringed } from './engravings.mjs'

const [t1, , , t4] = ramps.teal
section('pages')

// ---- The edges, a tile whose lines are single leaves
{
  const tabs = [r2, a3, gr2, b2, p2]
  const edge = (name, ramp, { rough = 0.9, metal, rim = 0, at } = {}) => {
    const rnd = random(name.length * 71), tones = range(0, 64).map(() => rnd()), bent = range(0, 64).map(() => rnd() > 0.8)
    part(`book_edge_${name}`, [rough, 0.5, { lift: 0.1, ...(metal && { metal }) }], (x, y) => at?.(x, y, tones) ?? [ramp, clamp((x % 2 ? 0.75 : 0.45) + (tones[x] - 0.5) * 0.5 + (bent[x] ? (fine(x, y) - 0.5) * 0.9 : 0) - (soft(x, y) - 0.4) * rim, 0, 1), x % 2 ? 0.8 : 0.2 + tones[x] * 0.3])
  }
  edge('white', [g4, g5, g6, white])
  edge('cream', [n4, n5, n5, white])
  edge('aged', [n2, n3, n4, n5], { rim: 1.2 })
  edge('deckle', [n1, n3, n4, n5], { rim: 1.8 })
  edge('gilt', [a1, a2, a3, a4], { rough: 0.3, metal: 0.8 })
  edge('red', [r1, r1, r2, r3], { rough: 0.7 })
  edge('marbled', [n5], { rough: 0.6, at: (x, y, tones) => [[[r1, b1, n5, n2, r2][Math.floor(mod(soft(x, y) * 17, 5))]], 0.5, x % 2 ? 0.8 : 0.2 + tones[x] * 0.3] })
  // Coloured tabs to find a letter by
  edge('index', [n3, n4, n5, white], { at: (x, y) => (y % 16 > 4 && x % 32 > 12 && x % 32 < 24 ? [[tabs[Math.floor(y / 16) % 5]], 0.5, 0.1] : null) })
}

// ---- What is stuck to the inside of the covers
{
  const lining = (name, at, rough = 0.85) => part(`book_lining_${name}`, [rough, 0.1, { lift: 0 }], (x, y) => [[at(x, y)], 0.5, 0.5])
  lining('plain', (x, y) => dither([n4, n5, white], 1.1 + (soft(x, y) - 0.5) * 0.8, x, y))
  lining('marbled', (x, y) => [r1, n4, b1, a2, n5, gr1][Math.floor(mod(soft(x, y) * 9 + Math.sin((y / 64) * TAU * 4) * 0.35 + soft(y, x) * 5, 6))], 0.6)
  lining('floral', (x, y) => {
    const u = mod(x + (Math.floor(y / 16) % 2) * 8, 16) - 8, v = mod(y, 16) - 8, d = Math.hypot(u, v), a = Math.atan2(v, u)
    return d < 1.6 ? a3 : d < 3 + Math.cos(a * 5) * 1.6 ? k1 : d > 5 && d < 7 && Math.abs(Math.sin(a * 2)) > 0.9 ? gr2 : n5
  })
  lining('map', (x, y) => {
    const h = soft(x, y)
    return Math.abs(h - 0.5) < 0.018 ? n1 : h > 0.5 ? (fine(x, y) > 0.72 ? n2 : n4) : y % 5 === 0 && fine(x, 1) > 0.5 ? n3 : n5
  })
}

// ---- Pages, four by two on a sheet. They face each other as 2 and 3, 4 and 5, 6 and 7, then 8 and 1, so n is odd on the left
const PW = 64, PH = 96, rnd = random(5150)
const page = (n, text) => {
  // The wider margin is at the spine
  const s = board(PW, PH), l = n % 2 ? 6 : 9, r = PW - (n % 2 ? 9 : 6)
  // Words of any length, on lines that stop short where a paragraph does
  const lines = (y0, y1, { a = l, b = r, gap = 3, c = text, indent = 5, para = 0.14 } = {}) => {
    let fresh = true
    for (let y = y0; y < y1; y += gap) {
      let x = a + (fresh ? indent : 0)
      const stop = rnd() < para ? a + (b - a) * (0.3 + rnd() * 0.5) : b
      while (x < stop - 1) {
        const w = Math.min(1 + Math.floor(rnd() * 6), stop - x)
        s.rect(x, y, w, 1, c)
        x += w + 1 + (rnd() > 0.8 ? 1 : 0)
      }
      fresh = stop < b
    }
  }
  const head = (y, c = text, w = 20) => {
    for (let x = Math.round((l + r - w) / 2); x < (l + r + w) / 2;) {
      const a = 2 + Math.floor(rnd() * 4)
      s.rect(x, y, a, 2, c)
      x += a + 1
    }
  }
  // A large first letter, with the first lines beside it
  const cap = (y, c, back, gap = 3) => {
    s.rect(l, y, 9, 9, back)
    s.word('ABDEHKMNRSTW'[(n * 5) % 12], l + 4.5, y + 2, c)
    lines(y, y + 9, { a: l + 11, indent: 0, gap })
  }
  return Object.assign(s, { l, r, c: (l + r) / 2, lines, head, cap, folio: () => s.rect(n % 2 ? l : r - 3, PH - 6, 3, 1, text) })
}
// stain is how brown it has gone, most of all round its edges
const print = (name, paper, text, draw, { stain = 0, rough = 0.92 } = {}) => {
  const all = range(0, 8).map(n => {
    const s = page(n, text)
    draw(s, n)
    return s
  })
  part(`book_pages_${name}`, [rough, 0, { fit: 'face', size: [PW * 4, PH * 2], lift: 0 }], (x, y) => {
    const n = Math.floor(x / PW) + Math.floor(y / PH) * 4, u = x % PW, v = y % PH, edge = Math.min(v, PH - 1 - v, n % 2 ? u : PW - 1 - u), old = stain ? (soft(x, y) - 0.35) * stain + Math.max(0, 1 - edge / 7) * 0.5 : 0
    return [[all[n].px[v * PW + u] ?? dither(paper, (paper.length - 1) * clamp(0.85 - old, 0, 1), x, y)], 0.5, 0.5]
  })
}
const cream = [n4, n5, n5, white], aged = [n2, n3, n4, n5], clean = [g5, white, white]

print('novel', cream, g2, (s, n) => {
  if (n === 3) s.head(18, g1)
  s.lines(n === 3 ? 36 : 9, 86)
  s.folio()
})
print('novel_old', aged, n1, (s, n) => {
  s.rect(s.l, 6, s.r - s.l, 1, n2)
  if (n === 3) {
    s.head(14, n1, 26)
    s.rect(s.c - 8, 20, 16, 1, n1)
    s.cap(30, n5, n1)
  }
  s.lines(n === 3 ? 39 : 10, 86, { indent: n === 3 ? 0 : 5 })
  s.folio()
}, { stain: 1 })
print('spells', aged, n1, (s, n) => [
  () => { s.head(8, r1, 34); s.cap(16, a4, r1, 4); s.lines(28, 88, { gap: 4 }) },
  () => { ringed(s, s.c, 40, 22, n1, 3); s.star(s.c, 40, 17, 5, r1); s.lines(70, 88, { gap: 4 }) },
  () => { s.head(8, r1, 30); for (const i of range(0, 6)) runes(s, s.l + 2, 18 + i * 12, 6, i % 3 ? n1 : r1, 60 + i, 6) },
  () => { eye(s, s.c, 28, 14, n1, r1, ink); s.rays(s.c, 28, 18, 24, 16, n1, 0.5); s.lines(58, 88, { gap: 4 }) },
  () => { s.cap(8, a4, p1, 4); s.lines(20, 50, { gap: 4 }); s.star(s.c, 70, 15, 7, p2, { skip: 3 }); s.circle(s.c, 70, 17, n1) },
  () => { for (const i of range(0, 5)) { s.oval(s.l + 7, 14 + i * 17, 6, 6, n1); s.oval(s.l + 7 + (i - 2) * 2.4, 14 + i * 17, 5.4, 5.4, n5); s.lines(9 + i * 17, 20 + i * 17, { a: s.l + 17, gap: 4, indent: 0 }) } },
  () => { skull(s, s.c, 26, 11, n5, n1); s.circle(s.c, 28, 18, r1); s.lines(54, 88, { gap: 4 }) },
  () => { s.lines(8, 56, { gap: 4 }); flask(s, s.c, 77, 10, n1, gr2) },
][n](), { stain: 1.4 })
print('herbal', aged, n1, (s, n) => {
  if (n % 2 === 0) {
    s.lines(9, 60)
    for (const k of [-1, 1]) s.leafy(s.c, 72, k, 7, gr2)
    return s.lines(80, 88)
  }
  s.head(7, gr1, 26)
  s.rect(s.l, 89, s.r - s.l, 1, gr1)
  if (n === 1) fern(s, s.c, 50, 32, gr1)
  if (n === 3) {
    s.line(s.c, 86, s.c, 40, gr1, 1)
    bloom(s, s.c, 32, 14, p2, a3)
    for (const [i, y] of [50, 62, 72].entries()) s.leafy(s.c, y, i % 2 ? 1 : -1, 8, gr2)
  }
  if (n === 5) {
    s.path([[s.c, 86], [s.c - 2, 60], [s.c + 3, 34]], n1, 1.2)
    for (const [x, y] of [[-9, 30], [8, 26], [2, 40], [-8, 48], [12, 44]]) s.ball(s.c + x, y, 4, 4, [r1, r2, r3])
    for (const [i, y] of [60, 70].entries()) s.leafy(s.c, y, i ? 1 : -1, 7, gr2)
  }
  if (n === 7) for (const i of [0, 1, 2]) {
    const x = s.c - 13 + i * 13, y = 42 + (i % 2) * 16
    s.oval(x, y, 9, 6, (u, v) => (v < 0.2 ? r2 : null))
    s.rect(x - 2, y + 1, 5, 24, n5)
    for (const [u, v] of [[-3, -2], [2, -3], [4, 0]]) s.set(x + u, y + v, white)
  }
}, { stain: 0.8 })
print('chronicle', aged, n1, (s, n) => {
  const deep = n % 4 < 2 ? b1 : r1
  s.frame(3, a2)
  s.cap(8, a4, deep, 4)
  for (const i of range(0, 10)) s.rect(n % 2 ? 1 : PW - 3, 6 + i * 9, 2, 3, i % 2 ? gr2 : r2)
  if (n % 2 === 0) return s.lines(20, 86, { gap: 4 })
  s.rect(s.l, 24, s.r - s.l, 34, deep)
  if (n === 1) crown(s, s.c, 40, 12, a3, r2)
  if (n === 3) dragon(s, s.c, 42, 14, a3, ink)
  if (n === 5) castle(s, s.c, 42, 13, n5, ink)
  if (n === 7) ship(s, s.c, 42, 11, n2, n5)
  s.lines(64, 86, { gap: 4 })
}, { stain: 0.7 })
print('encyclopaedia', aged, n1, (s, n) => {
  const half = Math.floor(s.c) - 1, cut = { gap: 2, indent: 0 }, left = { ...cut, b: half - 1 }, right = { ...cut, a: half + 4 }, x = s.l + 10
  s.rect(s.l, 5, s.r - s.l, 1, n1)
  s.rect(half + 1, 8, 1, 80, n2)
  if (n % 2) s.rect(s.l, 9, half - s.l, 26, n5)
  if (n === 1) globe(s, x, 22, 9, n1)
  if (n === 3) bird(s, x, 22, 6, [n2, n4, n1])
  if (n === 5) ship(s, x, 22, 8, n1, n4)
  if (n === 7) s.rays(x, 22, 3, 10, 14, n1)
  s.lines(n % 2 ? 38 : 9, 88, left)
  s.lines(9, n === 2 ? 60 : 88, right)
  if (n === 2) {
    s.rect(half + 4, 64, s.r - half - 4, 24, n5)
    skull(s, half + 14, 73, 7, n2, n1)
  }
}, { stain: 0.9 })
print('law', cream, g1, (s, n) => {
  s.head(6, g1, 30)
  s.lines(13, 66, { gap: 2, para: 0.1, indent: 0 })
  s.rect(s.l, 69, 18, 1, g1)
  s.lines(72, 90, { gap: 2, c: g2, indent: 0 })
  if (n % 2) s.rect(s.l - 2, 28, 1, 12, r2)
})
print('poem', cream, g2, (s, n) => {
  s.head(14, n % 4 ? g2 : gr1, 18)
  for (const v of range(0, 3)) for (const i of range(0, 4)) s.lines(28 + v * 18 + i * 3, 29 + v * 18 + i * 3, { a: s.l + 5 + (i % 2) * 3, b: s.l + 30 + ((i * 7 + v * 5 + n) % 4) * 3, indent: 0, para: 0 })
  for (const k of [-1, 1]) s.leafy(s.c, 86, k, 3, gr2)
})
print('stars', aged, b1, (s, n) => {
  if (n % 2) {
    const q = random(n * 31), spots = range(0, 11).map(() => [s.l + 3 + q() * (s.r - s.l - 6), 11 + q() * 54])
    s.rect(s.l - 2, 7, s.r - s.l + 4, 62, b1)
    s.circle(s.c, 38, 21, b3, 0.5)
    s.path(spots.slice(0, 6), b4, 0.5)
    for (const [x, y] of spots) s.star(x, y, 1.6, 4, a4)
    return s.lines(74, 88)
  }
  s.head(8, r1, 26)
  for (const j of range(0, 9)) {
    s.oval(s.l + 3, 20 + j * 8, 2.5, 2.5, b1)
    s.oval(s.l + 3 + (j - 4) * 0.7, 20 + j * 8, 2, 2, n5)
    for (const i of range(0, 4)) s.lines(20 + j * 8, 21 + j * 8, { a: s.l + 10 + i * 10, b: s.l + 18 + i * 10, indent: 0, para: 0 })
  }
}, { stain: 0.6 })
print('ledger', aged, ink, (s, n) => {
  for (const y of range(0, 20)) s.rect(0, 12 + y * 4, PW, 1, n3)
  for (const x of [s.l + 9, s.r - 16, s.r - 8]) s.rect(x, 8, 1, 84, r3)
  for (const y of range(0, 18 - (n % 3) * 3)) {
    s.lines(11 + y * 4, 12 + y * 4, { a: s.l + 11, b: s.r - 18 - ((y * 7) % 9), indent: 0, para: 0 })
    s.rect(s.l + 1, 11 + y * 4, 5, 1, ink)
    s.rect(s.r - 13, 11 + y * 4, 4, 1, ink)
    if (y % 3 === 0) s.rect(s.r - 6, 11 + y * 4, 5, 1, r2)
  }
}, { stain: 0.6 })
// Joined up writing, as a line that goes up and down
const scrawl = (s, y, b, c, seed) => { for (const x of range(s.l, b)) if (fine(x * 2, seed) > 0.32) s.set(x, y + Math.round(Math.sin(x * 1.7 + seed) * 1.1), c) }
print('journal', aged, n1, (s, n) => {
  for (const i of range(0, n % 2 ? 9 : 17)) scrawl(s, 10 + i * 5, s.r - ((i * 11 + n) % 13), n1, i * 5 + n)
  if (n === 1) {
    s.path([[s.l, 84], [s.l + 12, 62], [s.l + 20, 74], [s.l + 32, 58], [s.r, 84]], n1)
    s.oval(s.r - 10, 60, 4, 4, n2)
  }
  if (n === 3) s.star(s.c, 72, 13, 8, n1, { skip: 3 })
  if (n === 5) bird(s, s.c, 72, 8, [n2, n4, n1])
  if (n === 7) {
    s.path([[s.l + 4, 60], [s.l + 16, 68], [s.l + 12, 80], [s.r - 8, 84]], r2, 0.6)
    s.star(s.r - 8, 84, 3, 4, r2)
  }
}, { stain: 1.2 })
print('journal_new', clean, b1, (s, n) => {
  for (const y of range(0, 24)) s.rect(0, y * 4, PW, 1, b6)
  for (const x of range(0, 16)) s.rect(x * 4, 0, 1, PH, b6)
  // One pair is still empty
  if (n === 5 || n === 6) return
  for (const i of range(0, n % 2 ? 7 : 12)) scrawl(s, 10 + i * 6, s.r - ((i * 13 + n) % 20), b1, i * 5 + n)
  if (n % 2) {
    s.path([[s.l + 4, 56], [s.l + 4, 86], [s.r - 2, 86]], ink)
    s.path(range(0, 9).map(i => [s.l + 5 + i * 4.5, 84 - (i * i) / 3 - fine(i * 7, n) * 4]), r2, 0.7)
  }
})
print('atlas', clean, g2, (s, n) => {
  // One map runs over both pages of a pair
  const pair = Math.floor((n + 1) / 2) % 4, shift = n % 2 ? 0 : PW
  for (const y of range(5, 84)) for (const x of range(n % 2 ? 4 : 0, n % 2 ? PW : PW - 4)) {
    const u = (x + shift) * 0.5, h = soft(u + pair * 17, y * 0.5 + pair * 29), hill = fine(u * 0.8, y * 0.4 + pair * 9)
    s.set(x, y, h < 0.47 ? b5 : h < 0.5 ? b6 : hill > 0.64 ? n2 : hill > 0.55 ? n4 : [gr4, a4, k3, n5][Math.floor(h * 40 + pair) % 4])
  }
  for (const i of range(1, 4)) {
    s.rect(0, 5 + i * 20, PW, 1, b4)
    s.rect(i * 16, 5, 1, 79, b4)
  }
  for (const [x, y] of [[14, 22], [40, 52], [25, 70]]) {
    s.oval(x, y, 1.2, 1.2, r2)
    s.lines(y - 2, y - 1, { a: x + 3, b: x + 12, c: ink, indent: 0, para: 0 })
  }
  s.head(88, ink, 24)
})
print('anatomy', clean, g2, (s, n) => {
  const x = s.c
  if (n % 2 === 0) {
    s.head(7, r2, 24)
    s.lines(14, 88, { gap: 2, b: Math.floor(x) - 2, indent: 0 })
    return s.lines(14, 88, { gap: 2, a: Math.floor(x) + 2, indent: 0 })
  }
  if (n === 1) skull(s, x, 30, 16, n4, n1)
  if (n === 3) {
    for (const i of range(0, 8)) for (const k of [-1, 1]) s.path([[x, 14 + i * 5], [x + k * (12 + i * 0.8), 12 + i * 5], [x + k * (14 + i * 0.6), 18 + i * 5], [x + k * 4, 24 + i * 5]], n2, 0.8)
    s.line(x, 10, x, 60, n1, 1.2)
  }
  if (n === 5) {
    s.ball(x - 3, 34, 13, 15, [r1, r2, r3])
    s.ball(x + 7, 28, 9, 9, [r1, r2, r3])
    s.path([[x + 3, 22], [x + 4, 12], [x + 12, 8]], b2, 2)
    s.path([[x - 4, 20], [x - 6, 8]], r1, 2)
  }
  if (n === 7) {
    s.oval(x, 34, 18, 14, k3)
    for (const i of range(0, 7)) s.path([[x - 14 + i * 4, 24 + (i % 2) * 3], [x - 12 + i * 4, 34], [x - 15 + i * 4, 43 - (i % 3) * 2]], k1, 0.8)
  }
  for (const [y, k] of [[18, 1], [30, -1], [42, 1]]) {
    s.line(x + k * 9, y, x + k * 21, y - 3, g3, 0.5)
    s.rect(k > 0 ? x + 20 : x - 25, y - 4, 5, 1, ink)
  }
  s.lines(68, 88, { gap: 2 })
})
print('music', cream, ink, s => {
  for (const k of range(0, 5)) {
    const y = 10 + k * 16
    for (const i of range(0, 5)) s.rect(s.l, y + i * 2, s.r - s.l, 1, g3)
    for (const i of range(0, 9)) {
      const x = s.l + 5 + i * 5, v = y + Math.floor(rnd() * 9)
      s.rect(x, v, 2, 2, ink)
      s.rect(x + 1, v - 5, 1, 5, ink)
    }
    s.lines(y + 11, y + 12, { indent: 0, para: 0 })
  }
})
print('arithmetic', aged, n1, (s, n) => {
  const sum = () => String(10 + Math.floor(rnd() * 89))
  s.head(6, n1, 22)
  if (n % 2) for (const i of range(0, 6)) {
    const x = s.l + 12 + (i % 2) * 24, y = 16 + Math.floor(i / 2) * 24
    s.word(sum(), x, y, n1)
    s.word(sum(), x, y + 7, n1)
    s.rect(x - 7, y + 13, 14, 1, n1)
    s.rect(x - 11, y + 9, 3, 1, n1)
  } else {
    const shape = [[s.l + 6, 84], [s.l + 6, 58], [s.r - 8, 84]]
    s.lines(14, 50)
    s.poly(shape, n4)
    s.path([...shape, shape[0]], n1)
  }
}, { stain: 0.7 })
print('technical', aged, n1, (s, n) => {
  if (n % 2 === 0) return s.lines(9, 88)
  const y = 58, a = s.l + 2, b = s.r - 9
  s.lines(9, 34)
  s.path([[a, y], [a + 8, y], [a + 10, y - 4], [a + 13, y + 4], [a + 16, y - 4], [a + 19, y + 4], [a + 21, y], [b - 5, y]], n1)
  s.circle(b, y, 5, n1)
  for (const line of [[[b, y - 12], [b, y - 5]], [[b, y + 5], [b, 80], [a, 80], [a, 72]], [[a, y], [a, 66]], [[a - 4, 67], [a + 4, 67]], [[a - 2, 71], [a + 2, 71]]]) s.path(line, n1)
}, { stain: 0.7 })
print('technical_new', clean, g2, (s, n) => {
  if (n % 2) {
    s.head(7, t1, 26)
    s.lines(14, 26)
    s.rect(s.l, 30, s.r - s.l, 38, g5)
    for (const i of range(0, 11)) {
      const x = s.l + 3 + [0, 4, 4, 8, 8, 4, 0, 0, 4, 4, 0][i]
      s.rect(x, 33 + i * 3, 5, 1, [p2, t1, b2][i % 3])
      s.rect(x + 6, 33 + i * 3, 6 + ((i * 5 + n) % 12), 1, g2)
    }
    return s.lines(73, 88)
  }
  s.lines(9, 40)
  for (const [x, y] of [[s.l + 6, 50], [s.l + 30, 50], [s.l + 18, 68]]) {
    s.rect(x - 2, y, 16, 9, t4)
    s.rect(x, y + 4, 10, 1, t1)
  }
  for (const line of [[s.l + 20, 54, s.l + 28, 54], [s.l + 14, 59, s.l + 22, 68], [s.l + 34, 59, s.l + 28, 68]]) s.line(...line, g2)
  s.lines(84, 90)
})
print('textbook', clean, g2, (s, n) => {
  const k = Math.floor((n + 1) / 2) % 4, c = [b2, gr2, a2, r2][k], pale = [b6, gr4, a4, r4][k]
  s.rect(0, 0, PW, 7, c)
  s.rect(s.l, 2, 18, 2, white)
  if (n % 2 === 0) {
    s.head(12, c, 28)
    s.lines(18, 48)
    for (const i of range(0, 5)) {
      s.oval(s.l + 3, 55 + i * 7, 2.6, 2.6, c)
      s.lines(54 + i * 7, 58 + i * 7, { a: s.l + 9, indent: 0 })
    }
    return
  }
  s.lines(12, 26)
  s.rect(s.l, 29, s.r - s.l, 30, pale)
  if (n === 1) {
    s.oval(s.c, 44, 17, 12, gr3)
    s.ball(s.c + 3, 43, 5, 5, [p1, p2, p3])
  }
  if (n === 3) {
    s.rect(s.l + 4, 44, 40, 1, ink)
    s.path(range(0, 40).map(i => [s.l + 4 + i, 44 - Math.sin(i / 5) * 10]), r2, 0.8)
  }
  if (n === 5) atom(s, s.c, 44, 14, b1, r2)
  if (n === 7) for (const [i, high] of [8, 14, 11, 20, 17, 23].entries()) s.rect(s.l + 5 + i * 7, 56 - high, 5, high, c)
  s.lines(63, 88)
})
print('comic', clean, ink, (s, n) => {
  let y = 4
  for (const [j, high] of [28, 30, 28].entries()) {
    let x = 3
    for (const wide of [[34, 22], [22, 34], [58], [28, 28]][(n + j) % 4]) {
      // Each panel is drawn on its own, so that nothing sticks out of it
      const p = board(wide, high, (j + n + x) % 3 ? white : g5), u = wide * 0.5, v = high * 0.62
      if ((x + j + n) % 2) p.rays(u, v, 8, 40, 22, g4, 0.5)
      p.oval(u, v, 6.6, 7.6, ink)
      p.oval(u, v, 5.6, 6.6, white)
      p.poly([[u - 8, v], [u - 4, high * 0.25], [u + 1, high * 0.42], [u + 6, high * 0.24], [u + 8, v], [u + 4, v - 3], [u - 4, v - 3]], ink)
      for (const k of [-2, 2]) p.rect(u + k, v, 1, 2, ink)
      p.oval(wide - 8, 6, 6, 4, white)
      p.rect(wide - 11, 6, 6, 1, ink)
      p.frame(0, ink)
      s.paste(p, x, y, 1, [0, 0, wide, high])
      x += wide + 2
    }
    y += high + 2
  }
})
print('cookbook', clean, g2, (s, n) => {
  if (n % 2 === 0) {
    s.head(8, r2, 30)
    for (const i of range(0, 8)) {
      s.set(s.l, 18 + i * 3, r2)
      s.lines(18 + i * 3, 19 + i * 3, { a: s.l + 3, b: s.l + 18 + ((i * 5) % 14), indent: 0, para: 0 })
    }
    return s.lines(48, 88)
  }
  s.rect(0, 0, PW, 62, [a4, b6, gr4, k3][(n - 1) / 2])
  s.oval(s.c, 32, 23, 22, g4)
  s.oval(s.c, 31, 22, 21, g6)
  s.oval(s.c, 31, 17, 16, white)
  if (n === 1) for (const [x, y] of [[-5, 0], [5, 4], [2, -7]]) s.ball(s.c + x, 31 + y, 5, 5, [r1, r2, r3])
  if (n === 3) s.oval(s.c, 31, 13, 12, (u, v) => (Math.floor((u + v) * 5) % 2 ? a2 : a3))
  if (n === 5) for (const i of range(0, 14)) s.leafy(s.c - 3 + Math.cos(i) * 8, 31 + Math.sin(i * 1.7) * 8, 1, 3, [gr2, gr3, gr1][i % 3])
  if (n === 7) s.ball(s.c, 31, 12, 10, [a1, n2, n3])
  s.lines(70, 88)
})
// A sky, the sun and two hills
const scene = (s, n, k, near, far) => {
  s.fade(0, 0, PW, 62, [[b4, b5, b6], [k1, a4, n5], [b1, b2, p3], [b3, b5, white]][k % 4])
  s.oval(n % 2 ? 46 : 16, 16, 6, 6, a4)
  s.oval(20, 88, 46, 34, near)
  s.oval(60, 92, 40, 32, far)
}
print('picture', clean, ink, (s, n) => {
  scene(s, n, Math.floor((n + 1) / 2), gr3, gr2)
  bear(s, n % 2 ? 24 : 40, 40, 10, [n1, n2, n4])
  if (n % 4 > 1) {
    const x = n % 2 ? 50 : 14
    s.oval(x, 60, 6, 5, white)
    s.oval(x - 3, 54, 4, 4, white)
    for (const k of [-5, -2]) s.rect(x + k, 46, 2, 6, white)
    for (const k of [-5, -2]) s.set(x + k, 54, ink)
  }
  for (const [i, x] of [8, 30, 52].entries()) bloom(s, x, 73 + (i % 2) * 3, 3, [r3, white, k2][i], a3)
  s.rect(6, 80, PW - 12, 11, white)
  s.lines(83, 90, { a: 9, b: PW - 10, gap: 4, indent: 0 })
}, { rough: 0.35 })
print('picture_old', aged, n1, (s, n) => {
  if (n % 2 === 0) {
    s.cap(10, n5, r1)
    s.lines(19, 74, { indent: 0 })
    for (const k of [-1, 1]) s.leafy(s.c, 84, k, 6, gr2)
    return
  }
  s.rect(5, 6, PW - 10, 72, n5)
  s.oval(48, 16, 4, 4, a3)
  if (n === 1) castle(s, s.c, 50, 18, p2, n5)
  if (n === 3) dragon(s, s.c, 42, 19, gr1, n5)
  if (n === 5) tree(s, s.c, 46, 25, n1)
  if (n === 7) ship(s, s.c, 44, 17, n1, r3)
  s.frame(4, n1)
  s.lines(84, 90)
}, { stain: 0.6 })
print('photographs', clean, g2, (s, n) => {
  const shot = (x, y, w, h, k) => {
    const t = board(PW, PH)
    scene(t, k, k, gr2, gr1)
    if (k % 3 === 0) bird(t, 32, 40, 9, [g1, r3, ink])
    if (k % 3 === 1) town(t, 74, g1, a4, k * 7, 34)
    if (k % 3 === 2) tree(t, 30, 50, 24, ink)
    for (const j of range(0, h)) for (const i of range(0, w)) s.set(x + i, y + j, t.px[Math.floor((j / h) * 78) * PW + Math.floor((i / w) * PW)])
  }
  for (const where of n % 2 ? [[6, 8, 50, 60]] : [[9, 8, 24, 28], [36, 8, 22, 34], [9, 40, 24, 30], [36, 46, 22, 24]]) shot(...where, n + where[0] + where[1])
  s.lines(76, 88, { gap: 4 })
}, { rough: 0.3 })
