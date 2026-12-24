// Musical instruments: what moves on them, where they are held, and where hands go to play them. Runs in any JS host.
// Every instrument is an Instrument, so whoever plays one can pick it up, hold it, play it and put it down in the same words.
// A family such as Guitar or Piano only says where things are and what its own hands do. performer.js puts a person to one
import { add, aimed, axes, clamp, cross, ease, mix, on, sub, through, times, unit, wave, between } from './bones.js'
import { MOVES, STAND, measure } from './humanoid.js'
import { leansOn } from './torso.js'
import { around, beatsOf, chordOf, laidOut, shapeOf, tuneOf } from './music.js'

const range = (n, make) => Array.from({ length: n }, (_, i) => make(i)), ORIGIN = [0, 0, 0]
const known = new WeakMap()

// ---- Where a thing is: { at, axes, size }. These go from one place to another, turning by the shortest way
export function onTheWay(a, b, t) {
  const m = range(3, i => range(3, j => a.axes[0][i] * b.axes[0][j] + a.axes[1][i] * b.axes[1][j] + a.axes[2][i] * b.axes[2][j]))
  const angle = Math.acos(clamp((m[0][0] + m[1][1] + m[2][2] - 1) / 2, -1, 1)), raw = [m[1][2] - m[2][1], m[2][0] - m[0][2], m[0][1] - m[1][0]]
  // Half a turn has no shortest way, so that one goes round the upright axis
  const axis = Math.hypot(...raw) < 1e-4 ? [0, 1, 0] : unit(raw), c = Math.cos(angle * t), s = Math.sin(angle * t)
  const turn = v => add(add(times(v, c), times(cross(axis, v), s)), times(axis, (axis[0] * v[0] + axis[1] * v[1] + axis[2] * v[2]) * (1 - c)))
  return { at: a.at.map((v, i) => mix(v, b.at[i], t)), axes: t >= 1 ? b.axes : a.axes.map(turn), size: mix(a.size, b.size, t) }
}
// Put so that a point of the thing comes to a spot
const settledOn = (point, spot, turn, size) => ({ at: sub(spot, through(turn, times(point, size))), axes: turn, size })
export const spotOn = (place, v) => add(place.at, through(place.axes, times(v, place.size)))

// ---- What all instruments share. A hand goes to a goal: { at, way, thumb, grip, elbow, tip }, in the space of the
// instrument. way is where the fingers point and thumb where the side of the thumb looks, and without them the hand stays as
// the arm brings it. tip puts the ends of the fingers there, and otherwise it is the palm
export class Instrument {
  constructor(rig) {
    this.rig = rig
    this.scores = new Map()
  }
  // The same one for the same rig
  static of(rig) {
    return known.get(rig) ?? known.set(rig, new FAMILIES[rig.kind](rig)).get(rig)
  }
  // What it does at a moment when nothing is done to it. open is for lids
  get rest() { return { phase: 0, open: { ...this.rig.open } } }
  bones() { return { body: { at: ORIGIN, axes: axes() } } }
  // Ways to have it, the first being how it is played if nobody says
  get ways() { return [] }
  // How large it is made for someone, if nobody says
  fits() { return 1 }
  // The move that goes with a way to have it
  move() { return 'stand' }
  // Where it is for someone who has it that way, as they stand or sit at this moment
  place() { return { at: ORIGIN, axes: axes(), size: 1 } }
  // Where it waits to be picked up, unless told
  get waiting() { return { at: [0, 0, 0.6], axes: axes(0, 180) } }
  // All that can be done with it. Each is { seconds, once, at(seconds, how, who) }, which gives
  // { own, hands: [right, left], body, feet }: the stance of the instrument, two goals, what goes on top of the move, and pedals
  get acts() { return {} }
  // The line of a strap round whoever wears it, if there is one
  strap() { return null }
  // Points to put other things on
  mount(name) {
    const at = this.rig.mounts?.[name]
    return at && { bone: 'body', at, axes: axes(), size: 1 }
  }
  // The notes of a tune as this instrument plays them, worked out once
  score(act, name) {
    const tune = tuneOf(name), key = `${act} ${typeof name === 'string' ? name : JSON.stringify(tune)}`
    if (!this.scores.has(key)) this.scores.set(key, { tempo: tune.tempo, meter: tune.meter, beats: beatsOf(tune), ...this.arrange(act, tune) })
    return this.scores.get(key)
  }
  arrange() { return {} }
}

