// Someone who takes things, carries them, puts them down, presses, and plugs in. Runs in any JS host.
// handler keeps a person going from frame to frame, as player does, and everything they handle with them. Things are in the world, and
// so is the person, at where: { at, turn }. What is picked up stays exactly as it was in the hand from that moment, and what is let go
// falls from where it is, so nothing ever jumps. Work is done in the order it was asked for
import { add, axes, back, clamp, cross, dot, ease, inside, mix, on, sub, through, times, unit } from './bones.js'
import { bones, measure } from './humanoid.js'
import { gripOf } from './grip.js'
import { endOf, spread } from './hand.js'
import { onTheWay } from './instrument.js'
import { player } from './rig.js'
import { calmed, handFor, helped, reach } from './reach.js'
import { packing } from './things.js'
import { footing, shaken } from './force.js'
import { bodyWeighs } from './mass.js'
import { meeting, normalOf } from './solids.js'
import { effectOf } from './strength.js'
import { outOf, trunkSkin } from './torso.js'

const SIDES = ['r', 'l'], G = 9.81, UP = [0, 1, 0], LEANS = ['lean', 'twist', 'roll']
const OPEN = [[14, 18, 6], [14, 20, 1], [16, 22, -5], [18, 24, -10], [40, 44, 2]], SIDED = [[10, 12, 4], [10, 12, 0], [11, 13, -4], [12, 14, -8], [40, 20, 4]]
const flatWay = v => unit([v[0], 0, v[2]]), headingOf = a => Math.atan2(a[2][0], a[2][2]) * 57.2958, placeOf = ({ at, axes: a }) => ({ at, axes: a })
const between = (a, b, t) => a.map((d, i) => d.map((v, j) => mix(v, b[i][j], t)))
const toward = (a, b, t) => placeOf(onTheWay({ ...a, size: 1 }, { ...b, size: 1 }, t))
// A goal for a wrist as a place, and a place as a goal
const asPlace = g => {
  const y = unit(g.way), z = unit(sub(g.thumb, times(y, dot(g.thumb, y))))
  return { at: g.at, axes: [cross(y, z), y, z] }
}
const asGoal = (p, k, size, { flat = [0, 0, 0], ...more }) => ({ at: spread(p, flat, k, size), flat, way: p.axes[1], thumb: p.axes[2], ...more })
// Axes tipped over toward a level way, by so many degrees
const tipped = (rows, to, degrees) => {
  const w = flatWay(to), side = cross(UP, w), c = Math.cos(degrees / 57.2958), s = Math.sin(degrees / 57.2958)
  return rows.map(v => add(times(side, dot(v, side)), add(times(add(times(UP, c), times(w, s)), v[1]), times(add(times(w, c), times(UP, -s)), dot(v, w)))))
}
// Where a wrist goes so that what it has comes to a place
const bringing = (rel, to) => {
  const turn = inside(to.axes, [0, 1, 2].map(i => rel.axes.map(row => row[i])))
  return { at: sub(to.at, through(turn, rel.at)), axes: turn }
}

// Turned about an axis, by so many degrees
const spun = (v, axis, degrees) => {
  const c = Math.cos(degrees / 57.2958), s = Math.sin(degrees / 57.2958)
  return add(add(times(v, c), times(cross(axis, v), s)), times(axis, dot(axis, v) * (1 - c)))
}

