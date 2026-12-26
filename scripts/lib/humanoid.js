// One skeleton for everyone on two legs, with the movements they all share. Runs in any JS host.
// A stance is written for a person 1.71 tall, and measure fits it to the body of whoever takes it, so a dwarf and an ogre
// walk, wave and fight with the same clips. Hands are given from the middle of the line between the shoulders and turn with the
// chest. The right side comes first and is at -x, as everyone faces +z
import { add, aimed, angles, axes, back, between, blended, clamp, deg, ease, inside, keys, limbed, mix, on, step, sub, through, times, unit, wave, along, dot } from './bones.js'
import { features } from './visage.js'
import { FLAT, handBones, spread, tipOf } from './hand.js'
import { gripOf, heldAxes } from './grip.js'

// How a body differs from a human one, as shares of it. tall is for all of it
export const SPECIES = {
  human: {},
  child: { tall: 0.76, legs: 0.92, torso: 0.96, shoulders: 0.9, girth: 0.9, limbs: 0.9, head: 1.22, neck: 0.85 },
  elf: { tall: 1.05, legs: 1.05, shoulders: 0.94, girth: 0.9, limbs: 0.88, head: 0.95, neck: 1.5 },
  dwarf: { tall: 0.84, legs: 0.7, torso: 0.98, arms: 0.92, shoulders: 1.2, hips: 1.2, girth: 1.28, limbs: 1.35, head: 1.34, hands: 1.25, feet: 1.25, neck: 0.4 },
  gnome: { tall: 0.62, legs: 0.74, torso: 0.9, arms: 0.95, shoulders: 1, hips: 1.1, girth: 1.12, limbs: 1.1, head: 1.65, hands: 1.35, feet: 1.4, neck: 0.5 },
  goblin: { tall: 0.7, legs: 0.85, torso: 0.85, arms: 1.22, shoulders: 0.95, girth: 0.92, limbs: 0.82, head: 1.4, hands: 1.35, feet: 1.4, neck: 0.8, stoop: 16 },
  orc: { tall: 1.1, legs: 0.94, torso: 1.05, arms: 1.12, shoulders: 1.32, hips: 1.1, girth: 1.22, limbs: 1.35, head: 1.18, hands: 1.3, feet: 1.2, neck: 0.5, stoop: 9 },
  ogre: { tall: 1.5, legs: 0.82, torso: 1.12, arms: 1.15, shoulders: 1.4, hips: 1.4, girth: 1.6, limbs: 1.55, head: 1.36, hands: 1.35, feet: 1.3, neck: 0.2, stoop: 11 },
  troll: { tall: 1.22, legs: 1.05, arms: 1.26, shoulders: 1.12, girth: 0.95, limbs: 0.95, head: 1.05, hands: 1.35, feet: 1.45, neck: 1.1, stoop: 20 },
  giant: { tall: 2.3, shoulders: 1.15, girth: 1.1, limbs: 1.15, head: 0.85, hands: 1.1, feet: 1.1 },
  alien: { tall: 0.92, legs: 1.06, torso: 0.82, arms: 1.15, shoulders: 0.74, hips: 0.78, girth: 0.72, limbs: 0.62, head: 1.35, hands: 1.2, feet: 0.95, neck: 1.6 },
}
// weight runs from -1, very thin, to 1.6. muscle runs from 0 to 1
export const BUILDS = { thin: { weight: -0.9 }, slim: { weight: -0.45 }, average: { weight: 0 }, athletic: { weight: -0.1, muscle: 0.6 }, muscular: { weight: 0.1, muscle: 1 }, stocky: { weight: 0.45, muscle: 0.5 }, overweight: { weight: 0.85 }, chunky: { weight: 1.15 }, obese: { weight: 1.6 } }

const SIDES = ['r', 'l']
const known = new WeakMap()
export function measure(rig) {
  if (known.has(rig)) return known.get(rig)
  const { tall = 1, legs = 1, torso = 1, arms = 1, shoulders = 1, hips = 1, girth = 1, limbs = 1, head = 1, hands = 1, feet = 1, neck = 1, stoop = 0, weight = 0, muscle = 0 } = rig, leg = tall * legs, t = tall * torso, arm = tall * arms, ankle = (0.09 + (rig.shoes?.rise ?? 0)) * tall * feet, fat = Math.max(0, weight)
  const frame = clamp(rig.masculine ?? 0, -1, 1)
  const m = {
    tall, leg, torso: t, arm, stoop, ankle, hip: ankle + 0.81 * leg, hipWide: 0.083 * tall * hips * (1 - 0.045 * frame + fat * 0.065), shoulder: [0.166 * tall * shoulders * (1 + frame * 0.085 + muscle * 0.06 + fat * 0.04), 0.332 * t], thigh: 0.4065 * leg, shin: 0.4085 * leg,
    upper: 0.28 * arm, fore: 0.243 * arm, palm: 0.06 * tall * hands, neck: 0.43 * t + (neck - 1) * 0.05 * tall, head: tall * head, hands: tall * hands, feet: tall * feet, seat: 0.1 * tall * girth, spare: fat * 0.052 * tall + (hips * girth - 1) * 0.05 * tall, saddle: 0.46, ...(rig.saddle && { saddle: rig.saddle }),
    wide: { shoulders: tall * shoulders, hips: tall * hips, girth: tall * girth, limbs: tall * limbs },
  }
  known.set(rig, m)
  return m
}

export const STAND = {
  hips: [0, 0, 0], seat: 0, loose: 0, pelvis: [0, 0, 0], lean: 0, twist: 0, roll: 0, head: [0, 0, 0], hands: [[-0.239, -0.566, 0.023], [0.239, -0.566, 0.023]], elbows: [0, 0], rolls: [0, 0], wrists: [0, 0], palms: [0, 0], grip: [0.3, 0.3], fingers: [FLAT, FLAT], shaped: [0, 0], join: [0, -0.15],
  feet: [[-0.1, 0, 0], [0.1, 0, 0]], tilt: [0, 0], toes: [9, 9], plant: 0, knees: 0, jaw: 0, brow: 0, frown: 0, smile: 0, skew: 0, wide: 0, bare: 0, lid: 0, squint: 0, puff: 0, jawSide: 0, snarl: 0, purse: 0, eyes: [0, 0], flow: 0, sway: [0, 0], pour: 0,
}
// How the skin is made: upright, with the arms half way out, so that a shoulder bends as far up as down, and the fingers straight
const BIND = { ...STAND, hands: [[-0.58, -0.54, 0], [0.58, -0.54, 0]], grip: [0, 0], toes: [0, 0] }

