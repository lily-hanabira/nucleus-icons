// Things with a lid: disc cases, boxes, whatever else turns on a hinge. Runs in any JS host.
// rig is { kind: 'hinged', hinges: { lid: { at, axis, turn } }, open }. The parts are made shut, and turn is how many degrees a
// hinge goes when it is all the way open. axis is pitch, yaw or roll, and open on the rig is how it lies when nobody says
import { axes, clamp, ease, mix } from './bones.js'

const AROUND = { pitch: a => axes(a), yaw: a => axes(0, a), roll: a => axes(0, 0, a) }
const each = (rig, at) => Object.fromEntries(Object.keys(rig.hinges).map(name => [name, at(name)]))
const going = (from, to) => ({ seconds: 0.9, once: true, at: (p, rig) => ({ open: each(rig, () => mix(from, to, ease(clamp(p, 0, 1)))) }), leaves: rig => ({ open: each(rig, () => to) }) })

export const HINGED = {
  far: () => 1, rest: () => ({ open: {} }),
  bones: (rig, { open = {} }) => Object.fromEntries(Object.entries(rig.hinges).map(([name, { at, axis = 'pitch', turn }]) => [name, { at, axes: AROUND[axis]((open[name] ?? 0) * turn) }])),
  moves: { rest: { seconds: 6, at: (p, rig) => ({ open: { ...rig.open } }) } },
  actions: { open: going(0, 1), close: going(1, 0) },
  // An action over how it stands, or what is asked of it for good
  layered: (stance, { open = {} }, weight = 1) => ({ ...stance, open: { ...stance.open, ...Object.fromEntries(Object.entries(open).map(([k, v]) => [k, mix(stance.open[k] ?? 0, v, weight)])) } }),
}