export function handler(rig, { where = { at: [0, 0, 0], turn: 0 }, move = 'stand', mood, seed } = {}) {
  const m = measure(rig), size = m.hands, body = player(rig, { move, mood, seed }), things = new Map(), queue = []
  let events = [], task = null, shows = 0, show = 0, strained = 0, last = null, bent = { lean: 0, twist: 0, roll: 0, hips: [0, 0, 0] }, missed = 0
  // has is what each hand holds: { id, rel } in the space of its bone, { id, hang } or { id, both }. arms is what each does: how it
  // moves now, where it was when that began, and what its fingers do
  const has = [null, null], arms = [0, 1].map(() => ({ mode: 'idle', t: 9, elbow: 0, best: 0, flat: [0, 0, 0] })), lately = [null, null]
  // What a blow leaves in the body that gives or gets it, and what the feet do to the ground
  const weight = bodyWeighs(rig), solids = new Map(), recoil = shaken({ kilos: weight * 0.45 }), ground = footing(rig, { kilos: weight })
  const spin = () => axes(0, where.turn), homeWay = v => back(spin(), v), outWay = v => through(spin(), v), home = p => homeWay(sub(p, where.at)), out = p => add(where.at, outWay(p))
  const homeOf = p => ({ at: home(p.at), axes: p.axes.map(homeWay) }), worldOf = p => ({ at: out(p.at), axes: p.axes.map(outWay) })
  const say = (kind, more) => { events.push({ kind, ...more }) }
  const palmOf = p => add(p.at, times(p.axes[1], m.palm))
  const pointOn = (t, v) => add(t.at, through(t.axes, v))
  const loadOf = id => things.get(id).made.kilos + (things.get(id).pack?.inside.reduce((sum, v) => sum + loadOf(v.id), 0) ?? 0)
  const fingersFor = made => gripOf(made.grab.hold, size, rig.anatomy).fingers
  // The way a handle has to go to point ahead, whichever end of it is nearer
  const lined = (made, turn = 0) => {
    const own = Math.abs(made.grab.handle[0]) > 0.5 ? 90 : 0
    return own + Math.round((turn - own) / 180) * 180
  }
  // A hand that is free, the one on that side if it can be
  const handy = (id, asked) => {
    const i = asked ? SIDES.indexOf(asked) : has[0] ? 1 : has[1] ? 0 : home(things.get(id).at)[0] > 0.25 ? 1 : 0
    return has[i] ? null : i
  }

  // ---- Where a hand goes to take a thing as it stands: { hold, at, way, thumb, come }, where come is the way it arrives
  const grasp = (t, i) => {
    const { grab } = t.made, at = pointOn(t, grab.at), from = flatWay(sub(at, out([i ? 0.12 : -0.12, 0, 0]))), handle = through(t.axes, grab.handle), hold = gripOf(grab.hold, size, rig.anatomy), k = i ? 1 : -1
    const taking = (handleTo, edge, come) => ({ hold, ...handFor(hold, { at, handle: handleTo, edge }, k, size), flat: hold.at, come })
    if (grab.edge) return taking(handle, through(t.axes, grab.edge), handle)
    if (t.made.hangs) return taking(dot(handle, from) < 0 ? times(handle, -1) : handle, [0, -1, 0], [0, -1, 0])
    if (grab.thin) {
      const thin = through(t.axes, grab.thin), ahead = dot(thin, from) < 0 ? times(thin, -1) : thin
      // One that shows its front is taken by the side, with the fingers behind it
      if (dot(ahead, from) > 0.6) return taking(handle, ahead, times(cross(UP, ahead), -k))
      // One that shows its edge is taken from above
      const across = dot(thin, outWay([-k, 0, 0])) < 0 ? times(thin, -1) : thin, top = gripOf({ ...grab.hold, deep: t.made.size[1] / 2 }, size, rig.anatomy)
      return { hold: top, ...handFor(top, { at: pointOn(t, times(add(t.made.low, t.made.high), 0.5)), handle: times(from, -1), edge: across }, k, size), come: [0, -1, 0] }
    }
    // Fingers ahead and somewhat down, with the thumb on the near side
    const down = t.made.size[1] < 0.07 ? 0.9 : 0.35, edge = add(times(from, Math.cos(down)), [0, -Math.sin(down), 0])
    return taking(sub(handle, times(edge, dot(handle, edge))), edge, edge)
  }
  // Both hands at the sides of a thing
  const sidesOf = ({ made }, spot) => [0, 1].map(i => {
    const s = i ? 1 : -1, { at, half } = made.grab, side = spot.axes[0], face = dot(side, outWay([1, 0, 0])) < 0 ? -1 : 1, palm = add(spot.at, through(spot.axes, add(at, [s * face * (half + 0.013), 0, 0]))), ahead = outWay([0, 0, 1]), y = unit(sub(ahead, times(side, dot(ahead, side))))
    return { at: sub(palm, times(y, m.palm)), axes: [cross(y, UP), y, UP], come: times(side, -s * face) }
  })
  // A path that leaves and comes the right way
  const path = (a, b, t, { leave = [0, 0, 0], come = [0, 0, 0] }) => {
    const k = ease(t), n = 1 - k, far = Math.hypot(...sub(b.at, a.at)), p1 = add(a.at, times(leave, Math.min(0.14, far * 0.4))), p2 = sub(b.at, times(come, Math.min(0.16, far * 0.5)))
    return { at: [0, 1, 2].map(j => n ** 3 * a.at[j] + 3 * n * n * k * p1[j] + 3 * n * k * k * p2[j] + k ** 3 * b.at[j]), axes: toward(a, b, k).axes }
  }
  // Out of the body, for a wrist that would go through it
  const clearOf = p => {
    const { chest } = bones(rig, last), f = trunkSkin(rig), q = add(back(chest.axes, sub(p, chest.at)), [0, 0.12 * m.torso, 0]), d = f(...q), room = 0.075 * m.tall
    return d < room && q[1] > 0 && q[1] < 0.5 * m.torso ? add(p, through(chest.axes, times(outOf(f, q), room - d))) : p
  }

  // How deep a point is in the trunk, with room round it, and the way out
  const sunk = (chest, p, room) => {
    const f = trunkSkin(rig), q = add(back(chest.axes, sub(p, chest.at)), [0, 0.12 * m.torso, 0]), d = room - f(...q)
    return d > 0 && q[1] > -0.1 * m.torso ? { d, out: through(chest.axes, outOf(f, q)) } : null
  }
  // A tool turns in front of whoever holds it and never through them. p is the place of the wrist at home, and stays where it is
  const turnedOut = (chest, p, i) => {
    const { made } = things.get(has[i].id), rel = relOf(i), room = 0.012 * m.tall + made.grab.hold.r
    let turn = p.axes
    for (const _ of Array(5).keys()) {
      const root = add(p.at, through(turn, rel.at)), along = through(turn, rel.axes[1])
      const worst = [...[1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3].map(v => made.low[1] * v), made.high[1] * 0.3, made.high[1] * 0.6, made.high[1]].reduce((best, y) => {
        const s = sunk(chest, add(root, times(along, y)), room)
        return s && s.d > (best?.d ?? 0.001) ? { ...s, arm: sub(add(root, times(along, y)), p.at) } : best
      }, null)
      if (!worst) break
      const { d, out: way, arm } = worst, axis = cross(arm, way), long = Math.hypot(...axis)
      if (long < 1e-4) break
      turn = turn.map(v => spun(v, times(axis, 1 / long), Math.min(30, (d / long) * 57.2958)))
    }
    return { at: p.at, axes: turn }
  }
  // Only what has a long end behind the hand needs that
  const isLong = ({ made }) => made.tool && made.low[1] < -0.25
  const freed = (p, i) => (has[i]?.rel && isLong(things.get(has[i].id)) ? worldOf(turnedOut(bones(rig, last).chest, homeOf(p), i)) : p)

  // ---- Work. Each job is a list of steps: { i, long, goal, close, done }, where goal gives a place for the wrist in the world and
  // close how far the fingers are closed at the start and the end
  const later = make => {
    queue.push(make)
    return me
  }
  const take = (id, i) => {
    const t = things.get(id)
    t.inside = t.falls = t.port = null
    t.held = i
    if (t.made.both) has[0] = has[1] = { id, both: true }
    else if (t.made.hangs) has[i] = { id, hang: { turn: lined(t.made, headingOf(t.axes) - headingOf(worldOf(bones(rig, last).chest).axes)), swing: [0, 0], pace: [0, 0], was: null, speed: [0, 0, 0], from: t.axes, come: 0 } }
    else {
      const hand = worldOf(bones(rig, last)[`hand_${SIDES[i]}`])
      has[i] = { id, rel: { at: back(hand.axes, sub(t.at, hand.at)), axes: t.axes.map(row => back(hand.axes, row)) } }
    }
    say('took', { id, hand: SIDES[i] })
  }
  const release = (i, id, falls) => {
    const t = things.get(id)
    if (t.made.both) has[0] = has[1] = null
    has[i] = null
    t.held = null
    t.falls = falls && { speed: 0, ...falls }
  }
  const relOf = i => has[i]?.rel ?? { at: [0, 0, 0], axes: axes() }
  // The hand leaves what it let go of
  const away = (i, shape, by) => ({ i, long: 0.3, goal: from => ({ at: add(from.at, by(from)), axes: from.axes }), close: [0, 0], shape })

  const me = {
    body, things, solids, weight, arms,
    get where() { return where }, set where(v) { where = v },
    get busy() { return Boolean(task || queue.length) }, get holding() { return { r: has[0]?.id ?? null, l: has[1]?.id ?? null } },
    // What a hand carries, with all that is in it
    kilos: hand => (has[SIDES.indexOf(hand)] ? loadOf(has[SIDES.indexOf(hand)].id) : 0),
    // A thing in the world. made is from thingOf or plugOf
    add(id, made, { at = [0, 0, 0], turn = 0, axes: own } = {}) {
      things.set(id, { id, made, at, axes: own ?? axes(...(Array.isArray(turn) ? turn : [0, turn, 0])), held: null, inside: null, falls: null, port: null, pack: made.room && packing(made.room) })
      return me
    },
    // Already in a hand, as when a scene starts
    give(id, hand = 'l') {
      const i = SIDES.indexOf(hand), t = things.get(id), k = i ? 1 : -1
      last ??= body.step(0).stance
      t.axes = axes(0, where.turn + (t.made.hangs ? lined(t.made) : 0))
      if (!t.made.hangs && !t.made.both) {
        const hold = gripOf(t.made.grab.hold, size, rig.anatomy), wrist = worldOf(bones(rig, last)[`hand_${hand}`]), own = asPlace(handFor(hold, { at: [0, 0, 0], handle: t.made.grab.handle, edge: t.made.grab.edge ?? [0, 0, 1] }, k, size))
        t.axes = own.axes[0].map((_, n) => own.axes.reduce((sum, row, j) => add(sum, times(wrist.axes[j], row[n])), [0, 0, 0]))
        // A tool with a head lies a little aslant in the fist, more in line with the arm
        if (t.made.hits) t.axes = t.axes.map(v => spun(v, wrist.axes[0], k * 18))
        t.at = add(wrist.at, sub(through(t.axes, times(own.at, -1)), through(t.axes, t.made.grab.at)))
      }
      take(id, i)
      if (has[i].hang) has[i].hang.come = 1
      // Straight into how it is carried
      arms[i].t = 9
      me.step(0)
      events = []
      return me
    },
    // Whether they can touch a point from where they stand, with some leaning
    reaches(point) {
      const p = home(point)
      return helped(rig, last ?? body.step(0).stance, [p[0] <= 0 ? p : null, p[0] > 0 ? p : null]).left < 0.03
    },
    pick: (id, { hand } = {}) => later(() => {
      const t = things.get(id)
      if (t.held !== null) return say('held', { id })
      const i = t.made.both ? (has[0] || has[1] ? null : 0) : handy(id, hand)
      if (i === null) return say('hands_full', { id })
      if (!me.reaches(pointOn(t, t.made.grab.at))) return say('too_far', { id })
      if (t.made.both) {
        const front = () => ({ at: out([0, m.hip + 0.08 * m.torso - t.made.grab.at[1], 0.1 * m.tall + m.spare + t.made.size[2] / 2 + 0.06]), axes: spin() })
        return { look: () => t.at, steps: [{ both: t, take: true, done: () => take(id, 0) }, { both: t, goal: front, long: 0.8 + t.made.kilos * 0.03 }] }
      }
      const g = grasp(t, i), to = asPlace(g), shape = g.hold.fingers, aside = t.made.hangs ? [0, 0, 0] : times(flatWay(outWay([0, 0, 1])), -0.1)
      return {
        look: () => t.at, steps: [
          { i, far: true, flat: g.flat, goal: () => to, come: g.come, close: [null, 0], shape }, { i, long: 0.18, goal: () => to, close: [0, 1], shape, done: () => take(id, i) },
          // Up first and then off, so that it does not drag over what is next to it
          { i, long: 0.34 + t.made.kilos * 0.03, goal: () => ({ at: add(to.at, add([0, 0.05, 0], aside)), axes: to.axes }), leave: UP, close: [1, 1], shape },
        ],
      }
    }),
    // Put what a hand has somewhere. at is where its own origin goes
    place: (id, { at, turn } = {}) => later(() => {
      const t = things.get(id), i = t.held
      if (i === null) return say('not_held', { id })
      const spot = { at, axes: axes(0, turn ?? headingOf(t.axes)) }
      if (t.made.both) return { look: () => at, steps: [{ both: t, goal: () => spot, done: () => {
        release(0, id)
        say('put', { id })
      } }] }
      const shape = fingersFor(t.made), hang = has[i].hang, held = hang && gripOf(t.made.grab.hold, size, rig.anatomy)
      const goal = up => () => (hang ? asPlace(handFor(held, { at: add(at, add([0, up, 0], through(spot.axes, t.made.grab.at))), handle: lately[i] ? outWay(lately[i].axes[2]) : outWay([0, 0, 1]), edge: [0, -1, 0] }, i ? 1 : -1, size)) : bringing(relOf(i), { at: add(at, [0, up, 0]), axes: spot.axes }))
      return { look: () => at, steps: [{ i, far: true, goal: goal(0.04), come: [0, -1, 0], close: [1, 1], shape }, { i, long: 0.24, goal: goal(0.002), close: [1, 1], shape, done: () => {
        release(i, id, { at, axes: spot.axes })
        say('put', { id })
      } }, { i, long: 0.16, goal: from => from, close: [1, 0], shape }, away(i, shape, from => (hang ? [0, 0.1, 0] : times(from.axes[1], -0.12)))] }
    }),
    // Put it into a basket or a box where there is still room. The one in the other hand is held out for it
    stow: (id, into) => later(function make() {
      const t = things.get(id), c = things.get(into), i = t.held
      if (i === null) return say('not_held', { id })
      // First the basket comes forward, and then there is something to aim at
      if (c.held !== null && show < 0.97) {
        queue.unshift(make)
        return { steps: [{ idle: true, long: 0.08, shows: into }] }
      }
      const near = (dot(sub(where.at, c.at), c.axes[2]) >= 0 ? 1 : -1) * (c.held === null ? 1 : -1), { made } = t, spot = c.pack?.find(made.size, near)
      if (!spot) return say('full', { id, into, full: c.pack?.full ?? 1 })
      const { room } = c.made, shape = fingersFor(made), mid = times(add(made.low, made.high), 0.5), side = Math.sign(spot.at[2] - room.at[2]) || near || 1
      // A round thing can stand any way round, so the hand keeps it as it is. A box goes the way there is room for, front or back first
      const now = headingOf(t.axes.map(v => back(c.axes, v))), ways = (made.round ? [-75, -50, -25, 0, 25, 50, 75].map(v => now + v) : [spot.turn, spot.turn + 180]).flatMap(v => [0, 25, 45].map(tip => [v, tip])), points = back(c.axes, worldOf(lately[i]).axes[1])
      let [turn, tip] = [now, 0]
      const lies = y => {
        const own = axes(0, turn), off = through(own, [mid[0], 0, mid[2]])
        return { at: [spot.at[0] - off[0], y, spot.at[2] - off[2]], axes: own }
      }
      // The hand goes no lower than the rim, and from there the thing falls by itself
      const rest = lies(spot.at[1] - made.low[1] + 0.002), drop = Math.max(rest.at[1], room.at[1] + room.size[1] + 0.02 - made.grab.at[1])
      const goal = (y, aside = 0) => () => {
        // It may be tipped a little on its way in, with the fingers down, as a straight wrist wants it
        const p = lies(y), held = add(p.at, through(p.axes, made.grab.at)), own = tipped(p.axes, through(axes(0, turn - now), points), tip)
        return bringing(relOf(i), { at: pointOn(c, add(sub(held, through(own, made.grab.at)), [0, 0, aside * side])), axes: own.map(v => through(c.axes, v)) })
      }
      // Whichever is easiest on the wrist
      const flat = gripOf(made.grab.hold, size, rig.anatomy).at, use = way => { [turn, tip] = way }
      use(ways.map(way => {
        use(way)
        return { way, cost: easiest(i, goal(drop)(), flat)[1] + way[1] * 0.006 }
      }).sort((a, b) => a.cost - b.cost)[0].way)
      const step = { i, shape, shows: into }
      return {
        look: () => pointOn(c, room.at), steps: [
          { ...step, far: true, goal: goal(drop + 0.16, 0.05), close: [1, 1] }, { ...step, long: 0.36, goal: goal(drop), close: [1, 1], done: () => {
            c.pack.put(id, spot)
            release(i, id, { into, ...rest })
            say('stowed', { id, into, full: c.pack.full, kilos: loadOf(into) })
          } }, { ...step, long: 0.16, goal: from => from, close: [1, 0] }, { ...away(i, shape, () => [0, 0.14, 0]), shows: into },
        ],
      }
    }),
    // A finger on a button or a key. way points out of what is pressed, and deep is how far it goes in
    press: (at, { way = [0, 0, 1], hand, deep = 0.004, hold = 0.12, newtons = 3 } = {}) => later(() => {
      const i = hand ? SIDES.indexOf(hand) : home(at)[0] > 0.1 ? 1 : 0, k = i ? 1 : -1, shape = gripOf({ kind: 'press' }, size, rig.anatomy).fingers, level = Math.abs(way[1]) > 0.7, ahead = outWay([0, 0, 1])
      if (has[i]) return say('hands_full', {})
      if (!me.reaches(at)) return say('too_far', {})
      const y = unit(level ? add(times(way, -0.75), times(ahead, 0.66)) : times(way, -1)), palm = level ? times(ahead, -1) : [0, -1, 0], low = unit(sub(palm, times(y, dot(palm, y)))), z = times(cross(low, y), k), turn = [cross(y, z), y, z], [a, c, o] = endOf('index', shape[0], rig.anatomy)
      const tip = times(add(add(times(y, a), times(z, c)), times(turn[0], o * k)), size), goal = off => () => ({ at: sub(add(at, times(way, off)), tip), axes: turn }), step = { i, shape, flat: [a, c, o], close: [1, 1] }
      return {
        look: () => at, steps: [
          { ...step, far: true, goal: goal(0.04), come: times(way, -1), close: [null, 1] }, { ...step, long: 0.16, goal: goal(0), done: () => say('touched', { at }) }, { ...step, long: 0.05, goal: goal(-deep), done: () => say('pressed', { at, newtons }) },
          { ...step, long: hold, goal: goal(-deep) }, { ...step, long: 0.18, goal: goal(0.05), done: () => say('let_go', { at }) },
        ],
      }
    }),
    // A plug into a port: at and way are those of the port, with way pointing out of it. It lines up in front, then goes straight in
    plug: (id, { at, way = [0, 0, 1], port, newtons = 20 }) => later(() => {
      const t = things.get(id), i = t.held
      if (i === null) return say('not_held', { id })
      if (!me.reaches(at)) return say('too_far', { id })
      // Nobody can get round to the back of a thing from in front of it
      if (dot(unit(sub(at, out([0, at[1] - where.at[1], 0]))), way) > 0.6) return say('wrong_side', { id })
      const z = times(way, -1), up = Math.abs(way[1]) > 0.8 ? outWay([0, 0, way[1] > 0 ? 1 : -1]) : UP, y = unit(sub(up, times(z, dot(up, z)))), turn = [cross(y, z), y, z], deep = t.made.size[2] * 0.35, shape = fingersFor(t.made), step = { i, shape, close: [1, 1] }
      const goal = off => () => bringing(relOf(i), { at: add(at, times(way, off)), axes: turn })
      return {
        look: () => at, steps: [
          { ...step, far: true, goal: goal(0.07), come: z }, { ...step, long: 0.3, goal: goal(0.006) },
          { ...step, long: 0.24, goal: goal(-deep), done: () => {
            release(i, id)
            Object.assign(t, { port: port ?? true, way })
            say('plugged', { id, port, newtons, off: Math.hypot(...sub(t.at, add(at, times(way, -deep)))) })
          } },
          { ...step, long: 0.16, goal: from => from, close: [1, 0] }, away(i, shape, () => times(way, 0.09)),
        ],
      }
    }),
    // Out it comes, by the plug and not by the cable
    unplug: (id, { hand } = {}) => later(() => {
      const t = things.get(id), { way = [0, 0, 1] } = t, i = handy(id, hand)
      if (t.held !== null) return say('held', { id })
      if (i === null) return say('hands_full', { id })
      const g = grasp(t, i), to = asPlace(g), shape = g.hold.fingers
      return { look: () => t.at, steps: [{ i, far: true, flat: g.flat, goal: () => to, come: times(way, -1), close: [null, 0], shape }, { i, long: 0.18, goal: () => to, close: [0, 1], shape, done: () => {
        take(id, i)
        say('unplugged', { id })
      } }, { i, long: 0.32, goal: () => ({ at: add(to.at, times(way, 0.12)), axes: to.axes }), close: [1, 1], shape }] }
    }),
    // Let go of it where it is. floor is how high the ground is there
    drop: (hand = 'r', { floor = 0 } = {}) => later(() => {
      const i = SIDES.indexOf(hand), id = has[i]?.id
      if (!id) return null
      const t = things.get(id)
      release(i, id, { at: [t.at[0], floor - t.made.low[1], t.at[2]], axes: axes(0, headingOf(t.axes)) })
      return say('dropped', { id })
    }),
    // Something that a swing can meet, from solids.js
    solid(made) {
      solids.set(made.id, made)
      return me
    },
    // A push from outside, such as a blow that lands on them, in newton seconds in the world
    shove(impulse) {
      recoil.push(homeWay(impulse))
      return me
    },
    // Swing what a hand has at a point. way is over, side or thrust, normal points out of what is hit there, and power is 1 for a good
    // swing. The tool stops at the first solid it meets, wherever that is, and with nothing in the way it goes on past the point
    strike: (aim, { way = 'over', normal, power = 1, hand } = {}) => later(() => {
      const i = hand ? SIDES.indexOf(hand) : has[0] && things.get(has[0].id).made.hits ? 0 : 1, t = has[i] && things.get(has[i].id)
      if (!t?.made.hits) return say('not_held', {})
      const { made } = t, k = i ? 1 : -1, hit = (way === 'thrust' ? made.hits.find(h => h.way === 'point') : made.hits.find(h => h.way !== 'point')) ?? made.hits[0], head = hit.from.map((v, n) => mix(v, hit.to[n], hit.way === 'edge' ? 0.72 : 0.5)), near = meeting([{ from: [0, 0, 0], to: [0, 0, 0], r: 0 }], { at: aim, axes: axes() }, solids.values())
      // An aim just beside a solid means the solid, and a blow is meant to go a little way in, so that it is the solid that stops it
      const wall = near.gap < 0.2 && normalOf(near.solid, aim), deeper = way === 'thrust' ? 0.03 : way === 'over' && wall && Math.abs(wall[1]) < 0.6 ? 0.05 : 0, at = wall ? sub(aim, times(wall, near.gap + deeper)) : aim
      const b = bones(rig, last), shoulder = out(made.two ? on(b.chest, [k * m.shoulder[0] * 0.35, m.shoulder[1], 0]) : b[`upper_${SIDES[i]}`].at), from = unit(sub(at, shoulder)), ahead = flatWay(from), n = normal ?? (near.gap < 0.15 ? normalOf(near.solid, at) : times(ahead, -1))
      // A hammer has to land flat, so it lines up with what it hits. A sword or a staff comes down or across, with the hand at an easy height
      const across = cross(UP, ahead), flat = way !== 'thrust' && hit.from[2] > 0.05, easy = add(shoulder, add(times(ahead, 0.4 * m.arm), [0, -0.22 * m.arm, 0])), line = unit(sub(at, easy))
      const z = way === 'side' ? unit(add(times(across, -k), times(n, flat ? -0.5 : 0))) : way === 'thrust' ? UP : flat ? times(n, -1) : [0, -1, 0], plain = way === 'thrust' ? from : !flat ? line : Math.abs(z[1]) > 0.7 ? ahead : add(UP, times(ahead, way === 'side' ? 3 : 0.35)), y = unit(sub(plain, times(z, dot(plain, z))))
      const square = way === 'thrust' || !flat ? [cross(y, unit(sub(z, times(y, dot(z, y))))), y, unit(sub(z, times(y, dot(z, y))))] : [cross(y, z), y, z], tip = add(head, way === 'thrust' ? [0, hit.r, 0] : [0, 0, hit.r]), about = way === 'thrust' ? y : z
      // How far the end of a handle behind the hand would go into the body
      const { chest: ribs } = b, buried = ({ at: p, axes: turned }) => {
        const held = bringing({ at: [0, 0, 0], axes: axes() }, { at: p, axes: turned }), rel = relOf(i), root = add(held.at, through(held.axes, rel.at)), along = through(held.axes, rel.axes[1])
        return Math.max(0, ...[0.15, 0.3, 0.4, 0.5, 0.6, 0.7, 0.85, 1].map(t => 0.02 * m.tall + made.grab.hold.r - trunkSkin(rig)(...add(back(ribs.axes, sub(home(add(root, times(along, made.low[1] * t))), ribs.at)), [0, 0.12 * m.torso, 0]))))
      }
      // The handle may come from a little aside or from above, whichever is kinder to the wrist
      const tries = (isLong(t) ? [0, 15, 30, 45, 60, -15, -30, -45] : [0, 20, 40, -20]).flatMap(yaw => [0, 10, 20].map(tilt => {
        const turn = square.map(v => spun(spun(v, square[0], way === 'thrust' ? 0 : -tilt), about, -k * yaw)), place = bringing(relOf(i), { at: sub(at, through(turn, tip)), axes: turn })
        const [elbow, cost] = easiest(i, place, [0, 0, 0], [-0.5, 0.2, 0.9])
        return { turn, place, elbow, cost: cost + Math.abs(yaw) * 0.004 + tilt * 0.02 + buried(place) * 60 + (made.two ? Math.max(0, 0.36 * m.arm - dot(sub(place.at, shoulder), ahead)) * 8 : 0) }
      })).sort((p, q) => p.cost - q.cost), { turn, place: meets } = tries[0], [x] = turn
      if (!me.reaches(palmOf(meets))) return say('too_far', {})
      // s is how far the swing has got: 0 drawn back, 1 where it should land. The arm turns about the shoulder and the wrist adds to it
      const track = s => {
        const back = (1 - s) * (0.6 + power * 0.4)
        if (way === 'thrust') return { at: sub(meets.at, times(y, back * 0.32 * m.arm)), axes: meets.axes }
        const arm = -back * (way === 'side' ? 42 : 50), hold = -back * (made.two ? 48 : 62)
        return { at: add(shoulder, spun(sub(meets.at, shoulder), x, arm)), axes: meets.axes.map(v => spun(v, x, arm + hold)) }
      }
      const headAt = s => {
        const p = track(s), rel = relOf(i)
        return add(add(p.at, through(p.axes, rel.at)), through(inside(p.axes, rel.axes), head))
      }
      // A heavy head is slower, and two hands are faster with it than one
      const wide = Math.hypot(...sub(headAt(1.02), headAt(0.98))) / 0.04, speed = ((way === 'thrust' ? 5.5 : 12.5) * power * (made.two ? 1.12 : 1) * Math.sqrt(m.tall)) / (1 + made.kilos / (made.two ? 9 : 5)), long = (1.6 * wide) / speed, shape = fingersFor(made), step = { i, shape, close: [1, 1], flat: [0, 0, 0], aim: meets, elbow: tries[0].elbow }
      const swing = { ...step, swing: true, track, long: long * 1.22, at: 0, stop: null, head, solidAt: at, hits: made.hits, reachOf: t => (t < long ? (t / long) ** 1.6 : 1 + (1.6 * (t - long)) / long), goal: () => swing.stop?.wrist ?? track(swing.at) }
      const after = () => swing.stop
      return {
        look: () => at, steps: [
          { ...step, far: true, goal: () => track(0), leave: UP }, { ...step, long: 0.06, goal: () => track(0) }, swing,
          // What is sharp goes as deep as it can cut, and then all of it stands still for a moment
          { ...step, long: 0.05, goal: from => (after() ? after().place : from) }, { ...step, long: 0.09, goal: from => from },
          { ...step, long: 0.2, goal: from => (after() ? track(after().s - 0.05 - after().back) : from) }, { ...step, long: 0.28, goal: from => (after() ? track(Math.max(0, after().s - 0.75)) : from) },
        ],
      }
    }),
    wait: long => later(() => ({ steps: [{ idle: true, long }] })),
    move(name, seconds) {
      body.move(name, seconds)
      return me
    },

    // Gives { stance, speed, things, events, missed }: the person in their own space, the things in the world, and how far in metres
    // the arms were too short
    step(dt) {
      const { stance: idle, speed } = body.step(dt)
      events = []
      last ??= idle
      if (!task && queue.length) {
        const next = queue.shift()()
        if (next?.steps) task = { ...next, n: -1, t: 0, long: 0 }
      }
      if (task) advance(dt)
      const doing = task?.steps[task.n], busy = doing?.both ? [0, 1] : doing && !doing.idle ? [doing.i] : [], look = task?.look?.()
      body.look(look ? home(look) : null)
      // Between two jobs it stays as it was
      if (doing || !queue.length) shows = doing?.shows ? 1 : 0
      show = clamp(show + (shows ? dt : -dt) / 0.7, 0, 1)
      // A heavy thing on one side is leaned away from
      const pulls = [0, 1].map(i => (has[i] && !has[i].both ? loadOf(has[i].id) : 0)), tip = clamp(((pulls[1] - pulls[0]) * 0.9) / m.tall ** 2, -9, 9)
      strained += (tip - strained) * (1 - Math.exp(-dt * 5))
      // What is left of a blow goes through the body and settles
      const { at: [rx, , rz], force } = recoil.step(dt), own = { ...idle, roll: idle.roll + strained - rx * 130, lean: idle.lean + rz * 130, hips: [idle.hips[0] + rx / m.leg, idle.hips[1], idle.hips[2] + rz / m.leg] }, b0 = bones(rig, { ...own, ...leant(own) })
      const goals = [0, 1].map(i => goalOf(i, b0, busy.includes(i), dt))
      // The body leans for the hands that work, and stands up again after
      const help = busy.length ? helped(rig, own, goals.map((g, i) => (busy.includes(i) ? home(palmOf(doing?.aim ?? arms[i].place)) : null))) : { stance: own, left: 0 }, soon = 1 - Math.exp(-dt * 11)
      missed = help.left
      // A back turns no faster than a back can
      for (const k of LEANS) bent[k] += clamp((help.stance[k] - own[k] - bent[k]) * soon, -110 * dt, 110 * dt)
      bent.hips = bent.hips.map((v, j) => v + (help.stance.hips[j] - own.hips[j] - v) * soon)
      const posed = () => reach(rig, { ...own, ...leant(own) }, goals)
      const before = last, struck = task?.steps.some(v => v.swing)
      last = doing?.swing && !doing.stop ? sweep(doing, posed, goals) : posed()
      if (!struck) last = calmed(rig, before, last, [0, 1].filter(i => goals[i] && before.shaped?.[i]), 2.2 * size * dt)
      let b = bones(rig, last)
      const other = helping(b, dt)
      if (other) {
        last = reach(rig, last, other)
        b = bones(rig, last)
      }
      for (const i of [0, 1]) lately[i] = { ...placeOf(b[`hand_${SIDES[i]}`]), fingers: last.shaped[i] ? last.fingers[i] : OPEN }
      settle(Object.fromEntries(['chest', 'hand_r', 'hand_l'].map(k => [k, worldOf(b[k])])), dt)
      const load = [...new Set(has.map(v => v?.id).filter(Boolean))].reduce((sum, id) => sum + loadOf(id), 0)
      return { stance: last, speed, things, events, missed, ground: ground.step(dt, last, { carrying: load }), shaking: force.map(v => -v) }
    },
  }
  const shown = () => ease(clamp(show, 0, 1))
  const leant = s => ({ ...Object.fromEntries(LEANS.map(k => [k, s[k] + bent[k]])), hips: s.hips.map((v, j) => v + bent.hips[j]) })

  // What an arm is after in this frame. When that changes, it goes there from where it is
  const goalOf = (i, b, works, dt) => {
    const arm = arms[i], own = has[i], mode = works ? 'work' : own ? own.id : has[1 - i] && things.get(has[1 - i].id).made.two ? 'help' : 'idle'
    if (arm.mode !== mode) Object.assign(arm, { mode, t: arm.mode === 'idle' && arm.t === 9 && !lately[i] ? 9 : 0, from: lately[i] })
    arm.t += dt
    const aside = works ? arm.best : 0.1
    arm.elbow += (aside - arm.elbow) * (1 - Math.exp(-dt * 6))
    const goal = (p, more) => asGoal(p, i ? 1 : -1, size, { elbow: arm.elbow, flat: arm.flat, ...more })
    if (works) return goal(homeOf(arm.place), { fingers: arm.fingers })
    const k = ease(clamp(arm.t / 0.5, 0, 1))
    if (!own && has[1 - i] && things.get(has[1 - i].id).made.two) return null
    if (!own) return k < 1 && arm.from ? goal(arm.from, { fingers: arm.from.fingers, weight: 1 - k }) : null
    const t = things.get(own.id), fingers = own.both ? SIDED : fingersFor(t.made)
    let want = own.hang ? hanging(b, i, t) : own.both ? homeOf(sidesOf(t, t)[i]) : carried(b, i, t)
    if (own.rel && isLong(t)) want = turnedOut(b.chest, want, i)
    arm.flat = own.both ? [m.palm / size, 0, 0] : gripOf(t.made.grab.hold, size, rig.anatomy).at
    return k < 1 && arm.from ? goal(toward(arm.from, want, k), { fingers: between(arm.from.fingers, fingers, k) }) : goal(want, { fingers })
  }
  // How far out the elbow has to be for the wrist to stay as straight as it can
  const easiest = (i, place, flat, elbows = [-1, -0.5, 0, 0.4, 0.8, 1.2]) => {
    const goal = asGoal(homeOf(place), i ? 1 : -1, size, { flat }), own = { ...last, elbows: [0, 0] }
    return elbows.map(elbow => {
      const s = reach(rig, own, i ? [null, { ...goal, elbow }] : [{ ...goal, elbow }, null]), b = bones(rig, s)
      const off = Math.acos(clamp(dot(b[`hand_${SIDES[i]}`].axes[1], goal.way), -1, 1)) + Math.acos(clamp(dot(b[`hand_${SIDES[i]}`].axes[2], goal.thumb), -1, 1))
      return [off * 5 + Math.hypot(s.wrists[i] / 36, s.palms[i] / 66) + Math.hypot(...sub(spread(b[`hand_${SIDES[i]}`], flat, i ? 1 : -1, size), goal.at)) * 20 + Math.abs(elbow) * 0.12 + Math.abs(s.rolls[i]) / 300, elbow]
    }).sort((x, y) => x[0] - y[0])[0].reverse()
  }
  // What is only held stays in front, upright and out of the way
  const carried = (b, i, t) => {
    const k = i ? 1 : -1, rel = relOf(i), ahead = flatWay(b.chest.axes[2]), at = on(b.chest, [k * (m.shoulder[0] + 0.02 * m.arm), m.shoulder[1] - 0.26 * m.arm, 0.28 * m.arm])
    if (t.made.tool) {
      // A tool points up and ahead, and a long one goes across the body to the other hand
      const { two } = t.made, side = cross(UP, ahead), y = unit(add(times(UP, 0.8), add(times(ahead, two ? (t.made.high[1] > 0.7 ? 0.12 : 0.35) : 0.75), times(side, two ? k * 0.45 : 0)))), z = unit(sub(ahead, times(y, dot(ahead, y))))
      return { ...bringing(rel, { at: [0, 0, 0], axes: [cross(y, z), y, z] }), at: on(b.chest, [k * (two ? m.shoulder[0] * 0.75 : m.shoulder[0] + 0.03 * m.arm), m.shoulder[1] - (two ? 0.3 : 0.36) * m.arm, (two ? 0.3 : 0.24) * m.arm + m.spare]) }
    }
    if (t.made.plug) return { at, axes: [cross(ahead, UP), ahead, UP].map(v => v) }
    // Upright, turned so that the hand points ahead
    const way = flatWay(through(rel.axes, [0, 0, 1]).map((_, n) => rel.axes[n][1])), turn = Math.atan2(ahead[0], ahead[2]) - Math.atan2(way[0], way[2])
    return { at, axes: bringing(rel, { at: [0, 0, 0], axes: axes(0, turn * 57.2958) }).axes }
  }
  // What hangs goes far enough out that it never meets a leg, or is held in front when something goes into it
  const hanging = (b, i, { made }) => {
    const k = i ? 1 : -1, hold = gripOf(made.grab.hold, size, rig.anatomy), half = (Math.abs(made.grab.handle[0]) > 0.5 ? made.size[2] : made.size[0]) / 2, leg = m.hipWide + 0.092 * m.wide.limbs * (1 + Math.max(0, rig.weight ?? 0) * 0.35) + m.spare * 0.6
    const x = Math.max(m.shoulder[0] + 0.02, leg + half + 0.03), low = Math.sqrt(Math.max(0.01, ((m.upper + m.fore + m.palm) * 0.98) ** 2 - (x - m.shoulder[0]) ** 2)), ahead = flatWay(b.chest.axes[2]), side = cross(UP, ahead), shoulder = on(b.chest, [k * m.shoulder[0], m.shoulder[1], 0])
    const down = add(shoulder, add(times(side, k * (x - m.shoulder[0])), add([0, -low, 0], times(ahead, 0.03))))
    // In front the arm is bent, and the handle goes across, as a fist round a bar wants it
    const front = add([b.hips.at[0], m.hip + 0.12 * m.torso, b.hips.at[2]], add(times(ahead, 0.11 * m.tall + m.spare + half + 0.03), times(side, k * (0.07 * m.tall + m.spare * 1.1)))), t = shown(), a = t * 90 / 57.2958
    return asPlace(handFor(hold, { at: add(down.map((v, j) => mix(v, front[j], t)), times(add(ahead, times(side, k)), Math.sin(t * Math.PI) * (0.05 + m.spare * 0.6))), handle: add(times(ahead, Math.cos(a)), times(side, -k * Math.sin(a))), edge: add([0, -1, 0], times(ahead, t * 0.8)) }, k, size))
  }

  // The other hand has the same handle further down, wherever that is now
  const helping = (b, dt) => {
    for (const i of [0, 1]) {
      const arm = arms[i], own = has[1 - i], made = own?.rel && things.get(own.id).made
      if (arm.mode !== 'help' || !made) continue
      const k = i ? 1 : -1, hold = gripOf(made.grab.hold, size, rig.anatomy), hand = b[`hand_${SIDES[1 - i]}`], turn = own.rel.axes.map(v => through(hand.axes, v)), top = on(hand, own.rel.at), from = b[`upper_${SIDES[i]}`].at, long = (m.upper + m.fore + m.palm) * 0.95, down = d => add(top, times(turn[1], -d))
      // It slides up the handle where the body is in the way, or where it would not get to
      const least = 0.1 * size, most = Math.max(made.two, least), fits = d => Math.hypot(...sub(down(d), from)) < long && back(b.chest.axes, sub(down(d), b.chest.at))[2] > 0.13 * m.tall + m.spare, room = Array.from({ length: 9 }, (_, n) => mix(most, least, n / 8)).find(fits) ?? least
      arm.down = arm.down === undefined || arm.t < 0.02 ? room : arm.down + (room - arm.down) * (1 - Math.exp(-dt * 16))
      const at = down(arm.down)
      const want = asPlace(handFor(hold, { at, handle: turn[1], edge: turn[2] }, k, size)), t = ease(clamp(arm.t / 0.45, 0, 1)), place = t < 1 && arm.from ? toward(arm.from, want, t) : want, goal = asGoal(place, k, size, { flat: hold.at, elbow: 0.3, fingers: t < 1 && arm.from ? between(arm.from.fingers, hold.fingers, t) : hold.fingers })
      return i ? [null, goal] : [goal, null]
    }
    return null
  }
  // A swing in small steps, each with the arm as it really is. The tool stands still in the moment that it touches something
  const sweep = (step, posed, goals) => {
    const { i } = step, t = things.get(has[i].id), list = [...solids.values()], sideOf = i ? 1 : -1
    const toolIn = s => {
      const hand = worldOf(bones(rig, s)[`hand_${SIDES[i]}`])
      return { at: on(hand, has[i].rel.at), axes: has[i].rel.axes.map(v => through(hand.axes, v)) }
    }
    const show = s => {
      const place = freed(step.track(s), i), g = asGoal(homeOf(place), sideOf, size, {})
      arms[i].place = place
      Object.assign(goals[i], { at: g.at, flat: g.flat, way: g.way, thumb: g.thumb })
      const stance = posed(), tool = toolIn(stance)
      return { s, stance, tool, meet: list.length ? meeting(step.hits, tool, list) : { gap: 1 } }
    }
    const from = step.time ?? 0, to = Math.min(task.t, task.long), parts = Math.max(1, Math.ceil((to - from) / 0.0035))
    let was = step.was ?? show(step.at), now = was, then = from
    for (const n of Array(parts).keys()) {
      const time = mix(from, to, (n + 1) / parts)
      now = show(step.reachOf(time))
      if (now.meet.gap <= 0 && was.meet.gap > 0) {
        let [a, z] = [was, now]
        const pace = (z.s - a.s) / (time - then)
        for (const _ of Array(9).keys()) {
          const half = show((a.s + z.s) / 2)
          if (half.meet.gap <= 0) z = half
          else a = half
        }
        landed(step, t, a, z, pace, was, time - then)
        step.at = a.s
        arms[i].place = step.stop.wrist
        step.time = task.t = task.long
        return a.stance
      }
      was = now
      then = time
    }
    Object.assign(step, { time: to, at: now.s, was: { ...now } })
    return now.stance
  }
  // What a blow does to what it meets, and to whoever gives it
  const landed = (step, t, a, z, pace, was, gone) => {
    const { meet } = z, { solid, hit, own } = meet, spotIn = p => add(p.tool.at, through(p.tool.axes, own)), moved = sub(spotIn(z), spotIn(was)), share = (z.s - was.s) / (pace * gone || 1), velocity = times(moved, 1 / Math.max(1e-5, gone * share)), normal = normalOf(solid, meet.at), speed = Math.max(0.1, -dot(velocity, normal)), at = sub(meet.at, times(normal, hit.r))
    const arm = weight * 0.05 * (t.made.two ? 1.8 : 1) * 0.35, kilos = t.made.kilos * 0.9 + arm, target = { kilos: solid.kilos, texture: solid.texture, size: solid.size, ...solid.what?.(at) }, long = Math.min(0.1, Math.hypot(...sub(hit.to, hit.from)) || 0.02, target.across ?? 1), stiff = t.made.stiff ?? 6e6
    const effect = effectOf({ way: hit.way, kilos, speed, area: hit.area, long, stiff }, target, solid.covers), impulse = times(unit(velocity), effect.impulse)
    const wrist = worldOf(bones(rig, a.stance)[`hand_${SIDES[step.i]}`]), depth = effect.through ? Math.max(effect.depth, 0.02) : effect.depth
    // From here on the arm is where it really got to
    arms[step.i].place = wrist
    step.stop = { s: a.s, wrist, place: { at: add(wrist.at, times(unit(velocity), depth)), axes: wrist.axes }, back: hit.way === 'blunt' && !solid.body ? 0.09 : 0.02 }
    recoil.push(times(homeWay(impulse), -0.5))
    solid.hit?.({ ...effect, at, normal, velocity, momentum: impulse })
    say('hit', { ...effect, id: solid.id, tool: t.id, at, normal, speed, velocity, momentum: impulse, part: target.name })
  }

  // ---- On to the next step when one is over
  const advance = dt => {
    task.t += dt
    if (task.n >= 0 && task.t < task.long) return blend()
    const before = task.steps[task.n]
    if (before) {
      task.t = task.long
      blend()
      before.done?.()
    }
    const step = task.steps[++task.n]
    if (!step) {
      task = null
      return null
    }
    task.t = 0
    task.long = step.long
    if (step.idle) return null
    for (const i of step.both ? [0, 1] : [step.i]) {
      const start = before && !before.idle ? arms[i].place : lately[i] ? worldOf(lately[i]) : worldOf(bones(rig, last)[`hand_${SIDES[i]}`])
      Object.assign(arms[i], { start, place: start, fingers: lately[i]?.fingers ?? OPEN, was: lately[i]?.fingers ?? OPEN })
    }
    if (!step.both) {
      const arm = arms[step.i]
      arm.flat = step.flat ?? (has[step.i] ? gripOf(things.get(has[step.i].id).made.grab.hold, size, rig.anatomy).at : arm.flat)
      arm.best = step.elbow ?? easiest(step.i, step.goal(arm.start), arm.flat)[0]
    } else {
      task.from = placeOf(step.both)
      for (const arm of arms) Object.assign(arm, { flat: [m.palm / size, 0, 0], best: 0.3 })
    }
    const kilos = step.both ? (step.take ? 0 : step.both.made.kilos) : has[step.i] ? loadOf(has[step.i].id) : 0, gone = step.long ? 0 : Math.hypot(...(step.both ? (step.take ? sub(step.both.at, arms[0].start.at) : sub(step.goal().at, step.both.at)) : sub(step.goal(arms[step.i].start).at, arms[step.i].start.at)))
    task.long ??= (0.4 + gone * 1.05) * (1 + Math.min(1, kilos / 12) * 0.6) * m.tall ** 0.5
    return blend()
  }
  const blend = () => {
    const step = task.steps[task.n], k = clamp(task.t / task.long, 0, 1)
    if (step.idle) return
    if (step.both) {
      const t = step.both, spot = step.take ? t : toward(task.from, step.goal(), ease(k)), sides = sidesOf(t, spot)
      if (!step.take) Object.assign(t, placeOf(spot))
      for (const i of [0, 1]) Object.assign(arms[i], { place: step.take ? path(arms[i].start, sides[i], k, { come: sides[i].come }) : sides[i], fingers: between(arms[i].was, SIDED, step.take ? k : 1) })
      return
    }
    if (step.swing) {
      arms[step.i].place = step.goal()
      return
    }
    const arm = arms[step.i], p = path(arm.start, step.goal(arm.start), k, { come: step.come, leave: step.leave })
    if (step.far) {
      const free = clamp(Math.min(k, 1 - k) * 6, 0, 1), clear = out(clearOf(home(p.at)))
      p.at = p.at.map((v, j) => mix(v, clear[j], free))
    }
    const [c0, c1] = step.close, open = between(OPEN, step.shape, 0.25)
    arm.place = freed(p, step.i)
    arm.fingers = between(c0 === null ? arm.was : between(open, step.shape, c0), between(open, step.shape, c1), ease(k))
  }

  // ---- Things go where what holds them went, and fall where nothing does
  const settle = (b, dt) => {
    for (const i of [0, 1]) {
      const own = has[i]
      if (!own) continue
      const t = things.get(own.id), hand = b[`hand_${SIDES[i]}`]
      if (own.both) {
        // Between steps it goes along with the chest
        if (i) continue
        if (arms[0].mode === 'work' || !own.rel) own.rel = { at: back(b.chest.axes, sub(t.at, b.chest.at)), turn: headingOf(t.axes) - headingOf(b.chest.axes) }
        else Object.assign(t, { at: on(b.chest, own.rel.at), axes: axes(0, headingOf(b.chest.axes) + own.rel.turn) })
      } else if (own.rel) Object.assign(t, { at: on(hand, own.rel.at), axes: own.rel.axes.map(v => through(hand.axes, v)) })
      else swung(own.hang, t, hand, b.chest, i, dt)
    }
    for (const t of things.values()) if (t.falls) fall(t, dt)
    // What is in a basket goes where that goes
    for (const t of things.values()) if (t.inside && !t.falls) {
      const c = things.get(t.inside.id)
      Object.assign(t, { at: pointOn(c, t.inside.at), axes: t.inside.axes.map(v => through(c.axes, v)) })
    }
  }
  // A weight on a string, with a hand that damps it
  const swung = (hang, t, hand, chest, i, dt) => {
    const hold = gripOf(t.made.grab.hold, size, rig.anatomy), k = i ? 1 : -1, [a, c, o] = hold.at, pivot = add(hand.at, times(add(add(times(hand.axes[1], a), times(hand.axes[2], c)), times(hand.axes[0], o * k)), size)), heading = axes(0, headingOf(chest.axes)), long = Math.max(0.12, t.made.grab.at[1] * 0.75)
    if (dt > 0) {
      const speed = hang.was ? times(sub(pivot, hang.was), 1 / dt) : [0, 0, 0], pull = hang.was ? back(heading, times(sub(speed, hang.speed), 1 / dt)).map(v => clamp(v, -12, 12)) : [0, 0, 0], parts = Math.max(1, Math.ceil(dt * 120))
      hang.was = pivot
      hang.speed = hang.speed.map((v, j) => mix(v, speed[j], 0.5))
      for (const _ of Array(parts).keys()) for (const [n, force] of [[0, pull[2]], [1, -pull[0]]]) {
        hang.pace[n] += (((-G * hang.swing[n] * 0.0174533 + force * 0.35) / long) * 57.2958 - hang.pace[n] * 7) * (dt / parts)
        hang.swing[n] = clamp(hang.swing[n] + hang.pace[n] * (dt / parts), -14, 14)
      }
      hang.come = Math.min(1, hang.come + dt / 0.4)
    }
    const turned = inside(inside(heading, axes(hang.swing[0], 0, hang.swing[1])), axes(0, hang.turn - k * 90 * shown()))
    t.axes = hang.come < 1 ? toward({ at: pivot, axes: hang.from }, { at: pivot, axes: turned }, ease(hang.come)).axes : turned
    t.at = sub(pivot, through(t.axes, t.made.grab.at))
  }
  // It rights itself on the way, and lies still at the end
  const fall = (t, dt) => {
    const { falls } = t, c = falls.into && things.get(falls.into), goal = c ? { at: pointOn(c, falls.at), axes: falls.axes.map(v => through(c.axes, v)) } : falls
    falls.speed += G * dt
    const left = t.at[1] - goal.at[1], k = left > 1e-4 ? clamp((falls.speed * dt) / left, 0, 1) : 1, soon = Math.max(Math.min(1, dt * 14), k < 1 ? k : 0), was = t.at
    Object.assign(t, { at: [mix(was[0], goal.at[0], soon), was[1] - left * k, mix(was[2], goal.at[2], soon)], axes: toward(t, goal, soon).axes })
    if (k < 1 || Math.hypot(...sub(t.at, goal.at)) > 0.0015) return
    t.falls = null
    if (c) t.inside = { id: falls.into, at: falls.at, axes: falls.axes }
    say('landed', { id: t.id, speed: falls.speed })
  }
  return me
}
