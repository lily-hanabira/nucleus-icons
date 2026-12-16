// Plays the skeletons of the world kit. Runs in any JS host.
// A vehicle has moves and actions too, and besides those it can be told { steer, open, load, ground, lights, hitch } for good.
// What someone does is made of layers, and every one changes without stopping the others: a move for the whole body (walk,
// sit, ride, swim), an action for part of it (wave, eat, swing_1h, cast_bolt), a mood on the face, a point to look at, and blinking.
// Nothing is stored frame by frame. A clip is asked for a moment, and posed carries the skin there
import { add, axes, back, between, clamp, ease, sub, through, times, unit } from './bones.js'
import { ACTIONS, BUILDS, MOODS, MOUNTS, MOVES, SPECIES, bearing, bind as bipedBind, bones as bipedBones, faded, farness, gripping, layered, looking, measure, mount as bipedMount } from './humanoid.js'
import { CREATURES } from './creatures.js'
import * as wheeled from './vehicle.js'

export { ACTIONS, BUILDS, MOODS, MOUNTS, SPECIES }
export const KINDS = { biped: { moves: MOVES, bones: bipedBones, far: rig => measure(rig).leg, actions: ACTIONS }, ...CREATURES, vehicle: wheeled.MOTION }
const START = { biped: 'stand', beast: 'idle', bird: 'idle', fish: 'idle', machine: 'run', vehicle: 'park' }
export const movesOf = rig => Object.keys(KINDS[rig.kind].moves)
export const actionsOf = rig => Object.keys(KINDS[rig.kind].actions ?? {})
// How fast a move carries someone forward so that the feet do not slide, in metres a second
export const speedOf = (rig, move) => (KINDS[rig.kind].moves[move].speed ?? 0) * KINDS[rig.kind].far(rig)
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
// Moods and speech on a stance
const FELT = ['brow', 'frown', 'smile', 'jaw']
const feeling = (stance, felt) => ({ ...stance, ...Object.fromEntries(FELT.map((k, i) => [k, stance[k] + felt[i]])) })
const feltBy = mood => FELT.map(k => MOODS[mood][k] ?? 0)
const SPEECH = ['say_m', 'say_ah', 'say_ee', 'say_oh', 'say_ee', 'say_m', 'say_ah', 'say_oh'], LOUD = { say_m: 0, say_ah: 0.75, say_ee: 0.15, say_oh: 0.4 }
const spoken = seconds => (seconds % 4 < 3.1 ? SPEECH[Math.floor(seconds * 8) % SPEECH.length] : null)
const said = seconds => {
  const k = (seconds * 8) % 1, now = LOUD[spoken(seconds)] ?? 0, next = LOUD[spoken(seconds + 0.125)] ?? 0
  return now + (next - now) * ease(k)
}
export const blinks = (seconds, seed = 0) => (seconds + seed * 1.37) % 3.7 < 0.13 || (seconds + seed * 1.37) % 11.1 < 0.5 && (seconds + seed * 1.37) % 11.1 > 0.37
// What the face wears: lids and mouth when they are not its own, and where the eyes point, in pixels
const faceOf = (stance, mood, { seconds = 0, blink, speech } = {}) => ({
  lids: blink ? 'closed' : MOODS[mood].lids, mouth: (speech && spoken(seconds)) || MOODS[mood].mouth || (stance.jaw > 0.3 ? 'say_ah' : undefined),
  gaze: [clamp(Math.round((stance.eyes?.[0] ?? 0) / 8), -3, 3), clamp(Math.round((stance.eyes?.[1] ?? 0) / 12), -1, 1)],
})

