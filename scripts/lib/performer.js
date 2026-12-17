// Puts a person to an instrument: where it is, where the hands and the foot go, and how the body goes along. Runs in any JS host.
// perform gives one moment, and performer keeps someone going from one thing to the next
import { add, aimed, angles, back, between, clamp, cross, dot, ease, mix, on, sub, through, times, unit } from './bones.js'
import { bearing, bones, faded, layered, looking, measure, MOVES } from './humanoid.js'
import { Instrument, onTheWay, spotOn } from './instrument.js'
import { moodAt, player, posed } from './rig.js'
import { laidOn, onBody } from './torso.js'
import { reach } from './reach.js'
import { spread } from './hand.js'
export { reach }

const SIDES = ['r', 'l']
// What of a hand comes to its goal
const heldAt = (who, b, i, { tip, flat }) => (flat ? spread(b[`hand_${SIDES[i]}`], flat, i ? 1 : -1, measure(who).hands) : tip ? on(b[`tip_${SIDES[i]}`], [0, 0.024 * measure(who).hands, 0]) : b[`upright_${SIDES[i]}`].at)
// The ball of a foot on a pedal, with the heel on the floor
const stepped = (who, stance, goals) => {
  if (!goals) return stance
  const m = measure(who), feet = [...stance.feet], tilt = [...stance.tilt], toes = [...stance.toes]
  for (const [i, goal] of goals.entries()) {
    if (!goal) continue
    const weight = goal.weight ?? 1, [x, , z] = goal.at
    feet[i] = between(feet[i], [(x * 0.085) / m.hipWide, 0, (z - 0.12 * m.feet) / m.leg], weight)
    tilt[i] = mix(tilt[i], -15 + goal.down * 8, weight)
    toes[i] = mix(toes[i], 2, weight)
  }
  return { ...stance, feet, tilt, toes }
}
// Goals are given on the instrument, and it may be anywhere
const brought = (goals, place) => goals.map(g => g && { ...g, at: add(place.at, through(place.axes, times(g.at, place.size))), ...(g.way && { way: through(place.axes, g.way), thumb: through(place.axes, g.thumb) }), ...(g.touch && { touch: g.touch.map(t => ({ ...t, at: spotOn(place, t.at) })) }) })
// On its way up or down an instrument stays in the hand that has it, wherever that hand got to
const inHand = (who, stance, goal, place, share) => ({ ...place, at: add(place.at, times(sub(heldAt(who, bones(who, stance), 1, goal), goal.at), ease(clamp(Math.min(share, 1 - share) * 5, 0, 1)))) })
const TAPPING = ['stand', 'relax', 'sit']

// A stance taken to an instrument. doing is what one of its acts gives
function joined(who, rig, stance, doing, { way, size = Instrument.of(rig).fits(who), from, look, move }) {
  const made = Instrument.of(rig), { tap = 0, ...body } = doing.body ?? {}, base = doing.stance ?? stance
  let s = layered(base, { more: { ...body, ...(look && { head: [0, 0, 0] }), ...(tap && TAPPING.includes(move) && { tilt: [0, tap] }) } })
  if (look) s = looking(who, s, bearing(who, s, look))
  const b = bones(who, s), waits = from ?? made.waiting, there = made.place(way, who, b, size), place = doing.share === undefined || !waits ? there : onTheWay({ size, ...waits }, there, doing.share)
  if (doing.feet) s = stepped(who, s, doing.feet.map(f => f && { ...f, at: brought([f], place)[0].at }))
  // What is only carried goes where the hand goes
  const hands = way === 'carry' || way === 'back' ? null : doing.hands
  if (way === 'carry') s = { ...s, grip: [0.95, s.grip[1]] }
  if (!hands) return { stance: s, own: doing.own, place, worn: way }
  const goals = brought(hands, place), after = reach(who, s, goals)
  return { stance: after, own: doing.own, place: doing.share > 0 ? inHand(who, after, goals[1], place, doing.share) : place, worn: doing.share === undefined ? way : undefined }
}
const actOf = (made, act, way) => {
  if (['carry', 'back'].includes(way) && !['take', 'put'].includes(act)) return { ...made.acts.hold, at: t => ({ own: { ...made.rest, phase: t } }) }
  if (!made.acts[act]) throw new Error(`${made.rig.kind}: cannot ${act}`)
  return made.acts[act]
}

