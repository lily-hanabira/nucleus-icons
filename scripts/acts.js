// Lets people of many shapes carry, take, put, press, plug in and strike, frame by frame, and stops when an arm bends in a way it cannot,
// when a thing jumps, when a tool goes through what it hits, or when the forces do not add up
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { add, back, mix, on, sub, through, times } from './lib/bones.js'
import { beamOf, bodyOf, effectOf, strengthOf } from './lib/strength.js'
import { footing, leapOf, shaken } from './lib/force.js'
import { bones, measure } from './lib/humanoid.js'
import { tipOf } from './lib/hand.js'
import { handler } from './lib/handling.js'
import { joints } from './lib/reach.js'
import { bodySolid, meeting, propSolid } from './lib/solids.js'
import { person } from './lib/person.js'
import { plugOf, thingOf, toolOf } from './lib/things.js'
import { trunkSkin } from './lib/torso.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = name => JSON.parse(readFileSync(join(ROOT, 'src', name), 'utf8')), props = read('props.json'), textures = Object.keys(read('textures/surfaces.json')), DT = 1 / 60, G = 9.81
const PEOPLE = { human: {}, obese: { build: 'obese' }, elf: { species: 'elf', face: 'feminine' }, dwarf: { species: 'dwarf' }, ogre: { species: 'ogre' } }
const faults = [], fail = (who, what) => void faults.push(`${who}: ${what}`), long = v => Math.hypot(...v)

// Runs until all the work is done, and looks at every frame on the way
function watch(who, me, rig, { most = 60, rest = 0.6, fast = 9, each } = {}) {
  const size = measure(rig).tall, was = new Map(), said = []
  let t = 0, left = rest
  while (t < most && left > 0) {
    const now = me.step(DT), j = joints(rig, now.stance)
    t += DT
    if (!me.busy) left -= DT
    said.push(...now.events)
    for (const n of ['r', 'l']) {
      if (!(j[`wrist_${n}`] < 92)) return fail(who, `the ${n} wrist is bent ${j[`wrist_${n}`].toFixed(0)} degrees after ${t.toFixed(2)} s`) ?? said
      if (!(j[`elbow_${n}`] < 156)) return fail(who, `the ${n} elbow is bent ${j[`elbow_${n}`].toFixed(0)} degrees after ${t.toFixed(2)} s`) ?? said
    }
    for (const [id, thing] of now.things) {
      const speed = was.has(id) ? long(sub(thing.at, was.get(id))) / DT : 0
      if (!(speed < fast * Math.max(1, size))) return fail(who, `${id} jumps ${(speed * DT * 100).toFixed(0)} cm in one frame after ${t.toFixed(2)} s`) ?? said
      was.set(id, thing.at)
    }
    each?.(now, t)
  }
  if (me.busy) fail(who, `is still busy after ${most} s`)
  return said
}
const did = (said, kind) => said.filter(e => e.kind === kind)

// ---- Shopping, until no more fits
for (const [who, look] of Object.entries(PEOPLE)) {
  const { rig } = person(look), m = measure(rig), me = handler(rig), names = ['tin_tomatoes', 'cereal_granola', 'jar_honey', 'tin_tuna', 'bottle_cola_500ml', 'apple_red', 'tin_lentils', 'cereal_muesli'], height = m.hip
  me.add('basket', thingOf('basket_shop_red', props.basket_shop_red)).give('basket', 'l')
  for (const [i, name] of names.entries()) me.add(name, thingOf(name, props[name]), { at: [(-0.4 + (i % 4) * 0.18) * m.arm, height, 0.55 * m.arm] }).pick(name).stow(name, 'basket')
  const said = watch(`${who} shopping`, me, rig, { fast: 4 }), stowed = did(said, 'stowed').length, full = did(said, 'full').length
  if (stowed + full < 7 || !full) fail(`${who} shopping`, `${stowed} things went in and ${full} did not, where 7 fit and the second large box does not`)
  for (const e of did(said, 'landed')) if (me.things.get(e.id).inside?.id !== 'basket') fail(`${who} shopping`, `${e.id} did not end up in the basket`)
  if (me.holding.l !== 'basket') fail(`${who} shopping`, 'the basket was let go')
  // On the way out it stays clear of the leg
  for (const move of ['stand', 'walk', 'jog']) {
    const free = handler(rig, { move })
    free.add('basket', thingOf('basket_shop_red', props.basket_shop_red)).give('basket', 'l')
    let near = Infinity
    for (const i of Array(130).keys()) {
      const now = free.step(DT), { at, axes } = now.things.get('basket'), body = bodySolid('me', rig, now.stance)
      if (i % 3) continue
      for (const x of [-1, 0, 1]) for (const y of [0, 0.105, 0.205]) for (const z of [-1, 1]) near = Math.min(near, body.far(add(at, through(axes, [x * (0.18 + y * 0.16), y, z * (0.12 + y * 0.1)]))))
    }
    if (near < 0) fail(`${who} with a basket`, `${move} puts it ${(near * -1000).toFixed(0)} mm into a leg`)
  }
}