// ---- Guitars. The prop stands on the end of its body with the neck up, the strings to the front and the lowest one at -x
// rig is { strings, nut: [y, z], bridge: [y, z], spread: [at the nut, at the bridge], waist: [y, width], deep, hole, heel,
// pegs: [point], straps: [point, point], mounts, bar }
const DOWN = [1, 0.42, 0], ALONG = [-0.42, 1, 0]
export class Guitar extends Instrument {
  get strings() { return this.rig.strings }
  get long() { return this.rig.nut[0] - this.rig.bridge[0] }
  // How high up the prop a fret is. 0 is the nut
  fret(f) { return this.rig.nut[0] - this.long * (1 - 2 ** (-f / 12)) }
  // A point on a string, at a height of the prop
  string(i, y) {
    const { nut, bridge, spread } = this.rig, t = (nut[0] - y) / this.long
    return [(i / (this.strings - 1) - 0.5) * mix(spread[0], spread[1], t), y, mix(nut[1], bridge[1], t)]
  }
  // bends are in metres, and pegs in degrees
  get rest() { return { ...super.rest, strings: range(this.strings, () => 0), pegs: range(this.strings, () => 0), bar: 0 } }
  bones(given) {
    const s = { ...this.rest, ...given }, out = super.bones(s), mid = (this.rig.nut[0] + this.rig.bridge[0]) / 2
    for (const i of range(this.strings, i => i)) {
      out[`string_${i + 1}`] = { at: add(this.string(i, mid), [Math.sin(s.phase * 61 + i * 2.1) * s.strings[i] * 0.0036, 0, 0]), axes: axes() }
      out[`peg_${i + 1}`] = { at: this.rig.pegs[i], axes: axes(s.pegs[i]) }
    }
    out.bar = { at: this.rig.bar ?? ORIGIN, axes: axes(s.bar * 14) }
    return out
  }

  // strap hangs it from the shoulder, lap rests it on the right thigh, back slings it behind and carry takes it by the neck
  get ways() { return this.rig.solid ? ['strap', 'lap', 'back', 'carry'] : ['lap', 'strap', 'back', 'carry'] }
  // Short arms get a small one, and giants one of their own
  fits(who) {
    const { arm } = measure(who)
    return Math.min(1, arm / 0.88) * Math.max(1, arm / 1.4)
  }
  move(way) { return way === 'lap' ? 'sit' : way === 'strap' ? 'relax' : 'stand' }
  place(way, who, b, size = 1) {
    const m = measure(who), { waist, deep, heel } = this.rig, own = v => through(b.chest.axes, v), front = leansOn(who, 1, [[-0.1, 0.12], [-0.05, 0.19], [-0.02, 0.26], [0.05, 0.22]]) + Math.max(0, m.arm - 1.1) * 0.1
    if (way === 'carry') {
      const ahead = unit([b.chest.axes[2][0], 0, b.chest.axes[2][2]]), side = cross([0, 1, 0], ahead)
      return settledOn([0, heel + 0.1, deep - 0.01], b.upright_r.at, aimed(add(times(ahead, 0.92), [0, 0.4, 0]), times(side, -1)), size)
    }
    if (way === 'back') return settledOn([0, waist[0], 0], on(b.chest, [0, 0.12 * m.torso, -leansOn(who, -1, [[-0.08, 0.16], [0, 0.22], [0.04, 0.3], [0.08, 0.38]]) - 0.006]), aimed(own([0.5, 0.86, 0]), own([0, 0.05, -1])), size)
    const tilt = way === 'lap' ? 0.24 : 0.36, turn = aimed(own([0.96, tilt, 0.24]), own([0, 0.14, 1]))
    // Sitting, the waist of the body is as high as the thigh it lies on
    const high = way === 'lap' ? (b.thigh_r.at[1] + 0.085 * m.wide.limbs + (waist[1] / 2) * size - b.chest.at[1]) : 0.07 * m.torso
    return settledOn([0, waist[0], 0], on(b.chest, [-0.1 * m.wide.shoulders, high, front + 0.012]), turn, size)
  }
  strap(way, who, b, place) {
    if (way !== 'strap' && way !== 'back') return null
    const via = way === 'strap' ? [[-0.15, 0.15, -0.05], [-0.08, 0.26, -0.12], [0.02, 0.38, -0.12], [0.085, 0.48, -0.06], [0.1, 0.5, 0.01], [0.11, 0.42, 0.11]] : [[-0.15, 0.13, 0.02], [-0.09, 0.2, 0.12], [0.02, 0.35, 0.13], [0.085, 0.47, 0.07], [0.095, 0.5, 0], [0.08, 0.46, -0.07]]
    return { ends: this.rig.straps.map(v => spotOn(place, v)), via }
  }
  get waiting() { return { at: [0.08, this.rig.stand ?? 0.1, 0.62], axes: axes(0, 180) } }

