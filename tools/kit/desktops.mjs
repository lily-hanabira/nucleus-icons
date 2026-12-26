// What is on a screen when nobody puts anything else there: dark glass, a missing cable, and a desktop for each kind of monitor.
// scripts/lib/screens.js swaps them for a picture of one's own
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, n5, k1, k2, k3 } from '../lib.mjs'
import { range, mod, random } from '../pixels.mjs'
import { section, part, field } from '../texture-lib.mjs'
import { center } from './common.mjs'
import { sheet } from './print.mjs'

const [t1, t2, t3, t4] = ramps.teal, TAU = Math.PI * 2
const face = (w = 64, h = 64) => ({ fit: 'face', size: [w, h], lift: 0 })
// All that is not black glows
const view = (name, w, h, back, draw) => {
  const s = sheet(w, h, back), at = (x, y) => s.px[y * w + x]
  draw(s)
  s.paint(name, [0.2, 0, { ...face(w, h), glow: 0.55 }], null, (x, y) => (at(x, y) === ink ? {} : { glow: at(x, y) }))
}

section('display')
part('screen_off_tube', [0.08, 0, face()], (x, y) => [[ink, g1, gr1, g2], 0.35 + (1 - center(x, y) / 45) * 0.25, 0.5])
part('screen_off_lcd', [0.5, 0, face()], () => [[ink], 0.5, 0.5])
view('screen_no_signal', 256, 192, ink, s => {
  s.rect(76, 76, 104, 38, b1)
  s.rect(78, 78, 100, 34, b2)
  s.word('NO SIGNAL', 128, 84, white, { tall: true })
  s.word('CHECK THE CABLE', 128, 98, b5)
})

// The frame of a window in the manner of its time
const win = (s, x, y, w, h, title, { bar, edge = [white, g2], back = g5, high = 10 }) => {
  s.rect(x, y, w, h, edge[1])
  s.rect(x, y, w - 1, h - 1, edge[0])
  s.rect(x + 1, y + 1, w - 3, h - 3, back)
  s.rect(x + 2, y + 2, w - 5, high, bar)
  s.word(title, x + 6 + title.length * 2.5, y + 2 + Math.floor((high - 5) / 2), white)
  for (const i of [0, 1, 2]) s.rect(x + w - 26 + i * 7, y + 4, 6, high - 4, i === 2 && bar !== b1 ? r2 : g5)
}
const lines = (s, x, y, w, n, c, seed = 1, gap = 4) => { for (const i of range(0, n)) s.rect(x, y + i * gap, Math.floor(w * (0.5 + random(seed * 31 + i)() * 0.5)), 1, c) }
const icon = (s, x, y, [edge, main, mark], name) => {
  s.rect(x + 3, y, 14, 12, edge)
  s.rect(x + 4, y + 1, 12, 10, main)
  s.rect(x + 6, y + 4, 8, 4, mark)
  s.word(name, x + 10, y + 15, white, { shadow: ink })
}