// What a hand is round, if there is a thing in it. A rig says so as holds: { r, l }, each a hold from grip.js
const sizeOf = m => m.hands ** 0.5 * m.arm ** 0.5
const holding = (rig, n, m) => rig.holds?.[n] && gripOf({ ...rig.holds[n], r: (rig.holds[n].r ?? 0.015) * sizeOf(m) }, m.hands, rig.anatomy)
// Where the ball of a foot is from the ankle, for a foot of size 1: how far down and how far ahead. Beyond it are the toes
const ballOf = ({ shoes }) => ({ down: 0.072 + (shoes?.rise ?? 0) - (shoes?.lift ?? 0), ahead: 0.12 - (shoes?.ahead ?? 0) })
export const toesOf = (rig, b = bind(rig)) => ({ at: b.toe_l.at[2], over: (rig.shoes?.bendZone ?? .02) * measure(rig).feet, smooth: !!rig.shoes?.bendZone, height:b.toe_l.at[1], size:measure(rig).feet })
// A foot that tips forward stands on its ball, and the toes stay flat as far as the shoe gives way. up and on are how far the ankle moves
const tipped = (rig, tilt, near) => {
  const { down, ahead } = ballOf(rig), a = Math.abs(tilt) / deg, s = Math.sin(a), c = 1 - Math.cos(a)
  if (tilt <= 0) return { bend: 0, up: 0, on: 0, heel: Math.max(0, 0.045 * s - (down + 0.02) * c) }
  // Roll into the flex limit progressively as the heel leaves the floor.
  const limit=rig.shoes?.flex ?? 32
  const bend=near*(rig.shoes?.bendZone && limit>0 ? limit*Math.tanh(tilt/limit) : Math.min(tilt,limit))
  return { bend, up: Math.max(0, ahead * s - down * c) + 0.066 * Math.sin((tilt - bend) / deg), on: (ahead * c + down * s) * near, heel: 0 }
}
// Share the exact rotated shoe offset with the support solver.
export function ankleTarget(rig, s, i) {
  const m = measure(rig), k = i ? 1 : -1
  const slope = s.ground?.[i]
  const normal = slope && axes(slope.pitch, 0, slope.roll)
  const flat = axes(s.tilt[i], k * s.toes[i])
  const [fx, fy, fz] = s.feet[i], turn = normal ? inside(normal, flat) : flat, low = 1 - ease(clamp(fy / 0.12, 0, 1)), { bend: give, up, on: past, heel } = tipped(rig, s.tilt[i], low * (1 - s.loose)), spot = [Math.sign(fx) * Math.abs(fx) * m.hipWide / 0.085, fy * m.leg + m.ankle, fz * m.leg]
  const offset = [0, m.ankle + (up + heel * s.plant * low) * m.feet, (past * s.plant - 0.02) * m.feet]
  const base = [spot[0], fy * m.leg + (slope?.level ?? 0), spot[2]]
  const ground = add(base, normal ? through(normal, offset) : offset)
  return { turn, spot, ground, give }
}
export function bones(rig, stance) {
  const m = measure(rig), s = { ...STAND, ...stance }, [hx, hy, hz] = s.hips, bent = s.lean + (s.bind ? 0 : m.stoop)
  const hips = { at: [hx * m.leg, mix(m.hip + hy * m.leg, m.saddle + m.seat, s.seat), hz * m.leg], axes: axes(...s.pelvis) }, chest = { at: on(hips, [0, 0.12 * m.torso, 0]), axes: inside(hips.axes, axes(bent, s.twist, s.roll)) }
  // The bones of a face are given from the chin, which is a little up and in front of where the head turns
  const top = { at: on(chest, [0, m.neck, 0]), axes: inside(chest.axes, axes(s.head[0] - bent * 0.65, s.head[1] - s.twist * 0.6, s.head[2] - s.roll * 0.6)) }, h = m.head, out = { hips, chest, head: top }
  const face = ([x, y, z], turn) => ({ at: on(top, [x * h, y * h + 0.02 * m.tall, (z + 0.016) * h]), axes: inside(top.axes, turn) })
  for (const [name, { at, axes: turn }] of Object.entries(features(s, rig.humanProfile))) out[name] = face(at, turn)
  // Hair hangs. mane is where it leaves the head and lock its ends, crest is what stands up and only wobbles
  const heading = m => Math.atan2(-m[0][2], m[0][0]) * deg, [swing, side] = s.sway, hung = (share, loose) => {
    const [x, y, z] = back(top.axes, [0, -1, 0])
    return inside(top.axes, axes(clamp(-Math.atan2(z, -y) * deg * Math.hypot(y, z) * share + s.flow * loose * 0.6 + swing * loose, -32, 62), 0, clamp(Math.asin(clamp(x, -1, 1)) * deg * share + side * loose, -42, 42)))
  }
  out.mane = { at: on(top, [0, 0.13 * h, -0.07 * h]), axes: hung(0.65, 0.5) }
  out.lock = { at: on(out.mane, [0, -0.16 * h, -0.03 * h]), axes: hung(0.95, 1.15) }
  out.crest = { at: on(top, [0, 0.16 * h, -0.02 * h]), axes: inside(top.axes, axes(swing * 0.16, 0, side * 0.16)) }
  out.cape = { at: on(chest, [0, 0.4 * m.torso, -0.06 * m.tall]), axes: inside(blended(axes(0, heading(chest.axes)), chest.axes, 0.45), axes(Math.max(0, 3 + s.flow + swing * 0.4), 0, side * 0.25)) }
  const palms = [], ball = ballOf(rig)
  for (const i of [0, 1]) {
    const n = SIDES[i], k = i ? 1 : -1, a = on(chest, [k * m.shoulder[0], m.shoulder[1], 0])
    // The palm goes to where the hand should be, or along what the other hand is holding
    const [x, y, z] = s.hands[i], clear = y < -0.15 ? m.spare * clamp((-0.15 - y) * 4, 0, 1) : 0, reachX = Math.abs(x) > 0.178 ? Math.sign(x) * (m.shoulder[0] + (Math.abs(x) - 0.178) * m.arm + clear * clamp((Math.abs(x) - 0.178) * 20, 0, 1)) : (x / 0.178) * m.shoulder[0]
    const own = on(chest, [reachX, m.shoulder[1] + y * m.arm, z * m.arm + m.spare * 0.8 * clamp(-y * 3, 0, 1) * clamp((0.198 - Math.abs(x)) * 20, 0, 1)]), goal = i && s.join[0] ? own.map((v, j) => mix(v, on(palms[0], [0, 0, s.join[1] * m.arm])[j], s.join[0])) : own
    // Elbows and thumbs are known for an arm held out in front, and turn along with it to wherever it points
    const near = sub(goal, a), short = Math.max(0, (m.upper + m.fore) * 0.34 - Math.hypot(...near)), aim = add(goal, times(chest.axes[2], short)), front = unit([k * 0.25, -0.25, 0.9])
    const pole = to => through(chest.axes, along(unit([k * mix(0.75, 1, s.elbows[i]), mix(-0.75, 0.45, s.elbows[i]), 0]), front, back(chest.axes, unit(sub(to, a)))))
    const first = limbed(a, aim, m.upper, m.fore + m.palm, pole(aim), -1), way = first.lower[1], thumb = through(chest.axes, along([0, 1, 0], [0, 0, 1], back(chest.axes, way))), natural = aimed(way, thumb)
    const hand = inside(natural, inside(axes(0, k * s.rolls[i], 0), axes(-s.wrists[i], 0, -k * s.palms[i]))), palm = sub(aim, times(hand[1], m.palm)), arm = limbed(a, palm, m.upper, m.fore, pole(palm), -1)
    const spin = aimed(way, arm.lower[2]), over = Math.atan2(dot(natural[2], spin[0]), dot(natural[2], spin[2])) * deg + k * s.rolls[i]
    out[`upper_${n}`] = { at: a, axes: arm.upper }
    out[`fore_${n}`] = { at: arm.joint, axes: arm.lower }
    out[`twist_${n}`] = { at: arm.joint, axes: inside(arm.lower, axes(0, over * 0.6, 0)) }
    const wrist = { at: arm.end, axes: hand }
    out[`hand_${n}`] = wrist
    const about = holding(rig, n, m)
    Object.assign(out, handBones(wrist, { grip: s.grip[i], round: about?.fingers, fingers: s.fingers[i], shaped: s.shaped[i], flat: s.bind, k, size: m.hands, anatomy: rig.anatomy }))
    // The middle finger stands for all of them, for who only asks where the ends of the fingers are
    const end = tipOf(out, 'middle', n, m.hands, rig.anatomy), last = out[`middle_3_${n}`].axes
    out[`finger_${n}`] = out[`middle_1_${n}`]
    out[`tip_${n}`] = { at: sub(end, times(last[1], 0.024 * m.hands)), axes: last }
    out[`thumb_${n}`] = out[`thumb_1_${n}`]
    palms[i] = { at: about ? spread(wrist, about.at, k, m.hands) : on(wrist, [k * (0.012 + s.grip[i] * 0.016) * m.hands, m.palm, 0]), axes: hand }
    out[`upright_${n}`] = { at: palms[i].at, axes: axes(i ? 0 : -s.pour, heading(chest.axes)) }

    const { turn, spot, ground, give } = ankleTarget(rig, s, i), free = on(hips, [spot[0], spot[1] - m.hip, spot[2]]), foot = { at: ground.map((v, j) => mix(v, free[j], s.loose)), axes: blended(turn, inside(hips.axes, turn), s.loose) }
    const hip = on(hips, [k * m.hipWide, 0, 0]), bend = through(hips.axes, along(unit([k * (0.045 + s.knees * 1.3), 0, 1]), [0, -1, 0], back(hips.axes, unit(sub(foot.at, hip))))), leg = limbed(hip, foot.at, m.thigh, m.shin, bend)
    Object.assign(out, { [`thigh_${n}`]: { at: hip, axes: leg.upper }, [`shin_${n}`]: { at: leg.joint, axes: leg.lower }, [`foot_${n}`]: { at: leg.end, axes: foot.axes }, [`toe_${n}`]: { at: add(leg.end, through(foot.axes, [0, -ball.down * m.feet, ball.ahead * m.feet])), axes: inside(foot.axes, axes(-give, 0, 0)) } })
  }
  return out
}
export const bind = rig => bones(rig, { ...BIND, bind: true })

// Where things are worn and held. Each gives the bone it goes with, and where it is on it. What is held has its handle along y,
// and upright keeps a thing level whatever the hand does. A hat, a mask and glasses start at the chin
export function mount(rig, name, b = bind(rig)) {
  const m = measure(rig), side = name.endsWith('_l') ? 1 : -1, n = name.slice(-1), put = (bone, at, size, turn = b[bone].axes) => ({ bone, at: on(b[bone], at), axes: turn, size })
  if (/^hand_/.test(name)) {
    const about = holding(rig, n, m) ?? gripOf({}, m.hands, rig.anatomy)
    return { bone: name, at: spread(b[name], about.at, side, m.hands), axes: heldAxes(b[name].axes, about, side), size: sizeOf(m) }
  }
  if (/^upright_/.test(name)) return put(name, [0, 0, 0], sizeOf(m))
  if (/^shoulder_/.test(name)) return put(`upper_${n}`, [0, 0, 0], m.wide.limbs, axes())
  if (/^hip_/.test(name)) return put('hips', [side * (0.17 * m.wide.hips + m.spare), 0.07 * m.torso, 0], m.tall)
  // Where straps lie on top, and where bracers, watches and holsters sit on a limb. These keep the axes of the limb
  if (/^strap_/.test(name)) return put('chest', [side * 0.095 * m.wide.shoulders, 0.385 * m.torso, 0.005 * m.tall], m.tall)
  if (/^forearm_/.test(name)) return put(`fore_${n}`, [0, 0.55 * m.fore, 0], m.wide.limbs)
  if (/^wrist_/.test(name)) return put(`fore_${n}`, [0, 0.9 * m.fore, 0], m.wide.limbs)
  if (/^thigh_/.test(name)) return put(name, [0, 0.3 * m.thigh, 0], m.wide.limbs)
  if (/^foot_/.test(name)) return put(name, [0, -m.ankle, 0.02 * m.feet], m.feet)
  return {
    head: () => put('head', [0, 0.02 * m.tall, 0.016 * m.head], m.head), neck: () => put('chest', [0, 0.41 * m.torso, 0], m.tall), chest: () => put('chest', [0, 0.2 * m.torso, 0.125 * m.wide.girth], m.tall), back: () => put('chest', [0, 0.02 * m.torso, -0.115 * m.wide.girth], m.tall ** 0.5 * m.torso ** 0.5),
    cape: () => put('cape', [0, 0.02 * m.torso, 0.045 * m.tall], (m.tall + m.wide.shoulders) / 2), belt: () => put('hips', [0, 0.1 * m.torso, 0], m.wide.girth),
    spine: () => put('chest', [0, 0.27 * m.torso, -0.115 * m.wide.girth - m.spare * 0.3], m.tall), waist_front: () => put('hips', [0, 0.1 * m.torso, 0.115 * m.wide.girth + m.spare], m.tall), waist_back: () => put('hips', [0, 0.1 * m.torso, -0.115 * m.wide.girth - m.spare * 0.3], m.tall),
  }[name]()
}
export const MOUNTS = ['head', 'neck', 'chest', 'back', 'cape', 'belt', 'spine', 'waist_front', 'waist_back', ...['hand', 'upright', 'wrist', 'forearm', 'shoulder', 'strap', 'hip', 'thigh', 'foot'].flatMap(n => [`${n}_r`, `${n}_l`])]

