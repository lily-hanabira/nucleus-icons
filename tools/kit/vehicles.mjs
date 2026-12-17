// Cars and trucks. All of them stand on axles from one base, and a chassis says how many there are, where, and what is above.
// A body is cut from one smooth outline into panels, so that a door, a lid or a pane always meets what is next to it.
// Everything is written for the right, at -x, and mirrored. See scripts/lib/vehicle.js for how it moves
import { range } from '../pixels.mjs'
import { box, panel, lathe, tube, ball, both, each } from '../prop-lib.mjs'

const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), flat = list => [list].flat(9).filter(Boolean)
// The value at x of a line through [x, value] points, smoothed
const line = points => x => {
  const i = points.findIndex(([p]) => p > x)
  if (i === 0) return points[0][1]
  if (i < 0) return points.at(-1)[1]
  const [[x0, a], [x1, b]] = [points[i - 1], points[i]]
  return mix(a, b, (x - x0) / (x1 - x0))
}
const steps = (a, b, n) => range(0, n + 1).map(i => mix(a, b, i / n))
const sheet = (texture, rows, extra) => ({ shape: 'sheet', texture, rows, at: [0, 0, 0], ...extra })
const on = (bone, parts) => flat(parts).map(p => ({ ...p, bone: p.bone ?? bone }))
// A lining behind a panel, and the edge all round it
const backed = (rows, [dx, dy, dz], texture, rim, extra) => {
  const inner = rows.map(row => row.map(([x, y, z]) => [x + dx, y + dy, z + dz])), edge = (a, b) => sheet(rim, [a, b], { tile: 0.5, facet: true, double: true })
  return [sheet(texture, inner.map(row => [...row].reverse()), extra), edge(inner[0], rows[0]), edge(rows.at(-1), inner.at(-1)), edge(inner.map(r => r[0]), rows.map(r => r[0])), edge(rows.map(r => r.at(-1)), inner.map(r => r.at(-1)))]
}

// ---- The base. spec is a list of axles as { z, half, r, steer, on, w, rim, twin }. Gives the parts for the wheels and what joins
// them, on bones of their own, and what a rig needs to know
const wheel = (bone, x, r, z, w, rim) => {
  const s = Math.sign(x), b = w / 2
  return on(bone, [
    lathe('tyre_tread', [[r - 0.03, -b], [r, -b * 0.72], [r, b * 0.72], [r - 0.03, b]], [x, r, z], { turn: [0, 0, 90], sides: 18, open: 'both' }), lathe('rubber', [[r - 0.03, 0], [r * 0.78, 0.012]], [x + s * b, r, z], { turn: [0, 0, s * -90], sides: 18, open: 'both', tile: 0.3 }),
tube(rim, r * 0.95, 0.004, [x + s * (b - 0.002), r, z], { turn: [0, 0, s * -90], sides: 18, cap: rim, fit: 'face' }), tube('rubber', r * 0.94, 0.01, [x - s * b, r, z], { turn: [0, 0, s * 90], sides: 12 }),
  ])
}
export const axleBase = spec => ({
  axles: spec.map(({ z, half, r, steer, on: behind }) => ({ z, half, r, ...(steer && { steer }), ...(behind && { on: behind }) })),
  parts: spec.flatMap(({ z, half, r, w = 0.2, rim, twin }, i) => [
    each([['r', -1], ['l', 1]], ([n, s]) => [wheel(`wheel_${i}${n}`, s * half, r, z, w, rim), twin && wheel(`wheel_${i}${n}`, s * (half - w * 1.15), r, z, w, rim)]),
    on(`axle_${i}`, [tube('iron_cast', r * 0.13, (half - w / 2) * 2, [half - w / 2, r, z], { turn: [0, 0, 90], sides: 8, tile: 0.4 }), ball('iron_cast', r * 0.34, [0.08, r * 0.66, z], { sides: 8, rings: 4, tile: 0.4 }), each([-1, 1], s => box('rubber', [0.06, r * 0.5, 0.06], [s * (half - w * 1.6), r, z]))]),
  ]).flat(9).filter(Boolean),
})

// ---- The outline of a body. half(z, y) is how wide it is there, ends how far the nose and the tail bulge over their corners
const CURVE = [-1, -0.97, -0.88, -0.7, -0.36, 0, 0.36, 0.7, 0.88, 0.97, 1], within = (a, b) => [a, ...CURVE.filter(u => u > a + 0.02 && u < b - 0.02), b]
// A panel on the right side. from and to give where it starts and ends at each height, and foot where it ends below
const side = (S, texture, { from, to, top, foot, rows = 4, cols = 6, at = 0, stops }, extra) => {
  const us = stops ?? steps(0, 1, cols)
  return sheet(texture, steps(0, 1, rows).map(v => us.map(u => {
    const guess = mix(from(top), to(top), u), y = mix(typeof top === 'function' ? top(guess) : top, typeof foot === 'function' ? foot(mix(from(0), to(0), u)) : foot, v), z = mix(from(y), to(y), u)
    return [-S.half(z, y) + at, y, z]
  })), extra)
}
const still = z => () => z
// Across the nose or the tail, from u0 to u1 of its width and y0 down to y1
const front = (S, texture, u0, u1, y0, y1, { rows = 3, out = 0 } = {}, extra) => sheet(texture, steps(y0, y1, rows).map(y => within(u0, u1).map(u => [u * S.half(S.nose + S.lead(y), y), y, S.nose + S.lead(y) + S.ends * (1 - Math.abs(u) ** 3.2) + out])), extra)
const rear = (S, texture, u0, u1, y0, y1, { rows = 3, out = 0 } = {}, extra) => sheet(texture, steps(y0, y1, rows).map(y => within(u0, u1).map(u => [-u * S.half(S.tail - S.trail(y), y), y, S.tail - S.trail(y) - S.ends * 0.7 * (1 - Math.abs(u) ** 3.2) - out])), extra)
// A lid or a roof: rows from back to front, each across the body
const over = (S, texture, zs, high, u0, u1, crown, extra) => sheet(texture, zs.map(z => within(u0, u1).map(u => [u * S.wide(z), high(z) + crown * (1 - u * u), z])), extra)

// ---- What is inside
const seat = (texture, [x, y, z], { tilt = 12, w = 0.5, high = 0.6 } = {}) => [
  box(texture, [w, 0.13, 0.5], [x, y - 0.24, z + 0.12], { turn: [-5, 0, 0], taper: [0.94, 0.94] }), box(texture, [w, high, 0.12], [x, y - 0.13, z - 0.19], { turn: [-tilt, 0, 0], taper: [0.86, 0.8] }),
  box(texture, [w * 0.5, 0.17, 0.08], [x, y - 0.11 + high, z - 0.21 - high * 0.2], { turn: [-tilt, 0, 0], taper: [0.8, 0.8] }), box('plastic_black', [w * 0.8, 0.1, 0.4], [x, y - 0.34, z + 0.1]),
]
// A seat holds the hips, and the wheel is made to meet the hands of whoever sits there
const WHEEL = [0, 0.385, 0.4], TILT = 18
const steering = ([x, y, z], r = 0.165) => {
  const at = [x + WHEEL[0], y + WHEEL[1], z + WHEEL[2]], rad = TILT / 57.3, off = ([a, b]) => [at[0] + a, at[1] + b * Math.cos(rad), at[2] + b * Math.sin(rad)]
  const rimAt = a => off([Math.sin(a) * r, Math.cos(a) * r]), n = 12
  return [
    on('steering', [range(0, n).map(i => limbed(rimAt((i / n) * Math.PI * 2), rimAt(((i + 1) / n) * Math.PI * 2))), each([[-1, 0.1], [1, 0.1], [0, -1]], ([a, b]) => limbed(at, off([a * r, b * r]), 0.012, 'plastic_black')), lathe('plastic_black', [[0.055, 0], [0.05, 0.03]], off([0, 0]), { turn: [TILT - 90, 0, 0], sides: 10, tile: 0.1 })]),
    limbed([at[0], at[1] - 0.01, at[2] + 0.02], [at[0], at[1] - 0.1, at[2] + 0.36], 0.03, 'plastic_black'),
  ]
}
// A rod between two points
const limbed = (a, b, r = 0.014, texture = 'rubber') => {
  const d = b.map((v, i) => v - a[i]), long = Math.hypot(...d)
  return tube(texture, r, long, a, { turn: [Math.acos(clamp(d[1] / long, -1, 1)) * 57.2958, Math.atan2(d[0], d[2]) * 57.2958, 0], sides: 6, tile: 0.2 })
}
const lamps = (lamp, parts) => flat(parts).map(p => ({ ...p, lamp }))
const beams = (at, spread) => both(lamps('beam', [lathe('beam_head', [[spread, 4.5], [spread * 0.12, 0]], at, { turn: [93, 0, 0], sides: 12, open: 'both', double: true, shadow: false, fit: 'face' })]))
const horn = at => lamps('horn', [panel('beam_horn', [1.1, 1.1], at, { double: true, shadow: false })])
const puffs = (j, pipe, r) => range(0, 5).map(i => ({ ...ball('plume_exhaust', r, [pipe[0], pipe[1] - r, pipe[2]], { sides: 8, rings: 5, fit: 'face' }), bone: `puff_${j}${i}`, shadow: false }))