// Wind on hair and capes: how far it blows them back, and to the left, in degrees
const blown = (stance, [behind, side], t) => ({ ...stance, sway: [stance.sway[0] + behind * (0.75 + Math.sin(t * 2.3) * 0.15 + Math.sin(t * 5.1) * 0.1), stance.sway[1] + side * (0.75 + Math.sin(t * 1.9 + 1) * 0.15 + Math.sin(t * 4.3) * 0.1)] })
// What a vehicle has been told. load is a list of [seat or mount, kilograms], or a { lean, sink } of its own
const told = (rig, { load, ...rest }) => ({ ...Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined)), ...(Array.isArray(load) ? wheeled.loaded(rig, load) : load) })
// Everything about a moment in one go, for when nothing needs to fade: { move, action, mood, look, wind, seconds, seed }
export function moodAt(rig, { move = START[rig.kind], action, mood = 'calm', look, wind, seconds = 0, seed = 0, every, blink = true, how, wheel, steer, open, load, ground, lights, hitch, spin } = {}) {
  const t = every ? seconds % every : seconds
  let stance = moveAt(rig, move, t, how)
  if (rig.kind === 'vehicle') {
    const clip = action && wheeled.ACTIONS[action]
    if (clip) stance = wheeled.layered(stance, clip.at(moment(clip, t), rig), clip.leaves ? 1 : weightOf(clip, t))
    return { stance: wheeled.layered(stance, told(rig, { steer, open, load, ground, lights, hitch, spin })), face: {} }
  }
  if (rig.kind !== 'biped') return { stance: look ? turnTo(rig, stance, toward(rig, stance, look)) : stance, face: {} }
  if (wheel !== undefined) stance = { ...stance, hands: gripping(wheel) }
  const clip = action && ACTIONS[action], layer = clip?.at(moment(clip, t), rig)
  if (layer) stance = layered(stance, layer, weightOf(clip, t))
  if (look) stance = turnTo(rig, stance, toward(rig, stance, look))
  const feels = layer?.mood && weightOf(clip, t) > 0.5 ? layer.mood : mood, speech = layer?.speech
  stance = feeling(stance, feltBy(feels))
  if (speech) stance.jaw += said(seconds)
  if (wind) stance = blown(stance, wind, seconds)
  return { stance, face: faceOf(stance, feels, { seconds, speech, blink: blink && seconds > 0 && blinks(seconds, seed) }) }
}

// Keeps someone going from frame to frame. Whatever changes, the body goes there smoothly from where it is
export function player(rig, { move = START[rig.kind], mood = 'calm', seed = 0 } = {}) {
  let now = 0, going = { name: move, from: 0 }, doing = null, last = null, fade = null, face = mood, felt = feltBy(mood), point = null, turn = [0, 0], cared = 0, loud = 0, spun = 0
  // Hair and capes swing like a weight on a string, and trail whatever the head does
  let swing = [0, 0], pace = [0, 0], was = null, drift = [0, 0, 0], air = null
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
  let asked = {}, kept = {}
  const clips = KINDS[rig.kind].actions ?? ACTIONS
  const change = seconds => { fade = last && { from: last, at: now, long: seconds } }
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
      change(seconds)
      doing = name ? { name, from: now } : null
      return me
    },
    stop: (seconds = 0.25) => me.play(null, seconds),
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
    get moving() { return going.name },
    get action() { return doing?.name ?? null },
    // The share of an action that has passed, to know when it lands. ACTIONS[name].hit says when that is
    get progress() { return doing ? clamp((now - doing.from) / clips[doing.name].seconds, 0, 1) : 0 },
    step(dt) {
      now += dt
      const own = KINDS[rig.kind].moves[going.name]
      if (own.once && now - going.from > own.seconds) {
        const next = { sit_down: 'sit', lie_down: rig.kind === 'beast' ? 'lie_idle' : 'lie', get_in: 'drive', get_up: START[rig.kind], brake: 'idle', set_off: 'drive', rise: START[rig.kind], collapse: 'prone' }[going.name] ?? START[rig.kind]
        me.move(rig.kind === 'beast' && going.name === 'sit_down' ? 'sit_idle' : next)
      }
      if (doing && clips[doing.name].once && now - doing.from > clips[doing.name].seconds) {
        const left = clips[doing.name].leaves?.(rig)
        if (left) {
          me.tell(left)
          kept = { ...kept, open: { ...kept.open, ...left.open } }
        }
        me.stop()
      }
      let stance = moveAt(rig, going.name, now - going.from), layer
      if (doing) {
        const clip = clips[doing.name]
        layer = clip.at(moment(clip, now - doing.from), rig)
        if (rig.kind !== 'vehicle') stance = layered(stance, layer)
      }
      if (rig.kind === 'vehicle') {
        const { lights, ...rest } = asked, nil = v => (typeof v === 'number' ? 0 : Array.isArray(v) ? v.map(nil) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, nil(x)]))), soon = 1 - Math.exp(-dt * 4)
        kept = Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, between(Object.keys(kept[k] ?? {}).length || typeof kept[k] === 'number' ? { ...nil({ v }), v: kept[k] }.v : nil(v), v, soon)]))
        stance = wheeled.layered(stance, { ...kept, lights: lights ?? [] })
        if (layer) stance = wheeled.layered(stance, layer)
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
        stance = (human ? faded : between)(fade.from, stance, ease(t))
        if (t === 1) fade = null
      }
      last = stance
      // Eyes, head and mood follow at their own pace
      const soon = 1 - Math.exp(-dt * 7), goal = point ? toward(rig, stance, point) : [0, 0]
      turn = turn.map((v, i) => v + (goal[i] - v) * soon)
      cared += ((point ? 1 : 0) - cared) * soon
      if (cared > 0.01) stance = turnTo(rig, stance, turn, cared)
      if (rig.kind !== 'biped') return { stance, face: {}, speed: speedOf(rig, going.name) }
      const feels = layer?.mood ?? face, want = feltBy(feels)
      felt = felt.map((v, i) => v + (want[i] - v) * soon)
      loud += ((layer?.speech ? said(now) : 0) - loud) * Math.min(1, dt * 24)
      stance = feeling(stance, felt)
      stance.jaw += loud
      if (dt > 0) stance = trail(stance, Math.min(dt, 0.1))
      return { stance, face: faceOf(stance, feels, { seconds: now, speech: layer?.speech, blink: blinks(now, seed) }), speed: speedOf(rig, going.name) }
    },
  }
  return me
}