// One moment of someone with an instrument. who and rig are two rigs, and play is
// { way, act, tune, tempo, move, mood, look, wind, seconds, seed, size, from }. way is how they have it and act what they do with it, as in ways and
// acts of the instrument. Gives { stance, own, place }: for the person, for the instrument, and where that is from the person
export function perform(who, rig, play = {}) {
  const made = Instrument.of(rig), way = play.way ?? rig.way ?? made.ways[0], act = play.act ?? 'play', move = play.move ?? made.move(way), clip = actOf(made, act, way), t = play.seconds ?? 0
  const { stance } = moodAt(who, { ...play, move, look: undefined, action: undefined }), doing = clip.at(clip.once ? clamp(t, 0, clip.seconds) : t, { tune: play.tune, tempo: play.tempo, way }, who)
  return joined(who, rig, stance, doing, { ...play, way, move })
}

const swung = (place, out) => ({ ...place, at: add(place.at, [-out, 0, 0]) })
// Keeps someone with an instrument from frame to frame. Everything player can do is there as well, under body
export function performer(who, rig, { way = rig.way ?? Instrument.of(rig).ways[0], act = 'hold', tune, tempo, size = Instrument.of(rig).fits(who), from, move, mood, seed } = {}) {
  const made = Instrument.of(rig), body = player(who, { move: move ?? made.move(way), mood, seed }), sits = made.waiting === null
  let now = 0, doing = { act, from: 0 }, last = null, fade = null, held = act !== 'away', look = null
  const change = (next, seconds = 0.35, round = 0) => {
    fade = last && { from: last, at: now, long: seconds, round }
    doing = { act: next, from: now }
    return me
  }
  const me = {
    body,
    // What is played, and on what beat, stays when the act changes
    play(name = 'play', more = {}) {
      tune = more.tune ?? tune
      tempo = more.tempo ?? tempo
      held = true
      return change(name)
    },
    hold: () => me.play('hold'),
    // Out of its stand and into the arms, or onto the stool. put_down is the way back
    take() {
      held = true
      return change('take', 0.2)
    },
    putDown: () => (held ? change('put') : me),
    // Have it another way: { strap, lap, back, carry } of a guitar
    have(next) {
      // From the front to the back it goes out round the side, or it would pass through whoever has it
      const behind = (way === 'back') !== (next === 'back')
      way = next
      body.move(made.move(next))
      return change(doing.act, behind ? 1.1 : 0.8, behind ? 0.14 + 0.3 * measure(who).wide.girth : 0)
    },
    move(name, seconds) {
      body.move(name, seconds)
      return me
    },
    feel(name) {
      body.feel(name)
      return me
    },
    look(at) {
      look = at
      return me
    },
    get act() { return held ? doing.act : 'away' }, get way() { return way }, get holding() { return held },
    // Gives { stance, own, place, speed }, as perform does
    step(dt) {
      now += dt
      const once = held && made.acts[doing.act]?.once, t = now - doing.from
      if (once && t > made.acts[doing.act].seconds) {
        if (doing.act === 'put') {
          held = false
          if (sits) body.move('stand')
        }
        change('hold', 0.25)
      }
      const { stance, speed } = body.step(dt), clip = held ? actOf(made, doing.act, way) : null
      let out
      if (clip) out = joined(who, rig, stance, clip.at(now - doing.from, { tune, tempo, way }, who), { way, size, from, look, move: body.moving })
      else {
        const waits = { size, ...(from ?? made.waiting ?? made.place(way, who, bones(who, stance), size)) }
        // After getting up one still stands beside the stool
        out = { stance: sits && way === 'sit' ? { ...stance, hips: add(stance.hips, [-0.74, 0, 0.02]), feet: stance.feet.map(([x, y, z]) => [x - (0.74 * 0.085 * measure(who).leg) / measure(who).hipWide, y, z + 0.02]) } : stance, own: made.rest, place: waits }
      }
      if (fade) {
        const k = ease(clamp((now - fade.at) / fade.long, 0, 1)), { from: was } = fade
        out = { stance: faded(was.stance, out.stance, k), own: { ...between(was.own, out.own, k), phase: out.own.phase }, place: swung(onTheWay(was.place, out.place, k), Math.sin(k * Math.PI) * fade.round), worn: fade.round && k < 1 ? undefined : out.worn }
        // The right hand takes it round by the neck, and lets go before an elbow would have to bend the wrong way
        const front = way === 'back' ? k : 1 - k
        if (fade.round) out.stance = reach(who, out.stance, brought([{ at: [0, rig.heel + 0.05, rig.deep / 2], grip: 0.8, weight: ease(clamp(front / 0.25, 0, 1)) * ease(clamp((0.72 - front) / 0.34, 0, 1)) }, null], out.place))
        if (k === 1) fade = null
      }
      last = out
      return { ...out, speed }
    },
  }
  return me
}

