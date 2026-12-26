// Plays the skeletons of the world kit. Runs in any JS host.
// A vehicle has moves and actions too, and besides those it can be told { steer, open, load, ground, lights, hitch } for good.
// What someone does is made of layers, and every one changes without stopping the others: a move for the whole body (walk,
// sit, ride, swim), an action for part of it (wave, eat, swing_1h, cast_bolt), a mood on the face, a point to look at, and blinking.
// Nothing is stored frame by frame. A clip is asked for a moment, and posed carries the skin there
import { add, axes, back, between, clamp, ease, sub, through, times, unit } from './bones.js'
import { shoeStride, ACTIONS, BUILDS, MOODS, MOUNTS, MOVES, SPECIES, bearing, bind as bipedBind, bones as bipedBones, faded, farness, gripping, layered, looking, measure, mount as bipedMount } from './humanoid.js'
import { footing } from './footing.js'
import { CREATURES } from './creatures.js'
import * as wheeled from './vehicle.js'
import { PLAYED } from './instrument.js'
import { HINGED } from './opening.js'
import { BOOKS } from './book.js'
import { CHANNELS, LIDS, LIPS, faceDrivers, faceOffset } from './visage.js'
import { aiming } from './aim.js'
import { panelPlayers, displace } from './panels.js'
import { plateRest, platesAt, surfaceAnchor } from './tailor.js'
import { draped, hanging, settled as hung } from './cloth.js'
import { gridOf } from './skirt.js'

export { ACTIONS, BUILDS, MOODS, MOUNTS, SPECIES }
export const KINDS = { biped: { moves: MOVES, bones: bipedBones, far: rig => measure(rig).leg, actions: ACTIONS }, ...CREATURES, vehicle: wheeled.MOTION, hinged: HINGED, book: BOOKS, ...PLAYED }
const START = { biped: 'stand', beast: 'idle', bird: 'idle', fish: 'idle', machine: 'run', vehicle: 'park', guitar: 'rest', piano: 'rest', hinged: 'rest', book: 'stand' }
export const movesOf = rig => Object.keys(KINDS[rig.kind].moves)
export const actionsOf = rig => Object.keys(KINDS[rig.kind].actions ?? {})
// How fast a move carries someone forward so that the feet do not slide, in metres a second
export const speedOf = (rig, move) => {
  const kind=KINDS[rig.kind]
  const factor=rig.kind==='biped' && ['slow_walk','walk','jog','run','sprint','sneak','back'].includes(move) ? shoeStride(rig) : 1
  return (kind.moves[move].speed ?? 0)*kind.far(rig)*factor
}
const bindOf = rig => (rig.kind === 'biped' ? bipedBind(rig) : KINDS[rig.kind].bones(rig, KINDS[rig.kind].rest(rig)))
const held = new WeakMap()
export const restOf = bindOf
const start = rig => held.get(rig) ?? held.set(rig, bindOf(rig)).get(rig)

