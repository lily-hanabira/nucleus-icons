// How a foot bends in a shoe. Feet and shoes are made flat, as [sideways, up, ahead] in metres for a foot of size 1, and then both go
// through the same bend, so that one lies in the other. Runs in any JS host.
import { clamp, mix } from './bones.js'

const list = n => Array.from({ length: n }, (_, i) => i)
// The sole of a flat foot is as high as this, with the floor of the shoe below it
export const SOLE = 0.0135
// The line of the sole from the ball back to the heel: how far back, how high and how steep, for how far along the foot. It is steepest
// under the arch, as the heel itself needs somewhere to sit
const BALL = 0.125, bent = new Map(), smoothly = x => x * x * (3 - 2 * x)
export function lastOf({ heel = 0, sole: thick = 0.015 }) {
  const key = `${heel} ${thick}`
  if (bent.has(key)) return bent.get(key)
  const step = 0.0025, count = 80, ease = t => smoothly(clamp(t, 0, 1)), lineFor = most => {
    let z = BALL, y = 0
    return list(count).map(i => {
      const s = i * step, a = most * ease(s / 0.07) * (1 - 0.5 * ease((s - 0.1) / 0.06)), out = { z, y, a }
      z -= Math.cos(a) * step
      y += Math.sin(a) * step
      return out
    })
  }
  let [low, high] = [0, 1.45]
  for (const _ of list(26)) {
    const mid = (low + high) / 2
    if (lineFor(mid)[62].y > heel) high = mid
    else low = mid
  }
  const line = lineFor(low), lift = thick - 0.015
  const flat = (y, z) => {
    if (z >= BALL) return [y, z]
    const t = Math.min(count - 1.001, (BALL - z) / step), i = Math.floor(t), [p, q] = [line[i], line[i + 1]], f = t - i, a = mix(p.a, q.a, f)
    return [mix(p.y, q.y, f) + Math.cos(a) * y, mix(p.z, q.z, f) + Math.sin(a) * y]
  }
  // From the ankle up it stands straight again, whatever the foot does
  const [ay, az] = flat(0.09, 0), put = ([x, y, z]) => {
    const w = ease((y - 0.055) / 0.065), [fy, fz] = flat(y, z)
    return [x, mix(fy, ay + y - 0.09, w) + lift, mix(fz, az + z, w) - az]
  }
  const rise = ay - 0.09 + lift, from = [-0.06, 0.13], to = [0.03 + lift - rise - 0.09, 0.13 - az], more = Math.hypot(...to) / Math.hypot(...from), turn = Math.atan2(from[0], from[1]) - Math.atan2(to[0], to[1]), [c, s] = [Math.cos(turn) * more, Math.sin(turn) * more]
  // The middle of a foot does not bend. It turns about the ankle as one, until its ball is down
  const swing = ([x, y, z]) => [x, 0.09 + rise + c * (y - 0.09) - s * z, c * z + s * (y - 0.09)]
  const made = { put, swing, rise, ahead: az, lift }
  bent.set(key, made)
  return made
}
// Without a shoe the sole is on the floor
const unshod = ([x, y, z]) => [x, y - SOLE, z]
// A bend is plain data, { heel, sole }, or bare, or nothing for a shoe that is flat inside
export const bender = bend => (bend?.bare ? unshod : bend ? lastOf(bend).put : p => p)
export const swinger = bend => (bend && !bend.bare ? lastOf(bend).swing : bender(bend))
