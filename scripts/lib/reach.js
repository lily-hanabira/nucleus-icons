// Brings hands to where they should be, with joints that only go as far as real ones do. Runs in any JS host.
// A goal says what of the hand comes where: { at, way, thumb } in the space of the person, where way is along the fingers and thumb
// to the side of it. What comes there is the middle of the palm, the end of the middle finger with tip, or any flat point of hand.js
// with flat. free lets the hand turn that much toward the arm, from 0 to 1, so that the wrist stays straight. touch then
// puts single fingers on points, [{ digit, at }], and fingers gives the angles of the rest
import { add, aimed, angles, back, between, clamp, cross, dot, mix, on, sub, times, unit } from './bones.js'
import { bones, measure } from './humanoid.js'
import { DIGITS, digitTo, flatten, spread } from './hand.js'
import { heldAxes } from './grip.js'

const SIDES = ['r', 'l']
// How far joints go, in degrees. wrist is toward the thumb and the little finger, and palm is up and down
export const LIMITS = { wrist: 36, palm: 66, roll: 100, elbow: [0, 150] }
const within = (v, most) => clamp(v, -most, most), KEYS = ['hands', 'rolls', 'wrists', 'palms', 'grip', 'elbows', 'fingers', 'shaped']
const heldAt = (who, b, i, { tip, flat }) => (flat ? spread(b[`hand_${SIDES[i]}`], flat, i ? 1 : -1, measure(who).hands) : tip ? on(b[`tip_${SIDES[i]}`], [0, 0.024 * measure(who).hands, 0]) : b[`upright_${SIDES[i]}`].at)

export function reach(who, stance, goals, { limits = LIMITS } = {}) {
  const m = measure(who), s = { ...stance, join: [0, -0.15], ...Object.fromEntries(KEYS.map(k => [k, [...stance[k]]])) }, busy = goals.flatMap((g, i) => (g && (g.weight ?? 1) > 0 ? [i] : []))
  if (!busy.length) return stance
  for (const i of busy) {
    s.grip[i] = goals[i].grip ?? s.grip[i]
    s.elbows[i] = goals[i].elbow ?? 0
    for (const k of ['rolls', 'wrists', 'palms']) s[k][i] = 0
    if (goals[i].fingers) {
      s.fingers[i] = goals[i].fingers
      s.shaped[i] = 1
    }
  }
  const turned = busy.filter(i => goals[i].way), ways = goals.map(g => g?.way && unit(g.way))
  for (const round of Array(10).keys()) {
    const now = round && bones(who, s)
    if (turned.length) {
      const plain = bones(who, { ...s, rolls: [0, 0], wrists: [0, 0], palms: [0, 0] })
      for (const i of turned) {
        const k = i ? 1 : -1, { turn: share = 1, free = 0, thumb } = goals[i], natural = plain[`hand_${SIDES[i]}`].axes
        // The hand gives in to the arm a little, which is kinder to the wrist
        if (free && now) ways[i] = unit(goals[i].way.map((v, j) => mix(v, now[`fore_${SIDES[i]}`].axes[1][j], free)))
        const [pitch, yaw, roll] = angles(aimed(ways[i], thumb).map(row => back(natural, row)))
        // The further a wrist is bent one way, the less it goes the other
        const bent = Math.max(1, Math.hypot(pitch / limits.wrist, roll / limits.palm))
        s.wrists[i] = (-pitch / bent) * share
        s.rolls[i] = within(k * yaw, limits.roll + 30) * share
        s.palms[i] = ((-k * roll) / bent) * share
      }
    }
    const b = bones(who, s)
    for (const i of busy) {
      const [x, y, z] = back(b.chest.axes, sub(goals[i].at, heldAt(who, b, i, goals[i]))), [hx, hy, hz] = s.hands[i], wide = Math.abs(hx) > 0.178 ? m.arm : m.shoulder[0] / 0.178
      s.hands[i] = [within(hx + (x / wide) * 0.9, 0.78), within(hy + (y / m.arm) * 0.9, 0.78), within(hz + (z / m.arm) * 0.9, 0.78)]
    }
  }
  const last = goals.some(g => g?.touch) && bones(who, s)
  for (const i of busy) {
    const { touch, weight = 1 } = goals[i]
    if (touch) {
      const rest = [...(goals[i].fingers ?? [[26, 46, 2], [28, 48, 0], [30, 50, -2], [32, 50, -4], [30, 30, 20]])]
      for (const { digit, at } of touch) rest[DIGITS.indexOf(digit)] = digitTo(digit, flatten(last[`hand_${SIDES[i]}`], at, i ? 1 : -1, m.hands)).angles
      s.fingers[i] = rest
      s.shaped[i] = 1
    }
    if (weight < 1) for (const k of KEYS) s[k][i] = between(stance[k][i], s[k][i], weight)
  }
  return s
}

