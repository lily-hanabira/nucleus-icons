// Hands: one skin from the wrist to the ends of the fingers, over bones that each hang from the one before. Runs in any JS host.
// A hand is worked out flat, as [along the fingers, across to the thumb, out of the palm], for a person 1.71 tall, and the same
// numbers do for both sides. A digit is three bones. A finger is told [bend at the knuckle, bend in the middle, spread], and the
// thumb [out from the hand, up in front of the palm, bend], in degrees. The end of a digit goes along with its middle
import { add, clamp, cross, deg, dot, inside, mix, on, sub, through, times, unit } from './bones.js'
import { nail } from './foot.js'

export const DIGITS = ['index', 'middle', 'ring', 'little', 'thumb']
// from is the knuckle, long the three bones, and r how thick it is at each joint and at the end. fan is its spread as it is made
const SHAPE = [
  { from: [0.087, 0.0285, 0], long: [0.038, 0.024, 0.0185], r: [0.0102, 0.0091, 0.0084, 0.0067], fan: 11, tip: 0.62 },
  { from: [0.09, 0.0095, -0.001], long: [0.042, 0.027, 0.0195], r: [0.0104, 0.0093, 0.0086, 0.0068], fan: 2, tip: 0.62 },
  { from: [0.086, -0.0095, 0], long: [0.039, 0.025, 0.019], r: [0.0099, 0.0088, 0.0081, 0.0065], fan: -7, tip: 0.62 },
  { from: [0.079, -0.027, 0.002], long: [0.031, 0.019, 0.017], r: [0.0088, 0.0077, 0.0071, 0.0057], fan: -17, tip: 0.62 },
  { from: [0.014, 0.017, 0.006], long: [0.039, 0.03, 0.022], r: [0.016, 0.0132, 0.0106, 0.009], tip: 1.1 },
]
// All dimensions are local to the palm. Keep the thumb base and finger
// roots aligned with the metacarpals as the palm widens.
const breadth = a => 1 + 0.115 * (a?.palmBreadth ?? 0)
const dimensions = a => {
  if (!a?.fingerLength && !a?.palmBreadth && !a?.fingerThickness) return SHAPE
  return SHAPE.map(({ from: [x, y, z], long, r, ...rest }, i) => ({
    ...rest, from: [x, y * breadth(a), z],
    r: r.map((v, j) => v * (1 + (0.105 - 0.012 * j) * (a.fingerThickness ?? 0))),
    long: long.map(v => v * (1 + (i === 4 ? 0.055 : 0.105) * (a.fingerLength ?? 0))),
  }))
}
// How far each may go. Nothing a hand is asked for takes it past these
const MOST = { finger: [[-12, 92], [0, 108], [-20, 20]], thumb: [[6, 52], [-4, 82], [-8, 62]] }
const held = (angles, thumb) => angles.map((v, i) => clamp(v, ...MOST[thumb ? 'thumb' : 'finger'][i]))
// As it is made: flat, with the fingers apart, so that the skin between two of them stays open
export const FLAT = [...SHAPE.slice(0, 4).map(({ fan }) => [0, 0, fan]), [49, 30, 3]]
// Extra separation during skin extraction prevents the grid bridging
// neighbouring fingers. Animation and grip limits still use FLAT.
const BIND_DIGITS = [[0, 0, 30], [0, 0, 10], [0, 0, -11], [0, 0, -31], [56, 22, 0]]
const EASY = [[9, 13, 3], [10, 15, 0.5], [12, 17, -2], [14, 19, -5], [27, 20, 12]], FIST = [[84, 101, 0], [86, 102, 0], [87, 102, 0], [88, 102, 0], [34, 60, 46]]
const blend = (a, b, t) => a.map((d, i) => d.map((v, j) => mix(v, b[i][j], t)))

