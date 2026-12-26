// Aims what shoots. Runs in any JS host. A gun or a crossbow lies at the shoulder, the right hand has its grip and the left one its
// fore end. A pistol goes out in front, in either hand or in both. The arms are worked out from where those are, so that it sits in
// the hands of anyone. A rig says what shoots as aims: { r, l }, each { by: 'long' or 'hand', fore }
import { add, clamp, deg, through, times } from './bones.js'
import { gripOf } from './grip.js'
import { bones, measure, mount } from './humanoid.js'
import { handFor, reach } from './reach.js'

const AIMS = { long: [0.05, 0.02, 0.28], hand: [0.03, -0.02, 0.5] }, TURN = -26, SIDES = ['r', 'l']
// pitch is how far up, in degrees, and kick how hard it comes back, from 0 to 1
export function aiming(rig, stance, { pitch = 0, kick = 0 } = {}) {
  const { aims, holds } = rig
  if (!aims) return stance
  const m = measure(rig), long = aims.r?.by === 'long', { size } = mount(rig, 'upright_r'), [nod, turn, tip] = stance.head
  const s = { ...stance, join: [0, -0.15], lean: stance.lean - kick * 3, twist: stance.twist + (long ? TURN - kick * 4 : (aims.r ? 8 : 0) - (aims.l ? 8 : 0)), head: long ? [nod + 4, turn - TURN * 0.4, tip + 5] : stance.head, grip: SIDES.map((n, i) => (aims[n] || long ? 1 : stance.grip[i])) }
  // Forward for the whole body, whatever the chest does. It starts in front of the shoulder, further out on a broad chest
  const b = bones(rig, s), a = (clamp(pitch, -45, 60) + kick * (long ? 3 : 14)) / deg, { axes: whole } = b.hips, axes = [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]].map(v => through(whole, v))
  const goal = (n, at, [, handle, edge]) => ({ ...handFor(gripOf({ ...holds[n], r: (holds[n].r ?? 0.015) * size }, m.hands, rig.anatomy), { at, handle, edge }, n === 'l' ? 1 : -1, m.hands), grip: 1 })
  const own = SIDES.map((n, i) => {
    if (!aims[n]) return null
    const [x, y, z] = AIMS[aims[n].by], up = through(axes, [0, 0, 1]), base = add(b[`upper_${n}`].at, through(whole, [(i ? -x : x) * m.wide.shoulders, y * m.arm, 0]))
    return { ...goal(n, add(base, times(up, (z - kick * 0.05) * m.arm + m.spare * 0.5)), axes), elbow: long ? 0.6 : 0.2 }
  }), one = reach(rig, s, own)
  if (!long) return one
  // The left hand goes to where the fore end has really come to
  const held = mount(rig, 'hand_r', bones(rig, one)), { at: fore, handle, edge } = aims.r.fore, put = v => through(held.axes, v)
  return reach(rig, s, [own[0], { ...goal('l', add(held.at, put(times(fore, size))), [null, put(handle), put(edge)]), free: 0.3 }])
}