export const momentOf = (rig, name, seconds) => moment(KINDS[rig.kind].moves[name], seconds)
const moment = ({ seconds: long, once }, seconds) => (once ? clamp(seconds / long, 0, 1) : (((seconds / long) % 1) + 1) % 1)
const moveAt = (rig, name, seconds, how) => KINDS[rig.kind].moves[name].at(moment(KINDS[rig.kind].moves[name], seconds), rig, how)
// An action that plays once comes in and goes out softly
const weightOf = ({ seconds: long, once }, t) => (once ? ease(clamp(Math.min(t / 0.14, (long - t) / 0.2), 0, 1)) : 1)
const turnTo = (rig, stance, turn, weight = 1) => {
  if (rig.kind === 'biped') return looking(rig, stance, turn, weight)
  if (!stance.neck) return stance
  return { ...stance, neck: [stance.neck[0] + clamp(turn[1], -30, 40) * 0.6 * weight, stance.neck[1] * (1 - weight) + clamp(turn[0], -80, 80) * weight] }
}
const toward = (rig, stance, point) => {
  if (rig.kind === 'biped') return bearing(rig, stance, point)
  const b = KINDS[rig.kind].bones(rig, stance), { at } = b.head ?? b.front ?? Object.values(b)[0], d = sub(point, at)
  return [Math.atan2(d[0], d[2]) * 57.3, -Math.atan2(d[1], Math.hypot(d[0], d[2])) * 57.3]
}
// Running jumps ride the live stride. Feet are ground-relative, so lift them
// with the pelvis. The 0.54 s free flight follows gravity in metres.
const leapTime = 0.84
function leaping(rig, stance, seconds) {
  if (seconds < 0 || seconds >= leapTime) return stance
  const flight = clamp((seconds - 0.12) / 0.54, 0, 1)
  const lift = 4.905 * 0.54 ** 2 * flight * (1 - flight) / measure(rig).leg
  const tuck = Math.sin(Math.PI * flight) ** 2
  const dip = seconds < 0.12 ? Math.sin(Math.PI * seconds / 0.12) ** 2 :
    seconds > 0.66 ? Math.sin(Math.PI * (seconds - 0.66) / 0.18) ** 2 : 0
  return {
    ...stance,
    hips: add(stance.hips, [0, lift - 0.095 * dip, 0]),
    feet: stance.feet.map(([x, y, z]) => [x, y + lift + tuck * 0.13, z]),
    lean: stance.lean + dip * 9 - tuck * 6,
    flow: stance.flow + 12 * tuck,
  }
}
// Moods and speech on a stance
const feeling = (stance, felt) => ({ ...stance, ...Object.fromEntries(CHANNELS.map((k, i) => [k, stance[k] + felt[i]])) })
const feltBy = mood => {
  const { lids, mouth, ...own } = MOODS[mood], all = { ...LIDS[lids], ...LIPS[mouth], ...own }
  return CHANNELS.map(k => all[k] ?? 0)
}
const SPEECH = ['say_m', 'say_a', 'say_t', 'say_oo', 'say_l', 'say_ee', 'say_fv', 'say_ah', 'say_s', 'say_th', 'say_oh', 'say_r', 'say_sh', 'say_i', 'say_m', 'say_ah', 'say_ch']
const spoken = seconds => (seconds % 4 < 3.1 ? LIPS[SPEECH[Math.floor(seconds * 8) % SPEECH.length]] : {})
const said = seconds => {
  const k = ease((seconds * 8) % 1), now = spoken(seconds), next = spoken(seconds + 0.125)
  return CHANNELS.map(c => (now[c] ?? 0) * (1 - k) + (next[c] ?? 0) * k)
}
// How far the lids are down in a blink, from 0 to 1. Every third one comes twice
export const blinks = (seconds, seed = 0) => {
  const t = (seconds + seed * 1.37) % 11.1, k = t % 3.7 < 0.2 ? (t % 3.7) / 0.2 : t > 0.3 && t < 0.5 ? (t - 0.3) / 0.2 : 0
  return Math.min(1, Math.sin(k * Math.PI) * 1.5)
}
const winked = (stance, shut) => (shut ? { ...stance, lid: stance.lid + (1 - stance.squint - stance.lid) * shut } : stance)

