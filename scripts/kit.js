// Checks the props and places of the world kit and compiles them into dist/.
// Output: nucleus-prop-<name>.obj for each prop with nucleus-kit.mtl for their textures, nucleus-props.json with the
// recipe of every prop, with its bones and all it can do, and nucleus-places.json with whole scenes made of them.
// Usage: node scripts/kit.js [--check]
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, needed, neededBy, plain, shown, whole, wired, worn } from './lib/mesh.js'
import { STATES, Screen } from './lib/screens.js'
import { BAYS, CABLES, PLUGS, TYPES } from './lib/ports.js'
import { WHEN } from './lib/daylight.js'
import { ACTIONS, BUILDS, MOODS, MOUNTS, SPECIES, actionsOf, bonesAt, moodAt, movesOf, mountOf, KINDS, inTheWay, player } from './lib/rig.js'
import { FAMILIES, Instrument } from './lib/instrument.js'
import { TUNES } from './lib/music.js'
import { perform } from './lib/performer.js'
import { ITEMS } from './lib/gear.js'
import { bind, measure } from './lib/humanoid.js'
import { rigForManifest } from './lib/retarget.js'
import { SHOES } from './lib/shoe.js'
import { HOSE } from './lib/hosiery.js'
import { DRESSES, SHORTS, SKIRTS, gridOf } from './lib/skirt.js'
import { pierced } from './lib/cloth.js'
import { ARMOUR, SETS, SLOTS, dress, readyAt, styleOf, weaponOf } from './lib/equipment.js'
import { CONCEPTS, faults } from './lib/concepts.js'
import { COVERS, PILLOWS, STATES as LAIN } from './lib/bedding.js'
import { BINDINGS } from './lib/bindings.js'
import { armourTags, clothesTags, titleOf, weaponTags } from './lib/tagged.js'
import { rounded, weighs } from './lib/mass.js'
import { OUTLINES } from './lib/hull.js'
import { listSprites } from './lib/sheet.js'
import * as person from './lib/person.js'
import { features } from './lib/visage.js'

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
    if (!['box', 'pillow', 'panel', 'lathe', 'lock', 'flesh', 'hull', 'sheet', 'wall', 'visage', 'ear', 'skirt', 'book', 'cover'].includes(shape)) fail(`${spot}: unknown shape ${shape}`)
    if (shape === 'cover' && !(part.pillow ? PILLOWS[part.pillow] : COVERS[part.cover] && LAIN.includes(part.state ?? 'made'))) fail(`${spot}: no bedding like that`)
    if (shape === 'book' && !BINDINGS[part.binding]) fail(`${spot}: no binding called ${part.binding}`)
    if (shape === 'wall' && !(part.holes ?? []).every(h => h.length === 4 && h.every(Number.isFinite))) fail(`${spot}: a hole is x, y, width and height`)
    if (part.when && !WHEN[part.when]) fail(`${spot}: no hours called ${part.when}`)
    if (shape === 'lock') (path?.length > 1 && path.every(p => p.length === 4 && p.every(Number.isFinite))) || fail(`${spot}: needs a path of points with a width`)
    else if (shape === 'skirt') part.cut || fail(`${spot}: a skirt needs a cut`)
    else if (shape === 'ear') [1, -1].includes(part.side) || fail(`${spot}: an ear needs a side, 1 or -1`)
    else if (shape === 'visage') (part.clay ?? []).every(b => b.length === 9 && b.every(Number.isFinite)) || fail(`${spot}: each bump of its clay is nine numbers`)
    else if (shape === 'sheet') (part.rows?.length > 1 && part.rows.every(row => row.length > 1 && row.length === part.rows[0].length && row.every(isPoint))) || fail(`${spot}: needs two rows or more of as many points each`)
    else if (shape === 'hull') (part.ribs?.length > 1 && part.ribs.every(r => r.length >= 3 && r.every(Number.isFinite)) && (Array.isArray(part.outline ?? []) || OUTLINES[part.outline])) || fail(`${spot}: needs two ribs or more and an outline`)
    else if (shape === 'flesh') (part.cell > 0 && part.soft > 0 && part.blobs?.length && part.blobs.every(b => isPoint(b.from) && isPoint(b.to) && b.r?.length === 2 && b.r.every(v => v > 0) && part.lines?.[b.line ?? 0])) || fail(`${spot}: needs a cell, soft, lines and blobs with two ends and two radii`)
    else if (shape === 'lathe' ? !(profile?.length > 1 && profile.flat().every(Number.isFinite)) : !(size?.length === (['box', 'pillow', 'book'].includes(shape) ? 3 : 2) && size.every(v => v > 0))) fail(`${spot}: needs a ${shape === 'lathe' ? 'profile' : 'size'}`)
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
// Whoever plays something must be able to, with both hands and all the way through
function checkTune(name, who, rig, play = {}) {
  if (who?.kind !== 'biped' || !FAMILIES[rig?.kind]) return fail(`${name}: needs a person and an instrument`)
  const made = Instrument.of(rig), { way = made.ways[0], act = 'play', tune } = play
  if (!made.ways.includes(way)) return fail(`${name}: no way to have it called ${way}`)
  if (!made.acts[act]) return fail(`${name}: nothing called ${act} to do with it`)
  if (typeof tune === 'string' && !TUNES[tune]) return fail(`${name}: no tune called ${tune}`)
  for (const t of [0, 0.31, 0.77]) {
    const { stance, own, place } = perform(who, rig, { ...play, seconds: t * made.acts[act].seconds })
    if (![...Object.values(bonesAt(who, stance)), ...Object.values(bonesAt(rig, own)), place].every(isSound)) fail(`${name}: ${way} ${act} breaks a bone`)
  }
}
function checkRig(name, parts, rig) {
  if (!KINDS[rig.kind]) return fail(`${name}: no rig of the kind ${rig.kind}`)
  const bones = bonesAt(rig, moodAt(rig).stance)
  if (parts.some(p => p.cling) && !parts.some(p => p.shape === 'flesh')) fail(`${name}: nothing to cling to`)
  for (const { bone, follow, pulls, blobs } of parts) for (const b of [bone, ...(blobs ?? []).map(b => b.bone), ...(follow?.stops ?? []).flatMap(([b]) => (b.endsWith('_') ? [`${b}r`, `${b}l`] : [b])), ...(pulls ?? []).map(p => p.bone)].filter(Boolean)) if (!bones[b]) fail(`${name}: no bone called ${b}`)
  if (parts.some(p => p.shape === 'visage')) for (const b of Object.keys(features())) if (!bones[b]) fail(`${name}: no bone called ${b} for its face`)
  checkPlay(name, rig, rig.pose)
  if (rig.kind !== 'vehicle' && !FAMILIES[rig.kind]) return
  for (const move of movesOf(rig)) checkPlay(name, rig, { move })
  for (const action of actionsOf(rig)) checkPlay(name, rig, { action })
  for (const [seat, { at, door }] of Object.entries(rig.seats ?? {})) if (!isPoint(at) || !rig.hinges?.[door]) fail(`${name}: the seat ${seat} needs a point and a door`)
  for (const [mount, value] of Object.entries(rig.mounts ?? {})) if (!isPoint(Array.isArray(value) ? value : value.at)) fail(`${name}: the mount ${mount} needs a point`)
}
const checkLamps = (name, lamps = []) => {
  for (const { color, at, power, reach, when } of lamps) if (!isColor(color) || !isPoint(at) || !(power >= 0) || !(reach > 0) || (when && !WHEN[when])) fail(`${name}: a lamp needs a colour, a point, power, reach and hours it keeps`)
}
// Ports, bays, weight and power
function checkJoints(name, { kilos, parts = [], screens = [], supplies, ports = [], bays = [], sits, inside = [], dark = {}, draws = 0, grips = 0.5, holds = [] }) {
  if (!(kilos >= 0 && Number.isFinite(kilos))) fail(`${name}: has no weight`)
  if (!(draws >= 0) || !(grips > 0)) fail(`${name}: draws is in watts, and grips a share of its weight`)
  for (const { type, role = 'both', plug, at, facing = 'front', volts, amps, fuse, count = 1, rows = 1 } of ports) {
    if (!TYPES[type]) fail(`${name}: no type of port called ${type}`)
    else if ([plug ?? []].flat().some(p => !TYPES[type].plugs.includes(p) || !PLUGS[p])) fail(`${name}: ${plug} is no plug for ${type}`)
    if (!isPoint(at) || !['in', 'out', 'both'].includes(role) || !(isPoint(facing) || ['front', 'back', 'left', 'right', 'up', 'down'].includes(facing)) || !(count >= 1 && rows >= 1)) fail(`${name}: ${type} needs a point, a role, a way to face and a count`)
    if (type.startsWith('power_') && (role === 'out' ? !(volts > 0 && (amps ?? fuse) > 0) : !(volts?.length === 2 && volts[0] <= volts[1]))) fail(`${name}: ${type} gives volts and amps, or takes volts from one to another`)
  }
  const known = new Set(ports.flatMap(({ type }) => [type, ...Array.from({ length: ports.filter(p => p.type === type).reduce((sum, p) => sum + (p.count ?? 1), 0) }, (_, i) => `${type}_${i + 1}`)]))
  for (const end of inside.flat()) if (!known.has(end)) fail(`${name}: nothing called ${end} inside it`)
  const wears = new Set(worn(parts))
  for (const { name: called = 'screen', texture, size, off, idle = 'screen_no_signal', margin = 0 } of screens) {
    if (!wears.has(texture)) fail(`${name}: no part wears ${texture}, which its screen ${called} is on`)
    if (!(size?.length === 2 && size.every(v => Number.isInteger(v) && v > 0)) || !(margin >= 0 && margin < 0.5)) fail(`${name}: the screen ${called} needs a width and height in pixels, and a margin under a half`)
    for (const t of [texture, off, idle]) if (surfaces[t]?.fit !== 'face') fail(`${name}: ${t} cannot be on a screen, as it does not cover a face`)
  }
  if (supplies && !(supplies.watts > 0 && supplies.efficiency > 0 && supplies.efficiency <= 1 && sits?.type.startsWith('psu'))) fail(`${name}: supplies watts with an efficiency up to 1, from a bay for a power supply`)
  for (const { type, turn } of bays) if (turn && !isPoint(turn)) fail(`${name}: the turn of ${type} must be three numbers`)
  for (const { type, at } of [...bays, ...(sits ? [{ at: [0, 0, 0], ...sits }] : [])]) if (!BAYS[type] || !isPoint(at)) fail(`${name}: no bay called ${type}`)
  for (const [part, bay] of holds) if (!props[part] || props[part].sits?.type !== bay.replace(/_\d+$/, '') || bays.some(b => b.only && b.only !== props[part].sits.is)) fail(`${name}: ${part} does not go into ${bay}`)
  for (const texture of Object.keys(dark).concat(Object.values(dark))) if (!surfaces[texture]) fail(`${name}: no texture called ${texture}`)
}
for (const [name, { type, ends, texture }] of Object.entries(CABLES)) if (!ends.every(p => TYPES[type]?.plugs.includes(p)) || !surfaces[texture]) fail(`${name}: no cable like that`)
for (const [name, { group, parts, lamps, rig }] of Object.entries(props)) {
  checkJoints(name, props[name])
  if (!/^[a-z0-9_]+$/.test(name)) fail(`${name}: prop names are lowercase snake case`)
  if (!group) fail(`${name}: has no group`)
  checkParts(name, parts)
  checkLamps(name, lamps)
  if (rig) checkRig(name, parts, rig)
}
for (const [name, place] of Object.entries(places)) {
  checkParts(name, place.parts)
  if (!isPoint(place.eye) || !isPoint(place.look)) fail(`${name}: needs eye and look points`)
  for (const { prop, screen } of place.props) if (screen && !(props[prop]?.screens && STATES.includes(screen))) fail(`${name}: ${prop} has no screen that can be ${screen}`)
  for (const { prop, place: inner, at, play, path, riding, paint, livery, seats, cargo, wear, damage, swap, playing, player, stool } of place.props) {
    for (const texture of Object.values(wear ?? {})) if (!surfaces[texture]) fail(`${name}: no texture called ${texture}`)
    if (damage && !Object.entries(damage).every(([side, v]) => ['front', 'rear', 'left', 'right'].includes(side) && v >= 0 && v <= 1)) fail(`${name}: damage is from 0 to 1 on the front, rear, left or right`)
    if (inner) {
      if (!places[inner] || inner === name || !isPoint(at)) fail(`${name}: cannot place ${inner}`)
      for (const [from, to] of Object.entries(swap ?? {})) if (!places[from] || !places[to] || places[from].wide !== places[to].wide) fail(`${name}: ${to} does not fit where ${from} was`)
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
    for (const [who, what] of [playing && [{ prop }, playing], player && [player, { prop }]].filter(Boolean)) checkTune(`${name}: ${prop}`, props[who.prop ?? who]?.rig, props[what.prop ?? what]?.rig, { ...(player && who), ...play, ...what })
    if (stool && (!props[stool] || !(playing || player))) fail(`${name}: nobody sits on ${stool} at ${prop}`)
    for (const [mount, what] of Object.entries(cargo ?? {})) if (!props[prop]?.rig?.mounts?.[mount] || !props[what.prop ?? what]) fail(`${name}: ${what.prop ?? what} cannot go on ${mount} of ${prop}`)
    if (riding) props[riding.prop]?.rig?.saddle ? checkPlay(`${name}: ${riding.prop}`, props[riding.prop].rig, { move: riding.move }) : fail(`${name}: ${prop} cannot ride ${riding.prop}`)
  }
  for (const { sprite, at } of place.sprites) if (!sprites.has(sprite) || !isPoint(at)) fail(`${name}: cannot place the sprite ${sprite}`)
  for (const [cube, power = 1] of place.sky?.cubes ?? []) if (surfaces[cube]?.fit !== 'cube' || !(power >= 0)) fail(`${name}: no sky called ${cube}`)
  checkLamps(name, place.lamps)
  // Everything plugged in or put into something has to fit and reach
  if (place.cables || place.props.some(s => s.in)) for (const why of wired(place, props).problems) fail(`${name}: ${why}`)
  if (place.hour !== undefined && !(place.hour >= 0 && place.hour <= 24)) fail(`${name}: an hour is from 0 to 24`)
}
// A screen shows what is drawn on it when it is on, has power and gets a signal, and nothing else does
{
  const screen = new Screen({ texture: 'desktop_classic', size: [8, 4], off: 'screen_off_tube' }), is = (how, want) => screen.shows(how) === want || fail(`a screen that is ${screen.state} shows ${screen.shows(how)} and not ${want}`)
  is({}, 'desktop_classic')
  is({ power: false }, 'screen_off_tube')
  screen.turn('on')
  is({}, 'screen_no_signal')
  screen.draw({ width: 2, height: 1, data: [255, 0, 0, 255, 0, 0, 255, 255] })
  is({}, screen.live)
  is({ signal: false }, 'screen_no_signal')
  is({ power: false }, 'screen_off_tube')
  const { data } = screen.target, { color } = screen.texture.levels[0]
  if (data[0] !== 255 || data[7 * 4 + 2] !== 255 || color[0] !== 1 || color[7 * 3 + 2] !== 1) fail('a screen does not show what was drawn on it')
  if (screen.turn('off').shows() !== 'screen_off_tube') fail('a screen does not turn off')
}
// What can be picked for a person, by the argument it goes to
const choices = { skin: person.SKINS, eyes: person.EYES, iris: person.IRISES, brows: person.BROWS, mouth: person.MOUTHS, marks: person.MARKS, hair: person.HAIRS, cut: person.HAIRCUTS, beard: person.BEARDS, worn: person.WORN, ears: person.EARS, lips: person.LIPS, nose: person.NOSES, face: Object.keys(person.FACES), species: Object.keys(SPECIES), build: Object.keys(BUILDS), feet: Object.keys(SHOES), socks: [...Object.keys(HOSE), 'tights:fishnet_black', 'stocking:tights_nude'], skirt: Object.keys(SKIRTS).map(name => `${name}:crepe_navy`), dress: Object.keys(DRESSES), shorts: Object.keys(SHORTS), nails: ['nail_bare', 'nail_red', 'nail_dark'], gear: ITEMS }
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
  for (const name of ['guitar_dreadnought', 'piano_upright_modern']) for (const way of Instrument.of(props[name].rig).ways) for (const act of ['play', 'take']) checkTune(`${shape} ${species} with ${name}`, rig, props[name].rig, { way, act })
  for (const mount of MOUNTS) if (!isSound(mountOf(rig, mount))) fail(`${shape} ${species}: nothing can go on ${mount}`)
}
for (const [name, { rig }] of Object.entries(props)) if (FAMILIES[rig?.kind]) for (const way of Instrument.of(rig).ways) for (const act of Object.keys(Instrument.of(rig).acts)) checkTune(name, props.person_tshirt.rig, rig, { way, act })
// Every kind of shoe stands on the floor, whoever is in it, and lifts them by as much as it says
for (const style of Object.keys(SHOES)) for (const species of ['human', 'goblin', 'giant']) {
  const { parts, rig } = person.person({ species, feet: style, shorts: 'short' }), made = build(parts.filter(p => /^foot_|^shin_/.test(p.bone ?? '') || p.warp), fits), low = made.reduce((m, { p }) => Math.min(m, ...p.map(v => v[1])), 9) / measure(rig).feet
  if (Math.abs(low) > 0.006) fail(`${style}: ${(low * 1000).toFixed(1)} mm off the floor on a ${species}`)
  for (const texture of new Set(made.flatMap(t => t.texture.split('@')))) if (!surfaces[texture]) fail(`${style}: no texture called ${texture}`)
}
// Cloth hangs on whoever wears it, and hardly a leg comes through, whatever they do
const seen = []
for (const dress of ['tea', 'skater', 'maxi', 'pencil']) for (const look of [{}, { build: 'obese' }, { species: 'gnome' }, { species: 'giant' }]) {
  const { rig } = person.person({ ...look, face: 'feminine', dress }), net = gridOf(rig.cloth), me = player(rig)
  for (const move of ['walk', 'run', 'sit_down', 'kneel', 'crouch']) {
    me.move(move)
    for (const i of Array(40).keys()) {
      const { stance, cloth } = me.step(1 / 30)
      if (!cloth.every(Number.isFinite)) fail(`${dress} on ${Object.values(look)[0] ?? 'average'}: the cloth flies apart, ${move} ${i}`)
      if (i % 4 === 0) seen.push(pierced(net, inTheWay(rig, stance), cloth) / measure(rig).tall)
    }
  }
}
const poking = seen.filter(deep => deep > 0.01).length / seen.length
if (process.argv.includes('--cloth')) console.log(`a leg is more than 10 mm through the cloth in ${(poking * 100).toFixed(1)}% of ${seen.length} frames, ${(Math.max(...seen) * 1000).toFixed(0)} mm at worst`)
if (poking > 0.03) fail(`legs come through skirts in ${(poking * 100).toFixed(1)}% of frames`)
// Everything there is to equip. Each set goes on once, with the capes over the first ones, and that finds out what a piece wears
const equipment = { slots: SLOTS, sets: SETS, armour: Object.fromEntries(Object.entries(ARMOUR).map(([name, made]) => [name, { title: titleOf(name), tags: armourTags(name, made), slot: made.slot, kind: made.kind, textures: [] }])), weapons: {} }, arms = new Map()
const capes = Object.keys(ARMOUR).filter(name => ARMOUR[name].slot === 'back')
for (const [set, loadout] of Object.entries(SETS)) {
  const own = { ...loadout, ...(capes.length && { back: capes.pop() }) }, worn = dress({}, own, fits), used = new Map(Object.values(own).map(name => [name, new Set()]))
  for (const { piece, texture } of worn.triangles) used.get(piece?.split('/')[0])?.add(texture)
  for (const [name, textures] of used) equipment.armour[name].textures = [...textures]
  if (worn.triangles.some(t => !t.p.flat().every(Number.isFinite))) fail(`${set}: some of it is nowhere`)
  for (const texture of new Set(worn.triangles.flatMap(t => t.texture.split('@')))) if (!surfaces[texture]) fail(`${set}: no texture called ${texture}`)
  if (![...Object.values(readyAt(worn).stance.hands).flat()].every(Number.isFinite)) fail(`${set}: cannot stand`)
}
for (const [name, { textures }] of Object.entries(equipment.armour)) if (!textures.length && !ARMOUR[name].wear) fail(`${name}: is in no set, so nobody has tried it on`)
for (const name of ITEMS) {
  const { hits, aim, kind, hands, slots, mount, hold, two, fore, muzzle, string, parts } = weaponOf(name)
  if (!hits && !aim && kind === 'melee') continue
  const { style, ready, strikes } = styleOf({ [slots[0]]: name })
  for (const action of [ready, ...strikes]) if (action && !ACTIONS[action]) fail(`${name}: no action called ${action}`)
  // The way it is held and what it hits with are facts for a game to use, so they go out as they are, next to its size and weight
  const triangles = build(parts.filter(Boolean), fits), points = triangles.flatMap(t => t.p), edge = pick => [0, 1, 2].map(k => Number(points.reduce((m, p) => pick(m, p[k]), points[0][k]).toFixed(3))), used = [...new Set(triangles.flatMap(t => t.texture.split('@')))], tags = weaponTags(name)
  if (!triangles.every(t => [...t.p, ...t.n].flat().every(Number.isFinite))) fail(`${name}: some of it is nowhere`)
  for (const texture of used) if (!surfaces[texture]) fail(`${name}: no texture called ${texture}`)
  if (!tags.length) fail(`${name}: has no tags, so nobody can find it`)
  arms.set(name, triangles)
  equipment.weapons[name] = { title: titleOf(name), tags, hands, slots, style, ready, strikes, mount, hold, two, fore, muzzle, string, aim, hits, kilos: rounded(weighs({ parts: parts.filter(Boolean) })), file: `nucleus-gear-${name}.obj`, low: edge(Math.min), high: edge(Math.max), triangles: triangles.length, textures: used }
}
// Clothes are options of person(). Each is made for its wearer, so what goes out is how to ask for it
const clothes = Object.fromEntries(Object.entries({ feet: SHOES, socks: HOSE, dress: DRESSES, skirt: SKIRTS, shorts: SHORTS }).map(([option, all]) => [option, Object.fromEntries(Object.keys(all).map(name => [name, { title: titleOf(name), tags: clothesTags(option, name), ...((option === 'dress' || option === 'skirt') && { cloth: true }) }]))]))
// Every word that something is found by is in concepts.js, and says no more than it has to
for (const fault of faults()) fail(`concepts: ${fault}`)
for (const [name, { tags = [] }] of [...Object.entries(props), ...Object.entries(equipment.weapons), ...Object.entries(equipment.armour), ...Object.values(clothes).flatMap(Object.entries)]) for (const fault of faults(tags)) fail(`${name}: ${fault}`)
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
  const manifest = { units: 'metres', up: 'y', front: '+z', materials: 'nucleus-kit.mtl', concepts: CONCEPTS, people: choices, clothes, equipment, plays: { ...plays, mood: Object.keys(MOODS) }, mounts: MOUNTS, ports: Object.fromEntries(Object.entries(TYPES).map(([name, { plugs }]) => [name, plugs])), plugs: PLUGS, cables: CABLES, bays: BAYS, props: {} }
  for (const [name, { group, parts, lamps, rig, ...more }] of Object.entries(props)) {
    const triangles = shown({ parts, rig }, fits), points = triangles.flatMap(t => t.p), file = `nucleus-prop-${name}.obj`
    const edge = pick => [0, 1, 2].map(k => Number(points.reduce((m, p) => pick(m, p[k]), points[0][k]).toFixed(3)))
    writeFileSync(join(DIST, file), wavefront(name, triangles))
    manifest.props[name] = { group, file, low: edge(Math.min), high: edge(Math.max), triangles: triangles.length, textures: needed(parts, rig), rig: rigForManifest(rig, bind, measure), lamps, ...more, parts }
  }
  for (const [name, triangles] of arms) writeFileSync(join(DIST, `nucleus-gear-${name}.obj`), wavefront(name, triangles))
  const used = [...new Set([...Object.values(props).flatMap(p => worn(p.parts)), ...[...arms.values()].flatMap(list => list.map(t => t.texture))])].sort()
  writeFileSync(join(DIST, 'nucleus-kit.mtl'), used.map(name => {
    const [texture, shape = texture] = plain(name), { glow, metalness } = surfaces[texture], { alpha } = surfaces[shape], file = (end, from = texture) => `nucleus-texture-${from}${end}.png`, metal = existsSync(join(DIST, file('_metalness')))
    return [`newmtl ${name}`, 'Kd 1 1 1', `map_Kd ${file('')}`, `map_Pr ${file('_roughness')}`, metal ? `map_Pm ${file('_metalness')}` : `Pm ${metalness}`, `map_Bump ${file('_height')}`, glow && `map_Ke ${file('_emissive')}`, alpha && `map_d ${file('_alpha', shape)}`].filter(Boolean).join('\n')
  }).join('\n\n') + '\n')
  writeFileSync(join(DIST, 'nucleus-props.json'), JSON.stringify(manifest) + '\n')
  const all = Object.fromEntries(Object.entries(places).map(([name, place]) => [name, { ...place, textures: neededBy(whole(place, places), props) }]))
  writeFileSync(join(DIST, 'nucleus-places.json'), JSON.stringify(all) + '\n')
  console.log('wrote a model for each prop and weapon, nucleus-kit.mtl, nucleus-props.json and nucleus-places.json to dist/')
}
