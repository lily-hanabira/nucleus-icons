// Skeletons and movements for what does not walk on two legs. Runs in any JS host.
// Each rig carries its own measurements, so a cat, a dog, a cow and a horse all move with the same clips
import { add, axes, back, between, clamp, cross, deg, dot, ease, inside, limbed, on, sub, through, times, unit, wave } from './bones.js'

const SIDES = ['r', 'l']
// ---- Beasts on four legs. Their measurements are w half the width between the feet, front and back where the legs join
// along z, set how far the joints of front and back legs are ahead of their feet, hip how high the back ones are, hock how long the last bone of a front and a back leg is as a share of high, high how far up they join, foot the height of an ankle, belly the lowest point of the body, neck and head the
// joints as [y, z], and tail its root. Legs come as front right, front left, back right, back left
const LEGS = ['fr', 'fl', 'br', 'bl']
const legSpots = r => [[-r.w, r.front], [r.w, r.front], [-r.w, r.back], [r.w, r.back]]
// How far ahead of its foot a leg is joined to the body, and how high
const joint = (r, fore) => [r.set?.[fore ? 0 : 1] ?? r.high * 0.18, fore ? r.high : r.hip ?? r.high]
const onFeet = r => ({ feet: legSpots(r).map(([x, z]) => [x, 0, z]), pitch: 0, rise: 0, shift: 0, neck: [0, 0], head: [0, 0], tail: [0, 0], jaw: 0, roll: 0, spine: [0, 0] })
function beastBones(r, { feet, pitch, rise, shift, roll, spine = [0, 0], neck, head, tail, jaw }) {
  const body = { at: [0, r.high + rise, shift], axes: axes(pitch, 0, roll) }, spot = ([y, z]) => [0, y - r.high, z], out = { body }
  // The back bends in the loins, and the hind legs and tail go with it
  const loins = [0, 0, r.back * 0.35], hind = { at: on(body, loins), axes: inside(body.axes, axes(spine[0], spine[1])) }
  out.hind = hind
  // Head and neck keep nearly level whatever the body does
  out.neck = { at: on(body, spot(r.neck)), axes: axes(pitch * 0.25 + neck[0], neck[1]) }
  out.head = { at: on(out.neck, sub(spot(r.head), spot(r.neck))), axes: axes(pitch * 0.1 + neck[0] * 0.4 + head[0], neck[1] + head[1]) }
  out.jaw = { at: on(out.head, sub(spot(r.jaw ?? r.head), spot(r.head))), axes: inside(out.head.axes, axes(jaw * 22)) }
  out.tail = { at: on(hind, sub(spot(r.tail), loins)), axes: inside(hind.axes, axes(tail[0], tail[1])) }
  out.tip = { at: on(out.tail, sub(spot(r.tip ?? r.tail), spot(r.tail))), axes: inside(out.tail.axes, axes(tail[0] * 0.4, tail[1] * 0.9)) }
  for (const [i, name] of LEGS.entries()) {
    // Three bones and a foot. In front the shoulder is ahead of the foot, the elbow points back against the chest, and the
    // wrist folds when the foot leaves the ground. Behind, the knee points forward at the belly and the hock back
    const fore = i < 2, [x, z] = legSpots(r)[i], [ahead, low] = joint(r, fore), rest = [0, r.foot - low, -ahead], long = Math.hypot(...rest), m = r.high * (r.hock ?? [0.18, 0.3])[fore ? 0 : 1], ankle = add(feet[i], [0, r.foot, 0])
    const swung = hip => Math.atan2(ankle[2] - hip[2], hip[1] - ankle[1]) - Math.atan2(rest[2], -rest[1]), place = slid => (fore ? on(body, [x, low - r.high, z + ahead + slid]) : on(hind, sub([x, low - r.high, z + ahead], loins)))
    // The shoulder blade slides along the ribs with the leg
    const hip = fore ? place(clamp(swung(place(0)), -0.7, 0.7) * r.high * 0.11) : place(0), d = sub(ankle, hip), lean = swung(hip), tight = clamp(1 - Math.hypot(...d) / long, 0, 1), up = clamp(feet[i][1] / (r.high * 0.22), 0, 1)
    const tilt = fore ? clamp(-lean * 0.85 + up * 1.2, -1.5, 1.6) : clamp(-0.07 - lean * 0.6 - tight * 2.3 - up * 0.25, -1.5, 0.7), wrist = add(ankle, [(hip[0] - ankle[0]) * 0.3, Math.cos(tilt) * m, Math.sin(tilt) * m])
    const free = Math.hypot(low - r.foot - m, ahead + (fore ? 0 : Math.sin(0.07) * m)), [l0, l1] = fore ? [0.42, 0.72] : [0.54, 0.66]
    // The joint bends square to the line of the leg, so it can never turn over when the leg is at full stretch
    const leg = limbed(hip, wrist, free * l0, free * l1, times(cross((fore ? body : hind).axes[0], unit(sub(wrist, hip))), fore ? 1 : -1), fore ? -1 : 1), way = unit(sub(ankle, wrist)), hinge = unit(sub(leg.lower[0], times(way, dot(leg.lower[0], way))))
    Object.assign(out, { [`thigh_${name}`]: { at: hip, axes: leg.upper }, [`shin_${name}`]: { at: leg.joint, axes: leg.lower }, [`hock_${name}`]: { at: leg.end, axes: [hinge, way, cross(hinge, way)] }, [`paw_${name}`]: { at: add(leg.end, times(way, m)), axes: axes(up * 55) } })
  }
  return out
}
// A foot that stands while the body passes over it, and swings forward without a jolt at either end
const footfall = (phase, stand) => {
  const p = ((phase % 1) + 1) % 1
  if (p < stand) return { ahead: 1 - (2 * p) / stand, up: 0 }
  const q = (p - stand) / (1 - stand), slope = (-2 * (1 - stand)) / stand
  return { ahead: -1 + 2 * ease(q) + slope * (2 * q ** 3 - 3 * q ** 2 + q), up: Math.sin(Math.PI * q ** 0.85) ** 1.25 }
}
const trot = (r, p, { stand, stride, lift, phases, bob, rock = 0, neck, tail }) => {
  const s = onFeet(r), legs = phases.map(f => footfall(p + f, stand)), far = stride * r.high
  return { ...s, feet: s.feet.map(([x, , z], i) => [x, legs[i].up * lift * r.high, z + legs[i].ahead * far]), rise: -0.035 * r.high + wave(p * 2) * bob * r.high + (rock ? wave(p, 0.15) * r.high * 0.07 : 0), pitch: wave(p) * rock, roll: rock ? 0 : wave(p) * 1.2, spine: rock ? [wave(p, 0.1) * rock * -1.7, 0] : [0, wave(p) * 5], neck: [neck + wave(p * (rock ? 1 : 2), 0.2) * 3 - (rock ? wave(p) * rock * 0.5 : 0), 0], head: [-neck * 0.5, 0], tail: [tail, wave(p * 2) * 12] }
}
const haunches = r => {
  const s = onFeet(r), long = r.front - r.back, a = Math.asin(clamp((r.high * 0.66) / long, 0, 0.78)), lift = r.high * 0.02
  // The shoulders stay over the front feet, and the back end comes down
  const shift = r.front - Math.cos(a) * r.front, rise = lift - Math.sin(a) * r.front, tailward = shift + Math.cos(a) * r.back
  return { ...s, pitch: -a * deg, shift, rise, feet: [s.feet[0], s.feet[1], [-r.w * 1.35, 0, tailward + r.high * 0.34], [r.w * 1.35, 0, tailward + r.high * 0.34]], neck: [a * deg * 0.12, 0], tail: [-a * deg * 0.9, 18] }
}
const down = r => {
  const s = onFeet(r)
  return { ...s, rise: -r.belly + r.high * 0.02, feet: [[-r.w * 1.1, 0, r.front + r.high * 0.82], [r.w * 1.1, 0, r.front + r.high * 0.82], [-r.w * 1.6, 0, r.back + r.high * 0.42], [r.w * 1.6, 0, r.back + r.high * 0.42]], neck: [6, 0], tail: [-18, 30] }
}
// Asleep in a ring, with the nose by the tail and the feet drawn in
const curled = r => {
  const s = onFeet(r), turn = 78, loins = [0, 0, r.back * 0.35], hind = { at: loins, axes: axes(0, turn) }, behind = x => {
    const [a, , b] = on(hind, sub([x, 0, r.back + r.high * 0.5], loins))
    return [a, 0, b]
  }
  return { ...s, rise: -r.belly + r.high * 0.02, feet: [[-r.w * 2, 0, r.front + r.high * 0.6], [-r.w * 0.6, 0, r.front + r.high * 0.72], behind(-r.w * 1.2), behind(r.w * 1.2)], spine: [-9, turn], neck: [62, -66], head: [-14, -38], tail: [-30, 58] }
}
const alive = (s, p, wag = 14) => ({ ...s, rise: s.rise + wave(p * 2) * 0.003, neck: [s.neck[0] + wave(p * 2, 0.1) * 1.5, s.neck[1] + wave(p) * 14], head: [s.head[0], s.head[1] + wave(p, 0.06) * 8], tail: [s.tail[0], s.tail[1] + wave(p * 6) * wag] })

