// What is painted and stuck up on shops, schools and offices: the colours of walls, what stands over the door, and lettering
// for windows. Posters and boards are in posters.mjs, and the shapes that wear them in fittings.mjs and fronts.mjs
import { ink, g1, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, n1, n2, n3, n4, n5, k2, k3, ramps } from '../lib.mjs'
import { range, mod } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { soft, fine } from './common.mjs'
import { sheet, wide } from './print.mjs'

const [t1, t2, t3, t4] = ramps.teal, TAU = Math.PI * 2
// A picture for one whole side of a thing. glow lists the colours that light up. Without a back it is cut out along what is drawn
export const art = (name, [w, h], back, draw, { glow, rough = 0.6, metal = 0 } = {}) => {
  const s = sheet(w, h, back)
  draw(s, w, h)
  s.paint(name, [rough, 0.2, { fit: 'face', size: [w, h], lift: 0, metal, ...(glow && { glow: 0.8 }), ...(!back && { alpha: 'cutout' }) }], null, (x, y) => ({ ...(!back && { alpha: s.px[y * w + x] ? 1 : 0 }), glow: glow?.includes(s.px[y * w + x]) ? s.px[y * w + x] : null }))
}
export const all = (list, draw) => list.forEach(draw)
export const left = (s, text, x, y, c, more) => s.word(text, x + wide(text) / 2, y, c, more), right = (s, text, x, y, c, more) => s.word(text, x - wide(text) / 2, y, c, more)
// Big letters across w pixels from the middle
export const big = (s, text, cx, y, w, h, t, fill, more) => s.stroke(text, cx, y, { w: (w - (t * 2 + 1) * (text.length - 1)) / text.length, h, t, fill, o: 0, ...more })
export const border = (s, w, h, c, at = 0, thick = 1) => all([[at, at, w - at * 2, thick], [at, h - at - thick, w - at * 2, thick], [at, at, thick, h - at * 2], [w - at - thick, at, thick, h - at * 2]], b => s.rect(...b, c))
export const line = (s, x0, y0, x1, y1, c, r = 0.6) => {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) || 1
  all(range(0, n + 1), i => {
    const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n
    r < 0.9 ? s.set(x, y, c) : s.oval(x, y, r, r, c)
  })
}
export const house = (s, x, y, w, wall, tiles) => {
  all(range(0, Math.ceil(w * 0.4)), i => s.rect(x - w * 0.6 + i * 1.5, y - i, w * 1.2 - i * 3, 1, tiles))
  s.rect(x - w / 2, y + 1, w, w * 0.6, wall)
  for (const u of [-0.32, 0.12]) s.rect(x + w * u, y + w * 0.12, w * 0.2, w * 0.18, b4)
  s.rect(x - w * 0.05, y + w * 0.36, w * 0.14, w * 0.25, r2)
}