// ---- Moves are for the whole body: where it is and how it gets about
const flip = ([a, b]) => [b, a]
const breathe = (s, p, size = 1) => ({ ...s, lean: s.lean + wave(p * 2) * 0.8 * size, hands: s.hands.map(([x, y, z], i) => [x, y + wave(p * 2, i * 0.05) * 0.004, z + wave(p, i * 0.3) * 0.006 * size]), head: add(s.head, [wave(p * 2, 0.1) * 1.2, wave(p) * 7 * size, wave(p, 0.3) * 1.5 * size]) })
const at = change => ({ ...STAND, ...change })
// The hands trace pendulum arcs with a delayed wrist. During flight the elbow
// folds more strongly, so a running hand comes up towards the chest.
function armSwing(p, hands, swing, stand) {
  const running = clamp((0.58 - stand) / 0.22, 0, 1)
  const phase = p - 0.055
  const forward = -wave(phase, 0.25)
  const rise = forward * forward * (0.043 + 0.032 * running) + forward * (0.022 + 0.085 * running)
  const inward = (0.022 + 0.063 * running) * forward
  return [hands[0] - inward, hands[1] + rise, hands[2] + swing * forward]
}

// Shorter steps with a steep last. Use the same factor for travel and
// ankle targets so the support solver does not slide the planted foot.
export const shoeStride = rig => 1-.17*clamp(((rig.shoes?.rise??0)-(rig.shoes?.lift??0)-.014)/.078,0,1)
const gait = (p, rig, { stand, stride, lift, bob, crouch, lean, hands, swing, turn, tilt, wide = 0.085, flow, grip = 0.35 }) => {
  const legs = [step(p, stand), step(p + 0.5, stand)], soft = 1 - (rig.masculine ?? 0) * 0.5
  // In high heels a foot is half way up already, and comes down nearly flat
  const steep = Math.atan2(Math.max(0, (rig.shoes?.rise ?? 0) - Math.max(0, rig.shoes?.lift ?? 0)), 0.11) * deg
  return at({
    hips: [wave(p, -0.035) * (-0.009 - stand * 0.021), -crouch - Math.cos(p * 4 * Math.PI - 0.55) * bob, 0], pelvis: [0, -wave(p, 0.25) * turn * 0.7, wave(p) * -2.2 * soft], lean, twist: wave(p, 0.25) * turn * 1.7, roll: wave(p) * 2 * soft, head: [-lean * 0.5, -wave(p, 0.21) * turn * 0.7, -wave(p) * 0.85], flow, sway: [wave(p * 2, 0.15) * flow * 0.35, wave(p, 0.1) * (3 + flow * 0.22)], grip: [grip, grip],
    feet: legs.map((l, i) => [i ? wide : -wide, ease(l.up) * lift, l.ahead * stride * shoeStride(rig)]), tilt: legs.map(l => l.tilt * tilt * (l.tilt > 0 ? 1 - steep / 75 : 1 - Math.min(1, steep / 35) * 0.7)), plant: 1, toes: [5, 5], hands: [0, 1].map(i => {
      const [x, y, z] = armSwing(p + i * 0.5, hands, swing, stand)
      return [i ? x : -x, y, z]
    }),
    wrists: [-6 * wave(p, 0.12), 6 * wave(p, 0.12)],
    elbows: [0.1 + 0.07 * wave(p), 0.1 - 0.07 * wave(p)],
  })
}
const gaits = {
  slow_walk: { seconds: 1.4, stand: 0.66, stride: 0.207, lift: 0.056, bob: 0.009, crouch: 0.017, lean: 1, hands: [0.236, -0.535, 0.036], swing: 0.127, turn: 3.8, tilt: 23, flow: 5, grip: 0.25 },
  walk: { seconds: 1.05, stand: 0.6, stride: 0.27, lift: 0.09, bob: 0.011, crouch: 0.026, lean: 2, hands: [0.232, -0.52, 0.06], swing: 0.2, turn: 5, tilt: 32, flow: 8 },
  jog: { seconds: 0.76, stand: 0.42, stride: 0.27, lift: 0.2, bob: 0.024, crouch: 0.055, lean: 7, hands: [0.21, -0.33, 0.2], swing: 0.19, turn: 7, tilt: 46, flow: 20, grip: 0.7 },
  run: { seconds: 0.64, stand: 0.35, stride: 0.36, lift: 0.31, bob: 0.03, crouch: 0.075, lean: 14, hands: [0.2, -0.28, 0.2], swing: 0.26, turn: 10, tilt: 58, flow: 34, grip: 0.8 },
  sprint: { seconds: 0.5, stand: 0.29, stride: 0.39, lift: 0.37, bob: 0.038, crouch: 0.09, lean: 22, hands: [0.216, -0.22, 0.17], swing: 0.34, turn: 12, tilt: 63, flow: 42, grip: 0.85 },
  sneak: { seconds: 1.7, stand: 0.66, stride: 0.23, lift: 0.1, bob: 0.008, crouch: 0.2, lean: 30, hands: [0.24, -0.36, 0.3], swing: 0.06, turn: 4, tilt: 24, flow: 4, grip: 0.5 },
}
const SIT = at({ seat: 1, hips: [0, 0, 0], feet: [[-0.11, 0, 0.45], [0.11, 0, 0.45]], hands: [[-0.14, -0.335, 0.29], [0.14, -0.335, 0.29]], grip: [0.15, 0.15], rolls: [-55, -55], knees: 0.05 })
const FLOOR = at({ hips: [0, -0.81, 0], feet: [[0.1, 0.0, 0.3], [-0.12, 0.0, 0.42]], tilt: [30, 30], knees: 1.1, lean: 6, hands: [[-0.2, -0.36, 0.28], [0.2, -0.36, 0.28]], rolls: [-60, -60] })
const KNEEL = at({ hips: [0, -0.4, 0], feet: [[-0.1, -0.12, -0.38], [0.12, 0, 0.3]], tilt: [78, 0], hands: [[-0.24, -0.46, 0.12], [0.13, -0.32, 0.33]], rolls: [0, -50] })
const RIDE = at({ loose: 1, feet: [[-0.3, 0.3, 0.16], [0.3, 0.3, 0.16]], tilt: [-8, -8], toes: [18, 18], knees: 0.45, hands: [[-0.07, -0.33, 0.36], [0.07, -0.33, 0.36]], grip: [0.95, 0.95] })
// Behind a wheel, with the feet on a floor. The hips are what a seat holds
const DRIVE = at({ hips: [0, -0.55, 0], feet: [[-0.13, 0, 0.62], [0.13, 0, 0.6]], tilt: [-30, -30], lean: -8, hands: [[-0.16, -0.14, 0.44], [0.16, -0.14, 0.44]], grip: [0.9, 0.9], rolls: [-30, -30] })
// The hands go round with the wheel, and slip back before the arms would cross. turn is in degrees, and to the left above 0
export const gripping = turn => {
  const a = clamp(turn, -62, 62) / deg
  return [[-1, -0.1], [1, -0.1]].map(([x, y]) => {
    const up = y * Math.cos(a) - x * Math.sin(a) + 0.1
    return [0.16 * (x * Math.cos(a) + y * Math.sin(a)), -0.14 + 0.144 * up, 0.44 + 0.067 * up]
  })
}
const PASSENGER = { ...DRIVE, hands: [[-0.14, -0.36, 0.28], [0.14, -0.36, 0.28]], grip: [0.15, 0.15], rolls: [-55, -55], feet: [[-0.11, 0, 0.56], [0.11, 0, 0.56]], tilt: [-12, -12] }
// From beside a car to its seat. side is where the door is, -1 for the right, out how far from the seat one stands, drop how far
// the ground is below the floor, and wheel whether there is one to hold. High cabs have a step half way
const boarding = (p, rig, { side = -1, out = 0.95, drop = 0.28, wheel = true } = {}) => {
  const m = measure(rig), wide = m.hipWide / 0.085 / m.leg, far = out / m.leg, low = -drop / m.leg, end = wheel ? DRIVE : PASSENGER, high = drop > 0.7
  const foot = (x, y, z) => [x / wide, y, z], stood = (x, y, z, yaw, more = {}) => {
    const [c, n] = [Math.cos(yaw / deg), Math.sin(yaw / deg)]
    return at({ hips: [x, y, z], pelvis: [0, yaw, 0], feet: [foot(x - 0.1 * c, y, z + 0.1 * n), foot(x + 0.1 * c, y, z - 0.1 * n)], toes: [9 - yaw, 9 + yaw], ...more })
  }
  const step = high ? [[0.44, at({ hips: [-far * 0.86, low * 0.5, 0.02], pelvis: [0, 35, 0], lean: 12, feet: [foot(-far * 0.98, low * 0.5, 0.06), foot(-far * 0.72, low * 0.5, 0.08)], toes: [-20, 40], hands: [[-0.1, 0.2, 0.42], [0.2, 0.22, 0.4]], grip: [0.9, 0.9] })]] : []
  const path = keys([
    [0, stood(-far - 0.12, low, -0.06, 70)],
    [0.15, stood(-far - 0.08, low, -0.06, 62, { hands: [[-0.2, -0.24, 0.46], [0.232, -0.5, 0.04]], grip: [0.8, 0.3], lean: 8 })],
    [0.32, stood(-far - 0.2, low, -0.16, 40, { hands: [[-0.3, -0.24, 0.34], [0.24, -0.48, 0.06]], grip: [0.8, 0.3] })],
    ...step,
    [0.54, at({ hips: [-far * 0.62, mix(low, 0, high ? 0.75 : 0.4) - 0.2, 0], pelvis: [0, 12, 0], lean: 34, head: [8, 0, 0], feet: [foot(-far * 0.95, high ? low * 0.5 : low, 0.02), foot(0.06, 0.02, 0.44)], toes: [8, 14], hands: [[-0.26, -0.3, 0.3], [0.2, -0.16, 0.42]], grip: [0.4, 0.7] })],
    [0.7, at({ hips: [-0.06, -0.5, -0.02], pelvis: [0, -26, 0], lean: 20, head: [4, 10, 0], feet: [foot(-far * 0.78, high ? low * 0.5 : low * 0.8, 0.4), foot(0.12, 0, 0.56)], toes: [34, 6], tilt: [0, -14], hands: [[-0.24, -0.34, 0.26], [0.18, -0.16, 0.42]], grip: [0.3, 0.8] })],
    [0.85, at({ hips: [0, -0.55, 0], pelvis: [0, -10, 0], lean: 2, feet: [foot(-0.26, 0.1, 0.5), foot(0.13, 0, 0.6)], toes: [14, 9], tilt: [-10, -24], hands: [[-0.5, -0.2, 0.3], [0.16, -0.14, 0.44]], grip: [0.8, 0.8], rolls: [-30, -30] })],
    [1, end],
  ])(p)
  if (side < 0) return path
  const over = ([a, b]) => [b, a], mirror = ([a, b]) => [b, a].map(([x, y, z]) => [-x, y, z])
  return { ...path, hips: [-path.hips[0], path.hips[1], path.hips[2]], pelvis: [path.pelvis[0], -path.pelvis[1], -path.pelvis[2]], twist: -path.twist, roll: -path.roll, head: [path.head[0], -path.head[1], -path.head[2]], hands: mirror(path.hands), feet: mirror(path.feet), toes: over(path.toes), tilt: over(path.tilt), grip: over(path.grip), rolls: over(path.rolls) }
}
const LIE = at({ hips: [0, -0.8, 0], pelvis: [-90, 0, 0], loose: 1, feet: [[-0.1, 0.01, 0.02], [0.1, 0.01, 0.02]], tilt: [35, 35], toes: [22, 22], hands: [[-0.29, -0.5, 0.02], [0.29, -0.5, 0.02]], rolls: [-50, -50] })
const PRONE = at({ hips: [0, -0.79, 0], pelvis: [88, 0, 0], loose: 1, feet: [[-0.11, 0.01, 0], [0.11, 0.01, 0]], tilt: [70, 70], hands: [[-0.2, 0.2, 0.1], [0.2, 0.2, 0.1]], elbows: [1, 1], head: [-20, 30, 0] })
const stroke = (p, i) => {
  const a = (p + i * 0.5) * Math.PI * 2
  return [(i ? 1 : -1) * (0.2 + Math.max(0, Math.sin(a)) * 0.1), Math.cos(a) * 0.46 + 0.06, Math.sin(a) * -0.3 + 0.04]
}
// A change of place also leans into it, so nobody rises from a chair like a lift
export const toward = (a, b, t) => {
  const s = between({ ...STAND, ...a }, { ...STAND, ...b }, ease(t)), far = Math.abs(a.seat - b.seat) + Math.abs(a.hips[1] - b.hips[1]) * 0.8 * (1 - Math.max(a.loose, b.loose)), dip = Math.sin(t * Math.PI) * Math.min(1, far)
  return { ...s, lean: s.lean + dip * 34, head: add(s.head, [dip * -8, 0, 0]) }
}
const ahead = s => ({ ...s, hips: add(s.hips, [0, 0, 0.5]), feet: SIT.feet })
const down = p => toward({ ...STAND, hips: [0, 0, 0.46], feet: SIT.feet }, SIT, p)
export const MOVES = {
  stand: { seconds: 6, at: (p, rig) => {
    // A broad pelvis need not produce a wide stance. Bring the knees and
    // feet under the body, while preserving the original skin bind axes.
    const spacing = 0.084 / (1 + 0.078 * (rig?.anatomy?.pelvisWidth ?? 0))
    return breathe({ ...STAND, feet: [[-spacing, 0, 0], [spacing, 0, 0]] }, p)
  } },
  // Weight on one leg
  relax: { seconds: 7, at: p => breathe(at({ hips: [0.035, -0.012, 0], pelvis: [0, -5, 4], roll: -5, feet: [[-0.13, 0, 0.1], [0.085, 0, -0.01]], toes: [24, 8], hands: [[-0.235, -0.51, 0.05], [0.24, -0.515, 0.02]] }), p) },
  ...Object.fromEntries(Object.entries(gaits).map(([name, g]) => [name, { seconds: g.seconds, speed: (2 * g.stride) / (g.stand * g.seconds), at: (p, rig) => gait(p, rig, g) }])),
  back: { seconds: 1.15, speed: -0.6, at: (p, rig) => gait(1 - p, rig, { ...gaits.walk, stride: 0.2, lean: -3, flow: 0 }) },
  crouch: { seconds: 5, at: p => breathe(at({ hips: [0, -0.38, -0.08], feet: [[-0.14, 0, -0.1], [0.13, 0, 0.14]], tilt: [28, 0], lean: 28, knees: 0.3, hands: [[-0.2, -0.33, 0.3], [0.2, -0.33, 0.3]] }), p) },
  jump: { seconds: 0.95, once: true, at: keys([[0, at({})], [0.2, at({ hips: [0, -0.22, 0], lean: 22, hands: [[-0.3, -0.45, -0.2], [0.3, -0.45, -0.2]] })], [0.36, at({ hips: [0, 0.2, 0], feet: [[-0.1, 0.17, -0.06], [0.1, 0.17, 0]], tilt: [42, 42], hands: [[-0.3, 0.12, 0.32], [0.3, 0.12, 0.32]], flow: -12 })], [0.55, at({ hips: [0, 0.3, 0], feet: [[-0.11, 0.36, -0.08], [0.11, 0.4, 0.12]], tilt: [25, 10], hands: [[-0.42, 0.05, 0.14], [0.42, 0.05, 0.14]], flow: 14 })], [0.76, at({ hips: [0, -0.2, 0], lean: 20, hands: [[-0.36, -0.3, 0.16], [0.36, -0.3, 0.16]], flow: 24 })], [1, at({})]]) },
  fall: { seconds: 0.7, at: p => at({ loose: 1, hips: [0, 0.2, 0], lean: 8, feet: [[-0.15, 0.2 + wave(p) * 0.06, -0.12], [0.15, 0.16 - wave(p) * 0.06, 0.1]], tilt: [30, 20], elbows: [0.7, 0.7], hands: [[-0.45, 0.2 + wave(p) * 0.08, 0.05], [0.45, 0.2 + wave(p, 0.4) * 0.08, 0.05]], grip: [0.1, 0.1], flow: 60 }) },
  sit: { seconds: 6, at: p => breathe(SIT, p) },
  sit_down: { seconds: 1.3, once: true, at: down },
  get_up: { seconds: 1.4, once: true, at: p => down(1 - p) },
  sit_ground: { seconds: 6, at: p => breathe(FLOOR, p) },
  kneel: { seconds: 6, at: p => breathe(KNEEL, p) },
  ride: { seconds: 1.1, at: p => ({ ...RIDE, lean: 2 + wave(p * 2) * 2.5, hips: [0, wave(p * 2, 0.1) * 0.008, 0], hands: RIDE.hands.map(([x, y, z]) => [x, y, z + wave(p * 2) * 0.014]) }) },
  ride_run: { seconds: 0.5, at: p => ({ ...RIDE, lean: 30 + wave(p) * 5, hips: [0, 0.07 + wave(p, 0.1) * 0.03, 0.02], feet: RIDE.feet.map(([x, y, z]) => [x, y - 0.05, z - 0.1]), hands: RIDE.hands.map(([x, y, z]) => [x, y + 0.02, z + 0.06 + wave(p) * 0.03]), flow: 45 }) },
  drive: { seconds: 5, at: p => ({ ...breathe(DRIVE, p), hands: DRIVE.hands.map(([x, y, z], i) => [x, y + (i ? 1 : -1) * wave(p * 2) * 0.04, z]) }) },
  passenger: { seconds: 6, at: p => breathe(PASSENGER, p) },
  // In and out of a car. See boarding for what else they may be told
  get_in: { seconds: 2.8, once: true, at: boarding },
  get_out: { seconds: 2.8, once: true, at: (p, rig, how) => boarding(1 - p, rig, how) },
  swim: { seconds: 1.5, speed: 1, at: p => at({ loose: 1, hips: [0, -0.25, 0], pelvis: [80, 0, wave(p) * 12], lean: -6, twist: 0, head: [-48, wave(p) * -16, 0], hands: [0, 1].map(i => stroke(p, i)), elbows: [0.8, 0.8], grip: [0.05, 0.05], feet: [0, 1].map(i => [i ? 0.08 : -0.08, 0.04, wave(p * 3, i * 0.5) * 0.15]), tilt: [62, 62], flow: 10 }) },
  swim_under: { seconds: 1.6, speed: 0.9, at: p => {
    const s = Math.max(0, wave(p)), t = ease(Math.min(1, s * 1.4))
    return at({ loose: 1, hips: [0, -0.2, 0], pelvis: [84, 0, 0], head: [-40, 0, 0], hands: [-1, 1].map(k => [k * mix(0.06, 0.42, t), mix(0.46, -0.2, t), 0.06]), elbows: [0.8, 0.8], grip: [0.05, 0.05], feet: [-1, 1].map(k => [k * mix(0.06, 0.24, t), mix(0.02, 0.34, t), 0.04]), tilt: [65, 65], knees: 0.5 * t })
  } },
  undulate: { seconds: 1.5, speed: 1.2, at: p => at({ loose: 1, pelvis: [34 + wave(p) * 9, 0, 0], lean: -12 + wave(p, 0.15) * -7, head: [-14, 0, 0], hands: [[-0.34, -0.3 + wave(p, 0.2) * 0.07, 0.1], [0.34, -0.3 + wave(p, 0.2) * 0.07, 0.1]], feet: [[-0.04, 0.1, wave(p, -0.2) * 0.22 - 0.1], [0.04, 0.1, wave(p, -0.2) * 0.22 - 0.1]], tilt: [55 + wave(p, -0.4) * 30, 55 + wave(p, -0.4) * 30], flow: 24 }) },
  tread: { seconds: 1.4, at: p => at({ loose: 1, hips: [0, wave(p * 2) * 0.015, 0], pelvis: [10, 0, 0], feet: [0, 1].map(i => [(i ? 1 : -1) * (0.13 + wave(p, i * 0.5) * 0.04), 0.22 + wave(p, 0.25 + i * 0.5) * 0.1, wave(p, i * 0.5) * 0.14]), tilt: [40, 40], hands: [-1, 1].map(k => [k * (0.36 + wave(p) * 0.12), -0.2, 0.26]), grip: [0.1, 0.1], knees: 0.3 }) },
  hover: { seconds: 4, at: p => at({ loose: 1, hips: [0, 0.3 + wave(p) * 0.03, 0], feet: [[-0.09, 0.06, -0.06], [0.09, 0.13, -0.14]], tilt: [52, 58], hands: [[-0.36, -0.38 + wave(p, 0.1) * 0.02, 0.12], [0.36, -0.38 + wave(p, 0.1) * 0.02, 0.12]], grip: [0.15, 0.15], flow: 10 + wave(p) * 6 }) },
  climb: { seconds: 1.4, at: p => at({ lean: 4, hips: [wave(p) * 0.03, 0.05 + wave(p * 2) * 0.015, -0.06], feet: [0, 1].map(i => [i ? 0.14 : -0.14, 0.16 + wave(p, i * 0.5) * 0.15, 0.2]), tilt: [10, 10], knees: 0.4, hands: [0, 1].map(i => [i ? 0.2 : -0.2, 0.3 - wave(p, i * 0.5) * 0.17, 0.34]), grip: [0.9, 0.9], head: [-22, 0, 0] }) },
  crawl: { seconds: 1.3, speed: 0.5, at: p => at({ hips: [0, -0.47, 0], pelvis: [76, 0, wave(p) * 3], feet: [0, 1].map(i => [i ? 0.11 : -0.11, 0, -0.4 + wave(p, i * 0.5) * 0.13]), tilt: [80, 80], hands: [0, 1].map(i => [i ? 0.17 : -0.17, wave(p, 0.5 + i * 0.5) * 0.12 + 0.02, 0.45 - Math.max(0, wave(p, 0.75 + i * 0.5)) * 0.06]), palms: [-60, -60], grip: [0.1, 0.1], head: [-48, 0, 0] }) },
  lie: { seconds: 7, at: p => breathe(LIE, p, 0.2) },
  prone: { seconds: 7, at: p => breathe(PRONE, p, 0.2) },
  collapse: { seconds: 1.3, once: true, at: p => (p < 0.45 ? toward(STAND, KNEEL, p / 0.45) : between(KNEEL, PRONE, ease((p - 0.45) / 0.55))) },
  dance: { seconds: 2, at: p => at({ hips: [wave(p) * 0.05, -0.035 + Math.abs(wave(p * 2)) * 0.03, 0], pelvis: [0, wave(p) * 12, wave(p) * -5], twist: wave(p) * -16, roll: wave(p) * 5, feet: [[-0.13, Math.max(0, wave(p)) * 0.07, 0.03], [0.13, Math.max(0, wave(p, 0.5)) * 0.07, 0.03]], hands: [[-0.3, -0.14 + wave(p * 2) * 0.09, 0.28 + wave(p) * 0.08], [0.3, -0.14 + wave(p * 2, 0.5) * 0.09, 0.28 - wave(p) * 0.08]], grip: [0.6, 0.6], head: [wave(p * 2) * 6, wave(p) * 10, wave(p) * 5], flow: wave(p * 2) * 8 }) },
}

