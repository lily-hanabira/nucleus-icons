// Weight, momentum and blows. Runs in any JS host. Kilos, metres, seconds and newtons.
// Whoever stands somewhere pushes on it with their weight, and more or less than that while they speed up or slow down. A blow is
// all of that in a few thousandths of a second, and what is left of it runs on through whoever gives it and whatever gets it
import { add, clamp, ease, mix, on, sub, times } from './bones.js'
import { bodyWeighs } from './mass.js'
import { bones as bipedBones, measure, mount } from './humanoid.js'
import { KINDS } from './rig.js'

export const G = 9.81
// ---- Where the weight of a body is. Each share sits so far along from one bone to the next, as measured on people
const HUMAN = [
  ['head', [0, 0.09, 0], 0.081], ['chest', [0, 0.17, 0], 0.33], ['hips', [0, 0.02, 0], 0.167],
  ...['r', 'l'].flatMap(n => [[`upper_${n}`, `fore_${n}`, 0.44, 0.028], [`fore_${n}`, `hand_${n}`, 0.6, 0.022], [`thigh_${n}`, `shin_${n}`, 0.43, 0.1], [`shin_${n}`, `foot_${n}`, 0.6, 0.061]]),
]
const BEAST = [['body', [0, 0, 0], 0.42], ['hind', [0, 0, 0], 0.26], ['neck', [0, 0, 0], 0.07], ['head', [0, 0, 0], 0.07], ...['fr', 'fl', 'br', 'bl'].map(n => [`shin_${n}`, [0, 0, 0], 0.045])]
const bonesOf = (rig, stance) => (rig.kind === 'biped' ? bipedBones(rig, stance) : KINDS[rig.kind].bones(rig, stance))
export function centreOf(rig, stance, b = bonesOf(rig, stance)) {
  const size = rig.kind === 'biped' ? measure(rig).tall : 1, list = (rig.kind === 'biped' ? HUMAN : BEAST).flatMap(([from, to, ...rest]) => {
    if (!b[from]) return []
    return typeof to === 'string' ? (b[to] ? [[sub(add(b[from].at, times(sub(b[to].at, b[from].at), rest[0])), [0, 0, 0]), rest[1]]] : []) : [[on(b[from], times(to, size)), rest[0]]]
  }), all = list.reduce((s, [, k]) => s + k, 0)
  return list.reduce((sum, [p, k]) => add(sum, times(p, k / all)), [0, 0, 0])
}
// Positions are actor-local metres. Paired equipment has one mass for the pair.
export function massProperties(rig, stance, load = rig.load ?? {}, b = bipedBones(rig, stance)) {
  const m = measure(rig), bodyKg = rig.bodyKg ?? bodyWeighs(rig)
  let moment = [0, 0, 0], armourKg = 0
  function include(kg, at) {
    if (!Number.isFinite(kg) || kg < 0) throw new RangeError('Invalid mass in kg')
    moment = add(moment, times(at, kg))
  }
  if (!(bodyKg > 0)) throw new RangeError('Body mass must be positive')
  const midpoint = (a, c) => times(add(a.at, c.at), 0.5)
  const chest = midpoint(b.chest, b.head), head = on(b.head, [0, 0.11 * m.head, 0])
  include(bodyKg, centreOf(rig, stance, b))
  const slots = { chest: [chest], head: [head], neck: [b.head.at], waist: [b.hips.at], back: [on(b.chest, [0, 0.16, -0.14])] }
  for (const n of ['r', 'l']) {
    const upper = b['upper_' + n], elbow = b['fore_' + n], hand = b['hand_' + n]
    const hip = b['thigh_' + n], knee = b['shin_' + n], foot = b['foot_' + n]
    const thigh = midpoint(hip, knee), shin = midpoint(knee, foot), fore = midpoint(elbow, hand)
    for (const [slot, point] of Object.entries({ shoulders: upper.at, hands: hand.at, wrists: fore, legs: times(add(thigh, shin), 0.5), feet: foot.at })) {
      const points = slots[slot] ??= []
      points.push(point)
    }
  }
  for (const [slot, kg] of Object.entries(rig.armourKg ?? {})) {
    const points = slots[slot] ?? [chest]
    for (const point of points) include(kg / points.length, point)
    armourKg += kg
  }
  const { mainKg = 0, offKg = 0, lever = 0.32 } = load
  if (mainKg !== 0) include(mainKg, on(mount(rig, rig.mainMount ?? 'hand_r', b), [0, lever, 0]))
  if (offKg !== 0) include(offKg, on(b.upright_l, [0, 0, 0.08]))
  const kg = bodyKg + armourKg + mainKg + offKg
  return { kg, bodyKg, armourKg, mainKg, offKg, centre: times(moment, 1 / kg) }
}