// ---- Blows. What stops a tool stops the arm as well, and only what is sharp goes in
const anvil = props.anvil
for (const [who, look] of Object.entries(PEOPLE)) for (const tool of ['hammer', 'sledgehammer', 'sword', 'quarterstaff', 'axe', 'club', 'dagger']) {
  const { rig } = person(look), m = measure(rig), me = handler(rig), made = toolOf(tool), forged = tool.includes('hammer'), stab = tool === 'dagger', far = (forged ? 0.1 : 0.16) + made.high[1] * 0.7 + 0.5 * m.arm, name = `${who} with a ${tool}`, up = m.hip * 0.88 - 0.78
  me.add('tool', made).give('tool', 'r').solid(forged ? propSolid('anvil', anvil, { at: [0, up, far] }) : bodySolid('foe', rig, {}, { where: { at: [0, 0, far + 0.12 * m.wide.girth + m.spare], turn: 180 }, kilos: 80 }))
  me.strike(forged ? [0, up + 0.78, far] : [0.02, m.hip + (tool === 'quarterstaff' ? 0.62 : 0.3) * m.torso, far], { way: forged || tool === 'quarterstaff' ? 'over' : stab ? 'thrust' : 'side' })
  let hit = null, since = 0, deepest = 0, inner = 0
  const said = watch(name, me, rig, { fast: 26, each: now => {
    const tip = now.things.get('tool'), { gap } = meeting(made.hits, tip, me.solids.values())
    hit ??= now.events.find(e => e.kind === 'hit')
    if (hit) since += DT
    if (since < 0.3) deepest = Math.max(deepest, -gap)
    // The handle stays out of whoever holds it
    const { chest, head } = bones(rig, now.stance), skull = on(head, [0, 0.12 * m.head, 0])
    for (const n of [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1]) {
      const p = add(tip.at, times(tip.axes[1], mix(made.low[1], made.high[1], n))), q = add(back(chest.axes, sub(p, chest.at)), [0, 0.12 * m.torso, 0])
      inner = Math.max(inner, 0.075 * m.head - long(sub(p, skull)), q[1] > 0 && q[1] < 0.52 * m.torso ? -trunkSkin(rig)(...q) : 0)
    }
  } })
  if (inner > 0.02) fail(name, `has it ${(inner * 1000).toFixed(0)} mm inside their own body`)
  if (did(said, 'too_far').length) fail(name, 'cannot get there')
  else if (!hit) fail(name, 'met nothing')
  else if (deepest > hit.depth + 0.012) fail(name, `goes ${(deepest * 1000).toFixed(0)} mm into ${hit.id}, where it can only go ${(hit.depth * 1000).toFixed(0)}`)
  else if (!(hit.joules > 1 && hit.newtons > 100 && long(hit.momentum) > 1)) fail(name, 'hits with no force')
}

// ---- Plugs go into their port to the millimetre, low or high, and a finger presses just the point it was told to
for (const [who, look] of Object.entries(PEOPLE)) for (const [x, y] of [[-0.2, 0.3], [0.15, 0.9], [-0.2, 1.25]]) {
  const { rig } = person(look), { tall, spare } = measure(rig), me = handler(rig), at = [x * tall, y * tall, 0.58 * tall + spare * 0.5], name = `${who} with a plug at ${y}`
  me.add('plug', plugOf('mains')).give('plug', 'r').plug('plug', { at, way: [0, 0, -1], port: 'wall' })
  const [put] = did(watch(name, me, rig, { most: 12, fast: 9 }), 'plugged')
  if (!put) fail(name, 'did not get it in')
  else if (put.off > 0.006) fail(name, `is ${(put.off * 1000).toFixed(1)} mm beside the port`)
  const other = handler(rig), key = [x * tall, Math.max(0.6, y) * tall, 0.52 * tall + spare]
  let off = Infinity
  other.press(key, { way: [0, 0, -1] })
  watch(`${who} pressing`, other, rig, { each: now => {
    if (now.events.some(e => e.kind === 'touched')) off = Math.min(...['r', 'l'].map(n => long(sub(tipOf(bones(rig, now.stance), 'index', n, measure(rig).hands), key))))
  } })
  if (!(off < 0.004)) fail(`${who} pressing`, `the finger is ${(off * 1000).toFixed(1)} mm off`)
}