// ---- Cars. Lengths in metres: nose and tail, cowl for the foot of the windscreen, brow for its top, crest and deck the same
// at the back, sill, belt and roof for heights
function car({ long, width, sill = 0.27, belt, roof, cowl, brow, crest, deck, axles, r, lip, doors, seats, lid, tailTop, noseTop, taste = {}, crown = 0.05, rake = 0.04, seatOf = 'car_seat', rim = 'wheel_alloy', mass = 1200, boot, tyre = 0.2, extra }) {
  const paint = taste.paint ?? 'car_paint_red', trim = 'plastic_black', nose = long / 2 - 0.32, tail = -long / 2 + 0.26, half0 = width / 2, [zf, zr] = axles, half = half0 - tyre / 2 - 0.025, low = sill - 0.07
  const lead = line([[low - 0.03, -0.06], [sill + 0.06, 0.03], [sill + 0.2, 0.04], [noseTop - 0.14, 0.0], [noseTop, -0.06]]), trail = line([[low - 0.03, -0.04], [sill + 0.1, 0.05], [sill + 0.28, 0.04], [tailTop - 0.1, 0], [tailTop, -0.03]])
  // Where the corners of the nose and the tail are at the top, which is where the bonnet and the deck end too
  const noseEnd = nose + lead(noseTop), tailEnd = tail - trail(tailTop)
  const hatch = lid.kind === 'hatch', top = line([[tailEnd, tailTop], [deck, belt + 0.02], [deck + 0.3, belt], [cowl - 0.25, belt], [cowl, belt - 0.005], ...(taste.hump ? [[zf + 0.2, taste.hump]] : []), [noseEnd, noseTop]]), gone = y => clamp((y - belt) / (roof - belt), 0, 1)
  const glassFront = y => mix(cowl, brow, gone(y) ** 0.95), glassBack = y => mix(deck, crest, gone(y) ** 0.9), bulge = line([[sill - 0.1, 0.9], [sill, 0.955], [sill + 0.2, 0.995], [mix(sill, belt, 0.65), 1], [belt, 0.955]])
  const S = { nose, tail, ends: 0.3, lead, trail, half: (z, y) => half0 * (1 - 0.1 * clamp((Math.abs(z) - long * 0.28) / (long * 0.22), 0, 1) ** 2) * bulge(Math.min(y, belt)) * (y > belt ? mix(1, 0.735, gone(y) ** 1.25) : 1) }
  S.wide = z => S.half(z, Math.min(top(z), belt))
  const reach = r + 0.07, arch = z => [zf, zr].reduce((y, c) => Math.max(y, Math.abs(z - c) < reach ? r + Math.sqrt(reach ** 2 - (z - c) ** 2) : 0), z > zf + reach || z < zr - reach ? low : sill)
  const ring = c => [c - reach - 0.004, ...range(0, 9).map(i => c - Math.cos((i / 8) * Math.PI) * (reach - 0.001)), c + reach + 0.004], sorted = list => [...new Set(list.map(v => Math.round(v * 1e4) / 1e4))].sort((m, n) => m - n)
  // Wherever two panels meet they share their corners, so nothing shows between them
  const tailY = lid.foot, hoodZ = sorted([...steps(cowl, noseEnd, 6), ...ring(zf)]).filter(z => z >= cowl && z <= noseEnd), deckZ = sorted([...steps(tailEnd, deck, 4), ...ring(zr)]).filter(z => z >= tailEnd && z <= deck)
  const noseY = steps(noseTop, low, 8), tailYs = [...steps(tailTop, tailY, 3), ...steps(tailY, low, 5).slice(1)]
  const wing = (a, b) => {
    const zs = sorted([a, b, ...hoodZ, ...deckZ, ...[zf, zr].flatMap(ring)].filter(z => z > a + 0.004 && z < b - 0.004).concat([a, b]))
    const end = z => (b > zf && z === zs.at(-1) ? noseY.map(y => [y, nose + lead(y)]) : a < zr && z === zs[0] ? tailYs.map(y => [y, tail - trail(y)]) : steps(top(z), arch(z), 8).map(y => [y, z])), cols = zs.map(z => end(z).map(([y, at]) => [-S.half(at, y), y, at]))
    return range(0, 9).map(i => cols.map(col => col[i]))
  }
  // A panel with a back to it and an edge all the way round
  const thick = (rows, by, { back: inner = trim, rim: edge = paint, ...extra } = {}, texture = paint) => [sheet(texture, rows, extra), backed(rows, by, inner, edge, { tile: 0.5 })]
  const gap = 0.006, rail = roof - 0.03, bars = { tile: 0.4, double: true }
  // Doors, from the front: where each one starts and ends. The window has a frame, and ends at the line of the screen
  const doorParts = doors.map(([z1, z0], i) => {
    const name = `door_${i ? 'rear' : 'front'}_r`, a = z0 + gap, b = z1 - gap, opening = (y, inset) => Math.min(b, glassFront(y) - 0.075) - inset, back = (y, inset) => Math.max(a, glassBack(y) + (i || doors.length === 1 ? 0.11 : 0)) + inset
    const own = side(S, paint, { from: still(a), to: still(b), top: belt - 0.002, foot: arch, rows: 6, stops: sorted([0, 0.25, 0.5, 0.75, 1, ...[zf, zr].flatMap(ring).filter(z => z > a && z < b).map(z => (z - a) / (b - a))]) }), f = 0.036
    const frame = (from, to, y0, y1, rows = 4) => thick(side(S, trim, { from, to, top: y0, foot: y1, rows, cols: 2, at: 0.002 }).rows, [0.04, 0, 0], { rim: trim, tile: 0.4 }, trim), inner = own.rows.map(row => row.map(([x, y, z]) => [x + 0.09, y, z]))
    return {
      name, hinge: { at: [-S.half(b, mix(sill, belt, 0.5)) + 0.03, sill, b], open: i ? 62 : 66 }, parts: on(name, [
        own, backed(own.rows, [0.09, 0, 0], 'car_lining', paint, { fit: 'face' }), side(S, 'car_glass', { from: y => back(y, f), to: y => opening(y, f), top: rail - f, foot: belt, rows: 4, cols: 4, at: 0.022 }, { double: true, tile: 1.4, shadow: false }),
        frame(y => back(y, 0), y => back(y, f), rail, belt), frame(y => opening(y, f), y => opening(y, 0), rail, belt), frame(y => back(y, 0), y => opening(y, 0), rail, rail - f, 1), side(S, trim, { from: still(a), to: still(b), top: belt + 0.012, foot: belt - 0.016, rows: 1, cols: 4, at: -0.004 }, bars),
        // The top of the door, the arm rest with its pocket, and a seal round the edge
        box(trim, [0.1, 0.02, b - a], [inner[0][0][0] - 0.045, belt - 0.016, (a + b) / 2], { tile: 0.4 }), box('car_seat', [0.07, 0.05, (b - a) * 0.5], [inner[0][0][0] + 0.03, belt - 0.26, mix(a, b, 0.42)], { tile: 0.4, taper: [0.8, 0.94] }), box(trim, [0.05, 0.1, (b - a) * 0.5], [inner[0][0][0] + 0.015, Math.max(arch(a), arch(b), sill) + 0.04, mix(a, b, 0.5)], { tile: 0.4 }),
        box(taste.handle ?? trim, [0.03, 0.028, 0.15], [-S.half(a + 0.16, belt - 0.12) - 0.012, belt - 0.14, a + 0.15], { tile: 0.3 }), box('chrome', [0.03, 0.02, 0.07], [inner[0][0][0] + 0.01, belt - 0.12, b - 0.2]),
        !i && [box(paint, [0.17, 0.11, 0.07], [-S.half(b - 0.16, belt) - 0.1, belt + 0.02, b - 0.2], { taper: [0.85, 0.7], tile: 0.4 }), panel('chrome', [0.14, 0.085], [-S.half(b - 0.16, belt) - 0.1, belt + 0.032, b - 0.237], { turn: [0, 180, 0], fit: 'face' }), box(trim, [0.08, 0.03, 0.05], [-S.half(b - 0.16, belt) + 0.0, belt + 0.04, b - 0.19])],
      ]),
    }
  })
  const [first, last] = [doors[0][0], doors.at(-1)[1]], postY = steps(roof - 0.012, belt - 0.02, 5), post = (from, to, foot = belt - 0.02) => steps(roof - 0.012, foot, 5).map(y => [from(y), to(y)].map(z => [-S.half(z, y), y, z]))
  const spread = (at, ys, u0, u1, bow, n = 6) => ys.map(y => steps(u0, u1, n).map(u => {
    const k = at === glassFront ? 1 : -1, z = at(y)
    return [k * u * S.half(z, y), y, z + k * bow * (1 - u * u)]
  })), screen = (texture, at, u0, u1, y0, y1, bow, extra) => sheet(texture, spread(at, steps(y0, y1, 4), u0, u1, bow), extra), posts = (at, u0, u1, bow) => thick(spread(at, postY, u0, u1, bow, 1), [0, 0, at === glassFront ? -0.045 : 0.045])
  // The roof bows out with the screens, so that it ends where they do
  const bowed = hatch ? 0.04 : 0.05, roofRow = k => CURVE.map(u => [u * S.half(mix(crest, brow, k), roof), roof + crown * (1 - Math.abs(u) ** 2.5) * (1 - 0.4 * Math.abs(k * 2 - 1) ** 2) - (Math.abs(u) === 1 ? 0.012 : 0), mix(crest - bowed * (1 - u * u), brow + 0.1 * (1 - u * u), k)])
  const L = lid.inner, glassTop = roof - 0.012, clear = { double: true, tile: 1.4, shadow: false }, deckLow = belt + 0.02, plateY = lid.plate ?? mix(sill, tailTop, 0.5), between = [zr + reach + 0.004, zf - reach - 0.004], middle = (between[0] + between[1]) / 2
  const rows = { rear: wing(tail, last), front: wing(first, nose), nose: front(S, paint, -1, 1, noseTop, low, { rows: 8 }).rows }
  const shell = [
    // Wings with a jamb at the door, the rocker under the doors, the post between them, and the rail over them
    thick(rows.rear, [0.09, 0, 0]), thick(rows.front, [0.09, 0, 0]), box(trim, [0.15, 0.17, between[1] - between[0]], [-half0 * 0.955 + 0.085, sill - 0.12, middle], { tile: 0.5, taper: [0.9, 1] }), box(paint, [0.12, 0.05, first - last], [-half0 * 0.955 + 0.13, sill + 0.005, (first + last) / 2], { tile: 0.5 }), box('metal_tread', [0.1, 0.006, (first - last) * 0.9], [-half0 * 0.955 + 0.13, sill + 0.055, (first + last) / 2], { tile: 0.3 }),
    doors.length > 1 && [thick(side(S, trim, { from: still(doors[1][0] - 0.06), to: still(doors[1][0] + 0.06), top: roof - 0.02, foot: sill, rows: 5, cols: 1, at: 0.048 }).rows, [0.06, 0, 0], { rim: trim }, trim), box('car_seat', [0.012, 0.05, 0.05], [-S.half(doors[1][0], roof - 0.2) + 0.115, roof - 0.24, doors[1][0]])],
    thick(post(y => glassFront(y) - 0.08, glassFront), [0.07, 0, 0]), thick(post(glassBack, y => Math.max(last, glassBack(y) + 0.1), belt), [0.08, 0, 0]),
    thick(side(S, paint, { from: glassBack, to: glassFront, top: roof - 0.012, foot: rail + 0.002, rows: 1, cols: 6 }).rows, [0.1, 0, 0]),
    // Belts, from the post over each seat
    Object.entries(seats).filter(([name]) => name === 'driver').map(([, { at: [x, y, z] }]) => limbed([x - 0.21, y + 0.42, z - 0.24], [x - 0.22, y - 0.16, z + 0.02], 0.012, 'plastic_grey')),
    // Lips round the wheels, and a dark well behind each with a wall to it
    each([zf, zr], z => [lip && sheet(trim, [1.11, 0.985].map(k => range(0, 13).map(i => {
      const a = (i / 12) * Math.PI, y = r + Math.sin(a) * reach * k, d = z - Math.cos(a) * reach * k
      return [-S.half(d, y) - 0.012, y, d]
    })), bars), lathe('rubber', [[reach - 0.002, 0], [reach - 0.002, 0.34]], [-half0 + 0.36, r, z], { turn: [-90, 90, 0], arc: 180, inside: true, open: 'both', double: true, sides: 8, shadow: false }), box('rubber', [0.02, reach, reach * 2], [-half0 + 0.37, r + 0.04, z], { shadow: false }), box('rubber', [0.2, 0.14, 0.03], [-half0 + 0.26, r - 0.1, z - reach - 0.02]), box('rubber', [0.2, 0.14, 0.03], [-half0 + 0.26, r - 0.1, z + reach + 0.02])]),
  ]
  const across = (z, u0, u1, high, zAt = () => z) => within(u0, u1).map(u => [u * S.wide(z), top(z) + high * (1 - u * u), zAt(u)]), noseAt = u => noseEnd + S.ends * (1 - Math.abs(u) ** 3.2), tailAt = u => tailEnd - S.ends * 0.7 * (1 - Math.abs(u) ** 3.2)
  // The last rows of the bonnet swell forward until they lie on the nose
  const bonnet = [...hoodZ.slice(0, -1).map(z => across(z, -1, 1, crown * 1.3, u => z + ((z - cowl) / (noseEnd - cowl)) ** 2 * (noseAt(u) - noseEnd))), rows.nose[0]]
  const nosePieces = [
    thick(bonnet, [0, -0.04, 0]), thick(rows.nose, [0, 0, -0.07]),
    front(S, trim, -0.62, 0.62, sill + 0.14, sill, { rows: 1, out: 0.006 }, { tile: 0.3 }), front(S, taste.grille ?? 'grille_chrome', -(taste.grin ?? 0.5), taste.grin ?? 0.5, noseTop - 0.1, noseTop - 0.21, { rows: 1, out: 0.007 }, { tile: 0.16 }),
    panel('number_plate_front', [0.5, 0.115], [0, sill + 0.12, nose + S.ends + S.lead(sill + 0.17) + 0.012]),
    both([lamps('head', front(S, 'lamp_head', -0.97, -0.64, noseTop - (taste.squint ?? 0.06), noseTop - 0.2, { rows: 2, out: 0.008 }, { fit: 'face' })), lamps('turn', front(S, 'lamp_turn', -0.985, -0.82, noseTop - 0.225, noseTop - 0.28, { rows: 1, out: 0.008 }, { fit: 'face' }))]).map(p => (p.lamp === 'turn' ? { ...p, lamp: p.rows[0][0][0] < 0 ? 'right' : 'left' } : p)),
  ]
  const lampTop = tailTop - (hatch ? 0.02 : 0.05), lampLow = lampTop - (taste.tail ?? 0.17), corner = [-1, -L - 0.004]
  const back = [
    thick(rear(S, paint, -1, 1, tailY, low, { rows: 5 }).rows, [0, 0, 0.1]), both(thick(rear(S, paint, ...corner, tailTop, tailY, { rows: 3 }).rows, [0, 0, 0.1])), rear(S, trim, -0.66, 0.66, sill + 0.1, sill - 0.04, { rows: 1, out: 0.006 }, { tile: 0.3 }), box('metal_tread', [S.half(tail, 0.5) * 1.4, 0.012, 0.1], [0, tailY - 0.004, tail - S.ends * 0.7 + 0.11], { tile: 0.3 }),
    both([lamps('brake tail', rear(S, 'lamp_tail', -0.985, -L - 0.01, lampTop, lampLow + 0.05, { rows: 2, out: 0.008 }, { fit: 'face' })), lamps('turn', rear(S, 'lamp_turn', -0.985, -L - 0.01, lampLow + 0.05, lampLow, { rows: 1, out: 0.008 }, { fit: 'face' })), lamps('reverse', rear(S, 'lamp_reverse', -0.94, -L - 0.02, lampLow, lampLow - 0.05, { rows: 1, out: 0.008 }, { fit: 'face' }))]).map(p => (p.lamp === 'turn' ? { ...p, lamp: p.rows[0][0][0] > 0 ? 'left' : 'right' } : p)),
  ]
  // The lid: the whole back of a hatchback with its window, or the deck of a saloon
  const M = 0.1, G = 0.012, lidTail = rear(S, paint, -L + G, L - G, tailTop, tailY + G, { rows: 3 }), deckRow = (u0, u1) => [...deckZ.slice(1).reverse().map(z => across(z, u0, u1, crown * 0.7, u => z + ((deck - z) / (deck - tailEnd)) ** 2 * (tailAt(u) - tailEnd)).reverse()), rear(S, paint, -u1, -u0, tailTop, tailTop - 0.1, { rows: 1 }).rows[0]]
  const belly = k => within(-1 + G, 1 - G).map(u => {
    const a = [-u * S.half(deck, belt), belt + 0.005, deck - 0.04 * (1 - u * u)], b = [-u * S.half(tailEnd, tailTop), tailTop, tailAt(u)]
    return a.map((v, i) => mix(v, b[i], k) + (i === 2 ? Math.sin(k * Math.PI) * -0.02 : 0))
  })
  const boots = hatch ? [
    screen('car_glass', glassBack, -1 + M, 1 - M, glassTop - 0.05, belt + 0.07, 0.04, clear), [[-1 + G, -1 + M], [1 - M, 1 - G]].map(([a, b]) => posts(glassBack, a, b, 0.04)), thick(spread(glassBack, [glassTop, glassTop - 0.06], -1 + G, 1 - G, 0.04), [0, 0, 0.045]), thick(spread(glassBack, [belt + 0.08, belt + 0.005], -1 + G, 1 - G, 0.04), [0, 0, 0.045]),
    thick([0, 0.5, 1].map(belly), [0, 0, 0.07]), thick(lidTail.rows, [0, 0, 0.08]), panel('car_lining', [L * half0 * 1.5, tailTop - tailY - 0.06], [0, tailY + 0.04, tail - S.ends * 0.7 + 0.1], { fit: 'face' }), box(trim, [0.5, 0.02, 0.012], [0, glassTop - 0.46, glassBack(glassTop - 0.46) - 0.05], { turn: [-(crest - deck) * 40, 0, 12] }), box(paint, [S.half(crest, roof) * 1.8, 0.03, 0.16], [0, roof + crown * 0.4, crest - 0.05], { taper: [0.96, 0.7], tile: 0.4 }),
  ] : [
    thick(deckRow(-L + G, L - G), [0, -0.035, 0]), thick(lidTail.rows, [0, 0, 0.07]), taste.wing && [box(paint, [width * 0.84, 0.03, 0.22], [0, tailTop + 0.17, tail - 0.05], { taper: [0.98, 0.8], tile: 0.5 }), each([-0.5, 0.5], x => box(trim, [0.03, 0.16, 0.1], [x, tailTop + 0.03, tail - 0.02]))],
  ]
  const plate = panel('number_plate_rear', [0.5, 0.115], [0, plateY, tail - S.trail(plateY) - S.ends * 0.7 - 0.012], { turn: [0, 180, 0] }), plateOnLid = plateY > tailY
  const behind = hatch ? [
    // A frame for the hatch to shut on: the edge of the roof, and down each side
    thick([[...roofRow(0)].reverse(), spread(glassBack, [glassTop - 0.02], -1, 1, 0, CURVE.length - 1)[0].map(([x, y, z]) => [x, y, z + 0.05])], [0, 0, 0.05], { rim: trim }, trim), both([thick(steps(roof - 0.02, belt, 5).map(y => [-1, -0.88].map(u => [u * S.half(glassBack(y), y), y, glassBack(y) + 0.06])), [0, 0, 0.04], { rim: trim, double: true }, trim), thick(steps(belt + 0.005, tailY, 4).map(y => [1, 0.84].map(u => [-u * S.half(tail, y) + 0.012, y, mix(tail + 0.08, deck + 0.06, clamp((y - tailTop) / (belt - tailTop), 0, 1))])), [0, 0, 0.05], { rim: trim, double: true }, trim)]),
  ] : [
    screen('car_glass', glassBack, -1 + M * 0.6, 1 - M * 0.6, glassTop - 0.03, deckLow + 0.02, 0.05, clear), [[-1, -1 + M * 0.6], [1 - M * 0.6, 1]].map(([a, b]) => posts(glassBack, a, b, 0.05)), thick([[...roofRow(0)].reverse(), CURVE.map(u => [-u * S.half(crest, glassTop - 0.03), glassTop - 0.03, glassBack(glassTop - 0.03) - 0.05 * (1 - u * u)])], [0, 0, 0.04]), screen(trim, glassBack, -1, 1, deckLow + 0.03, belt - 0.05, 0.05, bars),
    both(thick(deckRow(L, 1), [0, -0.05, 0])), box(trim, [S.half(deck, belt) * 1.86, 0.05, 0.2], [0, belt - 0.05, deck + 0.04], { tile: 0.5 }),
  ]
  const cabin = half0 - 0.16, seatAt = seats.driver.at, floor = seatAt[1] - 0.35, dashZ = seatAt[2] + 0.66, rearZ = lid.wall, mat = 'car_carpet'
  const inside = [
    box(mat, [cabin * 2 + 0.08, 0.03, cowl - rearZ + 0.1], [0, floor - 0.03, (cowl + rearZ) / 2], { tile: 0.6 }), box('rubber', [half0 * 2 - 0.5, 0.04, long - 0.4], [0, sill - 0.08, 0], { tile: 0.6 }), box('rubber', [half0 * 1.8, Math.max(0.04, floor - sill + 0.05), between[1] - between[0]], [0, sill - 0.08, middle], { tile: 0.6 }), box('plastic_black', [half0 * 2 - 0.74, noseTop - sill - 0.06, nose - cowl], [0, sill - 0.04, (nose + cowl) / 2]),
    both([box(mat, [0.02, belt - floor - 0.04, 0.5], [-cabin - 0.02, floor, cowl - 0.2], { tile: 0.5 })]),
    box('plastic_black', [cabin * 2 + 0.1, belt - floor - 0.08, 0.06], [0, floor, cowl - 0.02]), box('plastic_black', [cabin * 2 + 0.12, 0.12, cowl - dashZ + 0.1], [0, belt - 0.16, (cowl + dashZ) / 2], { tile: 0.6, taper: [0.98, 0.9] }), box('plastic_black', [cabin * 2 + 0.02, 0.2, 0.14], [0, belt - 0.36, dashZ + 0.08], { tile: 0.5 }),
    panel('car_dash', [0.36, 0.16], [seatAt[0], belt - 0.18, dashZ - 0.012], { turn: [12, 180, 0] }), box('plastic_black', [0.4, 0.03, 0.12], [seatAt[0], belt - 0.035, dashZ + 0.03], { taper: [0.8, 0.9] }), panel('car_console', [0.22, 0.2], [0, belt - 0.27, dashZ - 0.004], { turn: [4, 180, 0] }), each([-cabin + 0.08, cabin - 0.08], x => panel('vent_grille', [0.12, 0.07], [x, belt - 0.14, dashZ - 0.06], { turn: [4, 180, 0] })), box('plastic_grey', [0.34, 0.012, 0.006], [-seatAt[0], belt - 0.24, dashZ + 0.004]),
    box('plastic_black', [0.2, 0.14, 0.62], [0, floor, dashZ - 0.36], { tile: 0.4 }), limbed([0, floor + 0.13, dashZ - 0.22], [0, floor + 0.26, dashZ - 0.25], 0.01, 'chrome'), ball('rubber', 0.026, [0, floor + 0.25, dashZ - 0.25], { sides: 8, rings: 4 }), each([-0.1, 0.06], x => box('rubber', [0.06, 0.1, 0.02], [seatAt[0] + x, floor + 0.02, dashZ + 0.2], { turn: [-30, 0, 0] })),
    Object.values(seats).map(s => seat(seatOf, s.at, s.low ? { high: 0.5, tilt: 14 } : {})), steering(seatAt), panel('mirror', [0.2, 0.05], [0, roof - 0.12, brow - 0.02], { turn: [0, 180, 0], fit: 'face' }), each([-0.36, 0.36], x => box('plaster', [0.36, 0.014, 0.14], [x, roof - 0.05, brow - 0.1], { turn: [14, 0, 0], tile: 0.5 })), box('light_panel', [0.12, 0.012, 0.07], [0, roof - 0.04, mix(crest, brow, 0.6)]),
    // The boot is a tub, open at the top and the back, with a trim over the wheels
    box(mat, [boot.w + 0.06, 0.03, rearZ - tail + 0.22], [0, boot.y - 0.03, (rearZ + tail) / 2 - 0.1], { tile: 0.6 }), both([box(mat, [half0 - boot.w / 2 - 0.12, boot.high, rearZ - tail + 0.06], [-(half0 + boot.w / 2) / 2 + 0.06, boot.y - 0.02, (rearZ + tail) / 2 - 0.03], { tile: 0.6 }), box('lamp_reverse', [0.012, 0.04, 0.09], [-boot.w / 2 + 0.005, boot.y + boot.high - 0.1, mix(rearZ, tail, 0.6)], { fit: 'face' })]), box(mat, [boot.w + 0.1, boot.high, 0.03], [0, boot.y - 0.02, rearZ]), box('rubber', [half0 * 1.3, Math.max(0.05, boot.y - sill), rearZ - tail + 0.2], [0, sill - 0.04, (rearZ + tail) / 2 - 0.06]),
    box(mat, [cabin * 2 + 0.06, boot.y + boot.high - floor, 0.04], [0, floor, rearZ + 0.03], { tile: 0.6 }), sheet('plaster', steps(brow - 0.02, crest + 0.02, 3).map(z => within(-0.97, 0.97).map(u => [u * S.half(z, roof), roof - 0.03, z])), { tile: 1, shadow: false }),
  ]
  const pipe = [-0.46, sill - 0.04, tail - S.ends * 0.7 + 0.03], flap = [-S.half(zr + 0.1, belt - 0.16) - 0.002, belt - 0.22, zr - 0.06]
  const base = axleBase([{ z: zf, half, r, w: tyre, rim, steer: 1 }, { z: zr, half, r, w: tyre, rim }])
  const body = on('body', [
    both(shell), nosePieces, back, behind, inside, sheet(paint, steps(0, 1, 5).map(roofRow)), screen('car_glass', glassFront, -1 + 0.05, 1 - 0.05, glassTop - 0.04, belt + 0.02, 0.1, clear), [[-1, -0.95], [0.95, 1]].map(([a, b]) => posts(glassFront, a, b, 0.1)), thick([roofRow(1), CURVE.map(u => [u * S.half(brow, glassTop - 0.04), glassTop - 0.04, glassFront(glassTop - 0.04) + 0.1 * (1 - u * u)])], [0, 0, -0.05]), screen(trim, glassFront, -1, 1, belt + 0.03, belt - 0.05, 0.1, bars),
    each([0.1, -0.5], x => box(trim, [0.5, 0.012, 0.016], [x + 0.2, belt + 0.045, cowl + 0.065], { turn: [0, 0, 4] })), tube('chrome', 0.035, 0.12, [pipe[0], pipe[1], pipe[2] + 0.1], { turn: [-90, 0, 0], sides: 10, open: 'both', double: true }), !plateOnLid && plate, flap[1] > r + reach && [box(trim, [0.004, 0.13, 0.15], flap), box(paint, [0.006, 0.12, 0.14], [flap[0] - 0.001, flap[1] + 0.005, flap[2]], { tile: 0.4 })],
    beams([-half0 * 0.72, noseTop - 0.13, nose + S.ends * 0.7], 1.1), horn([0, noseTop + 0.15, nose + S.ends + 0.3]), extra?.({ S, top, roof: roof + crown, brow, crest, trim, half0, nose: noseEnd }),
  ])
  const hingeAt = hatch ? [0, roof - 0.01, crest + 0.02] : [0, deckLow, deck]
  return {
    parts: flat([base.parts, body, doorParts.map(d => both(d.parts)), on('boot', [boots, plateOnLid && plate]), puffs(0, pipe, 0.1)]),
    rig: {
      kind: 'vehicle', axles: base.axles, centre: mix(sill, belt, 0.5), mass, wheel: { at: seatAt.map((v, i) => v + WHEEL[i]), tilt: TILT }, pipes: [pipe], seats, mounts: { boot: { at: [0, boot.y, boot.z ?? (rearZ + tail) / 2 - 0.02], size: [boot.w, boot.high, rearZ - tail] }, ...(boot.roof && { roof: { at: [0, roof + crown + 0.04, (brow + crest) / 2], size: [1, 0.4, 1.2] } }) },
      hinges: { ...Object.fromEntries(doorParts.flatMap(({ name, hinge: { at: [x, y, z], open } }) => [[name, { at: [x, y, z], open }], [name.replace(/_r$/, '_l'), { at: [-x, y, z], open: -open }]])), boot: { at: hingeAt, axis: 'pitch', open: lid.open } },
    },
  }
}