const SOLES = { biped: ['foot_r', 'foot_l'], beast: ['paw_fr', 'paw_fl', 'paw_br', 'paw_bl'] }

// ---- What a body does to the ground, from frame to frame. extra is the kilos of what they carry. step gives { newtons, force, g, feet }:
// force is the push on the ground with its direction, g how many times their own weight that is, and feet how it is shared
export function footing(rig, { kilos, extra = 0 }) {
  const names = SOLES[rig.kind] ?? [], rest = bonesOf(rig, rig.kind === 'biped' ? {} : KINDS[rig.kind].rest(rig)), heights = names.map(n => rest[n]?.at[1] ?? 0), near = rig.kind === 'biped' ? 0.09 * measure(rig).tall : 0.04
  let was = null, pace = null, now = [0, G, 0]
  return {
    // up is how far the whole body is lifted, and speed how fast it goes ahead
    step(dt, stance, { up = 0, along = [0, 0, 0], carrying = extra } = {}) {
      const b = bonesOf(rig, stance)
      const equipped = rig.kind === 'biped' && (rig.armourKg || rig.load) && massProperties(rig, stance, rig.load ?? {}, b)
      const centre = add(equipped ? equipped.centre : centreOf(rig, stance, b), [along[0], up + along[1], along[2]])
      const all = kilos + carrying + (equipped ? equipped.kg - equipped.bodyKg : 0)
      if (was && dt > 0) {
        const speed = times(sub(centre, was), 1 / dt)
        if (pace) now = now.map((v, i) => mix(v, (i === 1 ? G : 0) + (speed[i] - pace[i]) / dt, 1 - Math.exp(-dt * 45)))
        pace = speed
      }
      was = centre
      const force = [-now[0] * all, -Math.max(0, now[1]) * all, -now[2] * all], newtons = -force[1]
      // Only what touches the ground carries anything, and the nearer foot carries more
      const down = names.map((n, i) => (b[n] && b[n].at[1] + up - heights[i] < near ? 1 / (0.04 + Math.hypot(b[n].at[0] - centre[0] + along[0], b[n].at[2] - centre[2] + along[2])) : 0)), sum = down.reduce((s, v) => s + v, 0)
      return { newtons: sum ? newtons : 0, force: sum ? force : [0, 0, 0], g: sum ? newtons / (kilos * G) : 0, centre, feet: Object.fromEntries(names.map((n, i) => [n, sum ? (newtons * down[i]) / sum : 0])) }
    },
  }
}
// How hard a sole presses, in kilopascals, for newtons on one foot
export const solePressure = (rig, newtons) => newtons / (0.0165 * measure(rig).feet ** 2) / 1000