  // A little behind a fret, where a finger goes down on a string. off is how far above it
  press(string, fret, off = 0) { return add(this.string(string, this.fret(Math.max(0.3, fret - 0.35))), [0, 0, 0.001 + off]) }
  // The left hand comes up from below, with the palm by the edge of the neck and the index finger toward the nut. The fingers bend over
  // the front and push back, and the thumb lies behind the neck and pushes against them, so that the neck stays where it is.
  // pressed is where each finger goes, as { index: [string, fret, off] }, and fret is the one under the index finger
  left(fret, { string = 2.5, off = 0, pressed = { middle: [string, fret, off] }, at = fret } = {}) {
    const y = this.fret(Math.max(0.3, at + 0.75)), [, , z] = this.string(0, y), edge = this.string(this.strings - 1, y)[0], apart = Math.max(0.5, Math.min(1, this.long / 0.64))
    const touch = ['index', 'middle', 'ring', 'little'].map((digit, i) => ({ digit, at: this.press(...(pressed[digit] ?? [3.4 - i * 0.2, at + i * 0.9 + 0.1, 0.016])) }))
    return { at: [edge + 0.02, y, z + 0.016], flat: [0.083, 0, 0], way: [-0.9, 0.15, 0.36], thumb: [0, 1, 0], free: 0.55, elbow: -0.6, touch: [...touch, { digit: 'thumb', at: [0.002, y + 0.012 * apart, z - (this.rig.neck ?? 0.03)] }] }
  }
  // Which finger takes which note of a chord. The index finger lies across all strings when there are more notes than fingers
  fingering(frets) {
    const notes = frets.flatMap((f, i) => (f ? [[i, f]] : [])).sort((a, b) => a[1] - b[1] || a[0] - b[0]), low = notes[0]?.[1] ?? 1, across = notes.length > 4, rest = across ? notes.filter(([, f]) => f > low) : notes
    const names = across ? ['middle', 'ring', 'little'] : low === notes[1]?.[1] || notes.length > 3 ? ['index', 'middle', 'ring', 'little'] : ['index', 'middle', 'ring', 'little'].slice(notes.length && low > 1 && notes.length < 3 ? 1 : 0)
    return { at: across || names[0] === 'index' ? low : Math.max(1, low - 1), pressed: { ...(across && { index: [0.2, low, 0] }), ...Object.fromEntries(rest.slice(0, names.length).map((note, i) => [names[i], [...note, 0]])) } }
  }
  // The right one hangs over the top edge of the body, and its fingers point across the strings
  right(string, { off = 0, grip = 0.5, y = this.rig.hole, more = 0 } = {}) {
    const x = this.string(0, y)[0] * (1 - (string / (this.strings - 1)) * 2)
    return { at: [x + more, y, this.string(0, y)[2] + 0.002 + off], way: DOWN, thumb: ALONG, free: 0.4, grip, elbow: 0.42, tip: true }
  }

