// Feet: one skin from the leg to the ends of the toes, and the nails of hands and feet. Runs in any JS host.
// A foot is worked out flat, as [to the inside, up, ahead] in metres for a foot of size 1. The floor of a shoe is at 0, the sole of
// the foot at SOLE of last.js and the ankle at 0.09. The skin is grown like that and then bent into whatever shoe is on it, so it has no seams.
import { add, clamp, cross, mix, sub, times, unit } from './bones.js'
import { field } from './flesh.js'
import { trims } from './hosiery.js'
import { bender, swinger } from './last.js'

const list = n => Array.from({ length: n }, (_, i) => i)
const blob = (from, to, r0, r1, soft = 0.012) => ({ from, to, r: [r0, r1], soft })
// What sits in the heel of a shoe, with the tendon down to it, then what goes from the ankle to the ball: the instep, the five bones
// that fan out and the outer edge. The knuckles of the ankle stay with the leg
const HEEL = [
  blob([0, 0.098, -0.006], [0, 0.06, -0.018], 0.026, 0.0275), blob([0, 0.06, -0.018], [0.005, 0.037, -0.0295], 0.027, 0.0235), blob([0, 0.06, -0.018], [-0.005, 0.037, -0.0295], 0.027, 0.0235), blob([0, 0.125, -0.0165], [0, 0.055, -0.034], 0.0165, 0.018, 0.02),
]
const MIDDLE = [
  blob([0.004, 0.038, -0.018], [0.004, 0.039, 0.03], 0.0235, 0.021), blob([-0.006, 0.037, -0.018], [-0.015, 0.0335, 0.035], 0.0235, 0.0195),
  blob([0, 0.094, 0.001], [0.004, 0.061, 0.044], 0.0255, 0.0245, 0.016), blob([0.005, 0.062, 0.036], [0.0255, 0.0305, 0.13], 0.0245, 0.0165, 0.016), blob([0.004, 0.06, 0.04], [0.008, 0.0295, 0.136], 0.024, 0.0145, 0.016), blob([-0.002, 0.056, 0.04], [-0.0075, 0.0285, 0.132], 0.0225, 0.0138, 0.016), blob([-0.007, 0.051, 0.034], [-0.0205, 0.027, 0.123], 0.0215, 0.0128, 0.016), blob([-0.011, 0.045, 0.016], [-0.0305, 0.026, 0.112], 0.0205, 0.012, 0.016),
]
const ANKLE = [blob([0.0225, 0.093, 0], [0.0225, 0.087, 0], 0.0095, 0.0085, 0.016), blob([-0.0235, 0.086, -0.006], [-0.0235, 0.079, -0.007], 0.0095, 0.0085, 0.016)]
// Each toe is two bones: its points, and how thick it is at them. The small ones arch up and come down on their ends
const TOES = [
  [[[0.0265, 0.0295, 0.13], [0.0275, 0.0275, 0.157], [0.0262, 0.0255, 0.18]], [0.0145, 0.0124, 0.0112]],
  [[[0.008, 0.0285, 0.134], [0.0085, 0.0295, 0.159], [0.0078, 0.0222, 0.1775]], [0.0105, 0.0087, 0.0084]],
  [[[-0.0082, 0.0275, 0.13], [-0.0078, 0.0285, 0.152], [-0.0083, 0.0217, 0.1685]], [0.0102, 0.0083, 0.008]],
  [[[-0.0222, 0.026, 0.121], [-0.0222, 0.027, 0.141], [-0.0228, 0.0213, 0.156]], [0.0097, 0.008, 0.0077]],
  [[[-0.0335, 0.0248, 0.11], [-0.0345, 0.0255, 0.127], [-0.0352, 0.0208, 0.1405]], [0.0092, 0.0077, 0.0073]],
]
const toeBlobs = toes => toes.flatMap(([p, r]) => [blob(p[0], p[1], r[0], r[1], 0.004), blob(p[1], p[2], r[1], r[2], 0.004)])
const digits = toeBlobs(TOES)
const mitten = digits.map(q => ({ ...q, r: q.r.map(r => r + 0.0016), soft: 0.02 }))
// The whole foot in a shoe. Its bones are bent and the skin grows over them after that, so it never folds
const shapes = new Map(), bentFoot = (bend, toes) => {
  const key = `${JSON.stringify(bend)} ${toes}`, moved = (list, put) => list.map(q => ({ ...q, from: put(q.from), to: put(q.to) }))
  if (!shapes.has(key)) {
    const put = bender(bend), middle = swinger(bend), up = put([0, 0.2, 0])[1] - 0.2, blobs = [...moved(HEEL, put), ...moved(MIDDLE, middle), ...moved(ANKLE, ([x, y, z]) => [x, y + up, z]), ...(toes ? moved(toes === 'sock' ? mitten : digits, put) : [])]
    shapes.set(key, { blobs, far: field(blobs, 0.012), put })
  }
  return shapes.get(key)
}
// How far a flat point is from the foot once both are bent, below zero inside, for shoes and straps to lie on it
export const nearFoot = (p, bare, bend) => {
  const { far, put } = bentFoot(bend, bare)
  return far(...put(p))
}
// Moves a flat point out of the foot, until it is as far from it as by
export const clearOf = (p, by, bare) => {
  const room = nearFoot(p, bare) - by, e = 0.001
  if (room >= 0) return p
  const way = unit([0, 1, 2].map(i => nearFoot(p.map((v, j) => v + (i === j ? e : 0)), bare) - nearFoot(p.map((v, j) => v - (i === j ? e : 0)), bare)))
  return sub(p, times(way, room))
}