// ---- A jump as it is: down, a push, through the air, and down again with a spike that settles. height is how far the middle of the
// body goes up, dip how far they go down first, and give how far the knees let them down at the end. at(t) gives { up, newtons, flying }
export function leapOf({ kilos, height = 0.35, dip = 0.28, give = 0.22 }) {
  const v = Math.sqrt(2 * G * height), bend = 0.42, a = (v * v) / (2 * dip), push = v / a, air = (2 * v) / G, w = v / (Math.E * give), settle = 7 / w, [t1, t2, t3] = [bend, bend + push, bend + push + air]
  return {
    seconds: t3 + settle, leaves: t2, lands: t3, speed: v,
    at(t) {
      if (t <= t1) {
        const p = clamp(t / t1, 0, 1)
        return { up: -dip * ease(p), newtons: kilos * (G - (dip * (6 - 12 * p)) / t1 ** 2), flying: false }
      }
      if (t < t2) return { up: -dip + (a * (t - t1) ** 2) / 2, newtons: kilos * (G + a), flying: false }
      if (t < t3) return { up: v * (t - t2) - (G * (t - t2) ** 2) / 2, newtons: 0, flying: true }
      const s = t - t3, left = Math.exp(-w * s)
      return { up: -v * s * left, newtons: Math.max(0, kilos * (G + v * w * (2 - w * s) * left)), flying: false }
    },
  }
}
// The same on a stance: hips go with it, and the feet leave the ground while it is in the air
export function leaping(rig, stance, leap, t) {
  const { leg } = measure(rig), { up, flying } = leap.at(t), h = up / leg, p = clamp((t - leap.leaves) / (leap.lands - leap.leaves), 0, 1), tuck = flying ? Math.sin(p * Math.PI) : 0, low = Math.max(0, -h)
  const swing = t < leap.leaves ? clamp(low * 4, 0, 1) : 1 - clamp((t - leap.lands) / 0.4, 0, 1)
  return {
    ...stance, hips: [stance.hips[0], stance.hips[1] + h, stance.hips[2] - low * 0.35], lean: stance.lean + low * 75, loose: flying ? 0.4 : stance.loose,
    feet: stance.feet.map(([x, y, z], i) => [x, y + (flying ? h + tuck * 0.1 : 0), z + tuck * (i ? 0.08 : -0.06)]), tilt: stance.tilt.map(v => v + tuck * 32),
    hands: stance.hands.map(([x, y, z], i) => [mix(x, (i ? 1 : -1) * 0.3, swing), mix(y, t < leap.leaves ? -0.44 : -0.12, swing), mix(z, t < leap.leaves ? -0.2 : 0.3, swing)]),
  }
}

// ---- One thing meets another. kilos is what is behind the blow, onto the weight of what gets it, speed how fast they meet, stiff how hard
// the two are together in newtons for a metre, and bounce how much of the speed comes back. Gives the energy that goes into it, the most
// it pushes, how long that takes, and with pulse what it pushes at any moment of it
export function blowOf({ kilos, speed, onto = Infinity, stiff = 1e6, bounce = 0.15, area }) {
  const both = onto === Infinity ? kilos : (kilos * onto) / (kilos + onto), joules = (both * speed * speed) / 2, newtons = speed * Math.sqrt(stiff * both), impulse = both * speed * (1 + bounce), seconds = (impulse * Math.PI) / (2 * newtons || 1)
  return { kilos, speed, onto, joules, newtons, impulse, seconds, stiff, area, pressure: area && newtons / area, pulse: t => (t < 0 || t > seconds ? 0 : newtons * Math.sin((t / seconds) * Math.PI)) }
}
// Two things one behind the other give more than either of them
export const together = (...stiff) => 1 / stiff.reduce((sum, k) => sum + 1 / k, 0)

// ---- What is left runs on as a weight on a spring, until it is used up. push gives it momentum in newton seconds, and step gives where
// it is, how fast it goes, and how hard it still pulls on whatever holds it
export function shaken({ kilos, beats = 2.2, calm = 0.55 }) {
  const w = beats * Math.PI * 2, at = [0, 0, 0], speed = [0, 0, 0]
  const me = {
    at, speed,
    push(impulse) {
      for (const i of [0, 1, 2]) speed[i] += impulse[i] / kilos
      return me
    },
    step(dt) {
      const parts = Math.max(1, Math.ceil(dt * 240)), d = dt / parts
      for (const _ of Array(parts).keys()) for (const i of [0, 1, 2]) {
        speed[i] += (-w * w * at[i] - 2 * calm * w * speed[i]) * d
        at[i] += speed[i] * d
      }
      return { at: [...at], speed: [...speed], force: at.map((v, i) => (w * w * v + 2 * calm * w * speed[i]) * kilos), left: Math.hypot(...speed) * kilos }
    },
  }
  return me
}
