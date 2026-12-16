// Helpers for writing props and places as lists of simple shapes. Metres, y up, front toward +z
import { readFileSync, writeFileSync } from 'node:fs'
import { range } from './pixels.mjs'

const surfaces = JSON.parse(readFileSync(new URL('../src/textures/surfaces.json', import.meta.url), 'utf8'))
const tidy = v => JSON.parse(JSON.stringify(v, (_, n) => (typeof n === 'number' ? Math.round(n * 1000) / 1000 : n)))
// Grain and strips follow the long side of a thing
const grained = name => /^(wood_|laminate_|plywood$)/.test(name) || (surfaces[name]?.fit === 'strip' && !name.startsWith('curtain_'))
const follow = (texture, size) => (grained(texture) ? { along: 'xyz'[size.indexOf(Math.max(...size))] } : {})
const origin = [0, 0, 0]

export const box = (texture, size, at = origin, extra) => ({ shape: 'box', texture, size, at, ...follow(texture, size), ...extra })
export const panel = (texture, size, at = origin, extra) => ({ shape: 'panel', texture, size, at, ...extra })
export const lathe = (texture, profile, at = origin, extra) => ({ shape: 'lathe', texture, profile, at, ...extra })
// Straight, or narrowing to another radius at the top
export const tube = (texture, r, h, at = origin, { top = r, ...extra } = {}) => lathe(texture, [[r, 0], [top, h]], at, { ...(/^(wood_|laminate_)/.test(texture) && { along: 'y' }), ...extra })
export const ball = (texture, r, at = origin, { squash = 1, rings = 6, from = 0, to = 1, ...extra } = {}) =>
  lathe(texture, range(0, rings + 1).map(i => {
    const a = Math.PI * (from + ((to - from) * i) / rings)
    return [Math.abs(Math.sin(a)) < 1e-6 ? 0 : Math.sin(a) * r, r * squash * (1 - Math.cos(a))]
  }), at, { sides: 10, ...extra })
// The same parts at several places
export const each = (spots, make) => spots.flatMap((spot, i) => make(spot, i))
export const corners = (w, d) => [[-w, -d], [w, -d], [-w, d], [w, d]]
export const ring = (n, r, make, start = 0) => range(0, n).flatMap(i => {
  const a = ((i + start) / n) * Math.PI * 2
  return make([Math.sin(a) * r, Math.cos(a) * r], (a * 180) / Math.PI, i)
})
// Shift parts already made
export const shift = ([x, y, z], parts) => parts.map(p => ({ ...p, at: [p.at[0] + x, p.at[1] + y, p.at[2] + z] }))
// Floor, ceiling and the walls named in sides, all facing inward. The near wall is left out so one can look in
export const room = (w, h, d, { floor, wall, ceiling, sides = 'back left right', tile = 1, floorTile = tile, ceilingTile = tile }) => {
  const out = [panel(floor, [w, d], [0, 0, d / 2], { turn: [-90, 0, 0], tile: floorTile })], inner = { shadow: false, tile }
  if (ceiling) out.push(panel(ceiling, [w, d], [0, h, -d / 2], { turn: [90, 0, 0], shadow: false, tile: ceilingTile }))
  for (const side of sides.split(' ')) out.push(side === 'back' ? panel(wall, [w, h], [0, 0, -d / 2], inner) : side === 'front' ? panel(wall, [w, h], [0, 0, d / 2], { ...inner, turn: [0, 180, 0] }) : panel(wall, [d, h], [side === 'left' ? -w / 2 : w / 2, 0, 0], { ...inner, turn: [0, side === 'left' ? 90 : -90, 0] }))
  return out
}
export const ground = (texture, w, d, at = origin, extra) => panel(texture, [w, d], [at[0], at[1], at[2] + d / 2], { turn: [-90, 0, 0], ...extra })

const check = (name, parts) => {
  for (const p of parts) for (const texture of [p.texture, p.cap, ...Object.values(p.faces ?? {})].filter(Boolean)) if (!surfaces[texture]) throw new Error(`${name}: no texture called ${texture}`)
}
const lines = (list, pad) => `[\n${list.map(v => `${pad}  ${JSON.stringify(v)}`).join(',\n')}\n${pad}]`
// One part on each line, so a change is easy to see
export function writeRecipes(file, recipes) {
  for (const [name, { parts }] of Object.entries(recipes)) check(`${file}: ${name}`, parts)
  const body = Object.entries(tidy(recipes)).map(([name, recipe]) => `  ${JSON.stringify(name)}: {\n${Object.entries(recipe).map(([key, value]) => `    ${JSON.stringify(key)}: ${Array.isArray(value) && typeof value[0] === 'object' ? lines(value, '    ') : JSON.stringify(value)}`).join(',\n')}\n  }`)
  writeFileSync(new URL(`../src/${file}.json`, import.meta.url), `{\n${body.join(',\n')}\n}\n`)
  console.log(`${file}: ${Object.keys(recipes).length}`)
}