// The three bones of a digit, flat: where each starts, the way it goes, and what is sideways to it. The last point is its end
const chain = (shape, i, [a, b, c]) => {
  const { from, long, tip } = shape[i], out = []
  let at = from, ways
  if (i < 4) {
    // Spread fingers come together as they bend
    const s = (c * clamp(1 - a / 80, 0, 1)) / deg, u = [Math.cos(s), Math.sin(s), 0], side = [-Math.sin(s), Math.cos(s), 0], go = f => [u[0] * Math.cos(f / deg), u[1] * Math.cos(f / deg), Math.sin(f / deg)]
    ways = [a, a + b, a + b * (1 + tip)].map(f => [go(f), side])
  } else {
    const e = a / deg, q = b / deg, way = [Math.cos(e), Math.sin(e) * Math.cos(q), Math.sin(e) * Math.sin(q)], into = unit(sub([0.12, -1, 0.1], times(way, dot([0.12, -1, 0.1], way)))), side = cross(way, into)
    ways = [0, 14 + c * 0.77, 9 + c * (tip + 0.85)].map(f => [add(times(way, Math.cos(f / deg)), times(into, Math.sin(f / deg))), side])
  }
  for (const [j, [way, side]] of ways.entries()) {
    out.push({ at, way, side })
    at = add(at, times(way, long[j]))
  }
  return { bones: out, end: at }
}
// From the flat hand to the one at the end of an arm. k is 1 for the left and -1 for the right
const laid = (hand, k, size) => {
  const way = ([a, c, o]) => [0, 1, 2].map(j => hand.axes[1][j] * a + hand.axes[2][j] * c + hand.axes[0][j] * k * o)
  return { way, at: v => add(hand.at, times(way(v), size)) }
}
// The angles for how far a hand is closed. round is what it closes about, from closing, and bare hands make a fist
const angled = (grip, round = FIST) => blend(EASY, round, clamp((grip - 0.12) / 0.88, 0, 1)).map((d, i) => (grip < 0.12 ? d.map((v, j) => mix([[2, 2, 5], [1, 2, 1], [2, 2, -4], [4, 3, -9], [34, 14, 2]][i][j], v, grip / 0.12)) : d))
export function handBones(hand, { grip = 0, round, fingers, shaped = 0, flat, k, size, anatomy }) {
  const shape = dimensions(anatomy)
  const own = flat ? BIND_DIGITS : shaped < 1 ? angled(grip, round) : fingers, angles = flat || !shaped ? own : blend(own, fingers, shaped), { way, at } = laid(hand, k, size)
  return Object.fromEntries(angles.flatMap((a, i) => {
    const { bones } = chain(shape, i, flat ? a : held(a, i === 4))
    return bones.map((b, j) => {
      const y = way(b.way), z = way(b.side)
      return [`${DIGITS[i]}_${j + 1}_${k > 0 ? 'l' : 'r'}`, { at: at(b.at), axes: [cross(y, z), y, z] }]
    })
  }))
}
// Where the soft end of a digit is, that touches things
export const tipOf = (b, digit, n, size, anatomy) => {
  const i = DIGITS.indexOf(digit), { long, r } = dimensions(anatomy)[i]
  return on(b[`${digit}_3_${n}`], [0, (long[2] - r[3] * 0.1) * size, 0])
}

