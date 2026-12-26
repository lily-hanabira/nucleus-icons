// Local metres, +Z forward. Keep one set of anchors and spring velocities per
// player. Heights are absolute, relative to the same datum as root.y.
import { axes, clamp, deg, ease, mix, through } from './bones.js'

import { ankleTarget, measure } from './humanoid.js'

const flat = () => 0
const spring = () => ({ value: 0, speed: 0 })
function follow(state, target, frequency, dt) {
  // Substep the damped mass so recovery is stable even at preview frame rates.
  const steps = Math.max(1, Math.ceil(Math.min(dt, 0.15) * 120))
  const h = Math.min(dt, 0.15) / steps
  for (let i = 0; i < steps; i++) {
    state.speed += ((target - state.value) * frequency ** 2 - 1.55 * frequency * state.speed) * h
    state.value += state.speed * h
  }
  return state.value
}

export function footing(rig, terrain = flat, load = {}) {
  const m = measure(rig)
  const anchors = [null, null], lateral = spring(), rotation = spring(), sink = spring()
  const armour = Object.values(rig.armourKg ?? {}).reduce((a, b) => a + b, 0)
  const main = clamp(load.mainKg ?? 0, 0, 12), off = clamp(load.offKg ?? 0, 0, 12)
  const inertia = main * (load.lever ?? 0.32) ** 2
  const wrist = spring(), spine = spring(), bank = spring(), pitch = spring()
  const effortBlend = spring(), counter = spring(), staff = spring()
  const response = 32 / Math.sqrt(1 + .6*inertia + .012*armour)
  const upright = rig.mainMount === 'upright_r'
  let distance = 0, previous = 0, lastMove
  return (pose, base, move, dt, speed, root, action) => {
    distance = root?.z ?? distance + speed * dt
    if (move !== lastMove || root?.reset || dt > 0.15) {
      anchors.fill(null)
      previous = 0
      for (const state of [lateral, rotation, sink, wrist, spine, bank, pitch, counter, effortBlend, staff]) state.value = state.speed = 0
      spine.value = pose.twist
      bank.value = pose.roll
      pitch.value = pose.lean
      staff.value = pose.pour
      previous = pose.twist-base.twist
      lastMove = move
    }
    if (!move) return pose
    const { x = 0, y = 0, yaw = 0 } = root ?? {}
    const c = Math.cos(yaw / deg), s = Math.sin(yaw / deg)
    const world = (u, v) => [x + c * u + s * v, distance - s * u + c * v]
    const height = (u, v) => terrain(...world(u, v)) - y

    // Subtract the ordinary counter-swing. Only extra rotation and arm reach
    // should recruit the hips. A long weapon increases rotational inertia.
    const twist = clamp(pose.twist - base.twist, -85, 85)
    const rate = dt > 0 ? clamp((twist - previous) / dt, -360, 360) : 0
    previous = twist
    // The wrist trails acceleration and follows through on recovery. Apply
    // this before hand IK so a supporting hand stays on the same handle.
    const cutting = action === 'swing_1h' || action === 'swing_2h' || action === 'swing_back'
    const lag = follow(wrist, cutting ? clamp(-rate * inertia * 0.075, -14, 14) : 0, 24, dt)
    const wrists = [pose.wrists[0] + lag, pose.wrists[1]]
    const reach = pose.hands[0][0] + 0.2
    const drive = twist / 60 + rate / 600 * (0.45 + inertia)
    const effort = clamp(Math.abs(drive) + (main + off) * 0.048 + Math.min(armour * 0.009, 0.35), 0, 1.5)
    const turn = follow(rotation, clamp(drive * 12, -19, 19), 17 / Math.sqrt(1 + inertia), dt)
    const shift = follow(lateral, clamp(-drive * 0.031 - main * reach * 0.023 + (main - off) * 0.004, -0.07, 0.07), 15, dt)
    const down = follow(sink, effort * (0.038 + inertia * 0.021), 18, dt)
    const pelvis = [pose.pelvis[0], pose.pelvis[1] + turn, pose.pelvis[2] + shift * 55]
    const hips = [pose.hips[0] + shift, pose.hips[1] - down, pose.hips[2] - down * 0.32]
    const ground = []
    const feet = pose.feet.map(([fx, fy, fz], i) => {
      const side = i ? 1 : -1
      let u = fx * m.hipWide / 0.085 + (side * down * 0.52 - shift * 0.32) * m.leg
      let v = fz * m.leg * (1 - down * 0.6)
      const planted = fy <= 1e-6
      if (planted) anchors[i] ??= world(u, v)
      const pin = anchors[i]
      if (pin) {
        const dx = pin[0] - x, dz = pin[1] - distance
        const share = 1 - ease(clamp(fy / 0.05, 0, 1))
        u = mix(u, dx * c - dz * s, share)
        v = mix(v, dz * c + dx * s, share)
        if (!share) anchors[i] = null
      }
      const radius = 0.095 * m.feet, weight = 1 - ease(clamp(fy / 0.16, 0, 1))
      const front = height(u, v + radius), rear = height(u, v - radius)
      const cross = height(u + radius, v) - height(u - radius, v)
      const pitch = clamp(-Math.atan2(front - rear, radius * 2) * deg, -32, 32) * weight
      const roll = clamp(Math.atan2(cross, radius * 2) * deg, -22, 22) * weight
      const level = Math.max(height(u, v), (front + rear) / 2)
      ground.push({ level, pitch, roll, planted })
      return [u * 0.085 / m.hipWide, fy, v / m.leg]
    })

    // Follow the centre of the trail, then lower the pelvis just enough to
    // reach each supporting ankle. Never stretch a shin to reach the floor.
    const centre = (height(0, -0.18) + 2 * height(0, 0) + height(0, 0.18)) / 4
    // Move towards the lower foothold before touchdown on a descent.
    const grade = clamp((height(0, 0.25) - height(0, -0.25)) * 2, -0.45, 0.45)
    hips[2] -= grade * 0.13
    hips[1] += centre / m.leg - grade * grade * 0.25
    const basis = axes(...pelvis)
    const candidate = { ...pose, feet, ground }
    for (const [i, [, fy]] of feet.entries()) {
      if (fy > 0.24) continue
      const [a, b, d] = through(basis, [(i ? 1 : -1) * m.hipWide, 0, 0])
      const { ground: [ax, ay, az] } = ankleTarget(rig, candidate, i)
      const dx = ax - hips[0] * m.leg - a
      const dz = az - hips[2] * m.leg - d
      const reach = Math.sqrt(Math.max(0, ((m.thigh + m.shin) * 0.998) ** 2 - dx * dx - dz * dz))
      const limit = (ay + reach - b - m.hip) / m.leg
      const share = 1 - ease(clamp((fy - 0.03) / 0.21, 0, 1))
      hips[1] = mix(hips[1], Math.min(hips[1], limit), share)
    }
    // Ease out the locomotion twist during a cut. Let the pelvis initiate
    // the change in direction, then the thorax, then the free arm.
    const blend = clamp(follow(effortBlend,cutting ? 1 : 0,23,dt),0,1)
    const target = pose.twist - .68*turn - .72*blend*base.twist
    const chest = follow(spine,target,response,dt)
    const yawLag = clamp(chest-target,-13,13)
    const ribTurn = target + .72*yawLag
    const step = clamp((base.feet[0][1]-base.feet[1][1])/.25,-1,1)
    const loadRoll = pose.roll - shift*83 + step*2.7 + clamp(spine.speed*.012,-4,4)
    const loadPitch = pose.lean + down*38 + Math.abs(step)*2 - 1
    const roll = follow(bank,loadRoll,22,dt)
    const lean = follow(pitch,loadPitch,25,dt)
    const sweep = follow(counter,clamp(spine.speed/380,-1,1),19,dt)
    const hands = pose.hands.map(v=>v.slice())
    const free = blend * (1-pose.join[0]) * (off ? 0 : 1)
    hands[1][0] += free*(.055+.032*Math.abs(sweep))
    hands[1][1] += free*(.07-.035*sweep)
    hands[1][2] = mix(hands[1][2],.18-.19*sweep,.78*free)
    if(cutting || blend>.001){
      // A staff needs clearance below the grip when the hand crosses
      // the chest. Lead with the tip, then let its weight settle.
      hands[0][2] += blend*(upright?.067:.023)
      hands[0][1] += blend*(upright?.055:.012)
    }
    const pour = upright ? follow(staff,mix(pose.pour,
      clamp(-27-.58*twist-.046*spine.speed,-68,12),blend),23,dt) : pose.pour
    return { ...pose, hips, feet, pelvis, ground, wrists, hands, pour, twist: ribTurn, roll, lean }
  }
}