// ---- Nails. end is the middle of the round end of a digit, way goes along it and up out of its back. r is how thick it is there
// and back how much thicker it gets per metre toward the hand
export function nail(texture, { end, way, up, r, back = 0, bone, flip, put = p => p, size = 1, length = 0, width = 0 }) {
  const side = cross(up, way), rows = list(7).map(j => {
    const s = mix(-1.15 - length * 0.11, 0.66 + length * 0.21, j / 6) * r, round = s < 0 ? r - s * back : mix(Math.sqrt(r * r - s * s), r, 0.35)
    return list(7).map(i => {
      const a = mix(-0.82, 0.82, i / 6) * (1 + 0.12 * width) * (1 - (0.18 - width * 0.08) * Math.abs(j / 3 - 1) ** 3), lift = round + 0.00052 * size
      return put(add(end, add(times(way, s), add(times(up, Math.cos(a) * lift), times(side, Math.sin(a) * lift)))))
    })
  })
  return { shape: 'sheet', texture, at: [0, 0, 0], crop: [0, 0, 1, 1], double: true, bone, rows: flip ? rows.map(row => [...row].reverse()) : rows }
}

// A leg comes down to a narrow ankle, whatever it is like further up
const ease = x => x * x * (3 - 2 * x)
export const slimmed = (leg, size) => t => mix(leg.r(t), size * 0.0308 * (1 + 0.115 * (leg.ankle ?? 0)), ease(clamp((t - 0.76) / 0.2, 0, 1)))
// ---- The skin. at is the floor under the ankle. leg is { at, to, r, from, whole }: the hip, the ankle, how thick it is, from how far down
// it can be seen, and whether the skin above that is there already. Then this one comes out of it at so flat an angle that nobody sees where. bend is how a shoe bends the foot, as in last.js.
// hose is from hosiery.js, toes go when a shoe hides them, and hide is how far down the leg all of it ends in a boot
// The part of a leg that has a stocking on, as a cut of flesh.js. side is for when both legs are in one skin
export const worn = ({ texture, top, thin }, { at, to }, side) => ({ at: add(at, times(sub(to, at), top)), way: unit(sub(to, at)), texture, veil: thin, side, round: 4 })
// Customise the unshod foot in local coordinates. Preserve the shoe last
// inside fitted shoes and never mutate the shared cache.
function bareShape(a) {
  const toes = TOES.map(([points, r], i) => {
    const root = points[0][2]
    const scale = 1 + 0.14 * (a.toeLength ?? 0) + [0.06, -0.09, -0.115, -0.14, -0.16][i] * (a.toeTaper ?? 0)
    return [points.map(([x, y, z]) => [x, y, root + (z - root) * scale]), r]
  })
  return toes
}