section('wall')
{
  const tints = { sage: [gr3, gr4, gr4, t4], blush: [k2, k2, k3, k3], navy: [ink, b1, b1, b2], mustard: [a1, a2, n3, a4], brick: [r1, r2, a1, n3], cream: [n3, n4, n5, n5], plum: [ink, p1, p1, p2], duck: [t1, t2, t2, t3] }
  for (const [name, ramp] of Object.entries(tints)) part(`paint_${name}`, [0.8, 0.2, { lift: 0.1 }], (x, y) => [ramp, 0.62 + (fine(x, y) - 0.5) * 0.14 + (soft(x, y) - 0.5) * 0.12, fine(x, y) * 0.3])
  // Brown paper, for bags and for wrapping
  part('paper_kraft', [0.9, 0.1, { lift: 0.1 }], (x, y) => [[n3, n4, n4, n5], 0.5 + (fine(x * 3, y) - 0.5) * 0.4, fine(x, y) * 0.3])
  const metro = (name, ramp) => part(name, [0.1, 1], (x, y) => {
    const row = Math.floor(y / 8), u = mod(x + (row % 2) * 8, 16), v = mod(y, 8), edge = u < 1 || v < 1
    return [edge ? [g4, g5] : ramp, edge ? 0.5 : 0.55 + (u < 2 || v < 2 ? 0.3 : 0) - (v > 6 ? 0.2 : 0) + (soft(x + row * 9, y) - 0.5) * 0.25, edge ? 0 : 1]
  })
  metro('tile_metro_sage', [gr2, gr3, gr4, t4])
  metro('tile_metro_blue', [b1, b2, b3, b5])
  part('tile_check_red', [0.15, 0.6], (x, y) => {
    const on = (Math.floor(x / 8) + Math.floor(y / 8)) % 2, edge = mod(x, 8) < 1 || mod(y, 8) < 1
    return [on ? [r1, r2, r3, r4] : [g5, g6, white], edge ? 0.2 : 0.65, edge ? 0 : 1]
  })
  // Stems that climb with a leaf to either side
  part('wallpaper_botanical', [0.85, 0.1, { lift: 0 }], (x, y) => {
    const u = mod(x, 32), v = mod(y + (x > 31 ? 8 : 0), 64), bend = 16 + Math.sin((v / 64) * TAU) * 5, d = Math.abs(u - bend), leaf = mod(v, 16) - 8, on = d < 1 || ((d - 6) / 5) ** 2 + ((leaf + d * 0.6 - 2) / 3) ** 2 < 1
    return on ? [[gr1, gr2, gr3, gr4], 0.35 + (u > bend ? 0.3 : 0), 0.6] : [[n4, n5, n5], 0.7 + (fine(x, y) - 0.5) * 0.2, 0.4]
  })
  part('wallpaper_wheat', [0.85, 0.1, { lift: 0 }], (x, y) => {
    const u = Math.abs(mod(x + (Math.floor(y / 32) % 2) * 16, 32) - 16), v = mod(y, 32), ear = v > 3 && v < 17 && u > 0.5 && u < 4 && mod(v + u, 4) < 3, stem = u < 0.8 && v > 12 && v < 29
    return ear || stem ? [[a1, a2, a3], ear ? 0.7 : 0.4, 0.6] : [[n4, n5, n5], 0.75 + (fine(x, y) - 0.5) * 0.15, 0.4]
  })
}