// Grey panels on plain teal
view('desktop_classic', 256, 192, t1, s => {
  for (const [i, [colours, name]] of [[[g3, g5, b2], 'PC'], [[a2, a3, n5], 'FILES'], [[g2, white, b4], 'NET'], [[g3, g6, gr2], 'BIN']].entries()) icon(s, 8, 8 + i * 28, colours, name)
  win(s, 44, 14, 150, 104, 'WRITER LETTER', { bar: b1 })
  s.rect(47, 27, 143, 8, g4)
  for (const i of range(0, 9)) s.rect(49 + i * 10, 28, 7, 6, i % 3 ? g6 : g3)
  s.rect(48, 37, 141, 76, white)
  s.word('DEAR ALL', 74, 42, ink)
  lines(s, 58, 52, 120, 13, g2, 3)
  win(s, 116, 66, 126, 96, 'MINES', { bar: b1 })
  const r = random(44)
  for (const j of range(0, 8)) for (const i of range(0, 14)) {
    const x = 121 + i * 8, y = 92 + j * 8, open = r() > 0.5
    s.rect(x, y, 8, 8, open ? g4 : g3)
    s.rect(x, y, 7, 7, open ? g5 : white)
    s.rect(x + 1, y + 1, 6, 6, open ? g5 : g4)
    if (open && r() > 0.6) {
      const n = Math.floor(r() * 3)
      s.word(`${n + 1}`, x + 4, y + 1, [b2, gr1, r2][n])
    }
  }
  s.rect(121, 80, 112, 10, g4)
  s.word('010', 132, 83, r2)
  s.word('042', 222, 83, r2)
  s.oval(177, 85, 4, 4, a3)
  s.rect(0, 178, 256, 14, g4)
  s.rect(0, 178, 256, 1, white)
  s.rect(3, 180, 34, 10, g5)
  s.rect(6, 183, 4, 4, t2)
  s.word('START', 23, 183, ink)
  for (const i of [0, 1]) s.rect(42 + i * 52, 180, 50, 10, i ? g6 : g3)
  s.word('WRITER', 62, 183, ink)
  s.word('MINES', 110, 183, ink)
  s.word('10 42', 238, 183, ink)
})

// A workstation: windows with thick frames, a model in wires and a terminal
view('desktop_workstation', 256, 192, p1, s => {
  s.fade(0, 0, 256, 192, [p1, b1, b1])
  const thick = { bar: g3, back: ink, edge: [g5, g2] }
  win(s, 8, 8, 168, 130, 'MODELLER', thick)
  for (const i of range(1, 10)) for (const x of range(0, 160)) s.set(12 + x, 118 + Math.floor(i * i * 0.18), g1)
  // A ring drawn as a net of lines
  for (const a of range(0, 24)) for (const b of range(0, 260)) for (const [u, v] of [[a / 24, b / 260], [b / 260, a / 24]]) {
    const q = 40 + Math.cos(v * TAU) * 17, z = Math.sin(u * TAU) * q
    s.set(92 + Math.cos(u * TAU) * q, 74 - Math.sin(v * TAU) * 15 + z * 0.55, z > 8 ? t4 : z > -14 ? t3 : t1)
  }
  s.word('SMOOTH 24X24', 40, 128, t3)
  win(s, 120, 92, 128, 84, 'SHELL', thick)
  for (const i of range(0, 13)) {
    s.rect(125, 108 + i * 5, 4, 2, gr3)
    s.rect(131, 108 + i * 5, Math.floor(20 + random(i + 90)() * 84), 2, i % 4 === 1 ? a3 : gr2)
  }
  for (const i of range(0, 4)) {
    s.rect(184 + (i % 2) * 32, 10 + Math.floor(i / 2) * 32, 28, 28, g3)
    s.rect(186 + (i % 2) * 32, 12 + Math.floor(i / 2) * 32, 24, 24, g5)
  }
  s.ball(198, 24, 8, 8, [r1, r2, r4])
  s.rect(220, 16, 16, 16, b3)
  lines(s, 188, 48, 20, 5, g2, 8)
  for (const i of range(0, 7)) {
    const h = Math.ceil(random(i + 4)() * 18)
    s.rect(219 + i * 3, 66 - h, 2, h, gr2)
  }
})