// ---- Closing about a thing. far says how far a flat point is from it, below 0 inside. Every bone turns until its skin meets it
const contact = (shape, far, i, j, bone, sag = 0.0012) => {
  const { long, r } = shape[i]
  return Math.min(...[0.3, 0.6, 0.85, 1].map(t => far(add(bone.at, times(bone.way, long[j] * t))) - mix(r[j], r[j + 1], t))) < -sag
}
const turned = (least, most, hits) => {
  let a = least
  while (a < most && !hits(a + 3)) a += 3
  return a
}
// The fingers that close, and the thumb on the other side if it has anything to do
export function closing(far, { digits = [0, 1, 2, 3], thumb = 'round', open = 0 } = {}, anatomy) {
  const shape = dimensions(anatomy)
  const touches = contact.bind(null, shape), chained = chain.bind(null, shape)
  const out = FIST.map(d => [...d])
  for (const i of [0, 1, 2, 3]) {
    if (!digits.includes(i)) {
      out[i] = [8 + open, 14, [4, 0, -3, -7][i]]
      continue
    }
    const fan = [2, 0, -1, -3][i]
    // A finger that lies along the thing with all of its length holds it best, so a few ways to start are tried
    const tries = [0, 12, 24, 36, 48, 60, 72, 84].flatMap(start => {
      if (touches(far, i, 0, chained(i, [start, 0, fan]).bones[0])) return []
      const a = turned(start, start, () => true), b = turned(0, 106, v => {
        const { bones } = chained(i, [a, v, fan])
        return touches(far, i, 1, bones[1]) || touches(far, i, 2, bones[2])
      }), { bones, end } = chained(i, [a, b, fan]), gap = [0, 1, 2].reduce((sum, j) => sum + Math.max(0, far(add(bones[j].at, times(bones[j].way, shape[i].long[j] * 0.6))) - shape[i].r[j]), Math.max(0, far(end) - shape[i].r[3]) * 2)
      return [{ angles: [a, b, fan], gap }]
    })
    out[i] = tries.length ? tries.reduce((x, y) => (y.gap < x.gap ? y : x)).angles : [0, 0, fan]
  }
  if (thumb === 'easy') out[4] = [30, 26, 14]
  else {
    // The thumb lies on the thing or on the fingers that are round it, and never goes through either
    const others = [0, 1, 2, 3].flatMap(i => chained(i, out[i]).bones.map((b, j) => ({ a: b.at, way: b.way, long: shape[i].long[j], r: shape[i].r[j] })))
    const all = p => others.reduce((d, { a, way, long, r }) => Math.min(d, Math.hypot(...sub(p, add(a, times(way, clamp(dot(sub(p, a), way), 0, long))))) - r), far(p))
    const goal = thumb === 'round' ? null : thumb
    let best = { cost: Infinity, angles: EASY[4] }
    for (const e of [16, 24, 32, 40, 48]) for (const q of [0, 14, 28, 42, 56, 70, 80]) for (const f of [0, 10, 20, 30, 40, 50, 60]) {
      const { bones, end } = chained(4, [e, q, f])
      if (touches(all, 4, 1, bones[1], 0.0025) || touches(all, 4, 2, bones[2], 0.0025)) continue
      const cost = goal ? Math.hypot(...sub(end, goal)) : Math.max(0, all(end) - shape[4].r[3]) * 2 + Math.max(0, all(bones[2].at) - shape[4].r[2]) + Math.abs(end[1] - 0.012) * 0.45 + Math.max(0, 0.03 - end[2]) * 0.6
      if (cost < best.cost) best = { cost, angles: [e, q, f] }
    }
    out[4] = best.angles
  }
  return out
}

// Where the end of a digit is, flat, for some angles
export const endOf = (digit, angles, anatomy) => {
  const i = DIGITS.indexOf(digit), { bones, end } = chain(dimensions(anatomy), i, held(angles, i === 4))
  return sub(end, times(bones[2].way, SHAPE[i].r[3] * 0.1))
}
// ---- One digit to one point, given flat. The hand stays, the finger goes there, and gap says how much is missing
export function digitTo(digit, goal, anatomy) {
  const shape = dimensions(anatomy)
  const i = DIGITS.indexOf(digit), { from, long, r } = shape[i], d = sub(goal, from), thumb = i === 4
  let best = { gap: Infinity }
  const tried = angles => {
    const a = held(angles, thumb), { bones, end } = chain(shape, i, a), tip = sub(end, times(bones[2].way, r[3] * 0.1)), gap = Math.hypot(...sub(tip, goal))
    if (gap < best.gap) best = { angles: a, gap }
  }
  const s = Math.atan2(d[1], Math.max(0.02, Math.hypot(d[0], d[2]))) * deg
  const start = thumb ? [[20, 10, 5], [30, 40, 20], [40, 60, 30], [30, 10, 10]] : [[10, 20, s], [40, 30, s], [60, 70, s], [0, 60, s]]
  for (const a of start) tried(a)
  let wide = 16
  while (wide > 0.2) {
    const { angles, gap } = best
    for (const j of [0, 1, 2]) for (const k of [-1, 1]) tried(angles.map((v, n) => v + (n === j ? k * wide : 0)))
    if (best.gap > gap - 1e-5) wide /= 2
  }
  return best
}
// A point in space as the flat hand sees it
export const flatten = (hand, p, k, size) => {
  const d = times(sub(p, hand.at), 1 / size)
  return [dot(d, hand.axes[1]), dot(d, hand.axes[2]), dot(d, hand.axes[0]) * k]
}
export const spread = (hand, v, k, size) => laid(hand, k, size).at(v)