// ---- Trucks. A cab over its wheels, and behind it a box, or a hitch for a trailer
function cab({ width, floor, roof, front: F, back: B, belt, r, zf, paint = 'car_paint_white', high = 0, sleeper }) {
  const half0 = width / 2, nose = F - 0.16, sill = 0.42, trim = 'plastic_black', gone = y => clamp((y - belt) / (roof - belt), 0, 1), bars = { tile: 0.4, double: true }
  const S = { nose, tail: B, ends: 0.16, half: (z, y) => half0 * (y > belt ? mix(1, 0.93, gone(y)) : mix(0.97, 1, clamp((y - sill) / 0.3, 0, 1))), lead: y => -gone(y) * 0.2 - clamp((sill + 0.1 - y) * 0.3, 0, 0.1), trail: () => 0, wide: () => half0 }
  const screen = y => nose + S.lead(y), arch = z => (Math.abs(z - zf) < r + 0.09 ? r + Math.sqrt((r + 0.09) ** 2 - (z - zf) ** 2) : sill), z1 = F - 0.24, z0 = z1 - 0.98, rail = roof - 0.14, gap = 0.008, f = 0.04, a = z0 + gap, b = z1 - gap, foot = Math.max(floor - 0.12, r * 2 + 0.1)
  const at = (texture, from, to, top, low, rows, extra, inset = 0) => side(S, texture, { from: typeof from === 'number' ? still(from) : from, to: typeof to === 'number' ? still(to) : to, top, foot: low, rows, cols: 4, at: inset }, extra), edge = y => Math.min(b, screen(y) - 0.05)
  const own = at(paint, a, b, belt, foot, 4), ring = range(0, 9).map(i => zf - Math.cos((i / 8) * Math.PI) * (r + 0.089)), zs = [...new Set([B, nose, ...ring].filter(z => z >= B && z <= nose))].sort((m, n) => m - n)
  const door = on('door_front_r', [
    own, backed(own.rows, [0.07, 0, 0], 'car_lining', trim, { fit: 'face' }), at('car_glass', a + f, y => edge(y) - f, rail - f, belt, 4, { double: true, tile: 1.4, shadow: false }, 0.012), at(trim, a, a + f, rail, belt, 4, bars, 0.004), at(trim, y => edge(y) - f, edge, rail, belt, 4, bars, 0.004), at(trim, a, edge, rail, rail - f, 1, bars, 0.004),
    box(trim, [0.03, 0.035, 0.2], [-half0 - 0.012, belt - 0.2, a + 0.16]), at(paint, b - 0.001, b, belt, foot, 1),
  ])
  const lampY = sill + 0.34, cabin = half0 - 0.09, seatAt = [-half0 * 0.52, floor + 0.35, F - 0.98], dashZ = seatAt[2] + 0.62
  const strip = (texture, u0, u1, y0, y1, o = {}, extra) => front(S, texture, u0, u1, y0, y1, o, extra)
  return {
    seatAt, hinge: { at: [-half0 + 0.03, floor, b], open: 70 }, S,
    parts: [door, both(door).filter(p => p.bone.endsWith('_l')), on('body', [
      both([
        side(S, paint, { from: still(B), to: still(nose), top: foot - 0.004, foot: arch, rows: 2, stops: zs.map(z => (z - B) / (nose - B)) }), at(paint, B, z0, roof, foot, 5), at(paint, z1, nose, belt, foot, 3), at(paint, edge, y => screen(y), rail, belt, 4, bars), at(paint, z0, y => screen(y), roof, rail, 2),
        box('metal_plate', [0.3, 0.03, 0.4], [-half0 + 0.14, foot - 0.32, z0 + 0.24]), box(trim, [0.24, 0.02, 0.36], [-half0 + 0.12, foot - 0.02, z0 + 0.42]), lathe('rubber', [[r + 0.088, 0], [r + 0.088, 0.42]], [-half0 + 0.44, r, zf], { turn: [-90, 90, 0], arc: 180, inside: true, open: 'both', double: true, sides: 8, shadow: false }),
        limbed([-half0, belt + 0.5, F - 0.3], [-half0 - 0.2, belt + 0.46, F - 0.14], 0.014, trim), box(trim, [0.2, 0.44, 0.1], [-half0 - 0.24, belt + 0.1, F - 0.12], { taper: [0.9, 0.8] }), panel('chrome', [0.17, 0.38], [-half0 - 0.24, belt + 0.13, F - 0.172], { turn: [0, 180, 0], fit: 'face' }),
        lamps('head', strip('lamp_head', -0.97, -0.68, lampY + 0.12, lampY - 0.06, { rows: 1, out: 0.008 }, { fit: 'face' })), box(trim, [0.42, 0.22, 0.04], [-half0 * 0.8, lampY - 0.08, F - 0.05]),
      ]),
      each([[-1, 'right'], [1, 'left']], ([s, name]) => lamps(name, strip('lamp_turn', ...(s < 0 ? [-0.985, -0.7] : [0.7, 0.985]), lampY + 0.18, lampY + 0.13, { rows: 1, out: 0.008 }, { fit: 'face' }))),
      strip(paint, -1, 1, belt + 0.001, sill, { rows: 5 }), strip(trim, -1, 1, belt + 0.06, belt, { rows: 1, out: 0.003 }, { tile: 0.4 }), strip('car_glass', -0.95, 0.95, rail, belt + 0.06, { rows: 4 }, { double: true, tile: 1.6, shadow: false }), each([[-1, -0.95], [0.95, 1]], ([u, v]) => strip(paint, u, v, rail, belt, { rows: 4 }, bars)), strip(paint, -1, 1, roof, rail, { rows: 1 }),
      strip('truck_grille', -0.6, 0.6, belt - 0.12, lampY + 0.26, { rows: 1, out: 0.01 }, { fit: 'face' }), strip(trim, -0.66, 0.66, lampY + 0.1, sill, { rows: 1, out: 0.02 }, { tile: 0.4 }), panel('number_plate_front', [0.52, 0.12], [0, lampY - 0.08, F + 0.035]), each([-0.4, 0.4], x => box(trim, [0.7, 0.014, 0.02], [x, belt + 0.08, F - 0.0], { turn: [0, 0, 3] })),
      sheet(paint, [B, B + 0.1, mix(B, nose, 0.5), nose - 0.2, nose - 0.2 + 0.0001].map((z, i) => within(-1, 1).map(u => [u * S.half(z, roof), roof + 0.05 * (1 - u ** 4), i === 4 ? nose - 0.2 + S.ends * (1 - Math.abs(u) ** 3.2) : z]))), sheet(paint, [roof + 0.04, floor - 0.05].map(y => [half0 * 0.97, 0, -half0 * 0.97].map(x => [x, y, B])), bars),
      high && [box(paint, [width * 0.86, high, 0.1], [0, roof + 0.02, B + 0.3], { turn: [-32, 0, 0], tile: 1 }), both(box(paint, [0.04, high * 0.8, 0.4], [-width * 0.41, roof + 0.02, B + 0.2], { taper: [1, 0.3], tile: 1 }))], each([-0.5, 0, 0.5], x => lamps('head tail', box('lamp_turn', [0.1, 0.04, 0.05], [x * width * 0.7, roof + 0.03, nose - 0.2], { fit: 'face' }))),
      // Inside
      box('rubber_studs', [cabin * 2, 0.04, F - B - 0.2], [0, floor - 0.04, (F + B) / 2 - 0.05], { tile: 0.5 }), box('plastic_black', [half0 * 1.5, floor - sill - 0.02, F - B - 0.3], [0, sill, (F + B) / 2 - 0.08]), box('plastic_black', [cabin * 2, 0.14, 0.4], [0, belt - 0.14, F - 0.36], { tile: 0.6 }), box('plastic_black', [cabin * 2, belt - floor - 0.1, 0.2], [0, floor, F - 0.26]),
      panel('car_dash', [0.42, 0.19], [seatAt[0], belt - 0.18, dashZ + 0.02], { turn: [14, 180, 0] }), panel('car_console', [0.3, 0.26], [0, belt - 0.32, dashZ + 0.13], { turn: [4, 180, 0] }), seat('car_seat', seatAt, { high: 0.66 }), seat('car_seat', [-seatAt[0], seatAt[1], seatAt[2]], { high: 0.66 }), steering(seatAt, 0.18),
      box('plastic_black', [0.3, 0.3, 0.5], [0, floor, seatAt[2] + 0.1], { tile: 0.4 }), limbed([0, floor + 0.28, seatAt[2] + 0.28], [0, floor + 0.46, seatAt[2] + 0.26], 0.012, 'chrome'), ball('rubber', 0.03, [0, floor + 0.45, seatAt[2] + 0.26], { sides: 8, rings: 4 }), sleeper && [box('duvet_white', [cabin * 1.9, 0.14, 0.6], [0, floor + 0.42, B + 0.36], { tile: 0.8 }), box('plastic_grey', [cabin * 1.9, 0.42, 0.6], [0, floor, B + 0.36], { tile: 0.6 })], panel('plastic_grey', [cabin * 2, roof - floor], [0, floor, B + 0.03], { tile: 0.6 }), panel('plaster', [cabin * 2, F - B - 0.4], [0, roof - 0.02, B], { turn: [90, 0, 0], shadow: false }),
      beams([-half0 * 0.82, lampY + 0.02, F], 1.3), horn([0, belt + 0.2, F + 0.4]),
    ])],
  }
}
// A box to carry things in, from z1 back to z0, with a pair of doors at the back
function hold({ width, deck, high, z1, z0, bone = 'body', chilled, livery = 'livery_plain', split = 1, name = '' }) {
  const h = width / 2, long = z1 - z0, mid = (z1 + z0) / 2, t = 0.05, wall = chilled ? 'enamel_white' : 'plywood', panes = steps(z0, z1, split), top = deck + high, rim = 'aluminium'
  const leaf = on('boot_r', [box('truck_doors', [h - 0.05, high - 0.06, 0.05], [-h / 2 - 0.005, deck + 0.03, z0 - 0.025], { faces: { front: wall, left: 'enamel_white', right: 'enamel_white', top: 'enamel_white', bottom: 'enamel_white' } })])
  return {
    hinges: { boot_r: { at: [-h + 0.03, deck, z0 - 0.02], open: 250, ...(bone === 'trailer' && { on: 'trailer' }) }, boot_l: { at: [h - 0.03, deck, z0 - 0.02], open: -250, ...(bone === 'trailer' && { on: 'trailer' }) } },
    parts: [leaf, mirrorDoor(leaf), on(bone, [
      box(chilled ? 'metal_plate' : 'plywood', [width - 0.02, 0.08, long], [0, deck - 0.08, mid], { tile: 1 }), panes.slice(1).flatMap((z, i) => both(panel(livery, [z - panes[i], high], [-h, deck, (z + panes[i]) / 2], { turn: [0, -90, 0] }))), both(panel(wall, [long, high], [-h + t, deck, mid], { turn: [0, 90, 0], tile: 1.2 })),
      panel('truck_wall', [width, high], [0, deck, z1], { tile: 1 }), panel(wall, [width - 0.1, high], [0, deck, z1 - t], { turn: [0, 180, 0], tile: 1.2 }), panel('truck_wall', [width, long], [0, top, mid + long / 2], { turn: [-90, 0, 0], tile: 1 }), panel(wall, [width - 0.1, long], [0, top - t, mid - long / 2], { turn: [90, 0, 0], tile: 1.2 }),
      both([box('metal_brushed', [0.06, high + 0.06, 0.06], [-h + 0.01, deck - 0.03, z0 + 0.01], { tile: 0.5 }), box('metal_brushed', [0.06, high + 0.06, 0.06], [-h + 0.01, deck - 0.03, z1 - 0.02], { tile: 0.5 }), box('metal_brushed', [0.06, 0.06, long], [-h + 0.01, top - 0.02, mid], { tile: 0.5 }), box('reflective_tape', [0.012, 0.06, long - 0.1], [-h - 0.004, deck - 0.06, mid]), box('metal_brushed', [0.05, 0.1, long], [-h + 0.02, deck - 0.1, mid], { tile: 0.5 })]),
      each([top - 0.03, deck - 0.09], y => box('metal_brushed', [width, 0.06, 0.06], [0, y, z0 + 0.01], { tile: 0.5 })), panel('light_panel', [0.3, 1.2], [0, top - t - 0.004, mid - 0.6], { turn: [90, 0, 0], shadow: false }),
      chilled && [box('enamel_white', [width * 0.72, 0.62, 0.36], [0, top - 0.78, z1 + 0.18], { taper: [0.96, 0.8], tile: 0.8 }), each([-0.36, 0.36], x => panel('vent_grille', [0.52, 0.4], [x, top - 0.68, z1 + 0.362], { turn: [-5, 0, 0] })), box('metal_brushed', [width * 0.5, 0.2, 0.2], [0, top - 0.3, z1 - 0.16], { faces: { back: 'vent_grille' }, tile: 0.4 }), [0, 1, 2, 6, 7, 8].map(i => panel('glass_frosted', [0.24, high - 0.12], [(i - 4) * 0.15 + Math.sign(i - 4) * (h - 0.8), deck + 0.02, z0 + 0.09 + (i % 2) * 0.012], { double: true, shadow: false }))],
    ])],
  }
}
const mirrorDoor = parts => both(parts).slice(parts.length).map(p => ({ ...p, bone: p.bone.replace(/_r$/, '_l') }))
// Rails, lamps and guards under whatever is behind a cab
const frame = ({ width, deck, z1, z0, bone = 'body', axles, r }) => on(bone, [
  both([box('iron_cast', [0.08, 0.2, z1 - z0], [-0.38, deck - 0.3, (z1 + z0) / 2], { tile: 0.6 }), axles.map(z => box('rubber', [0.5, 0.02, r * 2.3], [-width / 2 + 0.28, r * 2 + 0.07, z])), axles.slice(-1).map(z => box('rubber', [0.46, r * 0.9, 0.02], [-width / 2 + 0.28, r * 0.5, z - r * 1.25]))]), steps(z0 + 0.2, z1 - 0.2, 4).map(z => box('iron_cast', [0.76, 0.12, 0.08], [0, deck - 0.26, z], { tile: 0.6 })),
  box('plastic_black', [width, 0.16, 0.08], [0, deck - 0.42, z0 + 0.04]), box('hazard_stripes', [width * 0.5, 0.1, 0.012], [0, deck - 0.39, z0 - 0.006]), panel('number_plate_rear', [0.52, 0.12], [0, deck - 0.56, z0], { turn: [0, 180, 0] }),
  each([[-1, 'right'], [1, 'left']], ([s, name]) => [['brake tail', 'lamp_tail', 0.14, 0.22], [name, 'lamp_turn', 0.36, 0.16], ['reverse', 'lamp_reverse', 0.52, 0.12]].map(([lamp, texture, x, w]) => lamps(lamp, panel(texture, [w, 0.12], [s * (width / 2 - x - 0.02), deck - 0.4, z0 - 0.008], { turn: [0, 180, 0] })))),
])
const guards = ({ width, deck, z1, z0, bone = 'body' }) => on(bone, both([0.34, 0.12].map(y => box('metal_brushed', [0.03, 0.1, z1 - z0], [-width / 2 + 0.04, deck - 0.3 - y, (z1 + z0) / 2], { tile: 0.5 }))))
const tank = (x, y, z, r, long, bone = 'body') => on(bone, [lathe('metal_brushed', [[r, 0], [r, long]], [x, y, z - long / 2], { turn: [90, 0, 0], sides: 14, tile: 0.6, cap: 'metal_brushed' }), each([0.2, 0.8], k => box('iron_cast', [r * 2.1, r * 2.1, 0.04], [x, y - r * 1.05, z - long / 2 + long * k], { taper: [0.8, 1] }))])
// Two abreast from the front: cargo_1 is at the right, cargo_2 at its left
const bays = (n, { deck, z1, pitch, x, on: whose }) => Object.fromEntries(range(0, n * 2).map(i => [`cargo_${i + 1}`, { at: [i % 2 ? x : -x, deck, z1 - pitch * (Math.floor(i / 2) + 0.5)], size: [x * 2, 2, pitch], ...(whose && { on: whose }) }]))
const riders = ([x, y, z], door = 'door_front') => ({ driver: { at: [x, y, z], door: `${door}_r` }, front: { at: [-x, y, z], door: `${door}_l` } })
const pair = ({ at: [x, y, z], open }) => ({ door_front_r: { at: [x, y, z], open }, door_front_l: { at: [-x, y, z], open: -open } })

