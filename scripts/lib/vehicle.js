// How everything on wheels moves. Runs in any JS host.
// All vehicles share one base: axles that each follow the ground, a body on springs above them, and whatever hinges on that
// body. A rig says where those are, and a stance what they do at a moment. Sides come as on a person, right first and at -x
import { add, axes, back, clamp, ease, inside, mix, on, sub, through, times, unit, wave } from './bones.js'

const SIDES = ['r', 'l'], deg = 180 / Math.PI
// rig is { axles: [{ z, half, r, steer, on }], centre, hinges: { name: { at, axis, open, on } }, wheel, hitch, pipes, seats,
// mounts, mass }. half is from the middle to a wheel, and on is trailer for what rides behind a hitch
export const REST = { spin: 0, steer: 0, hitch: 0, ground: [], lean: [0, 0], sink: 0, open: {}, lights: [], puff: 0, drift: 1 }

const heights = (stance, i) => stance.ground[i] ?? [0, 0]
// A body that follows its axles: how high it is at a point, and how it tips
const borne = (list, z0) => {
  const far = list[0].z - list.at(-1).z, [front, rear] = [list[0], list.at(-1)], pitch = far ? -Math.atan2(front.h - rear.h, far) * deg : 0
  return { h: far ? mix(rear.h, front.h, (z0 - rear.z) / far) : front.h, pitch, roll: list.reduce((sum, a) => sum + a.roll, 0) / list.length }
}
export function bones(rig, given) {
  const s = { ...REST, ...given }, out = {}, all = rig.axles.map((a, i) => {
    const [r, l] = heights(s, i)
    return { ...a, i, h: (r + l) / 2, roll: Math.atan2(l - r, a.half * 2) * deg }
  }), own = all.filter(a => a.on !== 'trailer'), far = all.filter(a => a.on === 'trailer'), [pitch, roll] = s.lean
  const base = borne(own, 0), spot = [0, rig.centre, 0]
  out.body = { at: [0, rig.centre + base.h - s.sink, 0], axes: axes(base.pitch + pitch, 0, base.roll * 0.75 + roll) }
  const heading = axes(0, s.hitch), pin = rig.hitch
  if (pin) {
    const at = on(out.body, sub(pin, spot)), rear = far.reduce((sum, a) => sum + a.z / far.length, 0), low = far.reduce((sum, a) => sum + a.h / far.length, 0)
    out.trailer = { at, axes: inside(heading, axes(-Math.atan2(at[1] - pin[1] - low + s.sink * 0.4, pin[2] - rear) * deg, 0, far.reduce((sum, a) => sum + a.roll / far.length, 0) * 0.8 + roll * 0.5)) }
  }
  for (const { i, z, half, r, steer = 0, h, roll: tip, on: behind } of all) {
    const line = behind ? { at: add([pin[0], 0, pin[2]], through(heading, [0, r + h, z - pin[2]])), axes: inside(heading, axes(0, 0, tip)) } : { at: [0, r + h, z], axes: axes(0, 0, tip) }
    out[`axle_${i}`] = line
    for (const [k, n] of SIDES.entries()) out[`wheel_${i}${n}`] = { at: on(line, [k ? half : -half, 0, 0]), axes: inside(line.axes, axes((s.spin * rig.axles[0].r) / r, s.steer * steer)) }
  }
  const carrier = name => ({ bone: out[name === 'trailer' ? 'trailer' : 'body'], from: name === 'trailer' ? pin : spot })
  for (const [name, { at, axis = 'yaw', open, on: whose }] of Object.entries(rig.hinges ?? {})) {
    const { bone, from } = carrier(whose), a = (s.open[name] ?? 0) * open
    out[name] = { at: on(bone, sub(at, from)), axes: inside(bone.axes, axis === 'pitch' ? axes(a) : axes(0, a)) }
  }
  // It turns about its column, and more than the road wheels do
  if (rig.wheel) out.steering = { at: on(out.body, sub(rig.wheel.at, spot)), axes: inside(out.body.axes, inside(axes(rig.wheel.tilt), axes(0, 0, s.steer * -3))) }
  for (const [j, pipe] of (rig.pipes ?? []).entries()) for (const i of Array(PUFFS).keys()) {
    const p = (s.puff + i / PUFFS + j * 0.11) % 1, up = pipe[3] ?? 0, big = s.live ? Math.max(0.02, Math.sin(Math.PI * p ** 0.6)) : 1
    const way = up ? [wave(p, i * 0.3) * 0.05, p * 0.9, -p * 0.5 * s.drift] : [wave(p, i * 0.3) * 0.07, p * 0.26, -p * 0.75 * s.drift]
    out[`puff_${j}${i}`] = { at: add(on(out.body, sub(pipe.slice(0, 3), spot)), s.live ? way : [0, 0, 0]), axes: (s.live ? axes(0, i * 67 + p * 50) : axes()).map(v => times(v, big)) }
  }
  return out
}
export const PUFFS = 5

