// Short ways to write parts for mesh.js, shared by people and what they carry. Runs in any JS host
import { add, angles, axes, deg, inside, through, times } from './bones.js'

export const lathe = (texture, profile, at = [0, 0, 0], extra) => ({ shape: 'lathe', texture, profile, at, ...extra })
export const box = (texture, size, at = [0, 0, 0], extra) => ({ shape: 'box', texture, size, at, ...extra })
export const panel = (texture, size, at = [0, 0, 0], extra) => ({ shape: 'panel', texture, size, at, ...extra })
export const ball = (texture, r, at = [0, 0, 0], { rings = 6, ...extra } = {}) => lathe(texture, Array.from({ length: rings + 1 }, (_, i) => [i % rings ? Math.sin((Math.PI * i) / rings) * r : 0, r * (1 - Math.cos((Math.PI * i) / rings))]), [at[0], at[1] - r * (extra.stretch?.[1] ?? 1), at[2]], { sides: 10, tile: 0.3, ...extra })
// A round limb from one point to another. radii are [share of the way, radius] between the two ends
export const limb = (texture, from, to, r0, r1 = r0, { radii = [], ...extra } = {}) => {
  const d = to.map((v, i) => v - from[i]), far = Math.hypot(...d)
  return lathe(texture, [[r0, 0], ...radii.map(([t, r]) => [r, t * far]), [r1, far]], from, { turn: [Math.acos(Math.max(-1, Math.min(1, d[1] / far))) * deg, Math.atan2(d[0], d[2]) * deg, 0], sides: 8, tile: 0.3, ...extra })
}
// Turn parts round the upright axis, shift them, or give them to a bone
export const facing = (parts, angle) => parts.map(p => ({ ...p, at: through(axes(0, angle), p.at), turn: angles(inside(axes(0, angle), axes(...(p.turn ?? [0, 0, 0])))) }))
export const moveBy = (parts, d) => parts.map(p => ({ ...p, at: add(p.at, d) }))
export const boned = (bone, parts) => [parts].flat(9).filter(Boolean).map(p => ({ ...p, bone: p.bone ?? bone }))
// Put parts on a mount from rig.js. They are written with the mount at the origin
export const fixed = (parts, { bone, at, axes: m, size }) => [parts].flat(9).filter(Boolean).map(p => ({ ...p, bone: p.bone ?? bone, at: add(at, through(m, times(p.at, size))), turn: angles(inside(m, axes(...(p.turn ?? [0, 0, 0])))), scale: size * (p.scale ?? 1) }))