// Wind on hair and capes: how far it blows them back, and to the left, in degrees
const blown = (stance, [behind, side], t) => ({ ...stance, sway: [stance.sway[0] + behind * (0.75 + Math.sin(t * 2.3) * 0.15 + Math.sin(t * 5.1) * 0.1), stance.sway[1] + side * (0.75 + Math.sin(t * 1.9 + 1) * 0.15 + Math.sin(t * 4.3) * 0.1)] })
// How someone stands with what they have in their hands, under anything else they do. Only an action that takes both hands joins them
const armed = (rig, stance, ready, p, clip, move, elapsed) => {
  const motion = ready === 'carry_staff' ? { name: move, phase: moment(MOVES[move], elapsed) } : undefined
  const under = layered(stance, ACTIONS[ready].at(p, rig, motion))
  return clip ? { ...under, join: stance.join } : under
}
// How far up a point is for someone who aims at it. They see it from a chest that leans, but a gun does not lean with it
const rise = (rig, stance, pitch) => -pitch - stance.lean - measure(rig).stoop
// What shoots is brought up last, as it goes where the whole body has come to
const aimed = (rig, stance, clip, p, point, weight = 1) => {
  if (!clip?.aims || !rig.aims) return stance
  const up = aiming(rig, stance, { pitch: point, kick: clip.kick?.(p) ?? 0 })
  return weight < 1 ? faded(stance, up, weight) : up
}
// What a vehicle has been told. load is a list of [seat or mount, kilograms], or a { lean, sink } of its own
const told = (rig, { load, ...rest }) => ({ ...Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined)), ...(Array.isArray(load) ? wheeled.loaded(rig, load) : load) })
// Everything about a moment in one go, for when nothing needs to fade: { move, action, ready, mood, look, wind, seconds, seed }
export function moodAt(rig, { move = START[rig.kind], action, ready, jumpSeconds, mood = 'calm', look, wind, seconds = 0, seed = 0, every, blink = true, how, wheel, steer, open, load, ground, lights, hitch, spin } = {}) {
  const t = every ? seconds % every : seconds
  let stance = moveAt(rig, move, t, how)
  if (rig.kind === 'vehicle') {
    const clip = action && wheeled.ACTIONS[action]
    if (clip) stance = wheeled.layered(stance, clip.at(moment(clip, t), rig), clip.leaves ? 1 : weightOf(clip, t))
    return { stance: wheeled.layered(stance, told(rig, { steer, open, load, ground, lights, hitch, spin })) }
  }
  if (KINDS[rig.kind].layered) {
    const { actions, layered: lay } = KINDS[rig.kind], clip = actions[action]
    if (clip) stance = lay(stance, clip.at(moment(clip, t), rig), clip.leaves ? 1 : weightOf(clip, t))
    return { stance: open ? lay(stance, { open }) : stance }
  }
  if (rig.kind !== 'biped') return { stance: look ? turnTo(rig, stance, toward(rig, stance, look)) : stance }
  if (jumpSeconds != null) stance = leaping(rig, stance, jumpSeconds)
  if (wheel !== undefined) stance = { ...stance, hands: gripping(wheel) }
  const clip = action && ACTIONS[action], layer = clip?.at(moment(clip, t), rig)
  const set = ready && moment(ACTIONS[ready], t), up = look && (ready || clip?.aims) ? rise(rig, stance, toward(rig, stance, look)[1]) : 0
  if (ready) stance = aimed(rig, armed(rig, stance, ready, set, clip, move, t), clip ? null : ACTIONS[ready], set, up)
  if (layer) {
    const weight = weightOf(clip, t)
    stance = aimed(rig, layered(stance, layer, weight), clip, moment(clip, t), up, ready && ACTIONS[ready].aims ? 1 : weight)
  }
  if (look) stance = turnTo(rig, stance, toward(rig, stance, look))
  const feels = layer?.mood && weightOf(clip, t) > 0.5 ? layer.mood : mood, speech = layer?.speech
  stance = feeling(stance, feltBy(feels))
  if (speech) stance = feeling(stance, said(seconds))
  if (blink && seconds > 0) stance = winked(stance, blinks(seconds, seed))
  if (wind) stance = blown(stance, wind, seconds)
  return { stance, ...(rig.cloth && { air: airOf(wind, speedOf(rig, move)) }) }
}