// Hills under a blue sky, with round corners and a bright bar
view('desktop_meadow', 256, 192, b4, s => {
  s.fade(0, 0, 256, 110, [b2, b3, b4, b5, b6])
  for (const [x, y, r] of [[60, 34, 13], [76, 30, 17], [94, 36, 12], [180, 22, 10], [194, 18, 14], [210, 24, 9]]) s.ball(x, y, r * 1.4, r * 0.6, [b6, white, white])
  for (const x of range(0, 256)) {
    const far = 96 + Math.sin(x * 0.021 + 1) * 10, near = 124 + Math.sin(x * 0.016 + 4) * 16
    for (const y of range(Math.floor(far), 192)) s.set(x, y, y - far < 3 ? gr4 : mod(x + y * 2, 5) ? gr3 : gr2)
    for (const y of range(Math.floor(near), 192)) s.set(x, y, y - near < 2 ? gr4 : mod(x * 3 + y, 7) < 5 ? gr2 : gr1)
  }
  icon(s, 8, 8, [b1, g5, b3], 'PC')
  icon(s, 8, 36, [a2, a4, a3], 'MINE')
  icon(s, 8, 64, [g2, g6, gr3], 'BIN')
  win(s, 66, 40, 160, 112, 'INBOX 3 NEW', { bar: b2, edge: [b3, b1], back: white, high: 12 })
  s.rect(68, 55, 154, 10, b6)
  s.rect(68, 65, 42, 82, b5)
  for (const [i, t] of ['INBOX', 'SENT', 'NOTES', 'SPAM'].entries()) s.word(t, 89, 70 + i * 10, b1)
  for (const i of range(0, 7)) {
    s.rect(112, 67 + i * 11, 109, 10, i === 1 ? b4 : i % 2 ? g6 : white)
    s.rect(115, 69 + i * 11, 24 + (i * 7) % 12, 2, i < 3 ? ink : g3)
    s.rect(115, 73 + i * 11, 60 + (i * 17) % 34, 1, i === 1 ? white : g4)
  }
  s.fade(0, 176, 256, 16, [b4, b2, b2, b1])
  s.rect(0, 176, 46, 16, gr2)
  s.rect(0, 176, 46, 2, gr3)
  s.word('START', 25, 181, white, { shadow: gr1 })
  s.rect(52, 179, 60, 11, b3)
  s.word('INBOX', 78, 182, white)
  s.rect(206, 176, 50, 16, b3)
  s.word('11 20', 234, 181, white)
})

// A table of figures that somebody has to finish today
view('desktop_office', 320, 256, g5, s => {
  s.rect(0, 0, 320, 12, gr1)
  s.word('BUDGET 2004 FINAL', 46, 3, white)
  for (const i of range(0, 22)) s.rect(5 + i * 13, 16, 9, 8, [g3, b4, a3, gr3][i % 4])
  for (const i of range(0, 12)) s.rect(5 + i * 13, 28, 9, 7, g4)
  for (const i of range(0, 8)) {
    s.rect(20 + i * 37, 40, 36, 9, g4)
    s.word('ABCDEFGH'[i], 38 + i * 37, 42, ink)
  }
  for (const j of range(0, 19)) {
    s.rect(0, 50 + j * 10, 19, 9, g4)
    s.word(`${j + 1}`, 9, 52 + j * 10, ink)
    for (const i of range(0, 8)) {
      const r = random(j * 17 + i * 5 + 3)()
      s.rect(20 + i * 37, 50 + j * 10, 36, 9, j ? (i === 7 ? a4 : white) : gr4)
      if (!j || (i === 0 && j < 18)) s.rect(23 + i * 37, 53 + j * 10, Math.floor(12 + r * 14), 2, ink)
      else if (j < 18) s.word(`${Math.floor(120 + r * 870)}`, 43 + i * 37, 52 + j * 10, r < 0.14 ? r2 : g1)
    }
  }
  s.rect(158, 138, 136, 92, g3)
  s.rect(156, 136, 136, 92, white)
  s.word('SALES', 224, 140, ink)
  for (const i of range(0, 9)) for (const [k, c] of [b3, a2].entries()) {
    const h = Math.floor(14 + random(i * 3 + k)() * 48)
    s.rect(168 + i * 13 + k * 5, 220 - h, 5, h, c)
  }
  s.rect(164, 220, 122, 1, ink)
  s.rect(0, 242, 320, 14, g4)
  s.rect(3, 244, 40, 10, gr2)
  s.word('MENU', 23, 246, white)
  s.rect(48, 244, 70, 10, g6)
  s.word('BUDGET', 80, 246, ink)
  s.word('16 55', 300, 246, ink)
})

