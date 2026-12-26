// Helpers for writing props and places as lists of simple shapes. Metres, y up, front toward +z
import { readFileSync, writeFileSync } from 'node:fs'
import { range } from './pixels.mjs'
import { OUTLINES } from '../scripts/lib/hull.js'

const surfaces = JSON.parse(readFileSync(new URL('../src/textures/surfaces.json', import.meta.url), 'utf8'))
const rounded = (v, k) => (typeof v === 'number' ? Math.round(v * k) / k + 0 : Array.isArray(v) ? v.map(n => rounded(n, k)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, n]) => n !== undefined).map(([key, n]) => [key, rounded(n, k)])) : v)
// To the millimetre, and finer for what is alive or fits in a hand
const HELD = ['grocery', 'crisps', 'jars', 'cans', 'bottles', 'vorp', 'melfood', 'chilled', 'produce', 'sweets', 'bakery', 'everyday', 'store', 'component', 'computer', 'display', 'atelier', 'media', 'retail', 'laptop', 'peripheral', 'bench', 'book', 'bookcase', 'bedding', 'tableware', 'dining']
const tidy = recipes => Object.fromEntries(Object.entries(recipes).map(([name, recipe]) => [name, rounded(recipe, recipe.rig || HELD.includes(recipe.group) ? 10000 : 1000)]))
// Grain and strips follow the long side of a thing
const grained = name => /^(wood_|laminate_|plywood$)/.test(name) || (surfaces[name]?.fit === 'strip' && !name.startsWith('curtain_'))
const follow = (texture, size) => (grained(texture) ? { along: 'xyz'[size.indexOf(Math.max(...size))] } : {})
const origin = [0, 0, 0]

export const box = (texture, size, at = origin, extra) => ({ shape: 'box', texture, size, at, ...follow(texture, size), ...extra })
export const pillow = (texture, size, at = origin, extra) => ({ shape: 'pillow', texture, size, at, ...extra })
export const panel = (texture, size, at = origin, extra) => ({ shape: 'panel', texture, size, at, ...extra })
export const lathe = (texture, profile, at = origin, extra) => ({ shape: 'lathe', texture, profile, at, ...extra })
// Straight, or narrowing to another radius at the top
export const tube = (texture, r, h, at = origin, { top = r, ...extra } = {}) => lathe(texture, [[r, 0], [top, h]], at, { ...(/^(wood_|laminate_)/.test(texture) && { along: 'y' }), ...extra })
export const ball = (texture, r, at = origin, { squash = 1, rings = 6, from = 0, to = 1, ...extra } = {}) =>
  lathe(texture, range(0, rings + 1).map(i => {
    const a = Math.PI * (from + ((to - from) * i) / rings)
    return [Math.abs(Math.sin(a)) < 1e-6 ? 0 : Math.sin(a) * r, r * squash * (1 - Math.cos(a))]
  }), at, { sides: 10, ...extra })