// ---- Cloth that hangs. rig.cloth is how it was cut, and inTheWay says what it lies on
export const inTheWay = (rig, stance) => {
  const m = measure(rig), bones = bonesAt(rig, stance), { at } = bones.hips
  return { bones, ...(stance.seat > 0.05 && { seat: { high: m.saddle, front: at[2] - 0.3 + 0.55 * Math.min(1, stance.seat), back: at[2] - 0.5, wide: 0.22 } }) }
}
// Wind is told in degrees for hair, and the cloth feels it as metres a second
const airOf = ([behind, side] = [0, 0], speed = 0) => [-side * 0.09, 0, -behind * 0.09 - speed * 0.8]
const rests = new WeakMap()
// For a moment on its own it comes to rest in that stance
export const resting = (rig, stance, air) => {
  const kept = rests.get(rig) ?? rests.set(rig, new WeakMap()).get(rig)
  return kept.get(stance) ?? kept.set(stance, hung(gridOf(rig.cloth), { bones: start(rig) }, inTheWay(rig, stance), air).points).get(stance)
}

// Keeps someone going from frame to frame. Whatever changes, the body goes there smoothly from where it is
// ready is how someone stands whenever they do nothing else, such as guard or aim
export function player(rig, { move = START[rig.kind], ready = null, mood = 'calm', seed = 0, terrain, load = rig.load, dynamics = true, adjustStance } = {}) {
  const support = dynamics && rig.kind === 'biped' && footing(rig, terrain, load)
  let now = 0, going = { name: move, from: 0 }, doing = null, last = null, fade = null, face = mood, felt = feltBy(mood), point = null, turn = [0, 0], cared = 0, loud = CHANNELS.map(() => 0), spun = 0
  // Hair and capes swing like a weight on a string, and trail whatever the head does
  let takeoff = null
  const sheets = rig.panels?.length || (rig.cloth && rig.clothTools?.length)
    ? panelPlayers(rig,start(rig)) : null
  let swing = [0, 0], pace = [0, 0], was = null, drift = [0, 0, 0], air = null, net = null
  const trail = (stance, dt) => {
    const { head } = bonesAt(rig, stance), spot = add(head.at, through(head.axes, [0, 0.1, -0.1])), speed = was ? times(sub(spot, was), 1 / dt) : [0, 0, 0]
    speed[2] += speedOf(rig, going.name)
    const pull = was ? back(head.axes, times(sub(speed, drift), 1 / dt)).map(v => clamp(v, -14, 14)) : [0, 0, 0], force = [pull[2] * 85, -pull[0] * 85]
    was = spot
    drift = speed
    const parts = Math.ceil(dt * 90)
    for (const _ of Array(parts).keys()) for (const i of [0, 1]) {
      pace[i] += (force[i] - swing[i] * 46 - pace[i] * 5.5) * (dt / parts)
      swing[i] = clamp(swing[i] + pace[i] * (dt / parts), -48, 48)
    }
    const s = { ...stance, sway: [stance.sway[0] * 0.4 + swing[0], stance.sway[1] * 0.4 + swing[1]] }
    return air ? blown(s, air, now) : s
  }
  // What a vehicle was last told, and how far it has got with it
  let asked = {}, kept = KINDS[rig.kind].starts?.(rig) ?? {}
  const clips = KINDS[rig.kind].actions ?? ACTIONS, lay = rig.kind === 'vehicle' ? wheeled.layered : KINDS[rig.kind].layered
  const change = (seconds, upper = false) => {
    fade = last && { from: last, at: now, long: seconds, upper: upper && rig.kind === 'biped' && !!speedOf(rig, going.name) }
  }
  const me = {
    // Go on with another move. Walking, jogging and running keep step with each other
    move(name, seconds = 0.3) {
      if (name === going.name && !KINDS[rig.kind].moves[name].once) return me
      const { moves } = KINDS[rig.kind], share = moves[going.name].speed && moves[name].speed ? moment(moves[going.name], now - going.from) : 0
      change(seconds)
      going = { name, from: now - share * moves[name].seconds }
      return me
    },
    // Do something on top of it. What plays once stops by itself, and the rest goes on until stop or the next one
    play(name, seconds = 0.2) {
      change(seconds, true)
      doing = name ? { name, from: now } : null
      return me
    },
    stop: (seconds = 0.25) => me.play(null, seconds),
    // Stand ready with what is in the hands, by the name of an action, or null
    ready(name, seconds = 0.25) {
      change(seconds, true)
      ready = name
      return me
    },
    feel(name) {
      face = name
      return me
    },
    // Wind as [back, left] in degrees, or null
    wind(blow) {
      air = blow
      return me
    },
    // Tell a vehicle to { steer, open, load, ground, lights, hitch }, and it goes there and stays
    tell(wants) {
      asked = { ...asked, ...told(rig, wants), open: { ...asked.open, ...wants.open } }
      return me
    },
    // A point to keep looking at, from where they stand, or null
    look(at) {
      point = at
      return me
    },
    // Independent of the hand action. Repeated input cannot restart a jump in flight.
    jump() {
      if (rig.kind === 'biped' && takeoff == null && ['slow_walk', 'walk', 'jog', 'run', 'sprint'].includes(going.name)) takeoff = now
      return me
    },
    get moving() { return going.name },
    get action() { return doing?.name ?? null },
    // The share of an action that has passed, to know when it lands. ACTIONS[name].hit says when that is
    get progress() { return doing ? clamp((now - doing.from) / clips[doing.name].seconds, 0, 1) : 0 },
    step(dt, root) {
      now += dt
      const own = KINDS[rig.kind].moves[going.name]
      if (own.once && now - going.from > own.seconds) {
        const next = { sit_down: 'sit', lie_down: rig.kind === 'beast' ? 'lie_idle' : 'lie', get_in: 'drive', get_up: START[rig.kind], brake: 'idle', set_off: 'drive', rise: START[rig.kind], collapse: 'prone' }[going.name] ?? START[rig.kind]
        me.move(rig.kind === 'beast' && going.name === 'sit_down' ? 'sit_idle' : next)
      }
      if (doing && clips[doing.name].once && now - doing.from > clips[doing.name].seconds) {
        const left = clips[doing.name].leaves?.(rig, last)
        if (left) {
          me.tell(left)
          kept = { ...kept, open: { ...kept.open, ...left.open } }
        }
        me.stop()
      }
      const base = moveAt(rig, going.name, now - going.from)
      let stance = base, layer
      const clip = doing && clips[doing.name], set = ready && moment(clips[ready], now), up = cared > 0.01 && (ready || clip?.aims) ? rise(rig, stance, turn[1]) * cared : 0
      if (ready) stance = aimed(rig, armed(rig, stance, ready, set, clip, going.name, now - going.from), clip ? null : clips[ready], set, up)
      if (clip) {
        const p = moment(clip, now - doing.from)
        layer = clip.at(p, rig)
        if (!lay) stance = aimed(rig, layered(stance, layer), clip, p, up)
      }
      if (lay) {
        const { lights, ...rest } = asked, nil = v => (typeof v === 'number' ? 0 : Array.isArray(v) ? v.map(nil) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, nil(x)]))), soon = 1 - Math.exp(-dt * 4)
        kept = Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, between(Object.keys(kept[k] ?? {}).length || typeof kept[k] === 'number' ? { ...nil({ v }), v: kept[k] }.v : nil(v), v, soon)]))
        stance = lay(stance, { ...kept, lights: lights ?? [] })
        if (layer) stance = lay(stance, layer)
      }
      // A whole turn goes on from where it is, and never spins back
      if (stance.pelvis) {
        const [pitch, yaw, roll] = stance.pelvis
        spun = yaw + Math.round((spun - yaw) / 360) * 360
        stance = { ...stance, pelvis: [pitch, spun, roll] }
      }
      if (fade) {
        const human = rig.kind === 'biped'
        if (human) fade.long = Math.max(fade.long, fade.least ??= farness(fade.from, stance))
        const t = clamp((now - fade.at) / fade.long, 0, 1)
        // Keep contact and swing timing live during weapon transitions.
        const live = stance
        stance = (human ? faded : between)(fade.from, stance, ease(t))
        if (fade.upper) {
          for (const key of ['hips', 'pelvis', 'feet', 'tilt', 'toes', 'knees', 'loose']) stance[key] = live[key]
        }
        if (t === 1) fade = null
      }
      last = stance
      if (takeoff != null) {
        stance = leaping(rig, stance, now - takeoff)
        if (now - takeoff >= leapTime) takeoff = null
      }
      // Eyes, head and mood follow at their own pace
      const soon = 1 - Math.exp(-dt * 7), goal = point ? toward(rig, stance, point) : [0, 0]
      turn = turn.map((v, i) => v + (goal[i] - v) * soon)
      cared += ((point ? 1 : 0) - cared) * soon
      if (cared > 0.01) stance = turnTo(rig, stance, turn, cared)
      if (rig.kind !== 'biped') return { stance, speed: speedOf(rig, going.name) }
      if (support) {
        const gait = ['slow_walk', 'walk', 'jog', 'run', 'sprint', 'sneak', 'back'].includes(going.name)
        stance = support(stance, base, gait ? going.name : null, dt, speedOf(rig, going.name), root, doing?.name)
      }
      const feels = layer?.mood ?? face, want = feltBy(feels)
      felt = felt.map((v, i) => v + (want[i] - v) * soon)
      const talk = layer?.speech && said(now)
      loud = loud.map((v, i) => v + ((talk?.[i] ?? 0) - v) * Math.min(1, dt * 24))
      stance = winked(feeling(feeling(stance, felt), loud), blinks(now, seed))
      // Allow external contact solvers to pose the skeleton before cloth.
      if (adjustStance) stance = adjustStance(stance, now)
      if (dt > 0) stance = trail(stance, Math.min(dt, 0.1))
      const speed = speedOf(rig, going.name)
      if (!rig.cloth && !sheets) return { stance, speed }
      const spot = inTheWay(rig, stance), wind = airOf(air ?? undefined, speed)
      if (rig.cloth) net = net ? net.step(spot, Math.min(dt, 0.1), { wind }) : hung(gridOf(rig.cloth), { bones: start(rig) }, spot, wind)
      const panels = sheets?.(spot.bones, Math.min(dt,.1), wind, net)
      return { stance, speed, cloth: net?.points, panels }
    },
  }
  return me
}