// A studio: dark tools round a photograph of a lake in the evening
const hills = field(8801, 5, 3)
view('desktop_studio', 512, 288, g1, s => {
  s.rect(0, 0, 512, 12, ink)
  s.word('NUCLEUS STUDIO', 40, 4, g5)
  for (const [i, t] of ['FILE', 'EDIT', 'IMAGE', 'LAYER', 'VIEW'].entries()) s.word(t, 104 + i * 30, 4, g3)
  for (const i of range(0, 14)) {
    s.rect(4, 18 + i * 14, 10, 10, i === 3 ? b3 : g2)
    s.rect(6, 22 + i * 14, 6, 2, g5)
  }
  s.rect(20, 14, 372, 258, ink)
  s.fade(40, 26, 332, 130, [p1, p2, k1, a2, a3, a4])
  s.ball(230, 128, 17, 17, [a4, white, white])
  for (const x of range(0, 332)) {
    const a = 112 + (hills(x * 0.2, 4) - 0.5) * 90, b = 136 + (hills(x * 0.3, 20) - 0.5) * 70
    for (const y of range(Math.floor(a), 156)) s.set(40 + x, y, y - a < 2 ? p3 : p2)
    for (const y of range(Math.floor(b), 156)) s.set(40 + x, y, y - b < 2 ? p2 : p1)
  }
  for (const y of range(156, 258)) for (const x of range(0, 332)) {
    const glint = Math.abs(x - 190 + Math.sin(y * 0.7) * 5) < 5 + (y - 156) * 0.32, ripple = mod(x + Math.floor(y / 2) * 7, 13) < 5 && y % 3 === 0
    s.set(40 + x, y, glint ? (y % 2 ? a4 : a2) : ripple ? p3 : y < 180 ? p2 : y < 220 ? b1 : p1)
  }
  for (const x of [40, 205, 370]) for (const y of [26, 256]) s.rect(x - 2, y - 2, 5, 5, white)
  for (const [y, h, name] of [[14, 84, 'CURVES'], [101, 70, 'COLOUR'], [174, 98, 'LAYERS']]) {
    s.rect(394, y, 116, h, g2)
    s.word(name, 416, y + 4, g5)
  }
  s.rect(402, 28, 100, 64, ink)
  for (const x of range(0, 100)) {
    const h = Math.ceil(6 + Math.exp(-(((x - 34) / 16) ** 2)) * 34 + Math.exp(-(((x - 74) / 11) ** 2)) * 22)
    s.rect(402 + x, 92 - h, 1, h, g1)
    s.set(402 + x, 91 - 60 * (x / 100) ** 0.8 - Math.sin(x / 16) * 2, white)
  }
  for (const [i, c] of [r2, gr2, b3].entries()) {
    s.rect(402, 120 + i * 15, 100, 4, c)
    s.rect(420 + i * 26, 117 + i * 15, 4, 10, white)
  }
  for (const [i, t] of ['GRADE', 'GLOW', 'MIST', 'PHOTO'].entries()) {
    s.rect(398, 188 + i * 20, 108, 18, i === 1 ? b2 : g1)
    s.rect(401, 190 + i * 20, 22, 14, [p3, a3, g4, p2][i])
    s.word(t, 446, 194 + i * 20, white)
    s.oval(499, 197 + i * 20, 3, 2, g5)
  }
  s.rect(0, 274, 512, 14, ink)
  for (const [i, c] of [b3, a3, gr3, p3, r3, t3, g4, k2, b5].entries()) s.rect(200 + i * 13, 276, 10, 10, c)
  s.word('14 08', 492, 279, g5)
})

