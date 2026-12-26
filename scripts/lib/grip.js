// Ways to hold a thing. Runs in any JS host. A hold is { kind, r }, and r is how thick the handle is in metres, from its middle.
// Each kind says where in the hand the thing is, which way its handle and its edge go there, and what the fingers do about it.
// Points are flat, as in hand.js: [along the fingers, across to the thumb, out of the palm]
import { add, cross, sub, times, unit } from './bones.js'
import { FLAT, closing, digitTo } from './hand.js'

const PALM = 0.0115, EASE = [[34, 44, 3], [46, 58, 0], [56, 66, -2], [62, 70, -4]]
const bar = (a, o, r) => p => Math.hypot(p[0] - a, p[2] - o) - r
const box = (at, half) => p => {
  const d = p.map((v, i) => Math.abs(v - at[i]) - half[i])
  return Math.hypot(...d.map(v => Math.max(0, v))) + Math.min(0, Math.max(...d))
}
function holdsFor(anatomy) {
  const close = (far, options) => closing(far, options, anatomy)
  const reach = (digit, target) => digitTo(digit, target, anatomy)
  // Between the ends of the fingers and the thumb
  const pinched = (at, across, r, fingers) => {
    const out = [...EASE.map(d => [...d]), null], by = [0, -0.013, -0.028]
    for (const [j, i] of fingers.entries()) out[i] = reach(['index', 'middle', 'ring'][i], add(at, add(times(across, -r - 0.0035), [j ? -0.004 * j : 0, by[j], 0]))).angles
    out[4] = reach('thumb', add(at, add(times(across, r + 0.0035), [-0.004, -0.003, 0]))).angles
    return out
  }
  return {
    // A fist round a handle
    power: ({ r }) => ({ at: [0.063, 0, PALM + r], handle: [0, 1, 0], edge: [1, 0, 0], fingers: () => close(bar(0.063, PALM + r, r)) }),
    // The same with a finger along the back, for a knife or a screwdriver
    guide: ({ r }) => ({ at: [0.063, 0, PALM + r], handle: [0.42, 0.9, 0], edge: [0.9, -0.42, 0], fingers: () => [[26, 22, 4], ...close(bar(0.063, PALM + r, r), { digits: [1, 2, 3] }).slice(1)] }),
    // Hanging from bent fingers, as a bag does
    hook: ({ r }) => ({ at: [0.098, 0, PALM + r], handle: [0, 1, 0], edge: [1, 0, 0], fingers: () => close(bar(0.098, PALM + r, r), { thumb: 'easy' }) }),
    // Between finger and thumb, pointing ahead: a plug, a key, a needle
    pinch: ({ r }) => ({ at: [0.134, 0.022, 0.036], handle: unit([0.96, 0, 0.27]), edge: unit([-0.27, 0, 0.96]), fingers: () => pinched([0.134, 0.022, 0.036], unit([-0.27, 0, 0.96]), r, [0]) }),
    three: ({ r }) => ({ at: [0.13, 0.016, 0.04], handle: unit([0.96, 0, 0.27]), edge: unit([-0.27, 0, 0.96]), fingers: () => pinched([0.13, 0.016, 0.04], unit([-0.27, 0, 0.96]), r, [0, 1]) }),
    // As a pen is held, with its end resting over the thumb
    pen: ({ r }) => ({ at: [0.122, 0.02, 0.044], handle: unit([-0.62, 0.42, -0.66]), edge: unit([0.7, 0, -0.66]), fingers: () => pinched([0.122, 0.016, 0.044], unit([-0.42, 0.25, 0.87]), r, [0, 1]) }),
    // A round thing with the fingers all round it: an apple, a tin, a mug without a handle
    round: ({ r }) => ({ at: [0.078, 0.004, PALM + r], handle: [0, 1, 0], edge: [1, 0, 0], fingers: () => close(p => Math.hypot(p[0] - 0.078, (p[1] - 0.004) * 0.35, p[2] - PALM - r) - r) }),
    // A box with the fingers on one side and the thumb on the other. r is half of what is between them
    span: ({ r, deep = 0.03 }) => ({ at: [0.026 + r, 0.004, PALM + deep + 0.002], handle: [0, 1, 0], edge: [1, 0, 0], fingers: () => close(box([0.026 + r, 0.004, PALM + deep + 0.002], [r, 0.09, deep]), { thumb: [0.02, 0.03, PALM + Math.min(deep, 0.05)] }) }),
    // Lying on the open hand
    flat: () => ({ at: [0.075, 0, PALM + 0.002], handle: [0, 0, 1], edge: [1, 0, 0], fingers: () => FLAT.map(([a, b, c], i) => (i < 4 ? [4, 5, c * 0.7] : [42, 8, 4])) }),
    // One finger out, to press things with
    press: () => ({ at: [0.17, 0.028, 0.01], handle: [1, 0, 0], edge: [0, 0, 1], fingers: () => [[14, 12, 0], [66, 84, 0], [72, 88, 0], [76, 88, 0], [30, 46, 36]] }),
    // A strap over the forearm and a bar in the fist
    strap: ({ r }) => ({ at: [0.063, 0, PALM + r], handle: [0, 1, 0], edge: [1, 0, 0], fingers: () => close(bar(0.063, PALM + r, r)) }),
  }
}

const KINDS = holdsFor()
export const HOLDS = Object.keys(KINDS)
const known = new Map()
// What a hold comes to for a hand of some size: { at, handle, edge, fingers }
export function gripOf({ kind = 'power', r = 0.015, deep }, size = 1, anatomy) {
  const R = Math.round((r / size) * 5000) / 5000, D = deep && Math.round((deep / size) * 1000) / 1000
  // Distinct pad radii change the first contact angle with a handle.
  const { fingerLength = 0, palmBreadth = 0, fingerThickness = 0 } = anatomy ?? {}
  const key = `${kind} ${R} ${D} ${fingerLength} ${palmBreadth} ${fingerThickness}`
  if (!known.has(key)) {
    const kinds = fingerLength || palmBreadth || fingerThickness ? holdsFor({ fingerLength, palmBreadth, fingerThickness }) : KINDS
    if (known.size >= 256) known.delete(known.keys().next().value)
    const { fingers, ...rest } = kinds[kind]({ r: R, deep: D })
    known.set(key, { ...rest, get fingers() { return this.own ??= fingers() } })
  }
  return known.get(key)
}
// The axes of what is held, by those of the hand. k is 1 for the left and -1 for the right
export function heldAxes(hand, { handle, edge }, k) {
  const way = ([a, c, o]) => [0, 1, 2].map(j => hand[1][j] * a + hand[2][j] * c + hand[0][j] * k * o), y = way(handle), z = unit(sub(way(edge), times(y, way(edge).reduce((s, v, j) => s + v * y[j], 0))))
  return [cross(y, z), y, z]
}