  arrange(act, tune) {
    const chords = laidOut(tune.chords).map(({ what, ...e }) => ({ ...e, frets: shapeOf(what) })), all = beatsOf(tune), of = at => around(chords, at, all).now.frets
    const heard = frets => frets.flatMap((f, i) => (f === null ? [] : [i]))
    if (act === 'pick') {
      // Thumb on the lowest string of the chord, then the high ones up and back
      const strokes = range(all * 2, k => {
        const list = heard(of(k / 2)), top = list.slice(-3), n = k % (tune.meter * 2)
        return { at: k / 2, strings: [n ? top[[0, 1, 2, 1][(n - 1) % 4]] : list[0]] }
      })
      return { chords, strokes }
    }
    const pattern = tune.meter === 3 ? 'D.DUDU' : 'D.DU.UDU'
    return { chords, strokes: range(all * 2, k => ({ at: k / 2, way: pattern[k % pattern.length], list: heard(of(k / 2)) })).filter(e => e.way !== '.').map(({ way, list, at }) => ({ at, way, strings: way === 'D' ? list : list.slice(-4).reverse() })) }
  }
  // How far each string still swings, by the last time it was struck
  ringing({ strokes, beats }, beat, pace) {
    const b = beat % beats
    return range(this.strings, i => strokes.reduce((most, { at, strings }) => {
      const k = strings.indexOf(i), t = k < 0 ? -1 : (((b - at) % beats) + beats) % beats / pace - k * 0.012
      return t < 0 || t > 2 ? most : Math.max(most, Math.exp(-t * 2.6) * Math.min(1, t * 60))
    }, 0))
  }
  // Where the left hand is in its chords. It lifts off a little before each change and lands on the next one in time
  shaping({ chords, beats }, beat) {
    const { now, next, until } = around(chords, beat, beats), lead = 0.45, t = chords.length > 1 ? ease(clamp(1 - until / lead, 0, 1)) : 0
    const [a, b] = [this.fingering(now.frets), this.fingering(next.frets)], lift = now.frets.join() === next.frets.join() ? 0 : Math.sin(t * Math.PI) * 0.014, at = mix(a.at, b.at, t)
    const free = i => [3.4 - i * 0.2, at + i * 0.9 + 0.1, 0.016], pressed = Object.fromEntries(['index', 'middle', 'ring', 'little'].map((name, i) => {
      const [from, to] = [a.pressed[name] ?? free(i), b.pressed[name] ?? free(i)]
      return [name, [mix(from[0], to[0], t), mix(from[1], to[1], t), mix(from[2], to[2], t) + lift]]
    }))
    return this.left(at, { at, pressed })
  }
  // Nodding along, with a foot that keeps the beat
  swaying(beat, { size = 1, gaze = 1 } = {}) {
    return { lean: 4 + wave(beat / 2) * 1.2 * size, twist: wave(beat / 4) * 2.5 * size, roll: wave(beat / 4, 0.1) * 1.6 * size, head: [12 * gaze + Math.max(0, wave(beat)) * 4 * size, 20 * gaze * (0.5 + 0.5 * wave(beat / 16)), wave(beat / 4) * 3 * size], tap: Math.max(0, wave(beat, -0.25)) * -13 * size }
  }
  get ready() { return { own: this.rest, hands: [this.right(2, { off: 0.012, grip: 0.4 }), this.left(2)], body: { lean: 2 } } }
  get acts() {
    const played = act => ({ seconds: 8, at: (t, { tune = this.rig.tune ?? 'ballad', tempo } = {}) => {
      const score = this.score(act, tune), pace = (tempo ?? score.tempo) / 60, beat = t * pace, own = { ...this.rest, phase: t, strings: this.ringing(score, beat, pace) }
      if (act === 'pick') {
        const { now, next, until } = around(score.strokes, beat, score.beats), k = ease(clamp(1 - until / 0.3, 0, 1)), flick = Math.max(0, 1 - until / 0.18)
        return { own, hands: [this.right(mix(now.strings[0], next.strings[0], k), { grip: 0.6 + flick * 0.12, off: 0.003, more: -0.006 * flick }), this.shaping(score, beat)], body: this.swaying(beat, { size: 0.7 }) }
      }
      // The arm swings down on the beat and up off it, and passes over the strings where nothing is struck
      const { since, until } = around(score.strokes, beat, score.beats), near = Math.min(since, until), y = this.rig.hole
      return { own, hands: [{ ...this.right((this.strings - 1) / 2, { grip: 0.42, more: wave(beat) * 0.056 }), at: add([wave(beat) * 0.056, y, this.string(0, y)[2]], [0, 0, 0.002 + clamp(near - 0.16, 0, 0.2) * 0.07]) }, this.shaping(score, beat)], body: this.swaying(beat) }
    } })
    return {
      hold: { seconds: 4, at: t => ({ ...this.ready, own: { ...this.rest, phase: t } }) },
      play: played('strum'), strum: played('strum'), pick: played('pick'),
      // High on the neck, with the notes bent
      solo: { seconds: 6, at: (t, { tempo = 120 } = {}) => {
        const run = [[5, 2], [8, 2], [5, 3], [7, 3], [5, 4], [8, 4], [12, 4], [10, 4], [12, 5], [15, 5], [12, 5], [12, 4], [10, 4], [9, 3], [7, 3], [7, 2]], events = run.map(([fret, string], i) => ({ at: i / 2, fret, string })), beat = (t * tempo) / 60
        const { now, next, since, until } = around(events, beat, 8), k = ease(clamp(1 - until / 0.2, 0, 1)), bent = now.fret > 11 ? Math.min(1, since * 4) : 0, strings = range(this.strings, i => (i === now.string ? Math.exp(-since * 1.2) : 0))
        return { own: { ...this.rest, phase: t, strings, bar: bent * wave(t * 5) * 0.5 }, hands: [this.right(mix(now.string, next.string, k), { grip: 0.75, off: 0.002, more: Math.sin(beat * Math.PI * 2) * 0.004 }), this.left(mix(now.fret, next.fret, k), { string: mix(now.string, next.string, k) - bent * 0.5 - bent * wave(t * 5) * 0.25, off: Math.sin(k * Math.PI) * 0.006 })], body: { ...this.swaying(beat, { size: 1.4, gaze: 0.4 }), lean: -5 + wave(beat / 8) * 3, head: [-10 * bent + 6, 12, wave(beat / 8) * 6] } }
      } },
      // The whole way up the neck and back
      slide: { seconds: 3.2, at: t => {
        const p = (t / 3.2) % 1, go = ease(clamp(p < 0.5 ? p * 2.4 - 0.1 : 2.3 - p * 2.4, 0, 1)), ring = Math.exp(-(p % 0.5) * 3)
        return { own: { ...this.rest, phase: t, strings: range(this.strings, i => (i === 4 || i === 3 ? ring : 0)) }, hands: [this.right(3.5, { grip: 0.6, more: Math.exp(-(p % 0.5) * 30) * 0.02 }), this.left(mix(2, 12, go), { string: 3.5 })], body: { lean: 3, head: [12, mix(26, 10, go), 0], twist: mix(3, -4, go) } }
      } },
      // A turn of each peg in its turn, and a pluck of the string to hear it
      tune: { seconds: this.strings * 1.6, at: t => {
        const n = t / 1.6, i = Math.floor(n) % this.strings, p = n % 1, twist = p < 0.67 ? wave(p * 1.5) : 0, on = ease(clamp((p - 0.7) / 0.3, 0, 1))
        // Which way it comes to a peg depends on the side it is on, and between two of them it goes out round the head
        const turning = k => {
          const peg = this.rig.pegs[k % this.strings], side = peg[0] < 0 ? -1 : 1
          return { at: add(peg, [side * 0.012, 0, 0.006]), way: [-side * 0.8, 0.3, side < 0 ? 0.2 : 0.5] }
        }
        const held = between(turning(i), turning(i + 1), on)
        return { own: { ...this.rest, phase: t, strings: range(this.strings, j => (j === i ? Math.exp(-p * 1.6) : 0)), pegs: range(this.strings, j => (j === i ? twist * 40 : 0)) }, hands: [this.right(mix(i, (i + 1) % this.strings, on), { grip: 0.6, more: Math.exp(-p * 18) * 0.012 }), { at: add(held.at, [0, Math.sin(on * Math.PI) * 0.03, Math.sin(on * Math.PI) * 0.03]), way: held.way, free: 0.5, thumb: [0, 1, 0], grip: 0.6 + twist * 0.06, elbow: 0.15, tip: true }], body: { lean: 2, head: [6, 34, 10] } }
      } },
      take: { seconds: 2.4, once: true, at: t => this.lifted(clamp(t / 2.4, 0, 1)) },
      put: { seconds: 2.4, once: true, at: t => this.lifted(clamp(1 - t / 2.4, 0, 1)) },
    }
  }
  // From where it waits into the arms. share is how far it has come, and the left hand never lets go of the neck
  lifted(p) {
    const down = Math.sin(clamp(p / 0.62, 0, 1) * Math.PI), share = ease(clamp((p - 0.32) / 0.56, 0, 1)), still = this.ready, [right, left] = still.hands, reach = ease(clamp(p / 0.28, 0, 1)), join = ease(clamp((p - 0.5) / 0.4, 0, 1))
    return { own: this.rest, share, hands: [{ ...right, weight: join, turn: join }, { ...left, at: add(left.at, [0, 0, (1 - share) * -0.012]), weight: reach, turn: ease(clamp((share - 0.35) / 0.65, 0, 1)), grip: mix(0.35, left.grip ?? 0.8, clamp((p - 0.22) / 0.1, 0, 1)) }], body: { lean: down * 24 + 2 * share, hips: [0, -0.07 * down, -0.03 * down], head: [down * 8, 0, 0] } }
  }
  // All by itself
  static moves = { rest: { seconds: 6, at: (p, rig) => Instrument.of(rig).rest }, play: { seconds: 16, at: (p, rig) => Instrument.of(rig).acts.strum.at(p * 16).own } }
  static actions = { strum: { seconds: 2, once: true, at: (p, rig) => ({ phase: p * 2, strings: range(rig.strings, i => Math.exp(-Math.max(0, p * 2 - i * 0.012) * 2)) }) }, dive: { seconds: 1.2, once: true, at: (p, rig) => ({ phase: p, bar: Math.sin(p * Math.PI), strings: range(rig.strings, () => 1 - p) }) } }
}