// Carry triangles from one set of bones to another. What has no bone stays put
export function carried(triangles, from, to, stance) {
  const drivers = stance && from.eye_l && from.eye_r ? faceDrivers(stance) : null
  const active = drivers && drivers.some(Boolean)
  // Eye pivot separation in the bind pose scales with the head, not body height.
  const scale = active ? Math.hypot(...sub(from.eye_l.at, from.eye_r.at)) / 0.0644 : 1
  const moves = Object.fromEntries(Object.entries(from).map(([name, { at, axes: m }]) => {
    const now = to[name], turn = [0, 1, 2].map(k => add(add(times(now.axes[0], m[0][k]), times(now.axes[1], m[1][k])), times(now.axes[2], m[2][k])))
    return [name, { turn, at: sub(now.at, through(turn, at)) }]
  }))
  const put = (v, held, at) => {
    let x = 0, y = 0, z = 0
    for (const [name, share] of held) {
      const { turn: [a, b, c], at: o } = moves[name]
      x += (a[0] * v[0] + b[0] * v[1] + c[0] * v[2] + (at ? o[0] : 0)) * share
      y += (a[1] * v[0] + b[1] * v[1] + c[1] * v[2] + (at ? o[1] : 0)) * share
      z += (a[2] * v[0] + b[2] * v[1] + c[2] * v[2] + (at ? o[2] : 0)) * share
    }
    return [x, y, z]
  }
  return triangles.map(t => {
    if (!t.weights && !t.bone) return t
    const whole = t.weights ? null : [[t.bone, 1]]
    const p = t.p.map((v, i) => put(v, whole ?? t.weights[i], true))
    if (active && t.corrective) for (const [i, code] of t.corrective.entries()) {
      if (drivers[code >>> 24]) p[i] = add(p[i], times(through(to.head.axes, faceOffset(code, drivers)), scale))
    }
    return { ...t, p, n: t.n.map((n, i) => unit(put(n, whole ?? t.weights[i], false))) }
  })
}
export const bonesAt = (rig, stance) => KINDS[rig.kind].bones(rig, stance)
// Lamps that are on wear the texture of their own name with _on, and a beam is only there while its lamp is
const lamped = (triangles, lights) => (lights ? triangles.filter(t => !t.lamp || !t.texture.startsWith('beam_') || lights.includes(t.lamp)).map(t => (t.lamp && lights.some(l => t.lamp.split(' ').includes(l)) && !t.texture.startsWith('beam_') ? { ...t, texture: `${t.texture}_on` } : t)) : triangles)
// The skin as build makes it, taken to a moment from moodAt or from a player
// A machine that stands still has put its fires out
// Armour from equipment.js has plates of its own, which ride on the skin. Skirts hang as a player left them, or come to rest
export const posed = (all, rig, { stance, cloth, air, panels }) => {
  const triangles = rig.cloth ? all.filter(t => !t.ids) : all, from = start(rig), to = bonesAt(rig, stance), shown = lamped(stance.live === 0 ? triangles.filter(t => !t.texture.startsWith('plume_')) : triangles, stance.lights), { plates } = rig
  const skin = plates ? carried(shown, { ...from, ...plateRest(plates) }, { ...to, ...platesAt(plates, from, to) }, stance) : carried(shown, from, to, stance)
  if (panels) for (let i=0;i<shown.length;i++) {
    if (!shown[i].piece || shown[i]===skin[i]) continue
    for (let j=0;j<3;j++) {
      const node=surfaceAnchor(shown[i].p[j])?.node
      if (node!=null) displace(skin[i].p[j],skin[i].n[j],panels,node)
    }
  }
  if (!rig.cloth) return skin
  return [...skin, ...draped(all.filter(t => t.ids), gridOf(rig.cloth), cloth ?? resting(rig, stance, air))]
}