// ---- What it does as a whole. A turn of the front wheel covers the same ground at any size, so drive is given in turns
const turning = (turns, more = {}) => p => ({ ...REST, live: 1, spin: p * 360 * turns, puff: (p * 2) % 1, drift: 1 + Math.abs(turns) * 0.35, lean: [wave(p * 2) * 0.12, wave(p * 3, 0.2) * 0.14], sink: wave(p * 4) * 0.002, ...more })
const pace = turns => ({ seconds: 2, speed: (2 * Math.PI * turns) / 2, at: turning(turns) })
const BLINK = p => (p * 3) % 1 < 0.5, lit = (p, ...names) => (BLINK(p) ? names : [])
export const MOVES = {
  // Switched off
  park: { seconds: 6, at: () => ({ ...REST, live: 0 }) },
  idle: { seconds: 2, at: p => ({ ...REST, live: 1, puff: p, drift: 0.5, lean: [wave(p * 14) * 0.04, wave(p * 11) * 0.07], lights: ['head'] }) },
  drive: pace(4), crawl: pace(1), cruise: pace(7),
  reverse: { seconds: 2, speed: -Math.PI, at: turning(-1, { lights: ['reverse'] }) },
  turn_left: { seconds: 2, speed: Math.PI * 3, at: p => turning(3, { steer: 22, lean: [0, -2.2], lights: lit(p, 'left') })(p) },
  turn_right: { seconds: 2, speed: Math.PI * 3, at: p => turning(3, { steer: -22, lean: [0, 2.2], lights: lit(p, 'right') })(p) },
  // Off the road, each axle on its own ground
  rough: { seconds: 2, speed: Math.PI * 2, at: (p, rig) => turning(2, { ground: rig.axles.map((a, i) => [0, 1].map(k => Math.max(0, wave(p * 2, a.z * 0.17 + k * 0.4)) * a.r * 0.36 + wave(p * 5, i * 0.3 + k * 0.2) * a.r * 0.04)), lean: [wave(p * 2, 0.1) * 1.6, wave(p * 2, 0.35) * 2] })(p) },
  brake: { seconds: 1.4, once: true, at: p => {
    const t = Math.sin(Math.min(1, p * 1.5) * Math.PI) * (1 - p * 0.4) + (p > 0.66 ? Math.sin((p - 0.66) * 18) * (1 - p) * -0.5 : 0)
    return { ...REST, live: 1, spin: 360 * (1 - (1 - Math.min(1, p * 1.6)) ** 2), lean: [t * 3.4, 0], lights: ['brake'], puff: p }
  } },
  set_off: { seconds: 1.4, once: true, at: p => ({ ...REST, live: 1, spin: 540 * p * p, lean: [Math.sin(p * Math.PI) * -2.8, 0], puff: (p * 2) % 1, drift: 1.4 }) },
}