export function footSkin(texture, n, { at, size, leg, contour = 0, anatomy = {}, bend: how = { bare: true }, toes: seen = true, hose, hide, nails = 'nail_bare', cell = 0.0049, tile = 0.1 }) {
  const solid = hose && !hose.thin, toes = seen && (solid ? 'sock' : true), bend = bender(how), k = n === 'l' ? 1 : -1, put = ([x, y, z]) => [at[0] - k * x * size, at[1] + y * size, at[2] + z * size], rise = bend([0, 0.2, 0])[1] - 0.2, ball = bend([0, 0, 0.125])[2]
  const world = q => ({ ...q, from: put(q.from), to: put(q.to), r: q.r.map(v => v * size), soft: q.soft * size })
  // Skin that goes on above is cut at the same place, and
  // anywhere else this one draws in below the cloth
  const long = sub(leg.to, leg.at), spot = t => add(leg.at, times(long, t)), start = leg.from - (leg.whole ? 0.03 : 0.05)
  const slim = slimmed(leg, size), thick = t => slim(t) - (leg.whole ? 0 : 0.012 * size * clamp((leg.from - t) / 0.12, 0, 1))
  const samples = list(33).map(i => mix(start, 1, i / 32))
  const swell = samples.map(thick)
  // Fade under the cuff and at the foot so boots, skin and seams still meet.
  const shiftZ = samples.map(t => (leg.sweep?.(t) ?? 0) * ease(clamp((t - leg.from) / 0.075, 0, 1)))
  const most = Math.max(...swell.map((r, i) => r + Math.abs(shiftZ[i]))) * 1.22
  const shank = [{ from: spot(start), to: put([0, 0.1 + rise, -0.003]), r: [most, most], swell, shiftZ, soft: 0.014 * size }]
  const custom = how?.bare && !hose ? bareShape(anatomy) : null
  let foot = bentFoot(how, toes).blobs
  if (custom) {
    const local = [...ANKLE, ...(toes ? toeBlobs(custom) : [])]
    foot = local.map(q => ({ ...q, from: bend(q.from), to: bend(q.to) }))
  }
  const way = unit(long), hip = leg.at, over = Math.hypot(...long)
  const definition = anatomy.kneeDefinition ?? 0
  if (leg.sweep) shank[0].section = { side: k, start, definition }
  const blobs = [...shank]
  if (custom) {
    // One continuous heel, arch and forefoot. The tendon blends up into the shin.
    blobs.push({ ...blob(put([0, 0.05, -0.02]), put([0, 0.05, 0.115]), 0.06 * size, 0.06 * size, 0.022 * size),
      foot: { origin: at, side: k, size, contour, heel: anatomy.heelBreadth ?? 0, arch: anatomy.archHeight ?? 0 } })
    blobs.push(blob(put([0, 0.047, -0.033]), put([0, 0.132, -0.016]), 0.017 * size, 0.014 * size, 0.026 * size))
  }
  blobs.push(...foot.map(world))
  // The whole of it follows the leg down to the ankle, and the foot from there on
  const follow = { from: hip, way, stops: [[`shin_${n}`, over - 0.045 * size], [`foot_${n}`, over + 0.012 * size]] }, knee = start < 0.6 ? [[`thigh_${n}`, leg.knee - leg.fold], [`shin_${n}`, leg.knee + leg.fold]] : []
  follow.stops = [...knee, ...follow.stops]
  const span = [0, 1, 2].map(i => [put([0.045 * -k, 0, -0.065])[i], put([0.045 * k, 0.1, 0.2])[i]].sort((a, b) => a - b)), coarse = 2.2
  const skin = { shape: 'flesh', texture, at: [0, 0, 0], cell: cell * size * coarse, soft: 0.012 * size, afloat: true, blobs, lines: [{ path: [hip, put(bend([0, 0.075, -0.004])), put(bend([0, 0.03, 0.19]))], tile, round: 1, follow }],
    cuts: [...(leg.whole && !hide ? [{ at: spot(leg.from - (hose?.thin ? 0.0002 : 0.002)), way: times(way, -1) }] : []), ...(hide ? [{ at: spot(hide), way: [0, -1, 0] }] : []), ...(hose ? [{ ...worn(hose.thin && leg.whole ? { ...hose, top: Math.max(hose.top, leg.from - 0.0002) } : hose, leg), side: undefined }] : [])], fine: { x: [span[0][0] - 0.006 * size, span[0][1] + 0.006 * size, toes ? 1 / coarse : 0.8], y: [at[1] - 0.01, at[1] + (toes ? 0.05 : 0.0) * size, 1 / coarse], z: [at[2] + (toes ? ball - 0.02 : 0.2) * size, at[2] + 0.2 * size, 1 / coarse] } }
  const bent = p => put(bend(p))
  const trim = hose && (leg.whole || hose.top > leg.from) ? trims(hose, { at: spot, round: slim, long: over, n, size }) : []
  return [skin, ...trim, ...(toes && nails && !solid ? (custom ?? TOES).map(([p, r]) => {
    const way = unit(sub(p[2], p[1])), up = unit(sub([0, 1, 0], times(way, way[1])))
    return { ...nail(nails, { end: p[2], way, up, r: r[2], back: (r[1] - r[2]) / Math.hypot(...sub(p[2], p[1])), bone: `toe_${n}`, flip: k < 0, put: bent }) }
  }) : [])]
}