// ---- Birds: r is the size of the body, high its middle, neck and wing the joints as [y, z]
// Holds still, then turns quickly, as a bird's head does
const glance = v => v - Math.sin(v * Math.PI * 2) / (Math.PI * 2)
const perched = { pitch: 0, rise: 0, shift: 0, neck: [0, 0], wings: 0, legs: [0, 0], tail: 0 }
// Wings lie folded against the body, and grow long as they open
const spread = ([x, y, z], wings) => [x, y.map(v => v * (1 + clamp(wings / 50, 0, 1) * 1.9)), z]
function birdBones(r, { pitch, rise, shift, neck, wings, legs, tail }) {
  const body = { at: [0, r.high + rise, shift], axes: axes(pitch) }, spot = (x, [y, z]) => [x, y - r.high, z], out = { body }
  out.head = { at: on(body, spot(0, r.neck)), axes: axes(neck[0], neck[1]) }
  out.tail = { at: on(body, spot(0, r.tail)), axes: inside(body.axes, axes(tail)) }
  for (const [i, s] of SIDES.entries()) {
    const k = i ? 1 : -1
    out[`wing_${s}`] = { at: on(body, spot(k * r.r * 0.7, r.wing)), axes: spread(inside(body.axes, axes(0, 0, k * wings)), wings) }
    out[`leg_${s}`] = { at: on(body, spot(k * r.r * 0.4, [r.high - r.r * 0.6, 0])), axes: axes(legs[i]) }
  }
  return out
}