// Near a wide body there can be two ways to hold an arm, and the better one can change from one frame to the next. This goes from the
// one to the other no faster than a hand moves. far is how far it may go now, in metres
export function calmed(who, before, after, sides, far) {
  // Seen from the chest, as that moves by itself
  const wristOf = (s, i) => {
    const b = bones(who, s)
    return back(b.chest.axes, sub(b[`hand_${SIDES[i]}`].at, b.chest.at))
  }
  let s = after
  for (const i of sides) {
    const start = wristOf(before, i), gone = v => Math.hypot(...sub(wristOf(v, i), start)), part = t => ({ ...s, ...Object.fromEntries(KEYS.map(k => [k, s[k].map((v, j) => (j === i ? between(before[k][i], after[k][i], t) : v))])) })
    if (gone(s) <= far) continue
    let [low, high] = [0, 1]
    for (const _ of Array(7).keys()) {
      const mid = (low + high) / 2
      if (gone(part(mid)) > far) high = mid
      else low = mid
    }
    s = part(Math.max(0.02, low))
  }
  return s
}

// ---- The body helps the arms: it leans, turns, and goes down at the knees, only as far as the arms are too short. goals are
// the points that the palms have to come to, or null. Gives the stance, and what is still missing in metres
export function helped(who, stance, points, { most = { lean: 58, twist: 38, down: 0.62, step: 0.12 } } = {}) {
  const m = measure(who), easy = (m.upper + m.fore + m.palm) * 0.86
  let s = stance, left = 0
  for (const _ of Array(12).keys()) {
    const b = bones(who, s), need = points.map((p, i) => {
      if (!p) return null
      const d = sub(p, b[`upper_${SIDES[i]}`].at), far = Math.hypot(...d)
      return far > easy ? { d: times(d, (far - easy) / far), i } : null
    }).filter(Boolean)
    left = Math.max(0, ...need.map(({ d }) => Math.hypot(...d)))
    if (left < 0.002) break
    const pull = need.reduce((sum, { d }) => add(sum, times(d, 1 / need.length)), [0, 0, 0]), [x, y, z] = back(b.hips.axes, pull), lone = need.length === 1 ? (need[0].i ? -1 : 1) : 0, t = m.torso
    // Low things are fetched with the knees and high ones on the toes
    s = {
      ...s, lean: clamp(s.lean + ((z * 46) / t) + (y < 0 ? (-y * 26) / t : 0), stance.lean - 8, stance.lean + most.lean), twist: clamp(s.twist + lone * z * 60 - lone * x * 0 + x * 26, stance.twist - most.twist, stance.twist + most.twist), roll: clamp(s.roll - x * 34, stance.roll - 14, stance.roll + 14),
      hips: [clamp(s.hips[0] + x * 0.2, stance.hips[0] - most.step, stance.hips[0] + most.step), clamp(s.hips[1] + (y < 0 ? y * 0.75 : 0) / m.leg, stance.hips[1] - most.down, stance.hips[1]), s.hips[2] + (z * 0.12 - (y < 0 ? -y * 0.12 : 0)) / m.leg],
    }
  }
  return { stance: s, left }
}

// ---- Where a hand goes to have a thing. hold is from gripOf, at the middle of the handle, and handle and edge the ways these point
// in the world. Gives a goal for the wrist
export function handFor(hold, { at, handle, edge }, k, size) {
  const f1 = unit(hold.handle), f2 = unit(sub(hold.edge, times(f1, dot(hold.edge, f1)))), f3 = cross(f1, f2), w1 = unit(handle), w2 = unit(sub(edge, times(w1, dot(edge, w1)))), w3 = times(cross(w1, w2), k)
  const to = v => add(add(times(w1, dot(v, f1)), times(w2, dot(v, f2))), times(w3, dot(v, f3)))
  return { at: sub(at, times(to(hold.at), size)), flat: [0, 0, 0], way: to([1, 0, 0]), thumb: to([0, 1, 0]) }
}
// Where the thing is that a hand has in a hold
export const heldBy = (hand, hold, k, size) => ({ at: spread(hand, hold.at, k, size), axes: heldAxes(hand.axes, hold, k) })

// ---- How far every joint is bent, in degrees, to check that nothing goes where it cannot
export function joints(who, stance) {
  const b = bones(who, stance), bend = (a, c) => Math.acos(clamp(dot(a, c), -1, 1)) * 57.2958
  return Object.fromEntries(SIDES.flatMap((n, i) => {
    const fore = b[`fore_${n}`].axes, hand = b[`hand_${n}`].axes, twist = Math.atan2(dot(hand[2], fore[0]), dot(hand[2], fore[2])) * 57.2958
    return [[`elbow_${n}`, bend(b[`upper_${n}`].axes[1], fore[1])], [`wrist_${n}`, bend(fore[1], hand[1])], [`roll_${n}`, twist], [`knee_${n}`, bend(b[`thigh_${n}`].axes[1], b[`shin_${n}`].axes[1])]]
  }))
}