// A race through a city at night, with everything a driver needs to know
view('desktop_game', 512, 288, ink, s => {
  s.fade(0, 0, 512, 150, [ink, p1, p1, p2, k1])
  s.ball(330, 92, 40, 40, [k1, k2, k3])
  for (const i of range(0, 8)) s.rect(290, 88 + i * 6, 82, 1 + Math.floor(i / 2), p2)
  const r = random(919)
  for (const i of range(0, 40)) {
    const w = Math.floor(12 + r() * 22), h = Math.floor(22 + r() * 84 * (Math.abs(i - 20) / 24 + 0.3)), x = i * 13 - 8
    s.rect(x, 150 - h, w, h, i % 2 ? ink : b1)
    for (const c of [a3, t3, k2, a3, t3, k2, a3, a3]) s.rect(x + 2 + Math.floor(r() * (w - 4)), 152 - h + Math.floor(r() * (h - 5)), 2, 1, c)
  }
  for (const y of range(150, 288)) {
    const t = (y - 150) / 138, half = 12 + t * 300, bend = (1 - t) ** 2 * 74, stripe = Math.floor(9 / (t + 0.06)) % 2
    for (const x of range(0, 512)) {
      const u = Math.abs(x - 256 - bend) / half
      s.set(x, y, u > 1 ? (stripe ? p1 : ink) : u > 0.94 ? (stripe ? k1 : t3) : Math.abs(u - 0.33) < 0.012 && stripe ? g5 : mod(x + y * 3, 7) ? g1 : ink)
    }
  }
  // The car from behind
  s.oval(256, 252, 62, 8, ink)
  for (const x of [200, 298]) s.rect(x, 222, 14, 28, ink)
  for (const y of range(0, 46)) {
    const half = Math.floor(y < 18 ? 28 + y * 1.1 : 54 + Math.min(4, y - 18))
    s.rect(256 - half, 198 + y, half * 2, 1, y < 16 && y > 2 ? b1 : y < 22 ? t3 : y < 34 ? t2 : t1)
  }
  for (const x of [206, 284]) s.rect(x, 224, 22, 6, r3)
  s.rect(238, 231, 36, 9, g6)
  s.word('NUC 1', 256, 233, ink)
  s.rect(194, 192, 124, 5, t1)
  for (const x of [222, 286]) s.rect(x, 196, 4, 8, ink)
  // How fast, where, and how far round
  for (const i of range(0, 60)) for (const k of range(0, 8)) {
    const a = Math.PI * (0.8 + i * 0.024)
    s.set(456 + Math.cos(a) * (36 + k), 244 + Math.sin(a) * (36 + k), i < 42 ? (i > 35 ? r3 : t3) : g2)
  }
  s.large('218', 456, 232, white)
  s.word('KMH', 456, 247, t3)
  s.word('POS', 24, 12, t3)
  s.large('2', 18, 21, white)
  s.word('OF 8', 40, 26, g5)
  s.word('LAP 2 OF 3', 256, 10, white)
  s.word('01 42 88', 256, 19, a3)
  for (const a of range(0, 220)) {
    const t = (a / 220) * TAU
    s.rect(Math.round(50 + Math.cos(t) * 30 + Math.cos(t * 2) * 8), Math.round(240 + Math.sin(t) * 24 + Math.sin(t * 3) * 4), 2, 2, g5)
  }
  s.rect(72, 224, 5, 5, t3)
  s.rect(60, 262, 4, 4, r3)
})

// Text on black, for a machine that has no time for pictures
view('desktop_console', 256, 192, ink, s => {
  s.word('NUCLEUS SERVER 9', 44, 6, white)
  for (const i of range(0, 26)) {
    const r = random(i * 7 + 31), ok = r() > 0.14, y = 18 + i * 6
    s.rect(8, y, 8, 2, g3)
    s.rect(20, y, Math.floor(40 + r() * 90), 2, g4)
    for (const x of [212, 233]) s.rect(x, y - 1, 1, 4, g3)
    s.rect(216, y, 14, 2, ok ? gr3 : a3)
  }
  s.rect(8, 178, 40, 2, gr3)
  s.rect(52, 176, 4, 6, white)
})