// Carry triangles from one set of bones to another. What has no bone stays put
export function carried(triangles, from, to) {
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
    return { ...t, p: t.p.map((v, i) => put(v, whole ?? t.weights[i], true)), n: t.n.map((n, i) => unit(put(n, whole ?? t.weights[i], false))) }
  })
}
// Swap the lids, the mouth and the place of the iris
const faced = (triangles, { lids, mouth, gaze: [x, y] = [0, 0] }) => {
  if (!lids && !mouth && !x && !y) return triangles
  const open = triangles.some(t => t.texture.startsWith('iris_')), shut = lids?.startsWith('closed') || lids === 'squeezed', out = []
  for (const t of triangles) {
    const [own, eyes] = t.texture.split('@')
    if (own.startsWith('iris_')) {
      if (!shut) out.push({ ...t, texture: `${own}${x || y ? `~${x}~${y}` : ''}@${lids ? `eyes_${lids}` : eyes}` })
    } else if (lids && open && own.startsWith('lids_')) out.push({ ...t, texture: `lids_${lids}` })
    else if (mouth && own.startsWith('mouth_')) out.push({ ...t, texture: `mouth_${mouth}` })
    else out.push(t)
  }
  return out
}
export const bonesAt = (rig, stance) => KINDS[rig.kind].bones(rig, stance)
// Lamps that are on wear the texture of their own name with _on, and a beam is only there while its lamp is
const lamped = (triangles, lights) => (lights ? triangles.filter(t => !t.lamp || !t.texture.startsWith('beam_') || lights.includes(t.lamp)).map(t => (t.lamp && lights.some(l => t.lamp.split(' ').includes(l)) && !t.texture.startsWith('beam_') ? { ...t, texture: `${t.texture}_on` } : t)) : triangles)
// The skin as build makes it, taken to a moment from moodAt or from a player
// A machine that stands still has put its fires out
export const posed = (triangles, rig, { stance, face }) => faced(carried(lamped(stance.live === 0 ? triangles.filter(t => !t.texture.startsWith('plume_')) : triangles, stance.lights), start(rig), bonesAt(rig, stance)), face)
// The textures a face needs besides its own, for moods, blinking and speech
export const FACE_TEXTURES = [...new Set([...Object.values(MOODS).flatMap(({ lids, mouth }) => [lids && `lids_${lids}`, lids && !lids.startsWith('closed') && lids !== 'squeezed' && `eyes_${lids}`, mouth && `mouth_${mouth}`]), 'lids_closed', ...SPEECH.map(name => `mouth_${name}`)].filter(Boolean))]

// ---- Things to wear, hold and ride
export function mountOf(rig, name) {
  if (rig.kind === 'biped') return bipedMount(rig, name)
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