// ---- Actions are for part of the body, and go on top of any move. null leaves that hand, or that foot, to the move. more adds to
// what is there already. hit is the moment, from 0 to 1, when it lands
const R = (hand, more) => ({ hands: [hand, null], ...more }), both = ([x, y, z], more) => ({ hands: [[-x, y, z], [x, y, z]], ...more })
const right = v => [v, null], left = v => [null, v]
const READY = [-0.2, -0.3, 0.26]
const held = (hand, more = {}) => ({ seconds: 4, at: p => R([hand[0], hand[1] + wave(p) * 0.005, hand[2]], { grip: right(1), ...more }) })
const swung = (seconds, hit, frames, opts) => ({ seconds, once: true, hit, at: keys(frames), ...opts })
const cut = (hand, wrist, twist, lean = 0, roll = 0) => ({ hands: right(hand), wrists: right(wrist), rolls: right(roll), grip: right(1), more: { twist, lean } })
// The same with the other hand
const flipped = ({ hands: [hand], wrists = right(0), rolls = right(0), grip, elbows = right(0), more: { twist = 0, ...more } = {} }) => ({ hands: left([-hand[0], hand[1], hand[2]]), wrists: flip(wrists), rolls: flip(rolls), grip: flip(grip), elbows: flip(elbows), more: { ...more, twist: -twist } })
const otherwise = ({ at: own, ...clip }) => ({ ...clip, at: p => flipped(own(p)) })
// How hard a shot comes back, over the time it takes
const recoil = p => ease(clamp(p / 0.12, 0, 1)) * (1 - ease(clamp((p - 0.12) / 0.6, 0, 1)))
// Both hands on something long, or only those that have a pistol
const brandished = ({ aims }, up, back = 0) => (aims && aims.r?.by !== 'long' ? { hands: ['r', 'l'].map((n, i) => (aims[n] ? [i ? 0.14 : -0.14, up - 0.04, 0.5 - back] : null)), grip: ['r', 'l'].map(n => (aims[n] ? 1 : null)) } : { hands: [[-0.1, up - 0.06, 0.3 - back], [0, up - 0.04, 0.46 - back]], grip: [1, 1], rolls: [0, -60], elbows: [0.6, 0] })
const two = (hand, wrist, twist, lean = 0, roll = 0) => ({ ...cut(hand, wrist, twist, lean, roll), join: [1, -0.15], grip: [1, 1] })
export const ACTIONS = {
  // Holding things
  hold: held([-0.2, -0.29, 0.27]),
  // The hand carries the shaft through the stride rather than locking to the chest.
  // The upright mount follows pour. Ease the butt forward on the recovery swing.
  carry_staff: { seconds: 4, at: (p, rig, motion) => {
    const pace = gaits[motion?.name]
    if (!pace) return R([-0.235, -0.29 + wave(p) * 0.005, 0.27], { grip: right(1) })
    const t = motion.phase
    const run = clamp((0.59 - pace.stand) / 0.24, 0, 1)
    const forward = -wave(t, 0.22)
    const lift = (1 + wave(t, -0.06)) / 2
    const x = -0.265 - 0.018 * wave(t, 0.12)
    const y = -0.285 + 0.085 * lift + 0.085 * run + 0.095 * clamp((pace.lean - 14) / 8, 0, 1)
    const z = 0.245 + forward * (0.112 + run * 0.04)
    return R([x, y, z], { grip: right(1), pour: 5 * forward - 4 * wave(t) - 26 * run, elbows: right(0.18 + 0.08 * lift), wrists: right(6 * forward) })
  } },
  hold_low: held([-0.15, -0.32, 0.3]),
  carry: held([-0.26, -0.52, 0.02]),
  hold_left: { seconds: 4, at: p => ({ hands: [null, [0.2, -0.28 + wave(p) * 0.005, 0.27]], grip: left(1) }) },
  zombie: { seconds: 3, at: p => both([0.15, -0.02, 0.5], { hands: [[-0.15, -0.02 + wave(p) * 0.03, 0.5], [0.15, -0.08 + wave(p, 0.4) * 0.03, 0.47]], palms: [30, 24], rolls: [80, 80], more: { head: [4, 0, 12 + wave(p) * 4], lean: 6, roll: -5 } }) },
  hold_both: { seconds: 4, at: p => both([0.1, -0.27 + wave(p) * 0.005, 0.32], { grip: [0.7, 0.7], rolls: [-40, -40] }) },
  staff: held([-0.32, -0.2, 0.24], { elbows: right(0.3) }),
  guard: { seconds: 4, at: p => ({ hands: [[-0.2, -0.31 + wave(p) * 0.006, 0.24], [0.2, -0.27, 0.27]], wrists: right(-12), grip: [1, 1], more: { twist: 8 } }) },
  guard_2h: { seconds: 4, at: p => two([-0.09, -0.33 + wave(p) * 0.006, 0.32], -10, -10, 3) },
  guard_dual: { seconds: 4, at: p => both([0.2, -0.3 + wave(p) * 0.006, 0.26], { wrists: [-12, -12], grip: [1, 1] }) },
  // With something that shoots, aim.js brings it up from here. Without it this is all there is
  aim: { seconds: 4, aims: true, at: (p, rig) => brandished(rig, wave(p) * 0.004) },
  table: { seconds: 5, at: p => both([0.16, -0.24 + wave(p) * 0.003, 0.36], { grip: [0.25, 0.25], rolls: [-60, -60] }) },
  // Every day
  wave: { seconds: 1.2, at: p => R([-0.38 + wave(p) * 0.08, 0.34, 0.16], { rolls: right(88), grip: right(0.06), elbows: right(0.25), more: { head: [0, 0, 4] } }) },
  point: { seconds: 3, at: p => R([-0.16, -0.03 + wave(p) * 0.008, 0.56], { grip: right(0.35), more: { twist: 12 } }) },
  beckon: { seconds: 1, at: p => R([-0.2, -0.06 + wave(p) * 0.03, 0.36], { rolls: right(-80), palms: right(wave(p) * 35 + 20), grip: right(0.3 + wave(p) * 0.3) }) },
  clap: { seconds: 0.5, at: p => both([0.035 + (0.5 + wave(p) * 0.5) * 0.1, -0.17, 0.32], { grip: [0.06, 0.06], palms: [8, 8] }) },
  cheer: { seconds: 0.9, at: p => both([0.28, 0.4 + wave(p) * 0.08, 0.1], { grip: [0.95, 0.95], elbows: [0.4, 0.4], more: { head: [-10, 0, 0], lean: -4 } }) },
  shrug: { seconds: 1.5, once: true, at: keys([[0, both([0.23, -0.45, 0.08], { rolls: [0, 0], more: { roll: 0, head: [0, 0, 0] } })], [0.35, both([0.33, -0.23, 0.22], { rolls: [-95, -95], more: { roll: 0, head: [-3, 0, 9] } })], [0.65, both([0.33, -0.24, 0.22], { rolls: [-95, -95], more: { roll: 0, head: [-3, 0, 9] } })], [1, both([0.23, -0.45, 0.08], { rolls: [0, 0], more: { roll: 0, head: [0, 0, 0] } })]]) },
  nod: { seconds: 1.1, once: true, at: p => ({ more: { head: [Math.abs(wave(p)) * 14 * (1.2 - p), 0, 0] } }) },
  shake_head: { seconds: 1.3, once: true, at: p => ({ more: { head: [3, wave(p * 2) * 24 * (1.15 - p), 0] } }) },
  bow: { seconds: 2.2, once: true, at: keys([[0, { more: { lean: 0, head: [0, 0, 0] } }], [0.35, { more: { lean: 46, head: [26, 0, 0] } }], [0.6, { more: { lean: 47, head: [26, 0, 0] } }], [1, { more: { lean: 0, head: [0, 0, 0] } }]]) },
  salute: { seconds: 2, once: true, at: () => R([-0.175, 0.22, 0.1], { rolls: right(40), grip: right(0.05), elbows: right(0.85), more: { lean: -3 } }) },
  think: { seconds: 5, at: p => ({ hands: [[-0.03, 0.08, 0.17], [-0.03, -0.27, 0.2]], grip: [0.75, 0.4], rolls: [-30, -50], more: { head: [5, -8, 5 + wave(p) * 2] } }) },
  fold_arms: { seconds: 6, at: p => ({ hands: [[0.1, -0.2 + wave(p * 2) * 0.004, 0.18], [-0.11, -0.26 + wave(p * 2) * 0.004, 0.2]], grip: [0.45, 0.45], rolls: [-20, -20], elbows: [0.15, 0.15] }) },
  hands_on_hips: { seconds: 6, at: () => both([0.2, -0.4, 0.04], { grip: [0.6, 0.6], elbows: [0.75, 0.75], rolls: [50, 50], palms: [25, 25] }) },
  talk: { seconds: 5, at: p => ({ hands: [[-0.24 + wave(p * 2) * 0.03, -0.27 + wave(p * 3) * 0.06, 0.26 + wave(p * 2, 0.2) * 0.05], [0.24, -0.33 + wave(p * 2, 0.4) * 0.07, 0.22 + wave(p * 3, 0.1) * 0.05]], rolls: [-50 + wave(p * 2) * 30, -55 + wave(p * 3) * 25], grip: [0.25, 0.3], speech: 1, more: { head: [wave(p * 4) * 4, wave(p * 2) * 8, wave(p * 3) * 3] } }) },
  laugh: { seconds: 0.7, at: p => ({ jaw: 0.6 + wave(p) * 0.25, mood: 'joyful', more: { lean: 5 + wave(p) * 3, head: [-13 + wave(p) * 4, 0, 0] } }) },
  cry: { seconds: 1.6, at: p => both([0.05, 0.1, 0.15], { grip: [0.2, 0.2], mood: 'sad', more: { lean: 12 + Math.abs(wave(p * 2)) * 4, head: [26 + wave(p * 4) * 2, 0, 0] } }) },
  pray: { seconds: 5, at: p => both([0.024, -0.15 + wave(p) * 0.004, 0.25], { grip: [0.02, 0.02], wrists: [-42, -42], more: { head: [20, 0, 0], lean: 3 } }) },
  eat: { seconds: 3.2, at: keys([[0, R([-0.13, -0.28, 0.34], { grip: right(0.8), rolls: right(-40), jaw: 0, more: { head: [8, 0, 0] } })], [0.35, R([-0.035, 0.09, 0.2], { grip: right(0.8), rolls: right(-70), jaw: 0.6, more: { head: [4, 0, 0] } })], [0.45, R([-0.04, 0.07, 0.21], { grip: right(0.8), rolls: right(-70), jaw: 0.05, more: { head: [2, 0, 0] } })], [0.62, R([-0.12, -0.2, 0.32], { grip: right(0.8), rolls: right(-50), jaw: 0.3, more: { head: [4, 0, 0] } })], [0.74, R([-0.13, -0.27, 0.34], { grip: right(0.8), rolls: right(-40), jaw: 0.05, more: { head: [7, 0, 0] } })], [0.86, R([-0.13, -0.28, 0.34], { grip: right(0.8), rolls: right(-40), jaw: 0.28, more: { head: [8, 0, 0] } })], [1, R([-0.13, -0.28, 0.34], { grip: right(0.8), rolls: right(-40), jaw: 0, more: { head: [8, 0, 0] } })]]) },
  drink: { seconds: 4.5, at: keys([[0, R([-0.16, -0.25, 0.33], { grip: right(0.9), elbows: right(0), jaw: 0, pour: 0, more: { head: [0, 0, 0] } })], [0.32, R([-0.06, 0.03, 0.23], { grip: right(0.9), elbows: right(0.35), jaw: 0.2, pour: 18, more: { head: [-10, 0, 0] } })], [0.55, R([-0.05, 0.07, 0.22], { grip: right(0.9), elbows: right(0.5), jaw: 0.25, pour: 52, more: { head: [-22, 0, 0] } })], [0.72, R([-0.1, -0.1, 0.28], { grip: right(0.9), elbows: right(0.2), jaw: 0, pour: 5, more: { head: [-4, 0, 0] } })], [1, R([-0.16, -0.25, 0.33], { grip: right(0.9), elbows: right(0), jaw: 0, pour: 0, more: { head: [0, 0, 0] } })]]) },
  open_book: { seconds: 1.2, once: true, at: keys([[0, both([0.04, -0.3, 0.3], { grip: [0.5, 0.5], rolls: [-60, -60], more: { head: [14, 0, 0] } })], [0.4, { hands: [[0.1, -0.26, 0.3], [0.1, -0.3, 0.3]], grip: [0.5, 0.5], rolls: [-70, -85], more: { head: [18, 6, 0] } }], [1, both([0.13, -0.28, 0.31], { grip: [0.4, 0.4], rolls: [-95, -95], more: { head: [20, 0, 0] } })]]) },
  read: { seconds: 7, at: p => {
    const turn = Math.max(0, wave(p, 0.1) - 0.85) * 6
    return { hands: [[-0.13 + turn * 0.18, -0.28 + turn * 0.05, 0.31], [0.13, -0.28, 0.31]], grip: [0.4, 0.4], rolls: [-95, -95], more: { head: [20, wave(p * 5) * 3, 0] } }
  } },
  phone: { seconds: 5, at: p => R([-0.09, -0.16, 0.3], { grip: right(0.6), rolls: right(-70 + wave(p * 6) * 3), more: { head: [24, -8, 0] } }) },
  type: { seconds: 1.1, at: p => both([0.11, -0.25, 0.37], { hands: [[-0.11, -0.25 + wave(p * 3) * 0.008, 0.37], [0.11 + wave(p) * 0.02, -0.25 + wave(p * 4, 0.3) * 0.008, 0.37]], rolls: [85, 85], grip: [0.3 + wave(p * 5) * 0.1, 0.3 + wave(p * 4) * 0.1] }) },
  pick_up: { seconds: 1.6, once: true, hit: 0.45, at: keys([[0, R([-0.22, -0.45, 0.12], { grip: right(0.2), hips: [0, 0, 0], more: { lean: 0 } })], [0.45, R([-0.12, -0.5, 0.26], { grip: right(0.3), hips: [0, -0.34, -0.05], more: { lean: 44 } })], [0.58, R([-0.12, -0.48, 0.26], { grip: right(1), hips: [0, -0.33, -0.05], more: { lean: 42 } })], [1, R([-0.2, -0.3, 0.26], { grip: right(1), hips: [0, 0, 0], more: { lean: 0 } })]]) },
  // Work
  sweep: { seconds: 1.5, at: p => ({ hands: [[-0.08 + wave(p) * 0.07, -0.16, 0.26], null], join: [1, -0.36], wrists: right(8), rolls: right(0), grip: [1, 1], more: { twist: wave(p) * 16, lean: 12, head: [14, 0, 0] } }) },
  chop: { seconds: 1.5, hit: 0.55, at: keys([[0, two([-0.06, -0.3, 0.36], 25, 0, 12)], [0.32, two([-0.14, 0.34, 0.04], -42, -14, -10)], [0.42, two([-0.12, 0.36, 0.06], -46, -12, -10)], [0.56, two([0.0, -0.28, 0.46], 48, 4, 32)], [0.68, two([0.0, -0.3, 0.45], 46, 4, 33)], [1, two([-0.06, -0.3, 0.36], 25, 0, 12)]]) },
  dig: { seconds: 2, hit: 0.35, at: keys([[0, { ...two([-0.14, -0.25, 0.28], 120, -10, 16), join: [1, 0.3] }], [0.32, { ...two([-0.1, -0.4, 0.38], 115, -6, 38), join: [1, 0.3] }], [0.6, { ...two([-0.16, -0.18, 0.3], 88, -26, 18), join: [1, 0.3] }], [0.78, { ...two([-0.16, -0.12, 0.36], 80, 20, 14), join: [1, 0.3] }], [1, { ...two([-0.14, -0.25, 0.28], 120, -10, 16), join: [1, 0.3] }]]) },
  hammer: { seconds: 0.9, hit: 0.55, at: keys([[0, cut([-0.16, -0.1, 0.3], -20, 0)], [0.3, cut([-0.22, 0.1, 0.16], -45, -10)], [0.55, cut([-0.12, -0.25, 0.4], 42, 6, 8)], [0.68, cut([-0.12, -0.22, 0.4], 30, 5, 7)], [1, cut([-0.16, -0.1, 0.3], -20, 0)]]) },
  stir: { seconds: 1.4, at: p => R([-0.06 + wave(p) * 0.06, -0.22, 0.36 + wave(p, 0.25) * 0.06], { grip: right(0.9), rolls: right(60), more: { head: [16, 0, 0], lean: 5 } }) },
  strum: { seconds: 0.8, at: p => ({ hands: [[-0.04, -0.3 + wave(p) * 0.045, 0.24], [0.3, -0.1, 0.26]], grip: [0.4, 0.6], rolls: [10, -80], more: { head: [8, 14, wave(p * 0.5) * 4] } }) },
  // Fighting. The hand that holds comes first
  swing_1h: swung(0.95, 0.46, [[0, cut(READY, -12, 8)], [0.28, cut([-0.36, 0.2, -0.02], -48, -32, -4)], [0.46, cut([-0.06, -0.06, 0.52], 34, 14, 12, 35)], [0.6, cut([0.16, -0.3, 0.36], 48, 36, 13, 45)], [1, cut(READY, -12, 8)]]),
  swing_back: swung(0.9, 0.45, [[0, cut(READY, -12, 8)], [0.26, cut([0.2, 0.06, 0.22], -20, 36, 4, 80)], [0.45, cut([-0.22, -0.08, 0.5], 30, -4, 8, 90)], [0.6, cut([-0.48, -0.12, 0.16], 34, -30, 4, 90)], [1, cut(READY, -12, 8)]]),
  stab: swung(0.8, 0.45, [[0, cut(READY, -12, 8)], [0.25, cut([-0.28, -0.22, -0.02], 62, -24)], [0.45, cut([-0.06, -0.1, 0.56], 78, 24, 13)], [0.55, cut([-0.07, -0.11, 0.54], 78, 22, 12)], [1, cut(READY, -12, 8)]]),
  swing_2h: swung(1.25, 0.5, [[0, two([-0.09, -0.33, 0.32], -10, -10, 3)], [0.3, two([-0.26, 0.2, 0.02], -42, -42, -6)], [0.5, two([0, -0.1, 0.48], 32, 8, 16, 25)], [0.64, two([0.2, -0.28, 0.32], 45, 42, 16, 35)], [1, two([-0.09, -0.33, 0.32], -10, -10, 3)]]),
  slam: swung(1.5, 0.55, [[0, { ...two([-0.09, -0.33, 0.32], -10, 0, 3), hips: [0, 0, 0] }], [0.34, { ...two([-0.07, 0.42, 0], -62, 0, -16), hips: [0, 0.02, 0] }], [0.55, { ...two([-0.03, -0.3, 0.44], 56, 0, 40), hips: [0, -0.26, 0.05] }], [0.7, { ...two([-0.03, -0.3, 0.44], 54, 0, 41), hips: [0, -0.26, 0.05] }], [1, { ...two([-0.09, -0.33, 0.32], -10, 0, 3), hips: [0, 0, 0] }]]),
  whirl: { seconds: 0.9, hit: 0.5, at: p => ({ ...two([-0.04, -0.1, 0.46], 42, 26, 10, 90), pelvis: [0, p * 360, 0], hips: [0, -0.08, 0], more: { twist: 22, flow: 30 } }) },
  block: { seconds: 3, at: () => ({ hands: [null, [0.04, -0.06, 0.36]], grip: left(1), elbows: left(0.5), more: { twist: -18, lean: 8, head: [4, 10, 0] } }) },
  punch: swung(0.55, 0.42, [[0, both([0.13, -0.12, 0.26], { grip: [1, 1], rolls: [0, 0], more: { twist: 0, lean: 6 } })], [0.2, { hands: [[-0.2, -0.14, 0.06], [0.1, -0.08, 0.28]], grip: [1, 1], rolls: [0, 0], more: { twist: -24, lean: 4 } }], [0.42, { hands: [[-0.03, -0.02, 0.57], [0.13, -0.1, 0.22]], grip: [1, 1], rolls: [70, 0], more: { twist: 30, lean: 13 } }], [1, both([0.13, -0.12, 0.26], { grip: [1, 1], rolls: [0, 0], more: { twist: 0, lean: 6 } })]]),
  kick: swung(0.9, 0.45, [[0, { feet: right([-0.1, 0, 0]), tilt: right(0), hands: [[-0.2, -0.2, 0.24], [0.2, -0.2, 0.24]], grip: [0.9, 0.9], more: { lean: 0, pelvis: [0, 0, 0] } }], [0.25, { feet: right([-0.1, 0.46, 0.06]), tilt: right(30), hands: [[-0.2, -0.2, 0.24], [0.2, -0.2, 0.24]], grip: [0.9, 0.9], more: { lean: 6, pelvis: [0, 0, 0] } }], [0.45, { feet: right([-0.06, 0.84, 0.72]), tilt: right(-20), hands: [[-0.34, -0.3, 0.05], [0.22, -0.14, 0.26]], grip: [0.9, 0.9], more: { lean: -14, pelvis: [-12, 14, 0] } }], [0.65, { feet: right([-0.1, 0.4, 0.2]), tilt: right(20), hands: [[-0.2, -0.2, 0.24], [0.2, -0.2, 0.24]], grip: [0.9, 0.9], more: { lean: 0, pelvis: [0, 0, 0] } }], [1, { feet: right([-0.1, 0, 0]), tilt: right(0), hands: [[-0.2, -0.2, 0.24], [0.2, -0.2, 0.24]], grip: [0.9, 0.9], more: { lean: 0, pelvis: [0, 0, 0] } }]]),
  fire: { seconds: 0.7, once: true, hit: 0.04, aims: true, kick: recoil, at: (p, rig) => brandished(rig, recoil(p) * 0.04, recoil(p) * 0.04) },
  shoot_bow: swung(1.9, 0.72, [[0, { hands: [[-0.05, -0.2, 0.34], [0.16, -0.2, 0.42]], grip: [0.6, 1], elbows: [0.5, 0], more: { twist: 0, head: [0, 0, 0] } }], [0.25, { hands: [[0.08, 0.04, 0.44], [0.16, 0.04, 0.56]], grip: [0.85, 1], elbows: [0.9, 0.1], more: { twist: -38, head: [0, 22, 0] } }], [0.55, { hands: [[-0.14, 0.06, 0.12], [0.2, 0.05, 0.56]], grip: [0.85, 1], elbows: [1, 0.1], more: { twist: -42, head: [0, 24, 0] } }], [0.71, { hands: [[-0.14, 0.06, 0.12], [0.2, 0.05, 0.56]], grip: [0.8, 1], elbows: [1, 0.1], more: { twist: -42, head: [0, 24, 0] } }], [0.76, { hands: [[-0.22, 0.05, 0.02], [0.2, 0.05, 0.56]], grip: [0.1, 1], elbows: [1, 0.1], more: { twist: -42, head: [0, 24, 0] } }], [1, { hands: [[-0.05, -0.2, 0.34], [0.16, -0.2, 0.42]], grip: [0.6, 1], elbows: [0.5, 0], more: { twist: 0, head: [0, 0, 0] } }]]),
  throw: swung(1, 0.5, [[0, R([-0.22, -0.3, 0.2], { grip: right(0.9), more: { twist: 0, lean: 0 } })], [0.3, R([-0.38, 0.22, -0.16], { grip: right(0.9), more: { twist: -36, lean: -9 } })], [0.5, R([-0.12, 0.2, 0.48], { grip: right(0.1), more: { twist: 18, lean: 14 } })], [0.66, R([0.08, -0.22, 0.42], { grip: right(0.2), more: { twist: 32, lean: 20 } })], [1, R([-0.22, -0.3, 0.2], { grip: right(0.4), more: { twist: 0, lean: 0 } })]]),
  hurt: { seconds: 0.5, once: true, at: keys([[0, { mood: 'pained', more: { lean: 0, twist: 0, head: [0, 0, 0] } }], [0.3, { mood: 'pained', more: { lean: -13, twist: 16, head: [-14, 10, 8] } }], [1, { mood: 'pained', more: { lean: 0, twist: 0, head: [0, 0, 0] } }]]) },
  // Magic
  cast_bolt: swung(1.1, 0.5, [[0, R([-0.2, -0.3, 0.2], { grip: right(0.5), palms: right(0), rolls: right(0), more: { twist: 0, lean: 0 } })], [0.3, R([-0.26, -0.14, 0.02], { grip: right(0.9), palms: right(0), rolls: right(40), more: { twist: -30, lean: -5 } })], [0.5, R([-0.06, -0.02, 0.54], { grip: right(0.02), palms: right(-62), rolls: right(60), more: { twist: 26, lean: 10 } })], [0.68, R([-0.06, -0.02, 0.53], { grip: right(0.05), palms: right(-60), rolls: right(60), more: { twist: 25, lean: 10 } })], [1, R([-0.2, -0.3, 0.2], { grip: right(0.5), palms: right(0), rolls: right(0), more: { twist: 0, lean: 0 } })]]),
  cast_channel: { seconds: 1.2, at: p => both([0.15, -0.07 + wave(p * 3) * 0.008, 0.46 + wave(p) * 0.01], { grip: [0.15 + wave(p * 2) * 0.06, 0.15 + wave(p * 2, 0.4) * 0.06], palms: [-50, -50], rolls: [50, 50], more: { lean: 7 + wave(p * 2), flow: 12 + wave(p * 2) * 6 } }) },
  cast_summon: { seconds: 2.4, at: p => both([0.34 + wave(p) * 0.03, 0.27 + wave(p) * 0.06, 0.2], { grip: [0.12, 0.12], rolls: [-60, -60], elbows: [0.3, 0.3], more: { lean: -8 + wave(p) * 2, head: [-18, 0, 0], flow: 14 + wave(p * 2) * 8 } }) },
  cast_circle: { seconds: 1.4, at: p => R([-0.06 + wave(p) * 0.17, 0.08 + wave(p, 0.25) * 0.17, 0.44], { grip: right(0.4), more: { twist: wave(p) * 6 } }) },
  cast_heal: { seconds: 2.6, at: keys([[0, both([0.03, -0.18, 0.2], { grip: [0.2, 0.2], rolls: [-40, -40], more: { lean: 5, head: [16, 0, 0] } })], [0.5, both([0.24, -0.02, 0.42], { grip: [0.08, 0.08], rolls: [-100, -100], more: { lean: -3, head: [-4, 0, 0] } })], [0.7, both([0.25, 0, 0.42], { grip: [0.08, 0.08], rolls: [-100, -100], more: { lean: -4, head: [-5, 0, 0] } })], [1, both([0.03, -0.18, 0.2], { grip: [0.2, 0.2], rolls: [-40, -40], more: { lean: 5, head: [16, 0, 0] } })]]) },
  steer_left: { seconds: 1.6, once: true, at: p => ({ hands: gripping(Math.sin(p * Math.PI) * 84), grip: [0.9, 0.9], rolls: [-30, -30], more: { roll: Math.sin(p * Math.PI) * -6, head: [0, Math.sin(p * Math.PI) * 22, 0] } }) },
  steer_right: { seconds: 1.6, once: true, at: p => ({ hands: gripping(Math.sin(p * Math.PI) * -84), grip: [0.9, 0.9], rolls: [-30, -30], more: { roll: Math.sin(p * Math.PI) * 6, head: [0, Math.sin(p * Math.PI) * -22, 0] } }) },
  // A flat hand on the middle of the wheel, twice
  honk: { seconds: 0.9, once: true, hit: 0.2, at: p => R([-0.03, -0.14, 0.4 + Math.max(0, wave(p * 2, -0.02)) * 0.055], { grip: right(0.1), palms: right(-55), rolls: right(40), mood: 'angry', more: { lean: 5, head: [-4, 0, 0] } }) },
  // With both feet on the brake
  steer: { seconds: 3, at: p => ({ hands: [[-0.16 + Math.abs(wave(p)) * 0.02, -0.14 - wave(p) * 0.1, 0.44], [0.16 - Math.abs(wave(p)) * 0.02, -0.14 + wave(p) * 0.1, 0.44]], grip: [0.9, 0.9], more: { roll: wave(p) * 4 } }) },
  reins: { seconds: 1, at: p => both([0.07, -0.31 + wave(p) * 0.02, 0.36], { grip: [0.95, 0.95] }) },
}
for (const name of ['swing_1h', 'stab']) ACTIONS[`${name.replace('_1h', '')}_left`] = otherwise(ACTIONS[name])
// Lay an action over a stance
// Hands go from one place to another round the shoulder, by the front, as arms do
const reached = (a, b, t, i) => {
  const from = [i ? 0.178 : -0.178, 0, 0], [p, q] = [sub(a, from), sub(b, from)], [l0, l1] = [Math.hypot(...p), Math.hypot(...q)], [u, v] = [unit(p), unit(q)]
  const way = unit(add(u.map((n, j) => mix(n, v[j], t)), [0, 0, 4 * t * (1 - t) * Math.max(0, 0.3 - dot(u, v)) * 0.7]))
  return add(from, times(way, mix(l0, l1, t)))
}
export const faded = (a, b, t) => ({ ...between(a, b, t), hands: b.hands.map((hand, i) => reached(a.hands[i], hand, t, i)) })
// How long a change takes at least, in seconds, by how far there is to go
export const farness = (a, b) => Math.max(...b.hands.map((hand, i) => Math.hypot(...sub(hand, a.hands[i])) * 0.36), Math.hypot(...sub(b.hips, a.hips)) * 0.5, Math.hypot(...sub(b.pelvis, a.pelvis)) / 260, Math.abs(b.seat - a.seat) * 0.45)
export const layered = (stance, action, weight = 1) => {
  const { more = {}, mood, speech, ...own } = action, out = { ...stance }
  for (const [key, value] of Object.entries(own)) {
    const was = stance[key]
    if (key === 'hands') out.hands = value.map((v, i) => (v ? reached(was[i], v, weight, i) : was[i]))
    else out[key] = was === undefined || was === null ? value : Array.isArray(value) ? value.map((v, i) => (v === null ? was[i] : between(was[i], v, weight))) : mix(was, value, weight)
  }
  for (const [key, value] of Object.entries(more)) out[key] = Array.isArray(value) ? value.map((v, i) => (out[key]?.[i] ?? 0) + v * weight) : (out[key] ?? 0) + value * weight
  return out
}