// ---- Pianos. Whoever plays sits at +z and looks to -z, so the high notes are at +x
// rig is { first, count, keys: [y, z], wide, long, pedals: [point], hinges: { name: { at, axis, turn } }, open, seat, mounts }.
// keys is the top of the front edge of the white ones
const BLACK = [1, 3, 6, 8, 10], isBlack = n => BLACK.includes(((n % 12) + 12) % 12)
export class Piano extends Instrument {
  constructor(rig) {
    super(rig)
    let white = 0
    const { first, count, wide = 0.0235 } = rig, all = range(count, i => first + i).map(n => ({ n, black: isBlack(n), at: isBlack(n) ? white - 0.5 : white++ }))
    this.keys = new Map(all.map(({ n, black, at }) => [n, { black, x: (at - (white - 1) / 2) * wide + (black ? ({ 1: -0.1, 3: 0.1, 6: -0.13, 8: 0, 10: 0.13 }[n % 12] * wide) : 0) }]))
    this.whites = all.filter(k => !k.black).map(k => k.n)
  }
  // The nearest note this one has, an octave or more away if it must be
  near(n) {
    const { first, count } = this.rig
    return n < first ? n + 12 * Math.ceil((first - n) / 12) : n >= first + count ? n - 12 * Math.ceil((n - first - count + 1) / 12) : n
  }
  // Keys and pedals go from 0 to 1, where they are all the way down
  get rest() { return { ...super.rest, keys: range(this.rig.count, () => 0), pedals: (this.rig.pedals ?? []).map(() => 0) } }
  bones(given) {
    const s = { ...this.rest, ...given }, out = super.bones(s), { first, keys: [y, z], long = 0.15 } = this.rig
    for (const [n, { x }] of this.keys) out[`key_${n}`] = { at: [x, y, z - long - 0.07], axes: axes(s.keys[n - first] * 2.7) }
    for (const [i, [px, py, pz]] of (this.rig.pedals ?? []).entries()) out[`pedal_${i}`] = { at: [px, py, pz - 0.12], axes: axes(s.pedals[i] * 7) }
    // A hinge turns by turn from open to shut, and not at all when it is as it was made. One may go with another
    for (const [name, { at, axis, turn, made = 1, with: lead = name }] of Object.entries(this.rig.hinges ?? {})) {
      const a = (made - (s.open[lead] ?? made)) * turn
      out[name] = { at, axes: axis === 'roll' ? axes(0, 0, a) : axes(a) }
    }
    return out
  }