// ---- Forces. Over a few steps the ground carries a person's weight and nothing else, and a jump gives back what it took
for (const [who, look] of Object.entries(PEOPLE)) for (const move of ['stand', 'walk']) {
  const { rig } = person(look), me = handler(rig, { move }), newtons = []
  for (const i of Array(320).keys()) {
    const { ground } = me.step(DT)
    if (i >= 68) newtons.push(ground.newtons)
  }
  const mean = newtons.reduce((s, v) => s + v, 0) / newtons.length, share = mean / (me.weight * G)
  if (!(Math.abs(share - 1) < 0.04)) fail(`${who} ${move}`, `the ground carries ${share.toFixed(2)} of the weight`)
}
const leap = leapOf({ kilos: 70, height: 0.4 }), moments = Array.from({ length: Math.ceil(leap.seconds * 2000) }, (_, i) => leap.at(i / 2000)), net = moments.reduce((s, v) => s + (v.newtons - 70 * G) / 2000, 0)
if (Math.abs(net) > 70 * 0.1) fail('a jump', `leaves ${net.toFixed(1)} newton seconds over`)
if (Math.abs(Math.max(...moments.map(v => v.up)) - 0.4) > 0.005 || !moments.some(v => v.flying && !v.newtons)) fail('a jump', 'does not get as high as it should, or never leaves the ground')
const spring = shaken({ kilos: 80 }).push([0, 0, 60]), start = spring.step(DT).left
for (const _ of Array(180).keys()) spring.step(DT)
if (!(spring.step(DT).left < start * 0.02)) fail('a push', 'does not settle')
if (!(footing(person({}).rig, { kilos: 70 }).step(DT, {}).newtons > 600)) fail('standing', 'has no weight')

// ---- Breaking points. Every texture is made of something with a strength, a harder blow does more, and an ogre's head takes more than a person's
for (const name of textures) if (strengthOf(name).tough === undefined) fail(name, `is ${strengthOf(name).name}, which has no strength`)
const man = bodyOf(person({}).rig), ogre = bodyOf(person({ species: 'ogre' }).rig), hammer = { kilos: 1.2, speed: 9, area: 600 }, blade = { way: 'edge', kilos: 1.4, speed: 13, area: 20 }
if (!(ogre.head.newtons.blunt > man.head.newtons.blunt * 2)) fail('an ogre', 'has a head no harder than a person')
for (const [what, less, more] of [
  ['a faster hammer', effectOf({ ...hammer, speed: 4 }, man.head), effectOf(hammer, man.head)], ['an ogre', effectOf(hammer, ogre.head), effectOf(hammer, man.head)],
  ['an anvil', effectOf(hammer, { texture: 'anvil_iron', size: [0.4, 0.2, 0.2] }), effectOf(hammer, { texture: 'glass', size: [0.6, 0.6, 0.004] })],
]) if (!(less.share + less.depth < more.share + more.depth)) fail(what, 'makes no difference to a blow')
if (effectOf(blade, man.chest, [{ texture: 'chainmail', thick: 2 }]).depth >= effectOf(blade, man.chest).depth) fail('a shirt of mail', 'does not keep a blade out')
if (!(beamOf('wood_oak', { wide: 0.2, deep: 0.05, long: 2 }).stands > beamOf('wood_oak', { wide: 0.2, deep: 0.05, long: 4 }).stands)) fail('a beam', 'bears as much when it is longer')

if (faults.length) {
  console.error(faults.map(v => `  ${v}`).join('\n'))
  process.exit(1)
}
console.log(`  people    ${Object.keys(PEOPLE).length} shapes carry, take, put, press, plug in and strike as they should`)
