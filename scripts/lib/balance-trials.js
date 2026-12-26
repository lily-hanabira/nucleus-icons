// Reproducible biped experiments. Metres, seconds, kg, newtons and N s.
import { clamp, ease, mix, between } from './bones.js'
import { G, leapOf, leaping, massProperties } from './force.js'
import { MOVES, measure } from './humanoid.js'

const progress = (t, start, duration) => clamp((t - start) / duration, 0, 1)
const smooth = (t, start, duration) => ease(progress(t, start, duration))
const arc = p => Math.sin(Math.PI * p) ** 2

// Sum only reactions on the plate. A force in N divided by G is the
// equivalent static reading of a calibrated scale, even during impact.
export function plateReading(feet, onPlate) {
  let newtons = 0
  for (const [name, force] of Object.entries(feet)) if (onPlate(name)) newtons += Math.max(0, force)
  return { newtons, apparentKg: newtons / G }
}

export function scaleTrial(rig, neutral, { height = 0.1962, dip = 0.1962, give = 0.1 } = {}) {
  const mass = massProperties(rig, neutral), { leg } = measure(rig)
  if (![height, dip, give].every(x => Number.isFinite(x) && x > 0)) throw new RangeError('Expected positive jump dimensions')
  const leap = leapOf({ kilos: mass.kg, height, dip, give })
  const start = 1.48, leaves = start + leap.leaves, lands = start + leap.lands
  function at(seconds) {
    const t = seconds - start
    const front = progress(seconds, 0.06, 0.38), rear = progress(seconds, 0.78, 0.38)
    const transfer = smooth(seconds, 0.44, 0.34)
    const z = -0.65 * (1 - smooth(seconds, 0.12, 0.99))
    let stance = neutral, phase = 'steady', share = 1, total = mass.kg * G
    if (seconds < 1.16) {
      phase = 'step'
      const feet = neutral.feet.map(([x], i) => {
        const p = i ? rear : front
        return [x, 0.12 * arc(p), (-0.65 * (1 - ease(p)) - z) / leg]
      })
      // Two contacts transfer load gradually. The trailing foot then
      // lands on the plate and takes its half back from the leading foot.
      const sway = 0.06 * (arc(front) - arc(rear))
      stance = { ...neutral, feet, hips: [sway, -0.085 * arc(progress(seconds, 0, 1.16)), 0], lean: 8 * arc(front) + 6 * arc(rear) }
      share = transfer
    } else if (t >= 0) {
      const sample = leap.at(t)
      total = sample.newtons
      phase = sample.flying ? 'air' : seconds < leaves ? (t < 0.42 ? 'dip' : 'push') : seconds < lands + 0.14 ? 'impact' : 'settle'
      stance = leaping(rig, neutral, leap, t)
      if (rig.load) stance.hands = neutral.hands
      // Make the rendered mass centre follow the analytical trajectory
      // despite flexion of the limbs and the changing position of gear.
      for (let i = 0; i < 3; i++) {
        const error = mass.centre[1] + sample.up - massProperties(rig, stance).centre[1]
        stance.hips[1] += error / (leg * 0.84)
      }
    }
    const half = 0.5 * smooth(seconds, 1.16, 0.2)
    const feet = { foot_r: total * (share - half), foot_l: total * (1 - share + half) }
    const reading = plateReading(feet, name => name === 'foot_r' ? front === 1 : rear === 1)
    const centre = massProperties(rig, stance).centre
    centre[2] += z
    return { stance, z, phase, centre, feet, ...reading }
  }
  return { mass, leaves, lands, seconds: start + leap.seconds, at }
}

// Sagittal capture point of a linear inverted pendulum after a backwards
// impulse. A step must get the heel behind it before support runs out.
export function pushTrial(rig, neutral, { impulse = 68, duration = 0.12, available = 0.55 } = {}) {
  if (![impulse, duration, available].every(Number.isFinite) || impulse < 0 || available < 0 || duration <= 0) throw new RangeError('Invalid push')
  const mass = massProperties(rig, neutral), m = measure(rig)
  const velocity = impulse / mass.kg, omega = Math.sqrt(G / mass.centre[1])
  const heel = 0.07 * m.feet, capture = mass.centre[2] - velocity / omega
  const required = Math.max(0, -capture - heel)
  const reach = Math.min(available, 0.54 * m.leg)
  const falls = required > reach, distance = required ? Math.min(required + 0.09, reach) : 0
  const lying = MOVES.lie.at(0, rig)
  function at(seconds) {
    const t = Math.max(0, seconds - 0.38)
    const step = progress(t, 0.09, 0.34)
    const recover = smooth(t, 0.46, 0.86)
    const effort = clamp(velocity / 0.9, 0, 1.3) * smooth(t, 0, duration + 0.14) * (1 - recover)
    const retreat = distance * ease(step)
    const z = -retreat * (0.46 + 0.54 * recover)
    const braced = {
      ...neutral, lean: (-22 + 39 * ease(step)) * effort,
      hips: [0.05 * effort, -0.16 * effort, -0.105 * effort],
      feet: [[-0.1, distance ? 0.15 * arc(step) : 0, (-retreat - z) / m.leg],
        [0.1, distance ? 0.1 * arc(recover) : 0, (-distance * recover - z) / m.leg]],
      hands: neutral.hands.map(([x, y, forward], i) => [x + (i ? 1 : -1) * effort * 0.24, y + effort * 0.39, forward + effort * 0.26]),
    }
    const fall = falls ? smooth(t, 0.32, 0.65) : 0
    const stance = between(braced, lying, fall)
    const travel = mix(z, -0.81 * m.leg - distance, fall)
    if (fall) {
      // Keep heels on the surface as the trunk tips. Blending into a
      // pelvis-relative lying pose too early sweeps the feet underground.
      stance.loose = 0
      stance.feet = braced.feet.map(([x, y, local], i) => [
        x, y * (1 - fall), (mix(z + local * m.leg, -distance + (i ? 0.04 : 0), fall) - travel) / m.leg,
      ])
      stance.tilt = stance.tilt.map(() => -62 * fall)
    }
    const centre = massProperties(rig, stance).centre
    centre[2] += travel
    const phase = !t ? 'ready' : t < duration ? 'push' : fall ? (fall === 1 ? 'down' : 'fall') : recover === 1 ? 'steady' : distance ? 'step' : 'brace'
    return { stance, centre, z: travel, phase, newtons: seconds >= 0.38 && t < duration ? impulse / duration : 0 }
  }
  return { mass, velocity, capture, required, falls, distance, at }
}