// Over the door, in two lengths, for wide shops and for narrow ones
section('shopfront')
{
  const board = (name, w, back, draw, glow = []) => art(`fascia_${name}`, [w, 32], back, s => {
    draw(s, w / 2)
    for (const y of [0, 31]) s.rect(0, y, w, 1, ink)
  }, { glow: glow.length ? glow : undefined, rough: 0.4 })
  board('corner', 256, r2, (s, m) => {
    s.rect(0, 22, 256, 10, a3)
    big(s, 'PARKSIDE STORES', m, 5, 196, 11, 1.6, white)
    s.word('NEWS   FOOD   DRINKS   PARCELS   OPEN LATE', m, 25, r1)
  }, [white, a3])
  board('pharmacy', 256, white, (s, m) => {
    s.rect(0, 0, 256, 4, gr3)
    big(s, 'WELLBECK PHARMACY', m + 14, 10, 206, 13, 1.3, gr2)
    s.rect(6, 13, 18, 6, gr3)
    s.rect(12, 7, 6, 18, gr3)
  }, [gr3, gr2])
  board('electronics', 256, b1, (s, m) => {
    for (const x of range(0, 256)) if (x % 9 < 6) s.rect(x, 27 - ((x * 7) % 5), 1, 2, b2)
    big(s, 'VOLT AND WIRE', m, 8, 180, 15, 2, a4)
    for (const x of [18, 238]) s.print(['..##', '.##.', '####', '..##', '.##.', '.#..'], x, 12, a3)
  }, [a4, a3])
  board('superstore', 256, ink, (s, m) => {
    s.rect(0, 0, 256, 3, p3)
    big(s, 'MAINBOARD', m, 8, 170, 16, 2.4, white)
    for (const x of [12, 218]) for (const i of range(0, 4)) {
      s.rect(x + i * 7, 9, 5, 14, i % 2 ? p3 : a3)
      s.rect(x + i * 7 + 1, 24, 3, 2, g4)
    }
  }, [white, p3, a3])
  board('computers', 128, n5, (s, m) => {
    s.rect(0, 23, 128, 9, b2)
    big(s, 'BEIGE BOX', m, 5, 112, 14, 2, b2)
    s.word('SALES  REPAIRS  UPGRADES', m, 25, white)
  }, [n5, white])
  board('boutique', 256, n5, (s, m) => big(s, 'MAISON ODETTE', m, 10, 190, 12, 0.9, ink, { gap: 6 }))
  board('repair', 128, a3, (s, m) => {
    s.rect(0, 24, 128, 8, ink)
    big(s, 'FIX IT', m + 8, 6, 62, 12, 2.2, ink)
    s.word('PHONES LAPTOPS SHOES', m, 26, a4)
    s.oval(20, 12, 8, 8, (u, v) => (u * u + v * v > 0.3 || (Math.abs(u) < 0.3 && v < 0) ? ink : null))
  }, [a3])
  board('lettings', 128, t1, (s, m) => {
    big(s, 'NEST AND KEY', m + 10, 6, 90, 10, 0.9, white)
    s.word('SALES AND LETTINGS', m + 10, 22, t4)
    house(s, 13, 14, 14, white, t4)
  }, [white])
  board('dentist', 256, b5, (s, m) => {
    big(s, 'BRIGHT SIDE DENTAL', m + 12, 9, 200, 13, 1.3, b1)
    s.ball(18, 13, 8, 8, [g5, white, white])
    for (const x of [13, 23]) s.ball(x, 21, 3, 6, [g5, white, white])
  })
  const pole = [r3, white, b3, white]
  board('barber', 128, ink, (s, m) => {
    big(s, 'KEEN EDGE', m, 6, 88, 11, 1.3, n5)
    s.word('BARBERS', m, 22, a3, { tall: true })
    for (const x of range(0, 128)) if (x < 12 || x > 115) for (const y of range(1, 31)) s.set(x, y, pole[Math.floor(mod(x + y, 16) / 4)])
  }, [n5])
  board('launderette', 256, b3, (s, m) => {
    for (const i of range(0, 26)) s.ball((i * 41) % 256, (i * 13) % 32, 2 + (i % 3), 2 + (i % 3), [b2, b4, b6])
    big(s, 'SUDS LAUNDERETTE', m, 9, 206, 13, 1.6, white, { edge: b1, o: 1.5 })
  }, [white])
  board('chippy', 128, b2, (s, m) => {
    big(s, 'THE COD FATHER', m, 5, 116, 11, 0.8, a4)
    s.word('FISH AND CHIPS', m, 21, white, { tall: true })
  }, [a4, white])
  board('bank', 256, b1, (s, m) => {
    big(s, 'HARBOUR BANK', m + 10, 9, 160, 13, 1.4, n5)
    s.oval(32, 16, 10, 10, a3)
    for (const y of [13, 17, 21]) all(range(0, 16), i => s.set(24 + i, y + Math.sin(i * 0.8) * 1.4, b1))
  }, [n5])
  board('motors', 256, ink, (s, m) => {
    s.rect(0, 26, 256, 2, r3)
    big(s, 'MERIDIAN MOTORS', m, 8, 196, 13, 1.5, white, { slant: 0.2 })
  }, [white, r3])
  board('garage', 256, r2, (s, m) => {
    for (const x of range(0, 256)) for (const y of range(26, 31)) s.set(x, y, (Math.floor(x / 3) + Math.floor(y / 3)) % 2 ? ink : white)
    big(s, 'DUNNOCK AUTO REPAIRS', m, 7, 222, 13, 1.2, a4)
  })
  board('school', 256, gr1, (s, m) => {
    big(s, 'ORBIT LANE SCHOOL', m, 5, 190, 11, 1.1, a4)
    s.word('BE KIND   BE CURIOUS   BE BRAVE', m, 22, white)
  })
  board('university', 256, n2, (s, m) => big(s, 'UNIVERSITY OF HALDEN', m, 10, 222, 12, 0.9, n5))
  board('offices', 128, g1, (s, m) => {
    s.word('FOUNDRY STUDIOS', m, 6, white, { tall: true })
    s.word('DESKS AND ROOMS TO LET', m, 19, a3)
  }, [white])
  board('pub', 256, gr1, (s, m) => {
    border(s, 256, 32, a2, 3)
    big(s, 'THE SLEEPY BADGER', m, 9, 190, 13, 1.2, a4)
  })

  // Stuck on the inside of the glass. The first line may be big, as [text, y, width, height, thickness]
  const decal = (name, rows, c, d = c) => art(`decal_${name}`, [128, 64], null, s => all(rows, ([text, y, w, h, t], i) => (w ? big(s, text, 64, y, w, h, t, i ? d : c) : s.word(text, 64, y, i ? d : c, { tall: true }))), { rough: 0.3 })
  decal('bakery', [['FRESH BREAD', 6, 112, 14, 1.2], ['BAKED HERE EVERY DAY', 30], ['CAKES   PIES   ROLLS', 44]], white, a4)
  decal('cafe', [['COFFEE', 6, 100, 18, 2], ['BREAKFAST AND LUNCH', 34], ['FREE REFILLS', 48]], white, n4)
  decal('books', [['NEW   USED   RARE', 8], ['COME IN AND READ', 22], ['BOOKS BOUGHT', 48]], a4, a3)
  decal('flowers', [['FLOWERS', 8, 110, 16, 1.8], ['WEDDINGS   BOUQUETS', 36]], white, k3)
  decal('pharmacy', [['PRESCRIPTIONS', 8, 120, 11, 0.9], ['ASK US ANYTHING', 30], ['FLU JABS   ADVICE', 44]], gr2, gr3)
  decal('sale', [['SALE', 6, 112, 40, 5]], r3)
  decal('barber', [['WALK IN', 8, 80, 14, 1.4], ['CUT   SHAVE   BEARD TRIM', 34]], white, a4)
  decal('laundry', [['OPEN ALL DAY', 8, 116, 13, 1.1], ['WASH   DRY   IRON', 32], ['SERVICE WASHES', 46]], white, b6)
  decal('dentist', [['NEW PATIENTS', 8, 114, 12, 1], ['WELCOME', 32]], b1)
  decal('repair', [['SCREENS', 6, 100, 14, 1.8], ['FIXED WHILE YOU WAIT', 32], ['KEYS CUT   HEELS', 46]], a4, white)
  decal('superstore', [['BUILD DAY', 6, 112, 15, 1.6], ['EVERY SATURDAY', 30], ['BRING A FRIEND', 44]], white, a4)
  decal('computers', [['PC SLOW', 8, 108, 14, 1.5], ['WE CAN HELP', 30], ['NO FIX NO FEE', 46]], a4, white)
  decal('chippy', [['FRYING TODAY', 8, 116, 13, 1.1], ['COD   HADDOCK   PIES', 34]], a4, white)
  decal('boutique', [['NEW SEASON', 20, 90, 9, 0.8]], white)
  // By the handle: how to open it, when it is open, and how to pay
  art('decal_door', [32, 64], null, s => {
    s.rect(2, 2, 28, 12, white)
    s.word('PUSH', 16, 4, b1, { tall: true })
    s.rect(4, 20, 24, 26, ink)
    s.word('HOURS', 16, 23, white)
    for (const y of range(0, 6)) s.rect(7, 31 + y * 2, 18 - (y % 3) * 2, 1, g4)
    s.rect(4, 50, 11, 7, b2)
    s.rect(17, 50, 11, 7, a3)
    s.rect(17, 52, 11, 2, r3)
  }, { rough: 0.3 })

  // Signs that hang out over the pavement, stand on a lawn, or say who is behind which door
  part('barber_stripes', [0.2, 0.2, { lift: 0 }], (x, y) => [[pole[Math.floor(mod(x + y, 64) / 16)]], 0.5, 0.5])
  art('sign_pharmacy', [64, 64], gr1, s => {
    for (const [k, c] of [[0, gr4], [4, gr3]]) {
      s.rect(22 + k, 4 + k, 20 - k * 2, 56 - k * 2, c)
      s.rect(4 + k, 22 + k, 56 - k * 2, 20 - k * 2, c)
    }
  }, { glow: [gr4, gr3] })
  art('sign_pub', [64, 96], gr1, s => {
    border(s, 64, 96, a2, 2)
    s.oval(32, 40, 24, 24, b1)
    s.ball(42, 26, 5, 5, [a3, a4, white])
    // A badger, fast asleep
    s.ball(27, 51, 15, 10, [g1, g3, g4])
    s.ball(41, 52, 10, 7, [g5, white, white])
    for (const d of [-1, 1]) all(range(0, 4), i => s.rect(34, 51 + d * 3 + i - 2, 14, 1, i === 1 || i === 2 ? ink : g1))
    all(range(0, 3), i => s.rect(35, 50 + i, 16, 1, white))
    for (const y of [45, 59]) s.oval(35, y, 2.5, 2.5, ink)
    s.oval(51, 52, 2, 2, ink)
    for (const [x, y] of [[50, 42], [54, 36]]) s.word('Z', x, y, white)
    s.word('THE SLEEPY', 32, 72, a4, { tall: true })
    s.word('BADGER', 32, 83, a4, { tall: true })
  })
  art('sign_school', [128, 64], gr1, s => {
    border(s, 128, 64, a3, 2)
    s.oval(20, 20, 12, 12, a3)
    s.oval(20, 20, 9, 9, gr1)
    s.word('OL', 20, 17, a4, { tall: true })
    s.word('ORBIT LANE', 78, 10, white, { tall: true })
    s.word('PRIMARY SCHOOL', 78, 22, white, { tall: true })
    s.rect(8, 36, 112, 1, a3)
    s.word('ALL VISITORS PLEASE', 64, 42, gr4)
    s.word('REPORT TO RECEPTION', 64, 51, gr4)
  })
  art('sign_university', [128, 64], n2, s => {
    border(s, 128, 64, n4, 2)
    for (const y of range(0, 22)) s.rect(12 + Math.max(0, y - 12) * 0.8, 10 + y, 18 - Math.max(0, y - 12) * 1.6, 1, y < 8 ? a3 : b2)
    s.word('UNIVERSITY', 80, 9, n5, { tall: true })
    s.word('OF HALDEN', 80, 20, n5, { tall: true })
    all([['LIBRARY', 'GREAT HALL'], ['SCIENCE', 'UNION']], (row, i) => all(row, (t, k) => left(s, t, 12 + k * 56, 42 + i * 9, n4)))
  })
  art('sign_offices', [64, 64], g1, s => {
    border(s, 64, 64, g3, 1)
    all([['1', 'HALE LAW'], ['2', 'ABACUS TAX'], ['3', 'TINT DESIGN'], ['4', 'TO LET']], ([n, who], i) => {
      left(s, n, 5, 8 + i * 13, a3, { tall: true })
      left(s, who, 12, 9 + i * 13, white)
    })
  })
  const plate = (name, text, back, c) => art(`sign_${name}`, [64, 16], back, s => {
    border(s, 64, 16, c)
    s.word(text, 32, 5, c, { tall: true })
  })
  plate('staff', 'STAFF ONLY', b1, white)
  plate('fitting', 'TRY IT ON', n5, ink)
  plate('teller', 'NEXT PLEASE', g1, a4)
  plate('toilets', 'TOILETS', n2, n5)
  plate('surgery', 'SURGERY 1', b1, white)
}