// ---- Faces. brow lifts, frown pulls the brows together, or apart below 0, smile lifts the corners of the mouth. lids and
// mouth are shapes from visage.js for as long as the mood lasts
export const MOODS = {
  calm: {}, happy: { smile: 0.8, brow: 0.2 }, joyful: { smile: 1, brow: 0.5, jaw: 0.35, lids: 'closed_happy', mouth: 'grin' }, sad: { smile: -0.9, frown: -0.9, brow: 0.3, lids: 'downturned' }, angry: { smile: -0.6, frown: 1, brow: -0.7, lids: 'narrow' }, furious: { smile: -0.4, frown: 1.2, brow: -0.8, jaw: 0.3, lids: 'narrow', mouth: 'teeth' },
  afraid: { smile: -0.5, frown: -1, brow: 0.9, jaw: 0.25, lids: 'wide', mouth: 'teeth' }, surprised: { brow: 1.2, jaw: 0.6, lids: 'wide', mouth: 'say_oh' }, disgusted: { snarl: 0.72, smile: -0.55, frown: 0.6, brow: -0.2, lids: 'narrow' }, smug: { smile: 0.5, brow: 0.4, lids: 'hooded', mouth: 'smirk' }, tired: { smile: -0.2, frown: -0.3, brow: -0.2, lids: 'tired' }, pained: { smile: -0.4, frown: 0.8, jaw: 0.15, lids: 'squeezed', mouth: 'teeth' }, focused: { frown: 0.6, brow: -0.4, lids: 'narrow' },
}