function rigid({ chilled, livery, paint }) {
  const width = 2.2, deck = 1.02, r = 0.42, c = cab({ width, floor: 0.92, roof: 2.5, front: 3.2, back: 1.56, belt: 1.5, r, zf: 2.3, paint, high: 0.5 }), z1 = 1.4, z0 = -3.1, zr = -1.7
  const base = axleBase([{ z: 2.3, half: 0.92, r, w: 0.26, rim: 'wheel_truck', steer: 1 }, { z: zr, half: 0.93, r, w: 0.24, rim: 'wheel_truck', twin: true }]), load = hold({ width: 2.3, deck, high: 2.25, z1, z0, chilled, livery }), pipe = [-0.8, 0.5, 0.2, 0]
  return {
    parts: flat([base.parts, c.parts, load.parts, frame({ width: 2.2, deck, z1: 1.6, z0, axles: [zr], r }), guards({ width: 2.2, deck, z1: 1.2, z0: -1.0 }), tank(0.75, 0.62, 0.4, 0.22, 0.9), on('body', [tube('iron_cast', 0.05, 0.4, [-0.6, 0.5, 0.2], { turn: [0, 0, 90], sides: 8 })]), puffs(0, pipe, 0.14)]),
    rig: { kind: 'vehicle', axles: base.axles, centre: 1.1, mass: 4200, wheel: { at: c.seatAt.map((v, i) => v + WHEEL[i]), tilt: TILT }, pipes: [pipe], seats: riders(c.seatAt), mounts: bays(4, { deck, z1: z1 - 0.1, pitch: 1.08, x: 0.54 }), hinges: { ...pair(c.hinge), ...load.hinges } },
  }
}
function haulage({ livery, paint, open }) {
  const width = 2.5, r = 0.5, deck = 1.25, zf = 5.6, zr = 2.3, hitch = [0, 1.1, 2.45], c = cab({ width, floor: 1.25, roof: 3.05, front: 6.7, back: 4.5, belt: 1.95, r, zf, paint, high: 0.75, sleeper: true }), z1 = 3.9, z0 = -8.1, back = [-4.2, -5.5, -6.8]
  const base = axleBase([{ z: zf, half: 1.04, r, w: 0.3, rim: 'wheel_truck', steer: 1 }, { z: zr, half: 1.04, r, w: 0.28, rim: 'wheel_truck', twin: true }, ...back.map(z => ({ z, half: 1.04, r, w: 0.34, rim: 'wheel_truck', on: 'trailer' }))]), pipe = [-0.95, 3.2, 4.25, 1]
  const load = open ? { hinges: {}, parts: on('trailer', [box('wood_planks', [width, 0.1, z1 - z0], [0, deck - 0.1, (z1 + z0) / 2], { tile: 1 }), both([box('girder_red', [0.08, 0.22, z1 - z0], [-width / 2 + 0.02, deck - 0.22, (z1 + z0) / 2]), box('reflective_tape', [0.012, 0.06, z1 - z0 - 0.2], [-width / 2 - 0.028, deck - 0.14, (z1 + z0) / 2])]), box('metal_plate', [width, 1.2, 0.08], [0, deck, z1 - 0.04], { tile: 0.8 })]) } : hold({ width, deck, high: 2.65, z1, z0, bone: 'trailer', livery, split: 2 })
  return {
    parts: flat([base.parts, c.parts, load.parts, on('body', [
      both([box('iron_cast', [0.1, 0.24, 4.6], [-0.4, 0.78, 3.7], { tile: 0.6 }), box('rubber', [0.7, 0.02, 1.2], [-0.95, r * 2 + 0.06, zr])]), box('metal_plate', [1.1, 0.04, 0.9], [0, 1.02, 2.45], { tile: 0.4 }), box('plastic_black', [1.7, 0.7, 0.3], [0, 1.2, 4.3], { tile: 0.5 }), tube('chrome', 0.07, 2.2, [-0.95, 1.0, 4.25], { sides: 10 }), box('plastic_black', [2.2, 0.16, 0.08], [0, 0.7, 1.42]),
      each([-1, 1], s => lamps('brake tail', panel('lamp_tail', [0.3, 0.12], [s * 0.85, 0.72, 1.372], { turn: [0, 180, 0] }))), tube('rubber', 0.02, 0.9, [0.3, 1.5, 4.14], { turn: [-70, 0, 0], sides: 6 }),
    ]), tank(-0.95, 0.72, 3.5, 0.28, 1), tank(0.95, 0.72, 3.5, 0.28, 1), frame({ width, deck, z1: z1 - 0.2, z0, bone: 'trailer', axles: back, r }), guards({ width, deck, z1: 0.6, z0: -3.4, bone: 'trailer' }), on('trailer', [each([-0.8, 0.8], x => [box('iron_cast', [0.1, 0.7, 0.1], [x, 0.42, 0.9]), box('iron_cast', [0.24, 0.03, 0.24], [x, 0.4, 0.9])])]), puffs(0, pipe, 0.18)]),
    rig: {
      kind: 'vehicle', axles: base.axles, centre: 1.3, mass: 9000, hitch, wheel: { at: c.seatAt.map((v, i) => v + WHEEL[i]), tilt: TILT }, pipes: [pipe], seats: riders(c.seatAt), hinges: { ...pair(c.hinge), ...load.hinges },
      mounts: open ? { container_1: { at: [0, deck, 0.75], size: [2.5, 3, 6], on: 'trailer' }, container_2: { at: [0, deck, -5.1], size: [2.5, 3, 6], on: 'trailer' } } : bays(9, { deck, z1: z1 - 0.1, pitch: 1.3, x: 0.58, on: 'trailer' }),
    },
  }
}