// ---- Fish: long is the length, and the body bends in a wave that grows toward the tail
function fishBones({ long }, { yaw, roll = 0, fins = 0, jaw = 0 }) {
  const front = { at: [0, 0, 0], axes: axes(0, yaw[0], roll) }, mid = { at: on(front, [0, 0, -long * 0.04]), axes: axes(0, yaw[1], roll) }, tail = { at: on(mid, [0, 0, -long * 0.26]), axes: axes(0, yaw[2], roll) }
  const out = { front, mid, tail, jaw: { at: on(front, [0, 0, long * 0.2]), axes: inside(front.axes, axes(jaw * 18)) } }
  for (const [i, s] of SIDES.entries()) out[`fin_${s}`] = { at: on(front, [(i ? 1 : -1) * long * 0.06, -long * 0.04, long * 0.08]), axes: inside(front.axes, axes(0, 0, (i ? 1 : -1) * fins)) }
  return out
}
const swim = (p, size, beats = 1) => ({ yaw: [wave(p * beats) * -size * 0.35, wave(p * beats, -0.12) * size * 0.7, wave(p * beats, -0.27) * size * 1.6], roll: wave(p * beats, 0.1) * size * 0.12, fins: wave(p * 2) * 14, jaw: Math.max(0, wave(p * 2)) * 0.6 })

// How fast a move carries a thing forward is in leg lengths a second for beasts and birds, and in body lengths for fish
function machineBones(r, { share, live }) {
  const out = {}
  for (const [name, { at, tilt = [0, 0, 0], turns = 0, swing: [far, often] = [0, 1], bob: [high, times] = [0, 1], on: base }] of Object.entries(r.bones)) {
    const own = { at: add(at, through(axes(...tilt), [0, wave(share * times) * high * live, 0])), axes: inside(axes(...tilt), axes(0, (share * turns * 360 + wave(share * often) * far * live) % 360, 0)) }, under = base && out[base], still = base && restAt(r, base)
    out[name] = under ? { at: add(under.at, through(under.axes, back(still.axes, sub(own.at, still.at)))), axes: inside(under.axes, inside(turnedBack(still.axes), own.axes)) } : own
  }
  return out
}
const restAt = (r, name) => ({ at: r.bones[name].at, axes: axes(...(r.bones[name].tilt ?? [0, 0, 0])) })
const turnedBack = m => [0, 1, 2].map(i => m.map(a => a[i]))