// ---- The skin. arm is what comes before the wrist: blobs of its own, with the bones along it
export function handSkin(texture, b, n, { size, thick = 1, arm, nails, contour = 0, anatomy, cell = 0.0048, tile = 0.1 }) {
  const shape = dimensions(anatomy)
  const k = n === 'l' ? 1 : -1, hand = b[`hand_${n}`], { at } = laid(hand, k, size), palm = `hand_${n}`, t = size * thick
  const blob = (from, to, r0, r1, bone, more) => ({ from: at(from), to: at(to), r: [r0 * t, r1 * t], bone, ...more })
  const digits = BIND_DIGITS.flatMap((a, i) => {
    const { bones, end } = chain(shape, i, a), { r } = shape[i]
    return bones.flatMap((d, j) => {
      const to = j < 2 ? bones[j + 1].at : sub(end, times(d.way, r[3])), from = j || i === 4 ? d.at : add(d.at, times(d.way, -0.004))
      const segment = (a,b,u,v) => blob(a,b,u,v,`${DIGITS[i]}_${j + 1}_${n}`, { soft: 0.0035 * size })
      if (!contour || j === 2) return segment(from,to,r[j],r[j+1])
      // A narrow shaft between the wider articulating ends.
      const mid = add(from, times(sub(to,from),0.56))
      const waist = (r[j] + r[j+1]) * (0.5 - 0.043 * contour)
      return [segment(from,mid,r[j],waist),segment(mid,to,waist,r[j+1]*(1+0.055*contour))]
    })
  })
  const widen = ([x, y, z]) => [x, y * breadth(anatomy), z]
  const pad = (from, to, ...args) => blob(widen(from), widen(to), ...args)
  const bones = [
    pad([0.004, 0.012, 0], [0.083, 0.0265, -0.001], 0.0155, 0.0122, palm), pad([0.002, 0.004, -0.001], [0.087, 0.009, -0.0025], 0.0165, 0.0122, palm), pad([0.002, -0.004, -0.001], [0.083, -0.0085, -0.002], 0.016, 0.0118, palm), pad([0.004, -0.011, 0], [0.075, -0.0245, 0], 0.015, 0.0108, palm),
    // The ball of the thumb and the side under the little finger
    pad([0.012, 0.012, 0.005], [0.049, 0.026, 0.01], 0.015, 0.014, palm), pad([0.018, -0.015, 0.005], [0.056, -0.022, 0.006], 0.012, 0.0095, palm),
  ]
  // Bridge the thenar eminence to the first metacarpal and index web.
  const thumb = chain(shape, 4, BIND_DIGITS[4]).bones[1].at
  bones.push(blob(widen([0.064, 0.025, 0.004]), thumb, 0.009, 0.011, palm, { soft: 0.009 * size }))
  // Carry the web into the index ray and round the ulnar palm separately.
  // Leave the phalanges and contact targets in their original grip frame.
  if (contour) {
    bones.push(pad([0.029, 0.018, 0.007], [0.057, 0.018, 0.007], 0.011, 0.01, palm, { soft: 0.009 * size * contour }))
    bones.push(pad([0.027, -0.015, 0.003], [0.066, -0.024, 0.003], 0.012, 0.011, palm, { soft: 0.008 * size * contour }))
    for (let i = 0; i < 3; i++) {
      const [x, y] = shape[i].from, [next, across] = shape[i + 1].from
      const end = Math.min(x, next) + 0.005 * contour
      bones.push(blob([end - 0.022, (y + across) / 2, 0], [end, (y + across) / 2, 0],
        0.009, 0.0065, palm, { soft: 0.006 * size * contour }))
    }
  }
  // Low dorsal ridges finish at the four knuckles, leaving the palm soft.
  const relief = 0.002 + 0.002 * (anatomy?.knuckles ?? 0)
  for (const { from: [x, y, z] } of shape.slice(0, 4)) {
    bones.push(blob([0.037, y * 0.58, -0.009], [x - 0.005, y, z - 0.006 - relief],
      0.0045, 0.006, palm, { soft: 0.004 * size }))
  }
  const wrist = arm ?? { blobs: [{ from: at([-0.055, 0, 0]), to: at([-0.022, 0, 0]), r: [0.013 * t, 0.0175 * t], bone: `twist_${n}` }, { from: at([-0.022, 0, 0]), to: at([0.004, 0, 0]), r: [0.0175 * t, 0.0205 * t], bone: palm }] }
  // Orient the flatter carpal section in palm space even when the bind
  // forearm is oblique. Blend from round to elliptical over the distal 9 cm.
  const carpal = p => contour * clamp(1 + dot(sub(p, hand.at), hand.axes[1]) / (0.09 * size), 0, 1)
  const forearm = wrist.blobs.map(q => {
    const start = carpal(q.from), end = carpal(q.to)
    const section = end > 0 ? { start, end, deep: hand.axes[0], wide: hand.axes[2] } : undefined
    return { ...q, line: wrist.follow ? 1 : 0, carpal: section }
  })
  if (contour && arm) {
    // Bridge each side of the carpus into the heel of the palm, keeping
    // the thumb free to rotate without taking the entire web with it.
    for (const sign of [-1, 1]) {
      bones.push(pad([-0.028, sign * 0.013, -0.001], [0.019, sign * 0.016, 0],
        0.011, 0.012, palm, { soft: 0.008 * size * contour, line: 1 }))
    }
  }
  const blobs = [...bones, ...digits, ...forearm], ends = [...bones, ...digits].flatMap(q => [q.from, q.to]), close = axis => [Math.min(...ends.map(p => p[axis])) - 0.014 * size, Math.max(...ends.map(p => p[axis])) + 0.014 * size]
  // A small change to grain scale also survives a plain tiled material.
  // Leave gloves alone, as they have their own weave and fixed density.
  if (texture.startsWith('skin_')) tile *= 1 + 0.075 * (anatomy?.handTexture ?? 0)
  const path = [at([-0.05, 0, 0]), at([0.18, 0, 0])]
  const skin = { shape: 'flesh', texture, at: [0, 0, 0], cell: cell * size * (arm ? 2.45 : 1), soft: 0.011 * size, afloat: true, blobs, lines: [{ path, tile, round: 2 }, ...(wrist.follow ? [{ path: wrist.path, tile, round: 2, follow: wrist.follow }] : [])], ...(arm?.cuts && { cuts: arm.cuts }), ...(arm && { fine: { x: [...close(0), 1 / (2.45 + contour * 0.55)], y: [...close(1), 1 / (2.45 + contour * 0.55)], z: [...close(2), 1 / (2.45 + contour * 0.55)] } }) }
  const { way: turned } = laid(hand, k, size)
  return [skin, ...(nails ? BIND_DIGITS.map((a, i) => {
    const { bones, end } = chain(shape, i, a), { r, long } = shape[i], { way, side } = bones[2], tip = sub(end, times(way, r[3]))
    return nail(nails, { end: at(tip), way: unit(turned(way)), up: unit(turned(times(cross(side, way), i < 4 ? 1 : -1))), r: r[3] * t, back: ((r[2] - r[3]) / (long[2] - r[3])) * thick, bone: `${DIGITS[i]}_3_${n}`, flip: k < 0, size,
      length: anatomy?.nailLength, width: anatomy?.nailWidth })
  }) : [])]
}