  get ways() { return this.rig.keys[0] > 0.85 ? ['stand', 'sit'] : ['sit', 'stand'] }
  move(way) { return way === 'sit' ? 'sit' : 'stand' }
  // The piano stays where it is, and whoever plays sits as far from it as their arms are long
  place(way, who, b, size = 1) {
    const m = measure(who), far = (way === 'sit' ? 0.41 : 0.4) * m.arm + m.spare * 0.8
    return { at: [0, 0, far + (this.rig.keys[1] - 0.05) * size], axes: axes(0, 180), size }
  }
  // It never moves, so this is also where it waits
  get waiting() { return null }

  // side is 1 for the right hand and -1 for the left. down is how far the keys under it are, and roll leans it to one finger
  hand(side, x, { off = 0.01, down = 0, roll = 0, grip = 0.3, deep = 0.045 } = {}) {
    const [y, z] = this.rig.keys, lean = roll / 57.3
    return { at: [x, y + 0.004 + off - down * 0.009, z - deep], way: [side * -0.06, -0.12, -1], thumb: [-side * Math.cos(lean), -side * Math.sin(lean), 0], grip, elbow: 0.1, tip: true }
  }
  // Every finger has a key under it, and those that play go down with theirs. struck is the notes that sound, home where the middle
  // finger is, and down how far they are. side is 1 for the right hand
  fingers(side, struck, home, down) {
    const [y, z] = this.rig.keys, { wide = 0.0235 } = this.rig, names = side > 0 ? ['thumb', 'index', 'middle', 'ring', 'little'] : ['little', 'ring', 'middle', 'index', 'thumb'], black = struck.some(n => this.keys.get(n).black), deep = name => (black ? 0.07 : 0.04) - (name === 'thumb' ? 0.022 : name === 'little' ? 0.01 : 0)
    const at = names.map((_, i) => home + (i - 2) * wide), taken = new Map()
    for (const n of [...struck].sort((a, b) => a - b)) {
      const { x } = this.keys.get(n), free = at.map((v, i) => [Math.abs(v - x), i]).filter(([, i]) => !taken.has(i) && i > Math.max(-1, ...taken.keys())).sort((a, b) => a[0] - b[0])[0]
      if (free) taken.set(free[1], n)
    }
    return names.map((digit, i) => {
      const key = taken.has(i) && this.keys.get(taken.get(i))
      return { digit, at: key ? [key.x, y + (key.black ? 0.011 : 0) + 0.006 + (1 - down) * 0.01 - down * 0.008, z - (key.black ? 0.075 : Math.min(deep(digit), 0.05))] : [at[i], y + 0.018, z - deep(digit)] }
    })
  }
  middle(list) { return list.reduce((sum, n) => sum + this.keys.get(n).x, 0) / list.length }
  // A hand stays where it is as long as the next note is under its fingers
  fingered(events) {
    let home = this.middle(events[0].keys)
    return events.map(e => {
      const x = this.middle(e.keys), spread = e.keys.length > 1 ? 0 : 0.045
      home = clamp(home, x - spread, x + spread)
      return { ...e, home, reach: (x - home) / 0.045 }
    })
  }
  arrange(act, tune) {
    const all = beatsOf(tune), chords = laidOut(tune.chords).map(e => ({ ...e, ...chordOf(e.what) })), of = at => around(chords, at, all).now, put = list => list.map(n => this.near(n))
    // The triad nearest to the middle of the keys, with its notes close together
    const close = (tones, low) => put(tones.slice(0, 3).map(t => low + ((t - low) % 12 + 12) % 12).sort((a, b) => a - b))
    const voice = act === 'chords' ? chords.flatMap(c => range(Math.ceil(c.long / 2), i => ({ at: c.at + i * 2, long: Math.min(2, c.long - i * 2), keys: close(c.tones, 67) })))
      : act === 'scale' ? range(all * 2, i => ({ at: i / 2, long: 0.5, keys: put([this.whites[this.whites.indexOf(60) + ((i % 28) < 15 ? i % 28 : 28 - (i % 28))]]) }))
        : tune.melody ? laidOut(tune.melody).filter(e => e.what !== null).map(({ what, ...e }) => ({ ...e, keys: put([what]) }))
          : range(all * 2, i => ({ at: i / 2, long: 0.5, keys: [[...close(of(i / 2).tones, 67), close(of(i / 2).tones, 67)[0] + 12].map(n => this.near(n))[[0, 1, 2, 3, 2, 1][i % 6]]] }))
    const bass = act === 'chords' ? chords.map(c => ({ at: c.at, long: c.long, keys: put([36 + c.root, 48 + c.root]) }))
      : act === 'scale' ? range(all * 2, i => ({ at: i / 2, long: 0.5, keys: put([this.whites[this.whites.indexOf(48) + ((i % 28) < 15 ? i % 28 : 28 - (i % 28))]]) }))
        : range(all, i => ({ at: i, long: 0.9, keys: i % tune.meter && i % tune.meter !== 2 + (tune.meter === 3 ? 9 : 0) ? close(of(i).tones, 48) : put([(i % tune.meter ? 43 : 36) + (of(i).root % 12)]) }))
    return { chords, lines: [this.fingered(voice), this.fingered(bass)] }
  }
  // How far down every key is, with time for a finger to go down and come up
  pressed(lines, beat, beats, pace) {
    const out = range(this.rig.count, () => 0), b = beat % beats
    for (const line of lines) for (const { at, long, keys } of line) {
      const t = (((b - at) % beats) + beats) % beats / pace, down = Math.min(1, t / 0.035) * clamp(((long * 0.92) / pace - t) / 0.07, 0, 1)
      if (down > 0 && t * pace < long) for (const n of keys) out[n - this.rig.first] = Math.max(out[n - this.rig.first], down)
    }
    return out
  }
  playing(line, side, beat, beats) {
    const { now, next, since, until } = around(line, beat, beats), gap = since + until, lead = Math.min(0.42, gap * 0.6), t = ease(clamp(1 - until / lead, 0, 1)), far = Math.abs(next.home - now.home), down = since < now.long * 0.92 ? Math.min(1, since / 0.06) : 0
    const home = mix(now.home, next.home, t)
    return { touch: this.fingers(side, until < lead * 0.5 ? next.keys : now.keys, home, down), ...this.hand(side, home, { down, off: (1 - down) * 0.007 + Math.sin(t * Math.PI) * Math.min(0.045, far * 0.35), roll: mix(now.reach, next.reach, t) * -9 * side, grip: 0.3 + (1 - down) * 0.05, deep: now.keys.some(n => this.keys.get(n).black) ? 0.075 : 0.045 }) }
  }
  // The right foot lets go of the pedal as the chord changes and takes the new one
  feet(down) { return this.rig.pedals?.length ? [{ at: this.rig.pedals.at(-1), down }, null] : null }
  get ready() { return { own: this.rest, hands: [this.hand(1, 0.17), this.hand(-1, -0.17)], feet: this.feet(0), body: { lean: 5, head: [12, 0, 0] } } }
  get acts() {
    const played = act => ({ seconds: 8, at: (t, { tune = this.rig.tune ?? 'ballad', tempo } = {}) => {
      const score = this.score(act, tune), pace = (tempo ?? score.tempo) / 60, beat = t * pace, hands = score.lines.map((line, i) => this.playing(line, i ? -1 : 1, beat, score.beats))
      const { since } = around(score.chords, beat, score.beats), pedal = act === 'scale' ? 0 : ease(clamp(since * 3 - 0.3, 0, 1)), to = (hands[0].at[0] + hands[1].at[0]) / 2, phrase = score.meter * 2
      return {
        own: { ...this.rest, phase: t, keys: this.pressed(score.lines, beat, score.beats, pace), pedals: this.rest.pedals.map((_, i, all) => (i === all.length - 1 ? pedal : 0)) }, hands, feet: this.feet(pedal),
        body: { lean: 6 + wave(beat / phrase) * 3.5, twist: clamp(to * -14, -8, 8), roll: clamp(to * 10, -5, 5) + wave(beat / phrase, 0.2) * 1.6, head: [13 + wave(beat / phrase, 0.1) * 5, clamp(hands[0].at[0] * -28, -18, 18), wave(beat / phrase) * 3] },
      }
    } })
    return {
      hold: { seconds: 4, at: () => this.ready },
      play: played('play'), chords: played('chords'), scale: played('scale'),
      // A thumb run along all the white keys
      glide: { seconds: 2.4, at: (t, how, who) => {
        const p = (t / 2.4) % 1, go = ease(clamp(p * 1.9 - 0.15, 0, 1)), back = ease(clamp((p - 0.72) / 0.28, 0, 1)), [low, high] = [this.keys.get(this.near(60)).x, Math.min(this.keys.get(this.whites.at(-3)).x, who ? measure(who).arm * 0.56 : 1)], x = mix(mix(low, high, go), low, back), moving = go > 0 && go < 1
        const keys = range(this.rig.count, i => {
          const key = this.keys.get(this.rig.first + i)
          return moving && !key.black ? clamp(1 - (Math.abs(key.x - x) - 0.012) / 0.02, 0, 1) : 0
        })
        return { own: { ...this.rest, phase: t, keys, pedals: this.rest.pedals.map((_, i, all) => (i === all.length - 1 ? 1 : 0)) }, hands: [this.hand(1, x, { down: moving ? 1 : 0, roll: 14, off: back > 0 && back < 1 ? 0.05 : 0.006 }), this.hand(-1, -0.2, { off: 0.03 })], feet: this.feet(1), body: { lean: 4, roll: mix(0, 7, go * (1 - back)), twist: mix(3, -9, go * (1 - back)), head: [12, mix(4, -26, go * (1 - back)), 0] } }
      } },
      // On and off the stool, by its side
      take: { seconds: 2.6, once: true, at: (t, { way } = {}, who) => this.seated(clamp(t / 2.6, 0, 1), way, who) },
      put: { seconds: 2.6, once: true, at: (t, { way } = {}, who) => this.seated(clamp(1 - t / 2.6, 0, 1), way, who) },
    }
  }
  seated(p, way = this.ways[0], who) {
    const hands = this.ready.hands.map(h => ({ ...h, weight: ease(clamp((p - 0.82) / 0.18, 0, 1)) })), feet = this.feet(0)?.map(f => f && { ...f, weight: ease(clamp((p - 0.8) / 0.2, 0, 1)) })
    const body = { lean: 5 * p, head: [12 * p, 0, 0] }
    return { own: this.rest, hands, feet, body, ...(way === 'sit' && { stance: boarding(p, who) }) }
  }
  static moves = { rest: { seconds: 6, at: (p, rig) => Instrument.of(rig).rest }, play: { seconds: 16, at: (p, rig) => Instrument.of(rig).acts.play.at(p * 16).own } }
  static actions = Object.fromEntries(['lid', 'top'].flatMap(name => [['open', 0, 1], ['close', 1, 0]].map(([verb, from, to]) => [`${verb}_${name}`, { seconds: 1.4, once: true, at: p => ({ open: { [name]: mix(from, to, ease(p)) } }), leaves: () => ({ open: { [name]: to } }) }])))
}
// From beside the stool to the seat: a step in front of it, a turn, and down. The right is where one comes from
const boarding = (p, who) => {
  const m = measure(who), wide = m.hipWide / 0.085 / m.leg, foot = (x, y, z) => [x / wide, y, z], at = change => ({ ...STAND, ...change }), sit = MOVES.sit.at(0, who)
  const steps = [
    [0, at({ hips: [-0.74, 0, 0.02], feet: [foot(-0.84, 0, 0.02), foot(-0.64, 0, 0.02)] })],
    [0.26, at({ hips: [-0.52, -0.02, 0.14], pelvis: [0, 16, 0], lean: 6, feet: [foot(-0.84, 0, 0.02), foot(-0.32, 0.05, 0.3)], tilt: [12, 0] })],
    [0.48, at({ hips: [-0.24, -0.06, 0.2], pelvis: [0, 10, 0], lean: 14, feet: [foot(-0.5, 0.08, 0.2), foot(-0.06, 0, 0.36)], tilt: [26, 0] })],
    [0.66, at({ hips: [-0.04, -0.2, 0.14], lean: 26, feet: [foot(-0.13, 0, 0.36), foot(0.1, 0, 0.4)], hands: [[-0.22, -0.46, 0.1], [0.22, -0.46, 0.1]] })],
    [0.84, { ...sit, lean: 12, head: [-4, 0, 0] }],
    [1, sit],
  ], i = clamp(steps.findIndex(([t]) => t >= p) - 1, 0, steps.length - 2), [[t0, a], [t1, b]] = [steps[i], steps[i + 1]]
  return between(a, b, ease(clamp((p - t0) / (t1 - t0), 0, 1)))
}

export const FAMILIES = { guitar: Guitar, piano: Piano }
// An action over a stance, or what is asked of it for good
const laidOver = (stance, { open, lights, ...own }, weight = 1) => ({ ...stance, ...Object.fromEntries(Object.entries(own).map(([k, v]) => [k, between(stance[k] ?? v, v, weight)])), open: { ...stance.open, ...Object.fromEntries(Object.entries(open ?? {}).map(([k, v]) => [k, mix(stance.open[k] ?? 0, v, weight)])) } })
// How rig.js sees them, one kind of rig for each family
// rest is how it was made, with every hinge where the parts are
export const PLAYED = Object.fromEntries(Object.entries(FAMILIES).map(([kind, family]) => [kind, {
  far: () => 1, rest: rig => ({ ...Instrument.of(rig).rest, open: {} }), bones: (rig, stance) => Instrument.of(rig).bones(stance), moves: family.moves, actions: family.actions, layered: laidOver, mount: (rig, name) => Instrument.of(rig).mount(name),
}]))