// Ribbons of silk, a thin bar above and a row of round icons below
const lap = (s, icons, cx, y, size, gap) => {
  const w = icons.length * (size + gap) + gap * 2, x = Math.round(cx - w / 2)
  s.rect(x, y - gap, w, size + gap * 2, g6)
  for (const [i, [back, mark]] of icons.entries()) {
    const u = x + gap + i * (size + gap) + Math.floor(gap / 2)
    for (const j of range(0, size)) {
      const cut = j === 0 || j === size - 1 ? 2 : j === 1 || j === size - 2 ? 1 : 0
      s.rect(u + cut, y + j, size - cut * 2, 1, back)
    }
    s.ball(u + size / 2, y + size / 2, size * 0.24, size * 0.24, [mark, mark, mark])
  }
}
const DOCK = [[b3, white], [gr3, white], [a3, r2], [k1, white], [p2, p3], [r3, white], [ink, t3], [g4, g1], [t2, white]]
view('desktop_silk', 512, 288, p1, s => {
  for (const x of range(0, 512)) for (const y of range(0, 288)) {
    const a = y - 150 - Math.sin(x * 0.011 + 0.6) * 58 + x * 0.06, b = y - 190 - Math.sin(x * 0.014 + 2.6) * 46 - x * 0.08, c = y - 240 - Math.sin(x * 0.009 + 4.4) * 40 + x * 0.05, [v, ramp] = c > 0 ? [c / 90, [a4, a3, k2, k1]] : b > 0 ? [b / 80, [k3, k2, k1, p2]] : a > 0 ? [a / 80, [p3, p2, b2, b1]] : [(a + 200) / 200, [b1, b2, b3, b4]]
    const at = Math.max(0, Math.min(0.999, v)) * 3, k = Math.floor(at)
    s.set(x, y, ramp[k + (at - k > (mod(x, 2) * 2 + mod(x + y, 2) * 3 + 1) / 7 ? 1 : 0)])
  }
  s.rect(0, 0, 512, 10, g6)
  s.oval(9, 5, 3, 3, (u, v) => (u * u + v * v > 0.4 || u * u + v * v < 0.1 ? ink : null))
  for (const [i, t] of ['STUDIO', 'FILE', 'EDIT', 'VIEW'].entries()) s.word(t, 34 + i * 28, 3, ink)
  s.word('09 41', 494, 3, ink)
  lap(s, DOCK, 256, 264, 16, 4)
})
// Water blue, with stripes as fine as a pin
view('desktop_aqua', 256, 192, b3, s => {
  for (const x of range(0, 256)) for (const y of range(0, 192)) {
    const v = y / 192 + Math.sin(x * 0.02 + y * 0.012) * 0.22, at = Math.max(0, Math.min(0.999, v)) * 4, k = Math.floor(at)
    s.set(x, y, [b1, b2, b3, b4, b5][k + (at - k > (mod(x, 2) * 2 + mod(x + y, 2) * 3 + 1) / 7 ? 1 : 0)])
  }
  s.rect(40, 30, 168, 108, g3)
  for (const y of range(0, 106)) s.rect(41, 31 + y, 166, 1, y % 2 ? white : g6)
  for (const [i, c] of [r3, a3, gr3].entries()) s.ball(48 + i * 8, 37, 2.5, 2.5, [c, c, white])
  s.word('MY DISC', 124, 35, ink)
  for (const i of range(0, 6)) {
    const x = 66 + (i % 3) * 52, y = 52 + Math.floor(i / 3) * 40
    s.rect(x - 11, y, 22, 17, b3)
    s.rect(x - 11, y, 22, 3, b2)
    s.word(['MUSIC', 'PHOTOS', 'FILMS', 'WORK', 'GAMES', 'POST'][i], x, y + 21, ink)
  }
  s.rect(0, 0, 256, 11, white)
  s.oval(10, 5, 3, 3, b2)
  for (const [i, t] of ['FILES', 'EDIT', 'VIEW'].entries()) s.word(t, 36 + i * 30, 3, ink)
  s.word('12 00', 240, 3, ink)
  lap(s, DOCK.slice(0, 7), 128, 170, 15, 4)
})