// A hull, and wings and fins made as one. See hull.js for the ribs and outlines
export const hull = (texture, ribs, { at = origin, ...extra } = {}) => ({ shape: 'hull', texture, ribs, at, ...extra })
// What is on the right, on the left
const back = list => [...list].reverse().map(([x, y]) => [-x, y])
export const mirrored = parts => [parts].flat(9).filter(Boolean).map(p => {
  const [x, y, z] = p.at, out = { ...p, at: [-x, y, z], ...(p.turn && { turn: [p.turn[0], -p.turn[1], -p.turn[2]] }) }
  if (p.faces) out.faces = { ...p.faces, left: p.faces.right, right: p.faces.left }
  if (p.bone?.endsWith('_r')) out.bone = `${p.bone.slice(0, -1)}l`
  if (p.shape === 'sheet') return { ...out, rows: p.rows.map(row => back(row).map(([a, b], i) => [a, b, row.at(-1 - i)[2]])) }
  if (p.shape !== 'hull') return out
  const shape = Array.isArray(p.outline) ? p.outline : OUTLINES[p.outline ?? 'block'](p.cut ?? 0.3), n = shape.length
  return { ...out, outline: back(shape), ribs: p.ribs.map(([a, w, h, u = 0, v = 0]) => [a, w, h, -u, v]), ...(p.bands && { bands: p.bands.map(b => ({ ...b, sides: b.sides.map(k => (n * 2 - 2 - k) % n) })) }) }
})
export const both = parts => {
  const list = [parts].flat(9).filter(Boolean)
  return [...list, ...mirrored(list)]
}
// ribs of a wing are [how far out, from front to back, thick, swept back, up], and of a fin [how high, from front to
// back, thick, forward, to the right]. Sides 1 and 2 are the top of a wing, 3 and 4 the bottom
const WING = [[1, -0.12], [1, 0.12], [-0.45, 1], [-1, 0], [-0.45, -1]]
export const wings = (texture, at, ribs, extra) => both([hull(texture, ribs, { at, turn: [0, 90, 0], outline: WING, crease: 20, ...extra })])
export const fin = (texture, at, ribs, extra) => hull(texture, ribs, { at, turn: [-90, 0, -90], outline: 'blade', crease: 20, ...extra })
// The same parts at several places
export const each = (spots, make) => spots.flatMap((spot, i) => make(spot, i))
export const corners = (w, d) => [[-w, -d], [w, -d], [-w, d], [w, d]]
export const ring = (n, r, make, start = 0) => range(0, n).flatMap(i => {
  const a = ((i + start) / n) * Math.PI * 2
  return make([Math.sin(a) * r, Math.cos(a) * r], (a * 180) / Math.PI, i)
})
// Shift parts already made
export const shift = ([x, y, z], parts) => parts.map(p => ({ ...p, at: [p.at[0] + x, p.at[1] + y, p.at[2] + z] }))
// And turned round the y axis on the way, degrees to the left. A hinge is the point they turn about
export const spun = (parts, turn, [x, y, z] = origin, [hx, hz] = [0, 0]) => [parts].flat(9).filter(Boolean).map(p => {
  const a = turn / 57.2958, u = p.at[0] - hx, v = p.at[2] - hz
  return { ...p, at: [u * Math.cos(a) + v * Math.sin(a) + hx + x, p.at[1] + y, v * Math.cos(a) - u * Math.sin(a) + hz + z], ...((p.turn || turn) && { turn: [p.turn?.[0] ?? 0, (p.turn?.[1] ?? 0) + turn, p.turn?.[2] ?? 0] }) }
})
// Floor, ceiling and the walls named in sides, all facing inward. The near wall is left out so one can look in
export const room = (w, h, d, { floor, wall, ceiling, sides = 'back left right', tile = 1, floorTile = tile, ceilingTile = tile }) => {
  const out = [panel(floor, [w, d], [0, 0, d / 2], { turn: [-90, 0, 0], tile: floorTile })], inner = { shadow: false, tile }
  if (ceiling) out.push(panel(ceiling, [w, d], [0, h, -d / 2], { turn: [90, 0, 0], shadow: false, tile: ceilingTile }))
  for (const side of sides.split(' ')) out.push(side === 'back' ? panel(wall, [w, h], [0, 0, -d / 2], inner) : side === 'front' ? panel(wall, [w, h], [0, 0, d / 2], { ...inner, turn: [0, 180, 0] }) : panel(wall, [d, h], [side === 'left' ? -w / 2 : w / 2, 0, 0], { ...inner, turn: [0, side === 'left' ? 90 : -90, 0] }))
  return out
}
export const ground = (texture, w, d, at = origin, extra) => panel(texture, [w, d], [at[0], at[1], at[2] + d / 2], { turn: [-90, 0, 0], ...extra })

const check = (name, parts) => {
  for (const p of parts) for (const texture of [p.texture, p.cap, ...Object.values(p.faces ?? {}), ...(p.layers ?? []).map(l => l.texture ?? l), ...(p.lines ?? []).map(l => l.texture), ...(p.bands ?? []).map(b => b.texture), ...(p.patches ?? []).map(l => l.texture)].filter(Boolean).flatMap(name => name.split('@'))) if (!surfaces[texture]) throw new Error(`${name}: no texture called ${texture}`)
}
const lines = (list, pad) => `[\n${list.map(v => `${pad}  ${JSON.stringify(v)}`).join(',\n')}\n${pad}]`
// One part on each line, so a change is easy to see
export function writeRecipes(file, recipes) {
  for (const [name, { parts }] of Object.entries(recipes)) check(`${file}: ${name}`, parts)
  const body = Object.entries(tidy(recipes)).map(([name, recipe]) => `  ${JSON.stringify(name)}: {\n${Object.entries(recipe).map(([key, value]) => `    ${JSON.stringify(key)}: ${Array.isArray(value) && typeof value[0] === 'object' ? lines(value, '    ') : JSON.stringify(value)}`).join(',\n')}\n  }`)
  writeFileSync(new URL(`../src/${file}.json`, import.meta.url), `{\n${body.join(',\n')}\n}\n`)
  console.log(`${file}: ${Object.keys(recipes).length}`)
}