export const CREATURES = {
  beast: {
    rest: onFeet,
    far: r => r.high,
    bones: beastBones,
    moves: {
      idle: { seconds: 5, at: (p, r) => alive(onFeet(r), p) },
      walk: { seconds: 1.1, speed: 1.12, at: (p, r) => trot(r, p, { stand: 0.65, stride: 0.4, lift: 0.14, phases: [0.75, 0.25, 0, 0.5], bob: 0.01, neck: 4, tail: 6 }) },
      trot: { seconds: 0.62, speed: 3.2, at: (p, r) => trot(r, p, { stand: 0.45, stride: 0.45, lift: 0.28, phases: [0, 0.5, 0.5, 0], bob: 0.035, neck: 0, tail: -6 }) },
      run: { seconds: 0.5, speed: 8.2, at: (p, r) => trot(r, p, { stand: 0.3, stride: 0.62, lift: 0.34, phases: [0.52, 0.6, 0, 0.1], bob: 0, rock: 7, neck: 14, tail: -10 }) },
      swim: { seconds: 0.9, speed: 1.2, at: (p, r) => ({ ...trot(r, p, { stand: 0.5, stride: 0.34, lift: 0.3, phases: [0, 0.5, 0.5, 0], bob: 0.02, neck: -14, tail: -20 }), rise: -r.high * 0.3, pitch: -6 }) },
      rear: { seconds: 1.8, once: true, at: (p, r) => {
        const t = Math.sin(p * Math.PI) ** 0.7, s = onFeet(r)
        return { ...s, pitch: -42 * t, rise: r.high * 0.36 * t, shift: -r.high * 0.12 * t, feet: s.feet.map(([x, y, z], i) => (i < 2 ? [x, y + r.high * (0.95 + wave(p * 3, i * 0.5) * 0.12) * t, z - r.high * 0.1 * t] : [x, y, z])), neck: [-8 * t, 0], jaw: t * 0.8 }
      } },
      eat: { seconds: 2.4, at: (p, r) => ({ ...onFeet(r), pitch: (r.graze ?? 55) * 0.06, neck: [r.graze ?? 55, 0], head: [12 + wave(p * 3) * 3, 0], jaw: Math.max(0, wave(p * 6)) * 0.5, tail: [0, wave(p * 2) * 12] }) },
      speak: { seconds: 1, at: (p, r) => ({ ...onFeet(r), neck: [-8 - Math.max(0, wave(p * 2)) * 6, 0], jaw: Math.max(0, wave(p * 2)), rise: Math.max(0, wave(p * 2)) * r.high * 0.02, tail: [0, wave(p * 3) * 18] }) },
      sit_down: { seconds: 0.9, once: true, at: (p, r) => between(onFeet(r), haunches(r), ease(p)) },
      sit_idle: { seconds: 5, at: (p, r) => alive(haunches(r), p, 20) },
      get_up: { seconds: 0.9, once: true, at: (p, r) => between(haunches(r), onFeet(r), ease(p)) },
      lie_down: { seconds: 1.3, once: true, at: (p, r) => between(onFeet(r), down(r), ease(p)) },
      lie_idle: { seconds: 6, at: (p, r) => alive(down(r), p, 8) },
      sleep: { seconds: 6, at: (p, r) => ({ ...curled(r), rise: -r.belly + r.high * 0.028 + wave(p * 2) * r.high * 0.008 }) },
      rise: { seconds: 1.4, once: true, at: (p, r) => between(down(r), onFeet(r), ease(p)) },
    },
  },
  bird: {
    rest: () => perched,
    far: r => r.high,
    bones: birdBones,
    moves: {
      idle: { seconds: 4, at: p => ({ ...perched, neck: [wave(p * 2) * 4, glance(glance(wave(p) * 2)) * 22] }) },
      walk: { seconds: 0.8, speed: 0.25, at: (p, r) => ({ ...perched, legs: [wave(p) * 28, wave(p, 0.5) * 28], neck: [wave(p * 2) * 12, 0], rise: Math.abs(wave(p)) * r.r * 0.08, tail: wave(p * 2) * 4 }) },
      peck: { seconds: 1.6, at: p => ({ ...perched, pitch: 26 * ease(Math.min(1, p * 5, (1 - p) * 5)), neck: [p > 0.2 && p < 0.8 ? 72 + wave(p * 5) * 16 : 60 * ease(Math.min(1, p * 5, (1 - p) * 5)), 0] }) },
      fly: { seconds: 0.4, at: (p, r) => ({ ...perched, pitch: -8, wings: 62 + wave(p) * 48, rise: r.r * 2 - wave(p, 0.05) * r.r * 0.3, legs: [60, 60], neck: [10, 0], tail: wave(p) * 6 }) },
    },
  },
  // What turns, swings or hovers by itself. Its bones are its own: at and tilt say where one is and how its axis leans,
  // turns how often it goes round that axis in a minute, swing is [degrees, times] back and forth, bob is [metres, times]
  // along it, and on is the bone that carries it
  machine: {
    far: r => r.fast ?? 1,
    rest: () => ({ share: 0, live: 0 }),
    bones: machineBones,
    moves: {
      run: { seconds: 60, at: p => ({ share: p, live: 1 }) },
      fly: { seconds: 60, speed: 1, at: p => ({ share: p, live: 1 }) },
      still: { seconds: 60, at: () => ({ share: 0, live: 0 }) },
    },
  },
  fish: {
    far: r => r.long * 2,
    rest: () => ({ yaw: [0, 0, 0], roll: 0, fins: 0, jaw: 0 }),
    bones: fishBones,
    moves: {
      idle: { seconds: 2.6, at: p => swim(p, 7) },
      swim: { seconds: 1, speed: 0.8, at: p => swim(p, 17) },
      dart: { seconds: 0.4, speed: 3, at: p => swim(p, 26) },
    },
  },
}
