// What a swing can meet. Runs in any JS host. A solid says with far how far a point is from it, below 0 inside, so boxes, balls, people and
// whole props all work the same way. Besides that it has a texture or a body, and kilos if it can move
import { add, axes, back, clamp, dot, mix, on, sub, times, unit } from './bones.js'
import { bones, measure } from './humanoid.js'
import { build } from './mesh.js'
import { weighs } from './mass.js'
import { bodyOf, partAt } from './strength.js'
import { trunkSkin } from './torso.js'

export const ballSolid = (id, at, r, more) => ({ id, far: p => Math.hypot(...sub(p, at)) - r, size: [r * 2, r * 2, r * 2], ...more })
export const rodSolid = (id, from, to, r, more) => ({ id, far: rod(from, to, r), size: [r * 2, r * 2, Math.hypot(...sub(to, from))], ...more })
export const floorSolid = (id, y = 0, more) => ({ id, far: p => p[1] - y, size: [1, 1, 1], ...more })
const rod = (from, to, r, r1 = r) => {
  const d = sub(to, from), long = dot(d, d) || 1
  return p => {
    const k = clamp(dot(sub(p, from), d) / long, 0, 1)
    return Math.hypot(...sub(p, add(from, times(d, k)))) - mix(r, r1, k)
  }
}
const box = (middle, half) => p => {
  const d = p.map((v, i) => Math.abs(v - middle[i]) - half[i])
  return Math.hypot(...d.map(v => Math.max(0, v))) + Math.min(0, Math.max(...d))
}
export const boxSolid = (id, at, size, { turn = 0, ...more } = {}) => {
  const own = axes(0, turn), far = box([0, size[1] / 2, 0], times(size, 0.5))
  return { id, far: p => far(back(own, sub(p, at))), size, ...more }
}
// A prop, as boxes round each of its parts. at and turn say where it stands
const shapes = new WeakMap()
export function propSolid(id, prop, { at = [0, 0, 0], turn = 0, ...more } = {}) {
  if (!shapes.has(prop.parts)) shapes.set(prop.parts, prop.parts.map(part => {
    const points = build([part], {}).flatMap(t => t.p), ends = [Math.min, Math.max].map((pick, n) => [0, 1, 2].map(k => points.reduce((m, p) => pick(m, p[k]), n ? -Infinity : Infinity))), half = times(sub(ends[1], ends[0]), 0.5)
    return { far: box(add(ends[0], half), half), texture: part.texture?.split('@')[0], size: times(half, 2) }
  }))
  const list = shapes.get(prop.parts), own = axes(0, turn), local = p => back(own, sub(p, at)), nearest = p => {
    const q = local(p)
    return list.reduce((best, s) => {
      const d = s.far(q)
      return d < best.d ? { d, s } : best
    }, { d: Infinity, s: list[0] })
  }
  return { id, far: p => nearest(p).d, what: p => ({ texture: nearest(p).s.texture, size: nearest(p).s.size }), kilos: prop.fixed ? Infinity : prop.kilos ?? weighs(prop), ...more }
}
// Someone, as they stand in a frame, at where: { at, turn }. what gives the part that a point is on, with all that it can take
export function bodySolid(id, rig, stance, { where = { at: [0, 0, 0], turn: 0 }, ...more } = {}) {
  const m = measure(rig), b = bones(rig, stance), own = axes(0, where.turn), home = p => back(own, sub(p, where.at)), skin = trunkSkin(rig), w = m.wide.limbs * (1 + Math.max(-0.5, rig.weight ?? 0) * 0.12 + (rig.muscle ?? 0) * 0.15), h = m.head, limits = bodyOf(rig)
  const trunk = p => skin(...add(back(b.chest.axes, sub(p, b.chest.at)), [0, 0.12 * m.torso, 0]))
  const list = [
    rod(on(b.head, [0, 0.075 * h, 0.012 * h]), on(b.head, [0, 0.155 * h, -0.01 * h]), 0.082 * h, 0.09 * h), rod(on(b.chest, [0, m.neck - 0.1 * m.torso, 0]), b.head.at, 0.055 * m.wide.girth), rod(on(b.hips, [0.06 * m.wide.hips, 0, 0]), on(b.hips, [-0.06 * m.wide.hips, 0, 0]), 0.11 * m.wide.girth),
    ...['r', 'l'].flatMap(n => [rod(b[`upper_${n}`].at, b[`fore_${n}`].at, 0.05 * w, 0.042 * w), rod(b[`fore_${n}`].at, b[`hand_${n}`].at, 0.042 * w, 0.03 * w), rod(b[`hand_${n}`].at, on(b[`upright_${n}`], [0, 0, 0]), 0.032 * m.hands), rod(b[`thigh_${n}`].at, b[`shin_${n}`].at, 0.082 * w, 0.056 * w), rod(b[`shin_${n}`].at, b[`foot_${n}`].at, 0.056 * w, 0.04 * w)]),
  ]
  return { id, far: p => {
    const q = home(p)
    return Math.min(trunk(q), ...list.map(f => f(q)))
  }, what: p => {
    const q = home(p), limbs = list.slice(3).map(f => f(q))
    return limits[partAt(b, q, h, Math.min(...limbs) < 0.025 * h)]
  }, body: true, ...more }
}

// ---- Where and how a thing meets a solid. The way out is where the distance grows fastest
export const normalOf = ({ far }, p, e = 0.003) => unit([0, 1, 2].map(i => far(p.map((v, j) => v + (i === j ? e : 0))) - far(p.map((v, j) => v - (i === j ? e : 0)))))
// The first of a list of points with a thickness that is in a solid, or the one that is nearest. hits come from wield.js, place is where the tool is
export function meeting(hits, place, solids) {
  let best = { gap: Infinity }
  for (const hit of hits) for (const t of hit.from === hit.to ? [0] : [0, 0.25, 0.5, 0.75, 1]) {
    const own = hit.from.map((v, i) => mix(v, hit.to[i], t)), p = add(place.at, [0, 1, 2].map(i => place.axes.reduce((sum, row, j) => sum + row[i] * own[j], 0)))
    for (const solid of solids) {
      const gap = solid.far(p) - hit.r
      if (gap < best.gap) best = { gap, hit, solid, at: p, own }
    }
  }
  return best
}
