// Checks the props and places of the world kit and compiles them into dist/.
// Output: nucleus-prop-<name>.obj for each prop with nucleus-kit.mtl for their textures, nucleus-props.json with the
// recipe of every prop, and nucleus-places.json with whole scenes made of them.
// Usage: node scripts/kit.js [--check]
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, worn } from './lib/mesh.js'
import { listSprites } from './lib/sheet.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const read = (...path) => JSON.parse(readFileSync(join(ROOT, 'src', ...path), 'utf8'))
const problems = []
const fail = msg => problems.push(msg)

const surfaces = read('textures', 'surfaces.json'), props = read('props.json'), places = read('places.json')
const fits = Object.fromEntries(Object.entries(surfaces).map(([name, { fit }]) => [name, fit]))
const sprites = new Set(listSprites(join(ROOT, 'src', 'sprites')).map(([name]) => name))
const isPoint = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)
const isColor = v => /^#[0-9a-f]{6}$/.test(v)

function checkParts(name, parts) {
  if (!parts?.length) return fail(`${name}: has no parts`)
  for (const [i, part] of parts.entries()) {
    const { shape, size, profile, at, turn } = part, spot = `${name}: part ${i + 1}`
    if (!['box', 'panel', 'lathe'].includes(shape)) fail(`${spot}: unknown shape ${shape}`)
    if (shape === 'lathe' ? !(profile?.length > 1 && profile.flat().every(Number.isFinite)) : !(size?.length === (shape === 'box' ? 3 : 2) && size.every(v => v > 0))) fail(`${spot}: needs a ${shape === 'lathe' ? 'profile' : 'size'}`)
    if (!isPoint(at) || (turn && !isPoint(turn))) fail(`${spot}: at and turn must be three numbers`)
  }
  for (const texture of worn(parts)) if (!surfaces[texture]) fail(`${name}: no texture called ${texture}`)
}
for (const [name, { group, parts }] of Object.entries(props)) {
  if (!/^[a-z0-9_]+$/.test(name)) fail(`${name}: prop names are lowercase snake case`)
  if (!group) fail(`${name}: has no group`)
  checkParts(name, parts)
}
for (const [name, place] of Object.entries(places)) {
  checkParts(name, place.parts)
  if (!isPoint(place.eye) || !isPoint(place.look)) fail(`${name}: needs eye and look points`)
  for (const { prop, at } of place.props) if (!props[prop] || !isPoint(at)) fail(`${name}: cannot place ${prop}`)
  for (const { sprite, at } of place.sprites) if (!sprites.has(sprite) || !isPoint(at)) fail(`${name}: cannot place the sprite ${sprite}`)
  for (const { color, at } of place.lamps) if (!isColor(color) || !isPoint(at)) fail(`${name}: a lamp needs a colour and a point`)
}
if (problems.length) {
  console.error(`${problems.length} problem(s):`)
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log(`${Object.keys(props).length} props in ${new Set(Object.values(props).map(p => p.group)).size} groups and ${Object.keys(places).length} places, sources valid`)

// Wavefront text, with equal corners shared. Its v runs up, so it is turned over
function wavefront(name, triangles) {
  const lists = { v: new Map(), vt: new Map(), vn: new Map() }, faces = new Map()
  const index = (kind, values) => {
    const key = values.map(v => Number(v.toFixed(4)) + 0).join(' ')
    if (!lists[kind].has(key)) lists[kind].set(key, lists[kind].size + 1)
    return lists[kind].get(key)
  }
  for (const { p, n, t, texture } of triangles) {
    if (!faces.has(texture)) faces.set(texture, [])
    faces.get(texture).push(`f ${p.map((v, i) => [index('v', v), index('vt', [t[i][0], 1 - t[i][1]]), index('vn', n[i])].join('/')).join(' ')}`)
  }
  return [`mtllib nucleus-kit.mtl`, `o ${name}`, ...Object.entries(lists).flatMap(([kind, list]) => [...list.keys()].map(key => `${kind} ${key}`)), ...[...faces].flatMap(([texture, list]) => [`usemtl ${texture}`, ...list])].join('\n') + '\n'
}

if (!process.argv.includes('--check')) {
  mkdirSync(DIST, { recursive: true })
  const manifest = { units: 'metres', up: 'y', front: '+z', materials: 'nucleus-kit.mtl', props: {} }
  for (const [name, { group, parts }] of Object.entries(props)) {
    const triangles = build(parts, fits), points = triangles.flatMap(t => t.p), file = `nucleus-prop-${name}.obj`
    const edge = pick => [0, 1, 2].map(k => Number(points.reduce((m, p) => pick(m, p[k]), points[0][k]).toFixed(3)))
    writeFileSync(join(DIST, file), wavefront(name, triangles))
    manifest.props[name] = { group, file, low: edge(Math.min), high: edge(Math.max), triangles: triangles.length, textures: worn(parts), parts }
  }
  const used = [...new Set(Object.values(manifest.props).flatMap(p => p.textures))].sort()
  writeFileSync(join(DIST, 'nucleus-kit.mtl'), used.map(name => {
    const { alpha, glow, metalness } = surfaces[name], file = end => `nucleus-texture-${name}${end}.png`, metal = existsSync(join(DIST, file('_metalness')))
    return [`newmtl ${name}`, 'Kd 1 1 1', `map_Kd ${file('')}`, `map_Pr ${file('_roughness')}`, metal ? `map_Pm ${file('_metalness')}` : `Pm ${metalness}`, `map_Bump ${file('_height')}`, glow && `map_Ke ${file('_emissive')}`, alpha && `map_d ${file('_alpha')}`].filter(Boolean).join('\n')
  }).join('\n\n') + '\n')
  writeFileSync(join(DIST, 'nucleus-props.json'), JSON.stringify(manifest) + '\n')
  const whole = Object.fromEntries(Object.entries(places).map(([name, place]) => [name, { ...place, textures: [...new Set([...worn(place.parts), ...place.props.flatMap(({ prop }) => worn(props[prop].parts))])] }]))
  writeFileSync(join(DIST, 'nucleus-places.json'), JSON.stringify(whole) + '\n')
  console.log('wrote a model for each prop, nucleus-kit.mtl, nucleus-props.json and nucleus-places.json to dist/')
}
