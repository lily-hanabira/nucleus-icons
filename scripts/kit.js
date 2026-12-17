// Checks the props and places of the world kit and compiles them into dist/.
// Output: nucleus-prop-<name>.obj for each prop with nucleus-kit.mtl for their textures, nucleus-props.json with the
// recipe of every prop, with its bones and all it can do, and nucleus-places.json with whole scenes made of them.
// Usage: node scripts/kit.js [--check]
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { needed, neededBy, plain, shown, whole, worn } from './lib/mesh.js'
import { WHEN } from './lib/daylight.js'
import { ACTIONS, BUILDS, MOODS, MOUNTS, SPECIES, actionsOf, bonesAt, moodAt, movesOf, mountOf, KINDS } from './lib/rig.js'
import { ITEMS } from './lib/gear.js'
import { OUTLINES } from './lib/hull.js'
import { listSprites } from './lib/sheet.js'
import * as person from './lib/person.js'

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
    const { shape, size, profile, path, at, turn } = part, spot = `${name}: part ${i + 1}`
    if (!['box', 'pillow', 'panel', 'lathe', 'lock', 'flesh', 'hull', 'sheet', 'wall'].includes(shape)) fail(`${spot}: unknown shape ${shape}`)
    if (shape === 'wall' && !(part.holes ?? []).every(h => h.length === 4 && h.every(Number.isFinite))) fail(`${spot}: a hole is x, y, width and height`)
    if (part.when && !WHEN[part.when]) fail(`${spot}: no hours called ${part.when}`)
    if (shape === 'lock') (path?.length > 1 && path.every(p => p.length === 4 && p.every(Number.isFinite))) || fail(`${spot}: needs a path of points with a width`)
    else if (shape === 'sheet') (part.rows?.length > 1 && part.rows.every(row => row.length > 1 && row.length === part.rows[0].length && row.every(isPoint))) || fail(`${spot}: needs two rows or more of as many points each`)
    else if (shape === 'hull') (part.ribs?.length > 1 && part.ribs.every(r => r.length >= 3 && r.every(Number.isFinite)) && (Array.isArray(part.outline ?? []) || OUTLINES[part.outline])) || fail(`${spot}: needs two ribs or more and an outline`)
    else if (shape === 'flesh') (part.cell > 0 && part.soft > 0 && part.blobs?.length && part.blobs.every(b => isPoint(b.from) && isPoint(b.to) && b.r?.length === 2 && b.r.every(v => v > 0) && part.lines?.[b.line ?? 0])) || fail(`${spot}: needs a cell, soft, lines and blobs with two ends and two radii`)
    else if (shape === 'lathe' ? !(profile?.length > 1 && profile.flat().every(Number.isFinite)) : !(size?.length === (shape === 'box' || shape === 'pillow' ? 3 : 2) && size.every(v => v > 0))) fail(`${spot}: needs a ${shape === 'lathe' ? 'profile' : 'size'}`)
    if (!isPoint(at) || (turn && !isPoint(turn))) fail(`${spot}: at and turn must be three numbers`)
  }
  for (const texture of worn(parts).flatMap(plain)) if (!surfaces[texture]) fail(`${name}: no texture called ${texture}`)
}
// Every bone a part goes with must be there, and every way of moving must put each one somewhere
const isSound = ({ at, axes }) => [...at, ...axes.flat()].every(Number.isFinite)
function checkPlay(name, rig, { move, action, mood, riding } = {}) {
  if (move && !movesOf(rig).includes(move)) return fail(`${name}: no move called ${move}`)
  if (action && !actionsOf(rig).includes(action)) return fail(`${name}: no action called ${action}`)
  if (mood && !MOODS[mood]) return fail(`${name}: no mood called ${mood}`)
  if (!riding) for (const t of [0, 0.31, 0.77]) if (!Object.values(bonesAt(rig, moodAt(rig, { move, action, mood, seconds: t, look: [0.5, 1, 2] }).stance)).every(isSound)) fail(`${name}: ${move ?? ''} ${action ?? ''} breaks a bone`)
}
function checkRig(name, parts, rig) {
  if (!KINDS[rig.kind]) return fail(`${name}: no rig of the kind ${rig.kind}`)
  const bones = bonesAt(rig, moodAt(rig).stance)
  if (parts.some(p => p.cling) && !parts.some(p => p.shape === 'flesh')) fail(`${name}: nothing to cling to`)
  for (const { bone, follow, pulls, blobs } of parts) for (const b of [bone, ...(blobs ?? []).map(b => b.bone), ...(follow?.stops ?? []).flatMap(([b]) => (b.endsWith('_') ? [`${b}r`, `${b}l`] : [b])), ...(pulls ?? []).map(p => p.bone)].filter(Boolean)) if (!bones[b]) fail(`${name}: no bone called ${b}`)
  checkPlay(name, rig, rig.pose)
  if (rig.kind !== 'vehicle') return
  for (const move of movesOf(rig)) checkPlay(name, rig, { move })
  for (const action of actionsOf(rig)) checkPlay(name, rig, { action })
  for (const [seat, { at, door }] of Object.entries(rig.seats ?? {})) if (!isPoint(at) || !rig.hinges?.[door]) fail(`${name}: the seat ${seat} needs a point and a door`)
  for (const [mount, { at }] of Object.entries(rig.mounts ?? {})) if (!isPoint(at)) fail(`${name}: the mount ${mount} needs a point`)
}
const checkLamps = (name, lamps = []) => {
  for (const { color, at, power, reach, when } of lamps) if (!isColor(color) || !isPoint(at) || !(power >= 0) || !(reach > 0) || (when && !WHEN[when])) fail(`${name}: a lamp needs a colour, a point, power, reach and hours it keeps`)
}
for (const [name, { group, parts, lamps, rig }] of Object.entries(props)) {
  if (!/^[a-z0-9_]+$/.test(name)) fail(`${name}: prop names are lowercase snake case`)
  if (!group) fail(`${name}: has no group`)
  checkParts(name, parts)
  checkLamps(name, lamps)
  if (rig) checkRig(name, parts, rig)
}
for (const [name, place] of Object.entries(places)) {
  checkParts(name, place.parts)
  if (!isPoint(place.eye) || !isPoint(place.look)) fail(`${name}: needs eye and look points`)
  for (const { prop, place: inner, at, play, path, riding, paint, livery, seats, cargo, wear, damage } of place.props) {
    for (const texture of Object.values(wear ?? {})) if (!surfaces[texture]) fail(`${name}: no texture called ${texture}`)
    if (damage && !Object.entries(damage).every(([side, v]) => ['front', 'rear', 'left', 'right'].includes(side) && v >= 0 && v <= 1)) fail(`${name}: damage is from 0 to 1 on the front, rear, left or right`)
    if (inner) {
      if (!places[inner] || inner === name || !isPoint(at)) fail(`${name}: cannot place ${inner}`)
      continue
    }
    if (!props[prop] || !isPoint(at) || (path && !(path.length > 1 && path.flat().every(Number.isFinite)))) fail(`${name}: cannot place ${prop}`)
    else if ((play || path) && !props[prop].rig) fail(`${name}: ${prop} has no bones to move`)
    else if (play) checkPlay(`${name}: ${prop}`, props[prop].rig, play)
    for (const texture of [paint && `car_paint_${paint}`, livery && `livery_${livery}`].filter(Boolean)) if (!surfaces[texture]) fail(`${name}: no texture called ${texture}`)
    for (const [seat, who] of Object.entries(seats ?? {})) {
      const rider = who.prop ?? who
      if (!props[prop]?.rig?.seats?.[seat] || props[rider]?.rig?.kind !== 'biped') fail(`${name}: ${rider} cannot sit in ${seat} of ${prop}`)
      else checkPlay(`${name}: ${rider}`, props[rider].rig, who.play)
    }
    for (const [mount, what] of Object.entries(cargo ?? {})) if (!props[prop]?.rig?.mounts?.[mount] || !props[what.prop ?? what]) fail(`${name}: ${what.prop ?? what} cannot go on ${mount} of ${prop}`)
    if (riding) props[riding.prop]?.rig?.saddle ? checkPlay(`${name}: ${riding.prop}`, props[riding.prop].rig, { move: riding.move }) : fail(`${name}: ${prop} cannot ride ${riding.prop}`)
  }
  for (const { sprite, at } of place.sprites) if (!sprites.has(sprite) || !isPoint(at)) fail(`${name}: cannot place the sprite ${sprite}`)
  for (const [cube, power = 1] of place.sky?.cubes ?? []) if (surfaces[cube]?.fit !== 'cube' || !(power >= 0)) fail(`${name}: no sky called ${cube}`)
  checkLamps(name, place.lamps)
  if (place.hour !== undefined && !(place.hour >= 0 && place.hour <= 24)) fail(`${name}: an hour is from 0 to 24`)
}
// What can be picked for a person, by the argument it goes to
const choices = { skin: person.SKINS, eyes: person.EYES, iris: person.IRISES, brows: person.BROWS, mouth: person.MOUTHS, marks: person.MARKS, hair: person.HAIRS, cut: person.HAIRCUTS, beard: person.BEARDS, worn: person.WORN, ears: person.EARS, nose: person.NOSES, face: Object.keys(person.FACES), species: Object.keys(SPECIES), build: Object.keys(BUILDS), gear: ITEMS }
const many = ['marks', 'gear']
for (const [key, list] of Object.entries(choices)) for (const value of list) {
  const name = `person with ${key} ${value}`, { parts, rig } = person.person({ [key]: many.includes(key) ? [value] : value })
  checkParts(name, parts)
  checkRig(name, parts, rig)
}
// Everybody can do everything, whatever their shape
const plays = { move: {}, action: {} }
for (const species of choices.species) for (const shape of choices.build) {
  const { rig } = person.person({ species, build: shape })
  for (const move of movesOf(rig)) checkPlay(`${shape} ${species}`, rig, { move })
  for (const action of actionsOf(rig)) checkPlay(`${shape} ${species}`, rig, { action })
  for (const mount of MOUNTS) if (!isSound(mountOf(rig, mount))) fail(`${shape} ${species}: nothing can go on ${mount}`)
}
for (const [kind, { moves }] of Object.entries(KINDS)) plays.move[kind] = Object.fromEntries(Object.entries(moves).map(([name, { seconds, once, speed }]) => [name, { seconds, once, speed }]))
for (const [kind, { actions = {} }] of Object.entries(KINDS)) plays.action[kind] = Object.fromEntries(Object.entries(actions).map(([name, { seconds, once, hit }]) => [name, { seconds, once, hit }]))
if (problems.length) {
  console.error(`${problems.length} problem(s):`)
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log(`${Object.keys(props).length} props in ${new Set(Object.values(props).map(p => p.group)).size} groups and ${Object.keys(places).length} places, sources valid`)

// Wavefront text, with equal corners shared. Its v runs up, so it is turned over. Pieces that come off are groups of their own
function wavefront(name, triangles) {
  const lists = { v: new Map(), vt: new Map(), vn: new Map() }, faces = new Map()
  const index = (kind, values) => {
    const key = values.map(v => Number(v.toFixed(4)) + 0).join(' ')
    if (!lists[kind].has(key)) lists[kind].set(key, lists[kind].size + 1)
    return lists[kind].get(key)
  }
  for (const { p, n, t, texture, piece } of triangles) {
    const lot = [...(piece ? [`g ${piece}`] : []), `usemtl ${texture}`].join('\n')
    if (!faces.has(lot)) faces.set(lot, [])
    faces.get(lot).push(`f ${p.map((v, i) => [index('v', v), index('vt', [t[i][0], 1 - t[i][1]]), index('vn', n[i])].join('/')).join(' ')}`)
  }
  return [`mtllib nucleus-kit.mtl`, `o ${name}`, ...Object.entries(lists).flatMap(([kind, list]) => [...list.keys()].map(key => `${kind} ${key}`)), ...[...faces].flatMap(([lot, list]) => [lot, ...list])].join('\n') + '\n'
}

if (!process.argv.includes('--check')) {
  mkdirSync(DIST, { recursive: true })
  const manifest = { units: 'metres', up: 'y', front: '+z', materials: 'nucleus-kit.mtl', people: choices, plays: { ...plays, mood: Object.keys(MOODS) }, mounts: MOUNTS, props: {} }
  for (const [name, { group, parts, lamps, rig }] of Object.entries(props)) {
    const triangles = shown({ parts, rig }, fits), points = triangles.flatMap(t => t.p), file = `nucleus-prop-${name}.obj`
    const edge = pick => [0, 1, 2].map(k => Number(points.reduce((m, p) => pick(m, p[k]), points[0][k]).toFixed(3)))
    writeFileSync(join(DIST, file), wavefront(name, triangles))
    manifest.props[name] = { group, file, low: edge(Math.min), high: edge(Math.max), triangles: triangles.length, textures: needed(parts, rig), rig, lamps, parts }
  }
  const used = [...new Set(Object.values(props).flatMap(p => worn(p.parts)))].sort()
  writeFileSync(join(DIST, 'nucleus-kit.mtl'), used.map(name => {
    const [texture, shape = texture] = plain(name), { glow, metalness } = surfaces[texture], { alpha } = surfaces[shape], file = (end, from = texture) => `nucleus-texture-${from}${end}.png`, metal = existsSync(join(DIST, file('_metalness')))
    return [`newmtl ${name}`, 'Kd 1 1 1', `map_Kd ${file('')}`, `map_Pr ${file('_roughness')}`, metal ? `map_Pm ${file('_metalness')}` : `Pm ${metalness}`, `map_Bump ${file('_height')}`, glow && `map_Ke ${file('_emissive')}`, alpha && `map_d ${file('_alpha', shape)}`].filter(Boolean).join('\n')
  }).join('\n\n') + '\n')
  writeFileSync(join(DIST, 'nucleus-props.json'), JSON.stringify(manifest) + '\n')
  const all = Object.fromEntries(Object.entries(places).map(([name, place]) => [name, { ...place, textures: neededBy(whole(place, places), props) }]))
  writeFileSync(join(DIST, 'nucleus-places.json'), JSON.stringify(all) + '\n')
  console.log('wrote a model for each prop, nucleus-kit.mtl, nucleus-props.json and nucleus-places.json to dist/')
}