// ---- What one part of it does, on top of any move. What it leaves stays so until something else is asked of it
const all = rig => Object.keys(rig.hinges ?? {}), boots = rig => all(rig).filter(n => n.startsWith('boot')), doors = rig => all(rig).filter(n => n.startsWith('door'))
const to = (names, v) => Object.fromEntries(names.map(n => [n, v]))
// Eager at first, and a small bounce where it stops
const swung = p => (p < 0.8 ? ease(p / 0.8) * 1.04 : 1.04 - 0.04 * ease((p - 0.8) / 0.2)), shut = p => 1 - Math.min(1, p / 0.86) ** 2 * (3 - 2 * Math.min(1, p / 0.86))
const opens = (which, seconds) => ({ seconds, once: true, at: (p, rig) => ({ open: to(which(rig), swung(p)) }), leaves: rig => ({ open: to(which(rig), 1) }) })
const closes = (which, seconds) => ({ seconds, once: true, at: (p, rig) => ({ open: to(which(rig), shut(p)), ...(p > 0.8 && { lean: [Math.sin((p - 0.8) * 31) * 0.35, 0] }) }), leaves: rig => ({ open: to(which(rig), 0) }) })
const driver = rig => [rig.seats?.driver?.door].filter(Boolean)
export const ACTIONS = {
  open_boot: opens(boots, 1.3), close_boot: closes(boots, 0.9), open_doors: opens(doors, 1.1), close_doors: closes(doors, 0.8), open_driver: opens(driver, 0.9), close_driver: closes(driver, 0.7),
  steer_left: { seconds: 1.6, once: true, at: p => ({ steer: Math.sin(p * Math.PI) * 28, lean: [0, Math.sin(p * Math.PI) * -1] }) },
  steer_right: { seconds: 1.6, once: true, at: p => ({ steer: Math.sin(p * Math.PI) * -28, lean: [0, Math.sin(p * Math.PI)] }) },
  indicate_left: { seconds: 2, at: p => ({ lights: lit(p, 'left') }) }, indicate_right: { seconds: 2, at: p => ({ lights: lit(p, 'right') }) }, hazards: { seconds: 2, at: p => ({ lights: lit(p, 'left', 'right') }) },
  headlights: { seconds: 2, at: () => ({ lights: ['head', 'tail', 'beam'] }) }, flash: { seconds: 0.9, once: true, at: p => ({ lights: (p * 2) % 1 < 0.5 ? ['head', 'beam'] : [] }) },
  // Twice, with a nod of the body
  honk: { seconds: 0.9, once: true, at: p => ({ lights: (p * 2) % 1 < 0.6 ? ['horn'] : [], lean: [Math.abs(wave(p)) * 0.3, 0] }) },
}
// An action, or what is asked of it for good, on a stance. Leaning adds up, and everything else goes there by weight
export const layered = (stance, { open, lights, lean, sink, ground, ...own }, weight = 1) => ({
  ...stance, ...Object.fromEntries(Object.entries(own).map(([k, v]) => [k, typeof v === 'number' ? mix(stance[k] ?? 0, v, weight) : v])),
  ...(open && { open: { ...stance.open, ...Object.fromEntries(Object.entries(open).map(([k, v]) => [k, mix(stance.open[k] ?? 0, v, weight)])) } }), ...(lights && { lights: [...new Set([...stance.lights, ...lights])] }),
  ...(lean && { lean: stance.lean.map((v, i) => v + lean[i] * weight) }), ...(sink && { sink: stance.sink + sink * weight }), ...(ground && { ground: ground.map((pair, i) => pair.map((v, k) => v * weight + (stance.ground[i]?.[k] ?? 0))) }),
})

// ---- Carrying. A seat or a mount is a point on the body, or on the trailer, that goes wherever that goes
const START = new WeakMap()
const rest = rig => START.get(rig) ?? START.set(rig, bones(rig, REST)).get(rig)
export const placeOf = (rig, name) => rig.seats?.[name] ?? rig.mounts?.[name]
export function carry(rig, stance, name) {
  const spot = placeOf(rig, name), bone = spot.on === 'trailer' ? 'trailer' : 'body', from = rest(rig)[bone], now = bones(rig, stance)[bone]
  return { at: on(now, back(from.axes, sub(spot.at, from.at))), axes: now.axes }
}
export const settled = (triangles, { at, axes: m }) => triangles.map(t => ({ ...t, p: t.p.map(v => add(at, through(m, v))), n: t.n.map(n => unit(through(m, n))) }))
// How it leans and sinks under what it carries, given as [name of the seat or mount, kilograms]
export function loaded(rig, list) {
  const own = rig.axles.filter(a => a.on !== 'trailer'), front = own[0].z, rear = own.at(-1).z, long = front - rear, mid = (front + rear) / 2, k = 1 / rig.mass
  const sum = list.reduce((s, [name, kilos]) => {
    const { at: [x, , z], on: whose } = placeOf(rig, name), share = kilos * (whose ? 0.35 : 1)
    return [s[0] + share, s[1] + share * (whose ? rig.hitch[0] : x), s[2] + share * ((whose ? rig.hitch[2] : z) - mid)]
  }, [0, 0, 0])
  return { sink: clamp(sum[0] * k * 0.22, 0, 0.09), lean: [clamp((sum[2] / long) * k * 14, -4, 4), clamp((-sum[1] / own[0].half) * k * -9, -4, 4)] }
}
// The height of the land under each wheel, for a vehicle at a point with its heading in degrees. high is a function of x and z
export function groundUnder(rig, [x0, , z0], heading, high) {
  const [c, n] = [Math.cos(heading / deg), Math.sin(heading / deg)]
  return rig.axles.map(({ z, half }) => [-half, half].map(x => high(x0 + x * c + z * n, z0 - x * n + z * c)))
}
// How far open a door is while someone gets in. Getting out is the same backwards
export const doorAt = p => (p < 0.14 ? 0 : p < 0.34 ? ease((p - 0.14) / 0.2) : p < 0.84 ? 1 : p < 0.97 ? 1 - ease((p - 0.84) / 0.13) : 0)
export const MOTION = { far: rig => rig.axles[0].r, rest: () => REST, bones, moves: MOVES, actions: ACTIONS }
