// Everything printed: lettering, sheets to draw on, and the layouts that packets, cartons, cans and labels share
import { ink, g3, g4, g5, white, b1, b3, b6, gr1, gr3, gr4 } from '../lib.mjs'
import { range, random } from '../pixels.mjs'
import { part } from '../texture-lib.mjs'

const LETTERS = {
  A: '.##./#..#/####/#..#/#..#', B: '###./#..#/###./#..#/###.', C: '.###/#.../#.../#.../.###', ' ': '../../../../..', '&': '.##../.##../.##.#/#..#./.##.#', '!': '#/#/#/./#', 0: '.##./#..#/#..#/#..#/.##.', 1: '.#./##./.#./.#./###', 2: '###./...#/.##./#.../####', 3: '###./...#/.##./...#/###.', 4: '#..#/#..#/####/...#/...#', 5: '####/#.../###./...#/###.', 6: '.###/#.../####/#..#/####', 7: '####/...#/..#./.#../.#..', 8: '####/#..#/####/#..#/####', 9: '####/#..#/####/...#/###.', D: '###./#..#/#..#/#..#/###.', E: '####/#.../###./#.../####', F: '####/#.../###./#.../#...', G: '.###/#.../#.##/#..#/.###',
  H: '#..#/#..#/####/#..#/#..#', I: '#/#/#/#/#', J: '..##/...#/...#/#..#/.##.', K: '#..#/#.#./##../#.#./#..#', L: '#.../#.../#.../#.../####', M: '#...#/##.##/#.#.#/#...#/#...#', N: '#..#/##.#/#.##/#..#/#..#', O: '.##./#..#/#..#/#..#/.##.',
  P: '###./#..#/###./#.../#...', Q: '.##./#..#/#..#/#.#./.#.#', R: '###./#..#/###./#.#./#..#', S: '.###/#.../.##./...#/###.', T: '###/.#./.#./.#./.#.', U: '#..#/#..#/#..#/#..#/.##.', V: '#...#/#...#/.#.#./.#.#./..#..', W: '#...#/#...#/#.#.#/##.##/#...#',
  X: '#..#/#..#/.##./#..#/#..#', Y: '#.#/#.#/.#./.#./.#.', Z: '####/...#/.##./#.../####', '-': '.../.../###/.../...', '.': '././././#',
}
LETTERS['Ó'] = LETTERS.O
// The same alphabet as lines between points on a grid 4 across and 6 down
const STROKES = {
  A: '06 20 46/14 34', B: '00 06 36 45 44 33 03/33 42 41 30 00', C: '41 30 10 01 05 16 36 45', D: '00 06 26 44 42 20 00', E: '40 00 06 46/03 33', F: '40 00 06/03 33', G: '41 30 10 01 05 16 36 45 43 23', H: '00 06/40 46/03 43', I: '00 06', J: '40 45 36 16 05',
  K: '00 06/40 03 46', L: '00 06 46', M: '06 00 23 40 46', N: '06 00 46 40', O: '10 01 05 16 36 45 41 30 10', P: '06 00 30 41 42 33 03', Q: '10 01 05 16 36 45 41 30 10/34 46', R: '06 00 30 41 42 33 03/23 46', S: '41 30 10 01 02 13 33 44 45 36 16 05', T: '00 40/20 26',
  U: '00 05 16 36 45 40', V: '00 26 40', W: '00 16 23 36 40', X: '00 46/40 06', Y: '00 23 40/23 26', Z: '00 40 06 46', 2: '01 10 30 41 42 06 46', 3: '00 40 23 33 44 45 36 16 05', '-': '03 33',
  0: '10 01 05 16 36 45 41 30 10', 1: '02 20 26', 4: '30 04 44/30 36', 5: '40 00 03 33 44 45 36 16 05', 6: '40 20 02 05 16 36 45 44 33 03', 7: '00 40 16', 8: '10 01 02 13 33 44 45 36 16 05 04 13/33 42 41 30 10', 9: '06 26 44 41 30 10 01 02 13 43', '.': '06 06',
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const rows = letter => LETTERS[letter].split('/')
// How many pixels a word takes
export const wide = word => [...word].reduce((sum, l) => sum + rows(l)[0].length + 1, -1)

// A sheet to draw on pixel by pixel. Balls are [dark, middle, light], lit from the top left
export const sheet = (w, h, back) => {
  const px = Array(w * h).fill(back), set = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < w && y < h) px[Math.round(y) * w + Math.round(x)] = c }
  const rect = (x, y, a, b, c) => { for (const j of range(0, b)) for (const i of range(0, a)) set(x + i, y + j, c) }
  const oval = (cx, cy, rx, ry, c) => {
    for (const y of range(Math.floor(cy - ry), Math.ceil(cy + ry) + 1)) for (const x of range(Math.floor(cx - rx), Math.ceil(cx + rx) + 1)) {
      const u = (x - cx) / rx, v = (y - cy) / ry
      if (u * u + v * v <= 1) set(x, y, typeof c === 'function' ? c(u, v, x, y) : c)
    }
  }
  const ball = (cx, cy, rx, ry, [dark, middle, light]) => oval(cx, cy, rx, ry, (u, v) => (u + v > 0.75 ? dark : u + v < -0.6 ? light : middle))
  // tall stretches the letters from five rows to seven, and shadow falls down and to the right
  const word = (text, cx, y, c, { tall, shadow } = {}) => {
    for (const [dx, dy, ink0] of [...(shadow ? [[1, 1, shadow], [1, 0, shadow], [0, 1, shadow]] : []), [0, 0, c]]) {
      let x = Math.round(cx - wide(text) / 2) + dx
      for (const l of text) {
        const lines = rows(l)
        for (const [j, row] of (tall ? [0, 1, 1, 2, 3, 3, 4] : [0, 1, 2, 3, 4]).entries()) for (const [i, dot] of [...lines[row]].entries()) if (dot === '#') set(x + i, y + dy + j, ink0)
        if (l === 'Ó') for (const [i, j] of [[2, -2], [1, -1]]) set(x + i, y + dy + j, ink0)
        x += lines[0].length + 1
      }
    }
  }
  const print = (lines, cx, y, c, shadow) => {
    const x = Math.round(cx - lines[0].length / 2)
    for (const [dx, dy, ink0] of [...(shadow ? [[1, 1, shadow], [1, 0, shadow], [0, 1, shadow]] : []), [0, 0, c]]) for (const [j, row] of lines.entries()) for (const [i, dot] of [...row].entries()) if (dot === '#') set(x + i + dx, y + j + dy, ink0)
  }
  // Letters twice the size
  const large = (text, cx, y, c, shadow) => {
    const glyphs = [0, 1, 2, 3, 4].map(j => [...text].map(l => rows(l)[j]).join('.'))
    print(glyphs.flatMap(row => Array(2).fill([...row].map(dot => dot + dot).join(''))), cx, y, c, shadow)
  }
  // Small print: a table of lines, and a bar code
  const table = (x, y, a, b) => {
    rect(x, y, a, b, white)
    for (const j of range(0, Math.floor((b - 2) / 2))) {
      rect(x + 1, y + 1 + j * 2, a - 5 - (j * 5) % 3, 1, j ? g3 : ink)
      rect(x + a - 3, y + 1 + j * 2, 2, 1, j ? g3 : ink)
    }
  }
  const bars = (x, y, a, b) => {
    rect(x, y, a, b, white)
    for (const i of range(1, a - 1)) if ('1101001011010011'[i % 16] === '1') rect(x + i, y + 1, 1, b - 2, ink)
  }
  // Big lettering for logos and posters, drawn as thick strokes so that it fits any size. w and h are for one letter, t is
  // half the thickness, and edge an outline of o pixels. fill is a colour, or a function of the height from 0 to 1
  const stroke = (text, cx, y, { w: lw, h: lh, t, slant = 0, fill, edge, o = 2, drop = 0, gap = t * 2 + 1 }) => {
    const spans = [...text].map(l => (STROKES[l] === undefined ? lw * 0.4 : Math.max(...STROKES[l].split(/[ /]/).map(p => +p[0])) / 4 * lw)), total = spans.reduce((a, v) => a + v, 0) + gap * (text.length - 1)
    const lines = []
    let x = cx - total / 2
    for (const [i, l] of [...text].entries()) {
      for (const line of STROKES[l]?.split('/') ?? []) {
        const points = line.split(' ').map(p => [x + (+p[0] / 4) * lw, (+p[1] / 6) * lh])
        for (const [k, a] of points.entries()) lines.push([a, points[k + 1] ?? a])
      }
      x += spans[i] + gap
    }
    const reach = t + (edge ? o : 0), left = Math.floor(cx - total / 2 - reach - Math.abs(slant) * lh), far = (px0, py) => Math.min(...lines.map(([[ax, ay], [bx, by]]) => {
      const dx = bx - ax, dy = by - ay, k = dx || dy ? Math.max(0, Math.min(1, ((px0 - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0
      return Math.hypot(px0 - ax - dx * k, py - ay - dy * k)
    }))
    const spots = range(Math.floor(-reach), Math.ceil(lh + reach) + 1).flatMap(j => range(left, Math.ceil(cx * 2 - left) + 1).map(i => [i, j, far(i - (lh / 2 - j) * slant, j)])).filter(([, , d]) => d <= reach)
    for (const k of range(1, drop + 1)) for (const [i, j] of spots) set(i + k, y + j + k, edge)
    if (edge) for (const [i, j] of spots) set(i, y + j, edge)
    for (const [i, j, d] of spots) if (d <= t) set(i, y + j, typeof fill === 'function' ? fill(j / lh, i, j) : fill)
  }
  // From the first colour at the top of an area to the last at the bottom, dithered
  const fade = (x, y, a, b, colours) => {
    for (const j of range(0, b)) for (const i of range(0, a)) {
      const v = (j / b) * (colours.length - 1), k = Math.floor(v)
      set(x + i, y + j, colours[v - k > (BAYER[(j % 4) * 4 + (i % 4)] + 0.5) / 16 ? Math.min(colours.length - 1, k + 1) : k])
    }
  }
  // Another sheet, or an area of it as [x, y, w, h], drawn k times as large
  const paste = (from, x, y, k, [ax, ay, aw, ah]) => {
    for (const j of range(0, ah * k)) for (const i of range(0, aw * k)) {
      const c = from.px[Math.floor(ay + j / k) * from.w + Math.floor(ax + i / k)]
      if (c) set(x + i, y + j, c)
    }
  }
  return { px, w, h, set, stroke, fade, paste, rect, oval, ball, word, print, large, table, bars, paint: (name, surface, high, extra) => part(name, surface, (x, y) => [[px[y * w + x] ?? white], 0.5, high?.(x, y) ?? 0.5, extra?.(x, y)]) }
}

// band is behind the name, trim the edges, and draw puts the picture in the middle of the lower half. With print the name is
// left to draw, for other scripts
export const label = (name, { back, band = back, trim, text = white, shadow = ink, lines = [], print, side = 'TASTY', deep = lines.length === 1 ? 14 : 16, gloss = 0.42 }, draw) => {
  const s = sheet(96, 32, back)
  s.rect(0, 0, 96, deep, band)
  for (const y of [0, 30]) s.rect(0, y, 96, 2, trim)
  s.table(3, 4, 17, 24)
  if (typeof side === 'string') s.word(side, 83, 5, text)
  else s.print(side, 80, 4, text)
  s.bars(75, 18, 17, 9)
  for (const [i, line] of lines.entries()) s.word(line, 48, (lines.join().includes('Ó') ? 4 : 3) + i * 6 + (lines.length === 1 ? 1 : 0), text, { shadow, tall: lines.length === 1 })
  print?.(s)
  draw(s, random(name.length * 977 + (lines[0] ?? name).charCodeAt(0)))
  // Paper laps over itself at the back
  s.rect(0, 0, 1, 32, g4)
  s.paint(name, [gloss, 0.2, { fit: 'face', size: [96, 32], lift: 0 }])
  return s
}
export const heap = (s, spots, rx, ry, colours) => { for (const [x, y] of spots) s.ball(48 + x, y, rx, ry, colours) }
export const PILE = [[-11, 27], [-4, 28], [3, 27], [10, 28], [-8, 23], [0, 23], [7, 23], [-4, 19], [4, 19]]
export const bowl = (s, soup, light, dish, shade) => {
  s.oval(48, 23, 14, 6.5, (u, v, x, y) => (y < 21 ? null : u > 0.35 ? shade : dish))
  s.oval(48, 21, 14, 3.4, dish)
  s.oval(48, 21, 12.4, 2.4, soup)
  for (const [x, y] of [[-7, 21], [-2, 20], [4, 22], [8, 20]]) s.rect(48 + x, y, 2, 1, light)
  for (const x of [-5, 1, 6]) for (const [i, d] of [0, 1, 0].entries()) s.set(48 + x + d, 15 + i, g5)
}

// back and deep are the main colour and its shade. piece draws one flake at a point, and extra is what makes the box its own
export const carton = (name, { back, deep, text = white, shadow = ink, lines, dish = b3, rim = b1, plate = null }, piece, extra) => {
  const s = sheet(64, 64, back), rnd = random(name.length * 1201 + name.charCodeAt(0))
  // Light fans out from behind the bowl
  for (const y of range(0, 64)) for (const x of range(0, 48)) if (deep && y > 25 && Math.floor((Math.atan2(y - 47, x - 23.5) + 7) / 0.3) % 2) s.set(x, y, deep)
  if (plate) s.rect(0, 3, 48, 21, plate)
  for (const [i, line] of lines.entries()) s.word(line, 23.5, 5 + i * 9, text, { tall: true, shadow })
  extra?.(s, rnd)
  // The bowl: milk, whatever floats in it, and the dish in front
  s.oval(23.5, 49, 19, 11.5, (u, v, x, y) => (y < 49 ? null : y > 58 ? rim : u > 0.55 ? rim : u < -0.6 ? b6 : dish))
  s.oval(23.5, 48, 19.4, 5.6, g5)
  s.oval(23.5, 48, 17.6, 4.4, white)
  for (const i of range(0, 26)) {
    const a = i * 2.4, d = Math.sqrt((26 - i) / 26)
    piece(s, 23.5 + Math.cos(a) * d * 14.5, 46.6 + Math.sin(a) * d * 3.4 - (1 - d) * 3, i, rnd)
  }
  // The side, with its top left plain for the flaps
  s.rect(48, 0, 16, 64, back)
  s.rect(48, 0, 1, 64, deep ?? rim)
  s.rect(49, 10, 15, 1, text)
  s.table(50, 14, 13, 28)
  s.bars(50, 48, 13, 10)
  s.paint(name, [0.5, 0.2, { fit: 'face', lift: 0 }])
  return s
}
export const flake = colours => (s, x, y, i) => s.ball(x, y, 2.6 - (i % 3) * 0.3, 1.7 + (i % 2) * 0.3, colours)
export const puff = colours => (s, x, y) => s.ball(x, y, 2.2, 2.1, colours)

// A packet laid out flat: 48 wide for the front and 48 for the back, with the seams pressed into ridges
export const packet = (name, { back, deep, text = white, shadow = ink, seal = deep, lines }, crisp, extra) => {
  const s = sheet(96, 64, back), rnd = random(name.length * 733 + name.charCodeAt(0))
  for (const y of range(0, 64)) for (const x of range(0, 48)) {
    const d = Math.hypot(x - 23.5, (y - 44) * 1.1)
    if (d < 17 + 3 * Math.cos(Math.atan2(y - 44, x - 23.5) * 12)) s.set(x, y, deep)
  }
  s.rect(48, 0, 48, 64, deep)
  for (const i of range(0, 13)) {
    const a = i * 2.4, d = Math.sqrt((13 - i) / 13)
    crisp(s, 23.5 + Math.cos(a) * d * 14, 46 + Math.sin(a) * d * 9, i, rnd)
  }
  for (const [i, line] of lines.entries()) s.word(line, 23.5, 9 + i * 9, text, { tall: true, shadow })
  extra?.(s, rnd)
  for (const [i, line] of lines.entries()) s.word(line, 71.5, 9 + i * 7, text)
  s.table(54, 25, 20, 28)
  s.rect(77, 25, 14, 10, text)
  for (const [y, w] of [[27, 10], [29, 8], [31, 10]]) s.rect(79, y, w, 1, shadow)
  s.bars(77, 41, 14, 12)
  for (const y of [0, 1, 2, 3, 60, 61, 62, 63]) for (const x of range(0, 96)) s.set(x, y, seal)
  const seam = y => y < 4 || y > 59
  // Foil catches the light in long soft creases
  s.paint(name, [0.24, 1.6, { fit: 'face', size: [96, 64], lift: 0.3 }], (x, y) => (seam(y) ? (x % 2 ? 0.75 : 0.25) : 0.5 + Math.sin((x * (y < 32 ? 1 : -1)) / 5 + y / 3) * 0.1 * Math.abs(y - 32) / 28))
  return s
}
export const slice = (colours, fleck) => (s, x, y, i) => {
  s.oval(x, y, 5.6, 4, (u, v) => (u * u + v * v > 0.72 ? colours[0] : u + v < -0.5 ? colours[2] : colours[1]))
  for (const [dx, dy] of [[-2, 0], [1, 1], [2, -1]]) s.set(x + dx, y + dy + (i % 2), fleck ?? colours[0])
}

// Cans are 96 x 64 all round. The short one shows the middle 48 rows, so nothing but colour belongs above or below those
export const can = (name, { back, band = back, trim, text = white, shadow, lines }, draw) => {
  const s = sheet(96, 64, back)
  for (const y of range(0, 64)) for (const x of range(0, 96)) {
    const wave = 29 + Math.sin((x / 96) * Math.PI * 4 + 1.6) * 2.4
    if (y < wave) s.set(x, y, band)
    else if (y < wave + 2) s.set(x, y, trim)
  }
  for (const y of [10, 52]) s.rect(0, y, 96, 1, trim)
  if (lines.length === 1 && wide(lines[0]) < 20) s.large(lines[0], 48, 14, text, shadow)
  else for (const [i, line] of lines.entries()) s.word(line, 48, (lines.length > 1 ? 12 : 16) + i * 8, text, { tall: true, shadow })
  draw(s, 48, 41, 9.5)
  s.table(3, 14, 18, 34)
  s.word('DRINK', 83, 16, text)
  s.bars(75, 37, 17, 11)
  const metal = new Set([trim])
  s.paint(name, [0.2, 0.2, { fit: 'face', size: [96, 64], lift: 0 }], null, (x, y) => (metal.has(s.px[y * 96 + x]) ? { rough: 0.12 } : undefined))
  return s
}

// What is in a bottle, a tile to pour into any shape
export const liquid = (name, ramp, thick, fizz) => {
  const rnd = random((name.length - 6) * 83 + name.charCodeAt(6)), bubbles = range(0, fizz ? 16 : 0).map(() => [Math.floor(rnd() * 32), Math.floor(rnd() * 32)])
  part(name, [0.08, 0.3, { alpha: 'blend', size: [32, 32], lift: 0.2 }], (x, y) => {
    const sway = 0.5 + Math.sin(((x * 2 + Math.sin((y / 32) * Math.PI * 2) * 5) / 32) * Math.PI * 2) * 0.1, bubble = bubbles.some(([i, j]) => i === x && j === y)
    return [bubble ? [white] : ramp, sway, bubble ? 1 : 0.4, { alpha: Math.min(1, thick + (bubble ? 0.25 : 0)) }]
  })
}

// What is in a jar: streaks of the outer two colours over the middle one, and bits as [colour, radius]
export const filling = (name, ramp, bits = []) => {
  const rnd = random(name.length * 311 + name.charCodeAt(1)), s = sheet(32, 32, ramp[1])
  for (const _ of range(0, 46)) {
    const [x, y, c] = [rnd() * 32, rnd() * 32, rnd() > 0.5 ? ramp[0] : ramp[2]]
    for (const dx of [-32, 0, 32]) for (const dy of [-32, 0, 32]) s.oval(x + dx, y + dy, 3, 1.4, c)
  }
  for (const i of range(0, bits.length ? 30 : 0)) {
    const [x, y, [c, r]] = [rnd() * 32, rnd() * 32, bits[i % bits.length]]
    for (const dx of [-32, 0, 32]) for (const dy of [-32, 0, 32]) s.oval(x + dx, y + dy, r, r * 0.8, c)
  }
  s.paint(name, [0.18, 0.4, { size: [32, 32], lift: 0 }])
}

// Fruit, cut across
export const citrus = (s, cx, cy, r, [rind, pith, flesh]) => s.oval(cx, cy, r, r, (u, v) => {
  const d = Math.hypot(u, v), a = ((Math.atan2(v, u) + 6.6) / (Math.PI / 4)) % 1
  return d > 0.86 ? rind : d > 0.7 || d < 0.14 || a < 0.2 ? pith : flesh
})
export const leaf = (s, x, y, way, size = 5) => s.oval(x + way * size, y, size, size * 0.5, (u, v) => (Math.abs(v) < 0.2 ? gr1 : v < 0 ? gr4 : gr3))