// ---- Looking. Which way a point is from where someone stands, and the head and eyes turned to it. The eyes take what is left over
export function bearing(rig, stance, point) {
  const b = bones(rig, stance), m = measure(rig), [x, y, z] = back(b.chest.axes, sub(point, on(b.head, [0, 0.117 * m.head, 0.05 * m.head]))), yaw = Math.atan2(x, z) * deg, pitch = -Math.atan2(y, Math.hypot(x, z)) * deg
  // At the rear, chest oscillation must not switch shoulders every stride.
  const side = Math.abs(yaw) > 140 ? (point[0] < 0 ? -1 : 1) : Math.sign(yaw)
  return [side * Math.min(Math.abs(yaw), 145), clamp(pitch, -50, 50)]
}
export const looking = (rig, stance, [yaw, pitch], weight = 1) => {
  const chest = Math.sign(yaw) * clamp(Math.abs(yaw) - 78, 0, 48)
  const twist = clamp(stance.twist + chest * weight, -68, 68)
  const neck = yaw - chest
  const bent = stance.lean + measure(rig).stoop, turn = clamp(neck * 0.78, -70, 70), nod = clamp(pitch * 0.7, -35, 35)
  return { ...stance, twist, head: [mix(stance.head[0], nod + bent * 0.65, weight), mix(stance.head[1], turn + twist * 0.6, weight), stance.head[2]], eyes: [(neck - turn) * weight, (pitch - nod) * weight] }
}