// ---- Things to wear, hold and ride
export function mountOf(rig, name) {
  if (rig.kind === 'biped') return bipedMount(rig, name)
  if (PLAYED[rig.kind]) return PLAYED[rig.kind].mount(rig, name)
  const b = start(rig), [bone, at] = { saddle: ['body', rig.saddle ?? [rig.high, 0]], collar: ['neck', rig.neck], mouth: [b.jaw ? 'jaw' : 'head', rig.mouth ?? rig.head], head: ['head', rig.head] }[name]
  return { bone, at: [0, ...at], axes: axes(), size: 1 }
}
// Where a saddle has got to, and how far to move a rider so as to sit on it
export const seatOn = (horse, stance, rider, riderStance) => {
  const spot = mountOf(horse, 'saddle'), from = start(horse)[spot.bone], to = bonesAt(horse, stance)[spot.bone], hips = bonesAt(rider, riderStance).hips.at
  return add(sub(add(to.at, through(to.axes, back(from.axes, sub(spot.at, from.at)))), hips), [0, measure(rider).seat * 0.75, 0])
}
// Who is in a vehicle, or what. spot is the name of a seat or a mount, and what comes back goes through settled. A seat holds the
// hips of whoever drives, so all of getting in and out is measured from there
export const aboard = (car, stance, spot, rider) => {
  const { at, axes: m } = wheeled.carry(car, stance, spot)
  return { at: rider?.kind === 'biped' ? sub(at, through(m, bonesAt(rider, moveAt(rider, 'drive', 0)).hips.at)) : at, axes: m }
}
// How someone gets in by the door of a seat, for how in moodAt and in a player
export const boardingOf = (car, spot) => {
  const { at, door, out = 0.95 } = car.seats[spot]
  return { side: Math.sign(car.hinges[door].at[0]), out: Math.abs(car.hinges[door].at[0]) - Math.abs(at[0]) + out * 0.4, drop: at[1] - 0.35, wheel: spot === 'driver' }
}
export const { doorAt, groundUnder, loaded, placeOf, settled } = wheeled
