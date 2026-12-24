// Things as a pair of hands sees them: how big they are, where to take hold, and what room is inside. Runs in any JS host
import { add, sub, times } from './bones.js'
import { weighs } from './mass.js'
import { build } from './mesh.js'
import { PLUGS } from './ports.js'
import { gear } from './gear.js'

// Handles to hang a thing from, and the room inside: at is the middle of its floor and size how wide, high and deep it is. bar is
// half as wide as what is in the way above the middle, and along says which way the handle goes
const SHOP = { handle: { at: [0, 0.355, 0], along: [1, 0, 0], r: 0.01 }, room: { at: [0, 0.012, 0], size: [0.35, 0.2, 0.232], bar: 0.012 } }
const KNOWN = { basket_shop_red: SHOP, basket_shop_green: SHOP }
const boxes = new WeakMap()
export const boxOf = ({ parts }) => {
  if (!boxes.has(parts)) {
    const all = build(parts, {}).flatMap(t => t.p), end = (pick, k, from) => all.reduce((m, p) => pick(m, p[k]), from)
    boxes.set(parts, [[0, 1, 2].map(k => end(Math.min, k, Infinity)), [0, 1, 2].map(k => end(Math.max, k, -Infinity))])
  }
  return boxes.get(parts)
}
// grab is where the middle of a hold goes, in the space of the thing: { hold, at, handle, edge }. A thing that is too wide for one
// hand has both instead. round is for what can be taken from any side
export function thingOf(name, prop, given = {}) {
  const [low, high] = boxOf(prop), size = sub(high, low), middle = times(add(low, high), 0.5), known = { ...KNOWN[name], ...given }, [w, h, d] = size, wide = Math.min(w, d), deep = Math.max(w, d)
  const base = { name, size, low, high, kilos: prop.kilos ?? weighs(prop), room: known.room }
  if (known.grab) return { ...base, grab: known.grab }
  if (known.handle) return { ...base, hangs: true, grab: { hold: { kind: 'hook', r: known.handle.r }, at: known.handle.at, handle: known.handle.along } }
  const at = [middle[0], Math.max(low[1] + h / 2, low[1] + Math.min(h * 0.62, h - 0.035)), middle[2]]
  if (wide <= 0.1 && deep - wide < 0.02) return { ...base, round: true, grab: { hold: { kind: 'round', r: wide / 2 }, at, handle: [0, 1, 0] } }
  // A box is taken by its thin side, with the fingers round the far edge
  if (wide <= 0.11) return { ...base, grab: { hold: { kind: 'span', r: wide / 2, deep: deep / 2 }, at, handle: [0, 1, 0], thin: w < d ? [1, 0, 0] : [0, 0, 1] } }
  return { ...base, both: true, grab: { at: [middle[0], low[1] + h * 0.4, middle[2]], half: w / 2 } }
}
// A plug on the end of a cable. It points along +z, and its tip is at the origin
export const plugOf = (type, kilos = 0.03) => {
  const { size: [w, h, long] } = PLUGS[type]
  return { name: type, size: [w, h, long], low: [-w / 2, -h / 2, -long], high: [w / 2, h / 2, 0], kilos, plug: type, grab: { hold: { kind: 'pinch', r: Math.min(w, h) / 2 }, at: [0, 0, -long * 0.75], handle: [0, 0, 1], edge: [0, -1, 0] } }
}

// Something out of gear.js or wield.js, with what of it hits and how far down the other hand goes
export const toolOf = wanted => {
  const [{ name, parts, hold = {}, hits, two }] = gear(wanted), [low, high] = boxOf({ parts })
  return { name: wanted, parts, size: sub(high, low), low, high, kilos: weighs({ parts }), hits, two, tool: true, grab: { hold: { kind: 'power', r: 0.015, ...hold }, at: [0, 0, 0], handle: [0, 1, 0], edge: [0, 0, 1] }, kind: name }
}

// ---- What is in a container, as a map of how high it is filled at every spot. find gives the lowest place a thing fits, or null when
// there is none. over is how much of a thing may stand out above the rim
const CELL = 0.02
export function packing({ at, size: [w, h, d], bar = 0 }, { over = 0.6 } = {}) {
  const nx = Math.round(w / CELL), nz = Math.round(d / CELL), tops = new Float32Array(nx * nz), inside = []
  const cells = (v, long, all, n) => [Math.max(0, Math.floor((v - long / 2 + all / 2) / CELL + 0.05)), Math.min(n, Math.ceil((v + long / 2 + all / 2) / CELL - 0.05))]
  const under = (x, z, a, b) => {
    const [i0, i1] = cells(x, a, w, nx), [j0, j1] = cells(z, b, d, nz)
    return Array.from({ length: Math.max(0, i1 - i0) }, (_, i) => Array.from({ length: Math.max(0, j1 - j0) }, (_, j) => (j0 + j) * nx + i0 + i)).flat()
  }
  const along = (all, long) => Array.from({ length: Math.floor((all - long) / CELL + 1e-6) + 1 }, (_, i) => -all / 2 + long / 2 + i * CELL)
  return {
    inside,
    // near is the side the hand comes from, along z
    find([a, tall, b], near = 1) {
      let best = null
      for (const turn of [0, 90]) {
        const [p, q] = turn ? [b, a] : [a, b]
        if (p > w + 0.004 || q > d + 0.004) continue
        const zs = along(d, q)
        for (const x of along(w, p)) for (const z of zs) {
          // Nothing goes in through the handle, unless it is too deep to go beside it
          if (Math.abs(z) < q / 2 + bar && zs.some(v => Math.abs(v) >= q / 2 + bar)) continue
          const y = Math.max(0, ...under(x, z, p, q).map(i => tops[i]))
          if (y + tall > h + Math.min(tall * over, 0.16) || y > h - 0.03) continue
          const cost = y * 10 + Math.abs(x) * 0.2 + (z * near < 0 ? 0.25 : 0) - Math.hypot(x / w, z / d) * 0.1
          if (!best || cost < best.cost) best = { cost, at: add(at, [x, y, z]), turn, size: [p, tall, q] }
        }
      }
      return best
    },
    put(id, spot) {
      const [x, y, z] = sub(spot.at, at), [p, tall, q] = spot.size
      for (const i of under(x, z, p, q)) tops[i] = Math.max(tops[i], y + tall)
      inside.push({ id, ...spot })
    },
    // From 0, empty, to 1
    get full() { return Math.min(1, tops.reduce((sum, v) => sum + Math.min(v, h), 0) / (tops.length * h)) },
  }
}