// The four cars, from the one for the school run to the one for Sundays
const four = ([x, y, z], rearX, rearY, rearZ) => ({ driver: { at: [-x, y, z], door: 'door_front_r' }, front: { at: [x, y, z], door: 'door_front_l' }, rear_r: { at: [-rearX, rearY, rearZ], door: 'door_rear_r', low: 1 }, rear_l: { at: [rearX, rearY, rearZ], door: 'door_rear_l', low: 1 } })
export const CARS = {
  // Short, tall and friendly
  car_city: {
    long: 3.75, width: 1.72, belt: 0.93, roof: 1.49, cowl: 0.98, brow: 0.34, crest: -1.42, deck: -1.62, axles: [1.2, -1.22], r: 0.3, noseTop: 0.8, tailTop: 0.86, doors: [[0.86, -0.18], [-0.2, -0.95]], lid: { kind: 'hatch', inner: 0.66, foot: 0.5, open: 78, wall: -1.16, plate: 0.6 }, rim: 'wheel_steel', mass: 980,
    seats: four([0.37, 0.56, -0.04], 0.36, 0.6, -0.8), boot: { w: 1.06, y: 0.48, high: 0.3, z: -1.42 }, taste: { grin: 0.3, squint: 0.03, grille: 'plastic_black' },
  },
  // Long at the back, with room for a dog
  car_family: {
    long: 4.6, width: 1.84, sill: 0.32, belt: 1.02, roof: 1.6, cowl: 1.14, brow: 0.5, crest: -1.92, deck: -2.1, axles: [1.42, -1.4], r: 0.35, noseTop: 0.9, tailTop: 0.95, doors: [[1.02, -0.04], [-0.06, -0.98]], lid: { kind: 'hatch', inner: 0.7, foot: 0.58, open: 80, wall: -1.16, plate: 0.68 }, lip: true, mass: 1600,
    seats: four([0.4, 0.66, 0.1], 0.4, 0.7, -0.76), boot: { w: 1.12, y: 0.56, high: 0.36, z: -1.7, roof: true }, taste: { paint: 'car_paint_green', grin: 0.55 },
    extra: ({ S, roof, brow, crest }) => both([box('metal_brushed', [0.035, 0.03, brow - crest - 0.3], [-0.56, roof + 0.02, (brow + crest) / 2], { tile: 0.4 }), each([brow - 0.2, crest + 0.2], z => box('plastic_black', [0.04, 0.07, 0.06], [-0.56, roof - 0.04, z]))]),
  },
  // Low, long and quiet
  car_saloon: {
    long: 4.65, width: 1.82, belt: 0.92, roof: 1.42, cowl: 1.02, brow: 0.3, crest: -1.06, deck: -1.6, axles: [1.42, -1.38], r: 0.33, noseTop: 0.76, tailTop: 0.88, doors: [[0.92, -0.14], [-0.16, -0.98]], lid: { kind: 'boot', inner: 0.6, foot: 0.6, open: 52, wall: -1.3, plate: 0.67 }, mass: 1450, seatOf: 'car_seat_tan',
    seats: four([0.39, 0.53, 0.0], 0.38, 0.54, -0.82), boot: { w: 1.1, y: 0.42, high: 0.38, z: -1.74 }, taste: { paint: 'car_paint_navy', grin: 0.42, handle: 'chrome' },
  },
  // Two seats, a long nose and a wing
  car_sports: {
    long: 4.35, width: 1.88, sill: 0.2, belt: 0.82, roof: 1.32, cowl: 0.72, brow: -0.04, crest: -0.78, deck: -1.5, axles: [1.42, -1.28], r: 0.34, noseTop: 0.62, tailTop: 0.84, doors: [[0.6, -0.62]], lid: { kind: 'boot', inner: 0.66, foot: 0.62, open: 48, wall: -1.18, plate: 0.45 }, rim: 'wheel_sport', mass: 1300, seatOf: 'car_seat_sport', tyre: 0.26, crown: 0.04,
    seats: { driver: { at: [-0.38, 0.46, -0.3], door: 'door_front_r' }, front: { at: [0.38, 0.46, -0.3], door: 'door_front_l' } }, boot: { w: 1.0, y: 0.5, high: 0.26, z: -1.6 }, taste: { paint: 'car_paint_orange', grille: 'plastic_black', grin: 0.6, squint: 0.1, wing: true, tail: 0.12, hump: 0.765 },
    extra: ({ S, top, nose, half0 }) => [each([-0.16, 0.16], x => sheet('car_paint_black', steps(0.76, nose, 5).map(z => [x - 0.07, x + 0.07].map(a => [a, top(z) + 0.052 * (1 - (a / S.wide(z)) ** 2) + 0.004, z])))), box('plastic_black', [half0 * 1.7, 0.03, 0.2], [0, 0.11, nose + 0.16], { taper: [0.95, 1] })],
  },
}
export function vehicles({ rigged, kind }) {
  kind('vehicle')
  const put = (name, { parts, rig }) => rigged(name, rig, parts)
  for (const [name, spec] of Object.entries(CARS)) put(name, car(spec))
  const cabbie = { ...CARS.car_saloon, taste: { ...CARS.car_saloon.taste, paint: 'car_paint_yellow' }, seatOf: 'car_seat', extra: ({ roof }) => box('sign_taxi', [0.56, 0.15, 0.16], [0, roof - 0.01, -0.3], { faces: { left: 'car_paint_yellow', right: 'car_paint_yellow', top: 'car_paint_yellow' }, taper: [0.94, 0.6] }) }
  put('car_taxi', car(cabbie))
  put('truck_box', rigid({ livery: 'livery_hoppit', paint: 'car_paint_orange' }))
  put('truck_chilled', rigid({ chilled: true, livery: 'livery_melfood', paint: 'car_paint_white' }))
  put('truck_haulage', haulage({ livery: 'livery_overmoor', paint: 'car_paint_navy' }))
  put('truck_flatbed', haulage({ open: true, paint: 'car_paint_red' }))
  // The base by itself, to build something else on
  const bare = (name, spec, rails) => {
    const base = axleBase(spec), h = rails[2]
    put(name, { parts: [...base.parts, ...on('body', [both(box('iron_cast', [0.09, 0.14, rails[0] - rails[1]], [-0.4, h, (rails[0] + rails[1]) / 2], { tile: 0.6 })), steps(rails[1] + 0.1, rails[0] - 0.1, 4).map(z => box('iron_cast', [0.8, 0.1, 0.09], [0, h + 0.02, z], { tile: 0.6 }))])], rig: { kind: 'vehicle', axles: base.axles, centre: h, mass: 800 } })
  }
  bare('axles_car', [{ z: 1.4, half: 0.78, r: 0.33, rim: 'wheel_alloy', steer: 1 }, { z: -1.4, half: 0.78, r: 0.33, rim: 'wheel_alloy' }], [2, -2, 0.42])
  bare('axles_truck', [{ z: 2.3, half: 0.92, r: 0.42, w: 0.26, rim: 'wheel_truck', steer: 1 }, { z: -1.7, half: 0.93, r: 0.42, w: 0.24, rim: 'wheel_truck', twin: true }], [3, -3, 0.72])
}