// ---- Triangles. skin is what build makes of the parts of each
export const placed = (triangles, { at, axes: m, size = 1 }) => triangles.map(t => ({ ...t, p: t.p.map(v => add(at, through(m, times(v, size)))), n: t.n.map(n => unit(through(m, n))) }))
const undone = (triangles, { at, axes: m, size = 1 }) => triangles.map(t => ({ ...t, p: t.p.map(v => times(back(m, sub(v, at)), 1 / size)), n: t.n.map(n => unit(back(m, n))) }))
// A strap from one end of an instrument to the other, lying on whoever wears it
const STRAP = 'leather_brown', corners = [[0, 0], [1, 0], [1, 1], [0, 1]]
function strapped(who, b, { ends, via }) {
  const m = measure(who), low = [0, 0.12 * m.torso, 0], flat = v => add(back(b.chest.axes, sub(v, b.chest.at)), low), rows = laidOn(who, [flat(ends[0]), ...via.map(v => onBody(who, v)), flat(ends[1])], { wide: 0.045 * m.tall }).map(row => row.map(v => on(b.chest, sub(v, low))))
  return rows.slice(1).flatMap((row, i) => [0, 1].flatMap(j => {
    const quad = corners.map(([a, c]) => ({ p: (a ? row : rows[i])[j + c], t: [(j + c) * 0.11, (i + a) * 0.13] })), [p, q, , r] = quad.map(c => c.p), n = unit(cross(sub(q, p), sub(r, p)))
    return [[0, 1, 2], [0, 2, 3]].map(list => ({ p: list.map(k => quad[k].p), n: [n, n, n], t: list.map(k => quad[k].t), texture: STRAP, double: true }))
  }))
}
// Both of them at a moment from perform or performer, with the person at the origin
export function together(whoSkin, who, skin, rig, { stance, own, place, worn }) {
  const b = worn && bones(who, stance), strap = worn && Instrument.of(rig).strap(worn, who, b, place)
  return [...posed(whoSkin, who, { stance }), ...placed(posed(skin, rig, { stance: own }), place), ...(strap ? strapped(who, b, strap) : [])]
}

// A stool winds up or down until it meets whoever sits on it, and stays so as they come and go
const SEAT = 0.46, heights = new WeakMap()
export function wound(stool, sitter, who) {
  if (!heights.has(who)) {
    const { tall } = measure(who), low = posed(sitter, who, { stance: MOVES.sit.at(0, who) }).reduce((least, { p }) => p.reduce((m, [x, y, z]) => (Math.abs(x) < 0.16 * tall && z > -0.14 * tall && z < 0.03 * tall ? Math.min(m, y) : m), least), 1)
    heights.set(who, clamp((low + 0.02) / SEAT, 0.8, 1.5))
  }
  return stool.map(t => ({ ...t, p: t.p.map(([x, y, z]) => [x, y * heights.get(who), z]) }))
}
// For a spot in a place. Either a person says what they are playing, { prop, way, act, tune }, or an instrument says who plays it,
// and then that is what stays where the spot is. stool is a prop to put under them
const named = v => (typeof v === 'string' ? { prop: v } : v)
export function accompanied(spot, props, skin, play = {}) {
  const { own, rig, who, tool, now } = arranged(spot, props, play), sitter = skin(who.prop), all = together(sitter, own, skin(tool.prop), rig, now)
  if (spot.stool) all.push(...wound(skin(spot.stool), sitter, own))
  // held is where the instrument is from the spot, for what is plugged into it
  return Object.assign(spot.player ? undone(all, now.place) : all, { held: now.place })
}
// Who has what there, and how, without any triangles
export function arranged(spot, props, play = {}) {
  const tool = spot.player ? { prop: spot.prop, ...play } : named(spot.playing), who = spot.player ? named(spot.player) : { prop: spot.prop, play }, { rig } = props[tool.prop], own = props[who.prop].rig
  const { seconds = 0, seed, look } = play, { pose: { action, ...pose } = {} } = own, idle = pose.move && !who.play?.move ? { ...pose, move: undefined } : pose, how = { ...idle, ...who.play, ...tool, seconds: tool.every ? seconds % tool.every : seconds, seed }
  // What to look at is given from the spot, so for a player it has to go round by the instrument
  const now = perform(own, rig, { ...how, look: look && (spot.player ? spotOn(perform(own, rig, { ...how, look: undefined }).place, look) : look) })
  return { own, rig, who, tool, now }
}
