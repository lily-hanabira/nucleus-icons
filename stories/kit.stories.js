// The world kit: props made of simple shapes and textures, and whole places made of props
import { build, crewed, lean, needed, neededBy, scene, shown, wardrobe, whole } from '../scripts/lib/mesh.js'
import { portrait, stage } from '../scripts/lib/stage.js'
import { BEARDS, BROWS, EARS, EYES, FACES, HAIRCUTS, HAIRS, IRISES, LIPS, MARKS, NOSES, SKINS, WORN, person } from '../scripts/lib/person.js'
import { ITEMS } from '../scripts/lib/gear.js'
import { SHOES } from '../scripts/lib/shoe.js'
import { HOSE } from '../scripts/lib/hosiery.js'
import { DRESSES, SHORTS, SKIRTS } from '../scripts/lib/skirt.js'
import { ARMOUR, SETS, SLOTS, dress, equip, styleOf, weaponOf } from '../scripts/lib/equipment.js'
import { ACTIONS, BUILDS, MOODS, SPECIES, actionsOf, bonesAt, movesOf, player, posed } from '../scripts/lib/rig.js'
import { measure } from '../scripts/lib/humanoid.js'
import { Instrument } from '../scripts/lib/instrument.js'
import { TUNES } from '../scripts/lib/music.js'
import { performer, together, wound } from '../scripts/lib/performer.js'
import { handler } from '../scripts/lib/handling.js'
import { DEMOS, gathered, partsOf, standing } from '../scripts/lib/demos.js'
import { STATES, screened, screensOf, showing } from '../scripts/lib/screens.js'
import props from '../src/props.json'
import places from '../src/places.json'
import surfaces from '../src/textures/surfaces.json'
import { el } from './lib/render.js'
import { animate, readImage } from './lib/pixels.js'
import * as styles from './lib/styles.js'

// Loaded when a story asks for them, as there are thousands
const textureFiles = import.meta.glob('../src/textures/*/*.png', { query: '?url', import: 'default' })
const spriteFiles = import.meta.glob('../src/sprites/*/*.png', { query: '?url', import: 'default' })
const spriteLists = import.meta.glob('../src/sprites/*/sprites.json', { import: 'default', eager: true })
const byName = files => Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.png', ''), url]))
const textureUrls = byName(textureFiles), spriteUrls = byName(spriteFiles), spriteInfo = Object.assign({}, ...Object.values(spriteLists))
const fits = Object.fromEntries(Object.entries(surfaces).map(([name, { fit }]) => [name, fit]))
const MAPS = { color: 3, height: 1, roughness: 1, emissive: 3, alpha: 1, metalness: 1 }

// A browser refuses thousands of requests at once, so files are read a few at a time
const waiting = []
let busy = 0
const next = () => {
  if (busy >= 24 || !waiting.length) return
  busy += 1
  waiting.shift()().finally(() => {
    busy -= 1
    next()
  })
}
const read = (url, count) => new Promise((done, fail) => {
  waiting.push(async () => {
    try {
      done(await readImage(await url(), count))
    } catch (error) {
      fail(error)
    }
  })
  next()
})

// Each texture is read once and shared
const known = new Map()
const texture = name => {
  if (!known.has(name)) {
    const maps = Object.entries(MAPS).map(([map, count]) => [map, textureUrls[map === 'color' ? name : `${name}_${map}`], count]).filter(([, url]) => url)
    known.set(name, Promise.all(maps.map(async ([map, url, count]) => [map, await read(url, count)])).then(all => ({ maps: Object.fromEntries(all), surface: surfaces[name] })))
  }
  return known.get(name)
}
const gather = async (names, load) => Object.fromEntries(await Promise.all([...new Set(names)].map(async name => [name, await load(name)])))
const sprite = async name => ({ ...spriteInfo[name], data: await read(spriteUrls[name]) })

const picture = (width, height, scale) => {
  const canvas = el('canvas', { ...styles.pixel, width: `${width * scale}px`, height: `${height * scale}px` })
  canvas.width = width
  canvas.height = height
  return { canvas, show: bytes => canvas.getContext('2d').putImageData(new ImageData(bytes, width, height), 0, 0) }
}

export default {
  title: 'Release/World Kit',
}

export const Props = ({ group, scale, yaw, pitch }) => {
  const wrap = el('div', styles.grid)
  for (const [name, { group: own, ...made }] of Object.entries(props)) {
    if (group !== 'all' && group !== own) continue
    const card = el('div', styles.card), { canvas, show } = picture(128, 128, scale)
    card.append(canvas, el('code', null, name))
    wrap.append(card)
    gather(needed(made.parts, made.rig), texture).then(textures => show(portrait(shown(made, fits), { textures, sprites: {} }, { yaw, pitch })))
  }
  return wrap
}
Props.args = { group: 'all', scale: 1, yaw: 32, pitch: 18 }
Props.argTypes = {
  group: { control: { type: 'select' }, options: ['all', ...new Set(Object.values(props).map(p => p.group))] },
  scale: { control: { type: 'radio' }, options: [1, 2, 3] },
  yaw: { control: { type: 'range', min: 0, max: 360, step: 4 } },
  pitch: { control: { type: 'range', min: -20, max: 80, step: 2 } },
}

// Keeps a skin, its bones and its player together, and draws wherever it has got to
const actor = ({ parts, rig }, textures, opts) => {
  const skin = lean(build(parts, fits), wardrobe(textures)), me = rig && player(rig, opts)
  return { me, rig, at: dt => {
    if (!me) return { triangles: skin }
    const now = me.step(dt)
    return { triangles: posed(skin, rig, now), now }
  } }
}
// The same view of a thing for as long as it moves, with the eye going round it
const around = (triangles, textures, { size, yaw, pitch, mid, far, ahead = 0 }) => {
  const a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180
  return stage(triangles, { textures, sprites: {} }, { width: size, height: size, shadows: 192, fov: 30, look: [0, mid, ahead], eye: [Math.sin(a) * Math.cos(b) * far, mid + Math.sin(b) * far, ahead + Math.cos(a) * Math.cos(b) * far], sky: { zenith: '#7c8296', horizon: '#c3c8d4' }, key: { from: [-0.5, 0.8, 0.6], color: '#fdf5d9', power: 1.2 }, ambient: '#c3c8d4', fill: 0.5 })
}
const edges = triangles => {
  const points = triangles.flatMap(t => t.p), low = [0, 1, 2].map(k => points.reduce((m, p) => Math.min(m, p[k]), Infinity)), high = [0, 1, 2].map(k => points.reduce((m, p) => Math.max(m, p[k]), -Infinity))
  return { mid: (low[1] + high[1]) / 2, far: Math.hypot(...high.map((v, k) => v - low[k])) * 2 }
}
const alive = Object.keys(props).filter(name => props[name].rig), moves = [...new Set(alive.flatMap(name => movesOf(props[name].rig)))]

// Anything in the kit, turning. What has bones can be given a move, which it goes over to smoothly
export const Turntable = ({ prop, move, open, scale, pitch, spin }) => {
  const size = 160, { canvas, show } = picture(size, size, scale), made = props[prop]
  gather(needed(made.parts, made.rig), texture).then(textures => {
    const { me, at } = actor(made, textures, made.rig?.pose), view = edges(shown(made, fits))
    // Room for a lid to open
    if (made.rig?.kind === 'hinged') view.far *= 1.8
    // A book lies open unless it is told to stand, and a page goes over now and then
    const book = made.rig?.kind === 'book', reads = book && !['stand', 'lie'].includes(move)
    if (book) view.far *= 1.5
    if (me && movesOf(made.rig).includes(move)) me.move(move)
    else if (book) me.move('read')
    // What has a lid opens it
    if (made.rig?.kind === 'hinged') me.tell({ open: Object.fromEntries(Object.keys(made.rig.hinges).map(name => [name, open])) })
    let last = 0, turned = 0
    const draw = now => {
      if (reads && now - turned > 2.5) {
        me.play(Math.floor(now / 2.5) % 6 === 5 ? 'riffle' : 'turn')
        turned = now
      }
      const { triangles } = at(Math.min(0.1, last ? now - last : 0))
      last = now
      show(around(triangles, textures, { size, yaw: 32 + (spin ? now * 40 : 0), pitch, ...view }))
    }
    if (spin || me) animate(canvas, draw)
    else draw(0)
  })
  return canvas
}
Turntable.args = { prop: 'horse', move: 'trot', open: 1, scale: 3, pitch: 12, spin: true }
Turntable.argTypes = {
  prop: { control: { type: 'select' }, options: Object.keys(props) }, move: { control: { type: 'select' }, options: ['as made', ...moves] }, open: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
  scale: { control: { type: 'radio' }, options: [1, 2, 3, 4] },
  pitch: { control: { type: 'range', min: -20, max: 80, step: 2 } },
}

// Everything about a person changes on its own. The head and eyes follow the pointer, and the buttons play moves and
// actions over one another
const garments = Object.keys(surfaces).filter(name => name.startsWith('garment_') && !/robe|habit|vestment|kesa|cassock|kimono/.test(name)), robes = Object.keys(surfaces).filter(name => /^garment_(robe|habit|vestment|kesa|cassock|kimono)/.test(name))
const within = (...groups) => Object.keys(textureFiles).filter(path => groups.includes(path.split('/').at(-2))).map(path => path.split('/').pop().replace('.png', '')).filter(name => surfaces[name])
const cloth = within('textile', 'fabric', 'armour', 'pelt', 'dress')
const hosiery = within('hosiery').filter(name => !name.startsWith('lace_'))
const optional = value => (value === 'none' ? undefined : value)
// A species keeps its own features until others are picked
const own = look => (look.species === 'human' ? look : Object.fromEntries(Object.entries(look).filter(([key, value]) => !(['eyes', 'iris', 'brows', 'lips', 'ears', 'nose', 'marks'].includes(key) && String(value) === String(People.args[key])))))
export const People = ({ view, scale, yaw, follow, wind, move, action, mood, beard, worn: wears, robe, dress, skirt, skirt_cloth, socks, socks_cloth, tone, cut, ...look }) => {
  const size = 224, { canvas, show } = picture(size, size, scale), wrap = el('div'), gown = optional(dress), hose = optional(socks), given = gown ? Object.fromEntries(Object.entries(look).filter(([key]) => !['top', 'sleeve', 'sleeves', 'shorts'].includes(key))) : look, made = person({ ...own(given), ...(look.species === 'human' && { skin: tone }), cut, beard: optional(beard), worn: optional(wears), robe: optional(robe), ...(gown ? { dress: `${gown}:${skirt_cloth}` } : { skirt: optional(skirt) && `${skirt}:${skirt_cloth}` }), ...(socks !== 'as the shoe' && { socks: hose ? socks_cloth === 'own' ? hose : `${hose}:${socks_cloth}` : 'none' }) })
  const bar = el('div', { display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: `${size * scale}px`, marginTop: '8px' })
  wrap.append(canvas, bar)
  gather(needed(made.parts, made.rig), texture).then(textures => {
    const { me, rig, at } = actor(made, textures, { move, mood }), button = (text, click) => {
      const b = el('button', null, text)
      b.addEventListener('click', click)
      bar.append(b)
    }
    if (action !== 'none') me.play(action)
    if (wind) me.wind([wind * 0.3, wind])
    for (const name of ['stand', 'walk', 'run', 'sit_down', 'get_up', 'kneel', 'crouch', 'jump', 'dance', 'ride', 'swim']) button(name, () => me.move(name))
    for (const name of ['wave', 'talk', 'pray', 'eat', 'swing_1h', 'swing_2h', 'cast_bolt', 'read', 'bow']) button(name, () => me.play(name))
    button('stop', () => me.stop())
    canvas.addEventListener('pointermove', e => {
      const box = canvas.getBoundingClientRect(), a = (yaw * Math.PI) / 180, x = ((e.clientX - box.left) / box.width - 0.5) * 3, y = (0.5 - (e.clientY - box.top) / box.height) * 2.4
      if (follow) me.look([Math.sin(a) * 2 + Math.cos(a) * x, 1.4 + y, Math.cos(a) * 2 - Math.sin(a) * x])
    })
    canvas.addEventListener('pointerleave', () => me.look(null))
    let last = 0, mid = 0
    animate(canvas, now => {
      const { triangles, now: felt } = at(Math.min(0.1, last ? now - last : 0)), head = bonesAt(rig, felt.stance).head.at
      mid = last ? mid + (head[1] - mid) * 0.2 : head[1]
      last = now
      show(around(triangles, textures, view === 'head' ? { size, yaw, pitch: 4, mid: mid + 0.1 * Math.max(1, mid / 1.5), far: Math.max(0.9, (mid / 1.5) ** 2) } : { size, yaw, pitch: 10, mid: Math.max(0.55, mid * 0.6), far: 4 }))
    })
  })
  return wrap
}
People.args = { view: 'body', scale: 2, yaw: 25, follow: true, wind: 0, species: 'human', build: 'average', face: 'feminine', move: 'stand', action: 'none', mood: 'calm', tone: 'brown', eyes: 'almond', iris: 'hazel', brows: 'soft', marks: ['freckles'], hair: 'auburn', cut: 'long', beard: 'none', worn: 'none', lips: 'even', ears: 'round', nose: 'straight', top: 'garment_hoodie', robe: 'none', sleeve: 'wool_grey', sleeves: 'long', dress: 'none', skirt: 'none', skirt_cloth: 'crepe_red', legs: 'denim', shorts: 'long', socks: 'as the shoe', socks_cloth: 'own', feet: 'sneaker_low', nails: 'nail_bare', gear: [] }
const pick = options => ({ control: { type: 'select' }, options }), many = options => ({ control: { type: 'multi-select' }, options })
People.argTypes = {
  view: { control: { type: 'radio' }, options: ['head', 'body'] }, scale: { control: { type: 'radio' }, options: [1, 2, 3, 4] }, yaw: { control: { type: 'range', min: -180, max: 180, step: 5 } }, wind: { control: { type: 'range', min: -45, max: 45, step: 5 } },
  species: pick(Object.keys(SPECIES)), build: pick(Object.keys(BUILDS)), face: pick(Object.keys(FACES)), move: pick(movesOf({ kind: 'biped' })), action: pick(['none', ...Object.keys(ACTIONS)]), mood: pick(Object.keys(MOODS)),
  tone: pick(SKINS), eyes: pick(EYES), iris: pick(IRISES), brows: pick(BROWS), marks: many(MARKS), hair: pick(HAIRS), cut: pick(HAIRCUTS), beard: pick(['none', ...BEARDS]), worn: pick(['none', ...WORN]), lips: pick(LIPS), ears: pick(EARS), nose: pick(NOSES),
  top: pick(garments), robe: pick(['none', ...robes]), sleeve: pick(cloth), sleeves: pick(['long', 'short', 'none']), dress: pick(['none', ...Object.keys(DRESSES)]), skirt: pick(['none', ...Object.keys(SKIRTS)]), skirt_cloth: pick(cloth), legs: pick(cloth), shorts: pick(['none', ...Object.keys(SHORTS)]), socks: pick(['as the shoe', 'none', ...Object.keys(HOSE)]), socks_cloth: pick(['own', ...hosiery]), feet: pick([...Object.keys(SHOES), 'skin_fair', ...cloth, 'shoe_canvas']), nails: pick(['nail_bare', 'nail_red', 'nail_dark']), gear: many(ITEMS),
}

// Anyone in anything. A slot that says set has what the set has there, and the weapons keep to the rules of hands. The buttons strike
// with what is held, and a gun points at the pointer
const inSlot = slot => Object.keys(ARMOUR).filter(name => ARMOUR[name].slot === slot), armed = ITEMS.map(weaponOf).filter(w => w.hits || w.aim || w.kind !== 'melee'), forHand = slot => armed.filter(w => w.slots.includes(slot)).map(w => w.name), worn = SLOTS.filter(slot => !['main', 'off'].includes(slot))
export const Armour = ({ set, main, off, move, scale, yaw, ready, species, build: shape, face, ...slots }) => {
  const size = 256, { canvas, show } = picture(size, size, scale), wrap = el('div'), bar = el('div', { display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: `${size * scale}px`, marginTop: '8px' }), note = el('p', null, 'Putting it on')
  let loadout = Object.fromEntries(worn.map(slot => [slot, slots[slot] === 'set' ? SETS[set]?.[slot] : optional(slots[slot])]).filter(([, name]) => name))
  for (const [slot, name] of [['off', optional(off)], ['main', optional(main)]]) if (name) ({ loadout } = equip(loadout, slot, name))
  wrap.append(canvas, bar, note)
  // It takes a moment, so the page is drawn first
  setTimeout(() => {
    const { rig, triangles } = dress({ species, build: shape, face }, loadout, fits), { style, ready: stands, strikes } = styleOf(loadout), { tall } = measure(rig), me = player(rig, { move, ready: ready ? stands : null })
    note.textContent = `${triangles.length} triangles, fights with ${style.replaceAll('_', ' ')}`
    for (const [names, go] of [[['stand', 'walk', 'run', 'crouch', 'sit'], name => me.move(name)], [strikes, name => me.play(name)]]) for (const name of names) {
      const button = el('button', null, name.replaceAll('_', ' '))
      button.addEventListener('click', () => go(name))
      bar.append(button)
    }
    const a = (yaw * Math.PI) / 180
    canvas.addEventListener('pointermove', e => {
      const box = canvas.getBoundingClientRect(), x = ((e.clientX - box.left) / box.width - 0.5) * 3, y = (0.5 - (e.clientY - box.top) / box.height) * 3
      me.look([x * Math.cos(a) * tall, (1.4 + y) * tall, 2.5 * tall])
    })
    canvas.addEventListener('pointerleave', () => me.look(null))
    gather(needed(triangles), texture).then(textures => {
      const skin = lean(triangles, wardrobe(textures)), { mid, far } = edges(skin)
      let last = 0
      animate(canvas, now => {
        const moment = me.step(Math.min(0.1, last ? now - last : 0))
        last = now
        show(around(posed(skin, rig, moment), textures, { size, yaw, pitch: 8, mid, far: far * 0.78 }))
      })
    })
  }, 30)
  return wrap
}
Armour.args = { set: 'steel', main: 'sword', off: 'shield_kite', ready: true, species: 'human', build: 'athletic', face: 'masculine', move: 'stand', scale: 2, yaw: 25, ...Object.fromEntries(worn.map(slot => [slot, 'set'])) }
Armour.argTypes = {
  set: pick(['none', ...Object.keys(SETS)]), main: pick(['none', ...forHand('main')]), off: pick(['none', ...forHand('off')]), species: pick(Object.keys(SPECIES)), build: pick(Object.keys(BUILDS)), face: pick(Object.keys(FACES)), move: pick(movesOf({ kind: 'biped' })),
  ...Object.fromEntries(worn.map(slot => [slot, pick(['set', 'none', ...inSlot(slot)])])), scale: { control: { type: 'radio' }, options: [1, 2, 3, 4] }, yaw: { control: { type: 'range', min: -180, max: 180, step: 5 } },
}

// A vehicle with people in it and things to carry. The buttons start what plays once, and a person can be asked to get in or out
const vehicles = alive.filter(name => props[name].rig.kind === 'vehicle'), paints = Object.keys(surfaces).filter(name => name.startsWith('car_paint_')).map(name => name.slice(10)), liveries = Object.keys(surfaces).filter(name => name.startsWith('livery_')).map(name => name.slice(7)), folk = ['person_tshirt', 'person_dress', 'person_suit', 'person_flannel']
const wheeled = { kind: 'vehicle' }
export const Vehicles = ({ prop, paint, livery, people, cargo, damage, side, move, lights, steer, scale, yaw, pitch, close }) => {
  const width = 320, height = 220, { canvas, show } = picture(width, height, scale), wrap = el('div'), bar = el('div', { display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: `${width * scale}px`, marginTop: '8px' }), { rig } = props[prop]
  const seats = Object.keys(rig.seats ?? {}).slice(0, people), mounts = cargo === 'none' ? [] : Object.keys(rig.mounts ?? {}).filter(name => name !== 'roof'), spot = { prop, paint: optional(paint), livery: optional(livery), damage: damage ? { [side]: damage } : undefined }, names = [prop, ...folk, ...(mounts.length ? [cargo] : [])]
  const worn = [...names.flatMap(name => needed(props[name].parts, props[name].rig)), ...(spot.paint ? [`car_paint_${paint}`] : []), ...(spot.livery ? [`livery_${livery}`] : []), ...(damage ? ['glass_cracked'] : [])]
  wrap.append(canvas, bar)
  gather(worn, texture).then(textures => {
    const skins = Object.fromEntries(names.map(name => [name, lean(build(props[name].parts, fits), wardrobe(textures))])), view = edges(skins[prop].filter(t => !/^(beam|plume)_/.test(t.texture)))
    let time = 0, doing = null, boarding = 'drive'
    const button = (text, click) => {
      const b = el('button', null, text)
      b.addEventListener('click', () => {
        click()
        time = 0
      })
      bar.append(b)
    }
    for (const name of actionsOf(rig)) button(name.replaceAll('_', ' '), () => { doing = name })
    if (seats.length) for (const name of ['get_in', 'get_out']) button(name.replaceAll('_', ' '), () => {
      boarding = name
      doing = null
    })
    let last = 0
    animate(canvas, now => {
      time += Math.min(0.1, last ? now - last : 0)
      last = now
      const riders = Object.fromEntries(seats.map((seat, i) => [seat, { prop: folk[i], play: { ...(seat !== 'driver' && boarding === 'drive' ? {} : { move: boarding }) } }])), far = view.far * (close ? 0.5 : 0.8), a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180
      const triangles = crewed({ ...spot, seats: riders, cargo: Object.fromEntries(mounts.map(name => [name, cargo])) }, props, name => skins[name], { move: boarding === 'drive' ? move : 'park', action: doing ?? undefined, lights: lights.length ? lights : undefined, steer: steer || undefined, seconds: time })
      show(stage(triangles, { textures, sprites: {} }, { width, height, shadows: 384, fov: 34, look: [0, view.mid, 0], eye: [Math.sin(a) * Math.cos(b) * far, view.mid + Math.sin(b) * far, Math.cos(a) * Math.cos(b) * far], sky: { zenith: '#7c8296', horizon: '#c3c8d4' }, key: { from: [-0.5, 0.8, 0.5], color: '#fff2d0', power: 1.4 }, ambient: '#b8d4f0', fill: 0.5 }))
    })
  })
  return wrap
}
Vehicles.args = { prop: 'car_city', paint: 'teal', livery: 'none', people: 2, cargo: 'none', damage: 0, side: 'front', move: 'idle', lights: [], steer: 0, scale: 2, yaw: -40, pitch: 14, close: false }
Vehicles.argTypes = {
  prop: pick(vehicles), paint: pick(['none', ...paints]), livery: pick(['none', ...liveries]), people: { control: { type: 'range', min: 0, max: 4, step: 1 } }, cargo: pick(['none', 'crate', 'crate_stack', 'pallet_stocked', 'roll_cage', 'container', 'backpack']), damage: { control: { type: 'range', min: 0, max: 1, step: 0.1 } }, side: pick(['front', 'rear', 'left', 'right']), move: pick(movesOf(wheeled)),
  lights: many(['head', 'beam', 'tail', 'brake', 'left', 'right', 'reverse', 'horn']), steer: { control: { type: 'range', min: -30, max: 30, step: 2 } }, scale: { control: { type: 'radio' }, options: [1, 2, 3] }, yaw: { control: { type: 'range', min: -180, max: 180, step: 5 } }, pitch: { control: { type: 'range', min: -5, max: 80, step: 1 } },
}

// Someone and an instrument. The buttons pick it up, put it down, and go from one thing to the next
const instruments = alive.filter(name => ['guitar', 'piano'].includes(props[name].rig.kind)), seats = ['piano_stool', 'piano_bench']
export const Instruments = ({ prop, way, tune, tempo, seat, scale, yaw, pitch, close, ...look }) => {
  const size = 256, { canvas, show } = picture(size, size, scale), wrap = el('div'), bar = el('div', { display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: `${size * scale}px`, marginTop: '8px' })
  const { parts, rig } = props[prop], who = person(look), made = Instrument.of(rig), has = made.ways.includes(way) ? way : made.ways[0]
  wrap.append(canvas, bar)
  gather([...needed(who.parts, who.rig), ...needed(parts, rig), ...needed(props[seat].parts)], texture).then(textures => {
    const worn = wardrobe(textures), skin = lean(build(who.parts, fits), worn), own = lean(build(parts, fits), worn), stool = wound(build(props[seat].parts, fits), skin, who.rig), me = performer(who.rig, rig, { way: has, act: 'play', tune, tempo: tempo || undefined })
    const button = (text, click) => {
      const b = el('button', null, text)
      b.addEventListener('click', click)
      bar.append(b)
    }
    button('pick up', () => me.take())
    button('put down', () => me.putDown())
    for (const act of Object.keys(made.acts).filter(name => !['take', 'put'].includes(name))) button(act, () => me.play(act))
    for (const next of made.ways) button(`have it: ${next}`, () => me.have(next))
    let last = 0
    animate(canvas, now => {
      const { stance, own: played, place, worn: hung } = me.step(Math.min(0.1, last ? now - last : 0))
      last = now
      show(around([...together(skin, who.rig, own, rig, { stance, own: played, place, worn: hung }), ...(['sit', 'lap'].includes(me.way) ? stool : [])], textures, { size, yaw, pitch, mid: close ? 1.05 : 0.85, far: close ? 2.2 : 4.4 }))
    })
  })
  return wrap
}
Instruments.args = { prop: 'guitar_electric_double', way: 'as made', tune: 'ballad', tempo: 0, seat: 'piano_stool', scale: 2, yaw: 20, pitch: 10, close: false, species: 'human', build: 'average', face: 'feminine', skin: 'brown', hair: 'auburn', cut: 'bob', top: 'garment_tshirt', sleeves: 'short', legs: 'denim' }
Instruments.argTypes = {
  prop: pick(instruments), way: pick(['as made', ...new Set(instruments.flatMap(name => Instrument.of(props[name].rig).ways))]), tune: pick(Object.keys(TUNES)), tempo: { control: { type: 'range', min: 0, max: 200, step: 5 } }, seat: pick(seats),
  scale: { control: { type: 'radio' }, options: [1, 2, 3] }, yaw: { control: { type: 'range', min: -180, max: 180, step: 5 } }, pitch: { control: { type: 'range', min: -10, max: 80, step: 2 } },
  species: pick(Object.keys(SPECIES)), build: pick(Object.keys(BUILDS)), face: pick(Object.keys(FACES)), skin: pick(SKINS), hair: pick(HAIRS), cut: pick(HAIRCUTS), top: pick(garments), sleeves: pick(['long', 'short', 'none']), legs: pick(cloth),
}

// Someone with a job to do. What happens is written under the picture, with the force of every blow and what it did
const told = e => (e.kind === 'hit' ? `hit ${[e.id, e.part].filter(Boolean).join(', ')}: ${e.result}, ${e.joules.toFixed(0)} J, ${(e.newtons / 1000).toFixed(1)} kN` : [e.kind, e.id, e.kind === 'stowed' ? `${Math.round(e.full * 100)}% full` : ''].filter(Boolean).join(' ').replaceAll('_', ' '))
export const Handling = ({ demo, foe, slow, scale, yaw, pitch, close, ...look }) => {
  const size = 256, { canvas, show } = picture(size, size, scale), wrap = el('div'), note = el('pre', { font: '12px monospace', margin: '8px 0', minHeight: '7em' }), who = person(look), other = DEMOS[demo].foe && person({ species: foe, sleeves: 'short' })
  wrap.append(canvas, note)
  const start = () => {
    const me = handler(who.rig), set = DEMOS[demo].set(me, { rig: who.rig, foe: other, props })
    return { me, still: set.still ?? [], them: set.foe && handler(other.rig, { where: set.foe, seed: 3 }) }
  }
  let now = start(), said = []
  const names = [...new Set([...now.me.things.keys(), ...now.still.map(s => s.prop)])]
  gather([...needed(who.parts, who.rig), ...(other ? needed(other.parts, other.rig) : []), ...names.flatMap(name => needed(partsOf(name, props)))], texture).then(textures => {
    const worn = wardrobe(textures), skin = parts => lean(build(parts, fits), worn), body = skin(who.parts), theirs = other && skin(other.parts), skins = Object.fromEntries(names.map(name => [name, skin(partsOf(name, props))]))
    let last = 0, over = 0
    animate(canvas, seconds => {
      const dt = Math.min(0.05, last ? seconds - last : 0) * (slow ? 0.25 : 1), { me, still, them } = now, frame = me.step(dt)
      last = seconds
      for (const e of frame.events) {
        said = [...said, told(e)].slice(-7)
        if (e.kind === 'hit') them?.shove(e.momentum)
      }
      note.textContent = [...said, `ground carries ${frame.ground.newtons.toFixed(0)} N`].join('\n')
      const all = [...gathered(posed(body, who.rig, { stance: frame.stance }), { where: me.where, things: me.things }, still, id => skins[id]), ...(them ? standing(posed(theirs, other.rig, { stance: them.step(dt).stance }), them.where) : [])]
      show(around(all, textures, { size, yaw, pitch, mid: 0.95, far: close ? 2.8 : 5, ahead: them ? them.where.at[2] / 2 : 0.25 }))
      over = me.busy ? 0 : over + dt
      if (over > 1) {
        now = start()
        said = []
        over = 0
      }
    })
  })
  return wrap
}
Handling.args = { demo: 'shop', foe: 'orc', slow: false, scale: 2, yaw: -50, pitch: 12, close: false, species: 'human', build: 'average', face: 'feminine', skin: 'brown', hair: 'auburn', cut: 'bob', top: 'garment_tshirt', sleeves: 'short', legs: 'denim' }
Handling.argTypes = {
  demo: pick(Object.keys(DEMOS)), foe: pick(Object.keys(SPECIES)), scale: { control: { type: 'radio' }, options: [1, 2, 3] }, yaw: { control: { type: 'range', min: -180, max: 180, step: 5 } }, pitch: { control: { type: 'range', min: -10, max: 80, step: 2 } },
  species: pick(Object.keys(SPECIES)), build: pick(Object.keys(BUILDS)), face: pick(Object.keys(FACES)), skin: pick(SKINS), hair: pick(HAIRS), cut: pick(HAIRCUTS), top: pick(garments), sleeves: pick(['long', 'short', 'none']), legs: pick(cloth),
}

// Pull, cut and unplug things, and see what still has power and a way out
export const Wiring = ({ place, force, yaw, high, far, scale }) => {
  const { canvas, show } = picture(320, 220, scale), wrap = el('div'), bar = el('div', { display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: `${320 * scale}px`, margin: '8px 0' }), said = el('pre', { font: '12px monospace', whiteSpace: 'pre-wrap', maxWidth: `${320 * scale}px` })
  wrap.append(canvas, bar, said)
  const chosen = places[place]
  Promise.all([gather(neededBy(chosen, props), texture), gather((chosen.sprites ?? []).map(s => s.sprite), sprite)]).then(([textures, sprites]) => {
    const worn = wardrobe(textures), mid = { network_room: [-0.9, 0.8, -1.1], music_room: [0.6, 0.7, -0.9], computer_room: [1.25, 0.95, -2.5] }[place], a = (yaw * Math.PI) / 180, eye = [mid[0] + Math.sin(a) * far, high, mid[2] + Math.cos(a) * far], log = []
    let at = scene(chosen, props, fits, worn)
    const button = (text, act) => {
      const b = el('button', null, text)
      b.addEventListener('click', () => {
        for (const line of [act(at.wiring)].flat().filter(Boolean)) log.unshift(line)
        log.length = Math.min(log.length, 7)
      })
      bar.append(b)
    }
    const told = (id, { arrived, held, events }) => [`${id} ${arrived ? 'moved' : `is held by ${held}`}`, ...events.map(e => `  ${e.what.replace('_', ' ')}: ${e.item ?? e.link} at ${Math.round(e.pull)} N`)].join('\n'), pull = (id, by) => w => told(id, w.move(id, w.item(id).at.map((v, i) => v + by[i]), { force }))
    const watched = { network_room: ['switch', 'pc', 'router', 'server_12'], music_room: ['amp', 'grand', 'lamp', 'guitar'], computer_room: ['game_board', 'game_graphics', 'wide', 'game_keys'] }[place]
    const pairs = { network_room: [['pc', 'server_12'], ['pc', 'wall'], ['switch', 'power']], music_room: [['guitar', 'amp'], ['amp', 'socket'], ['guitar', 'socket']], computer_room: [['game_graphics', 'game_board'], ['game_graphics', 'wide'], ['game_psu', 'lead_game']] }[place]
    if (place === 'network_room') {
      button('take the switch out', w => {
        w.take('switch')
        return told('switch', w.move('switch', [-0.75, 0, -0.1], { force }))
      })
      button('pull the rack', pull('rack', [0.2, 0, 0.4]))
      button('pull the computer', pull('pc', [0.3, 0, 0.5]))
      button('cut the uplink', w => (w.cut('uplink'), 'uplink is cut'))
      button('rack power off', w => (w.turn('power', false), 'power is off'))
      button('and on', w => (w.turn('power', true), 'power is on'))
    } else if (place === 'computer_room') {
      button('take the graphics card out', w => {
        w.take('game_graphics')
        return told('game_graphics', w.move('game_graphics', [1.15, 0.78, -2.15], { force }))
      })
      button('pull the monitor', pull('wide', [-0.2, 0, 0.5]))
      button('unplug the picture', w => (w.unplug('picture'), 'the picture is out'))
      button('switch the supply off', w => (w.turn('game_psu', false), 'the supply is off'))
      button('and on', w => (w.turn('game_psu', true), 'the supply is on'))
      // What it draws is only there once the screen is on
      button('draw on the screen', () => (at.screens.wide.screen.turn('on').draw((x, y) => ((x >> 7) + (y >> 7)) % 2 ? [245, 184, 60] : [74, 42, 138]), 'the screen shows what was drawn on it'))
    } else {
      button('pull the amplifier', pull('amp', [0.4, 0, 0.6]))
      button('pull the piano', pull('grand', [0.3, 0, 0.3]))
      button('unplug the guitar', w => w.linksOf('guitar').map(l => (w.unplug(l.id, 0), `${l.id} is out`)))
      button('sockets off', w => (w.turn('socket', false), w.turn('socket_left', false), 'sockets are off'))
      button('and on', w => (w.turn('socket', true), w.turn('socket_left', true), 'sockets are on'))
    }
    button('start again', () => {
      at = scene(chosen, props, fits, worn)
      log.length = 0
    })
    animate(canvas, seconds => {
      show(stage(at(seconds, eye), { textures, sprites }, { ...chosen, width: 320, height: 220, eye, look: mid, seconds }))
      const w = at.wiring, { links, faults } = w.load(), drawn = Object.values(links).reduce((m, l) => Math.max(m, l.amps), 0)
      said.textContent = [`power: ${watched.map(id => `${id} ${w.live(id) ? 'on' : 'off'}`).join(', ')}`, ...pairs.map(([a, b]) => `${a} and ${b}: ${w.between(a, b).state}, ${w.route(a, b) ? `${w.route(a, b).length} cables apart` : 'no route'}`), `most in one lead: ${drawn.toFixed(1)} A${faults.length ? `, ${faults.length} faults` : ''}`, '', ...log].join('\n')
    })
  })
  return wrap
}
Wiring.args = { place: 'network_room', force: 400, yaw: 20, high: 1.6, far: 3.2, scale: 2 }
Wiring.argTypes = { place: { control: { type: 'radio' }, options: ['network_room', 'music_room', 'computer_room'] }, force: { control: { type: 'range', min: 10, max: 3000, step: 10 } }, yaw: { control: { type: 'range', min: -60, max: 80, step: 5 } }, high: { control: { type: 'range', min: 0.4, max: 2.4, step: 0.1 } }, far: { control: { type: 'range', min: 1.2, max: 4, step: 0.1 } }, scale: { control: { type: 'radio' }, options: [1, 2, 3] } }

// Anything with a screen on it, off, with its demo, or with something drawn on it as you watch
const CONTENT = {
  ball: (c, w, h, t) => {
    const r = h * 0.12, there = (v, long) => r + Math.abs((((v / (long - r * 2)) % 2) + 2) % 2 - 1) * (long - r * 2)
    c.fillStyle = '#4a2a8a'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#f5b83c'
    c.beginPath()
    c.arc(there(t * w * 0.3, w), there(t * h * 0.7, h), r, 0, 7)
    c.fill()
  },
  clock: (c, w, h) => {
    c.fillStyle = '#1e2430'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#3fc9c3'
    c.font = `${h * 0.28}px monospace`
    c.fillText(new Date().toTimeString().slice(0, 8), w / 2, h / 2)
  },
  words: (c, w, h, t, words) => {
    c.fillStyle = '#163e7a'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffffff'
    c.font = `${Math.min(h * 0.3, (w * 1.5) / Math.max(1, words.length))}px monospace`
    c.fillText(words + (t % 1 < 0.5 ? '_' : ' '), w / 2, h / 2)
  },
}
const lookedAt = Object.keys(props).filter(name => props[name].screens && (props[name].rig?.kind ?? 'hinged') === 'hinged')
export const Screens = ({ prop, state, power, signal, content, words, detail, scale, yaw, pitch }) => {
  const size = 240, { canvas, show } = picture(size, size, scale), made = props[prop], screens = screensOf(made, { state, detail })
  gather([...needed(made.parts), ...screened(made)], texture).then(textures => {
    // A laptop is made shut, so its lid goes up first
    const shut = lean(build(made.parts, fits), wardrobe(textures)), skin = made.rig ? posed(shut, made.rig, { stance: { open: { lid: 1 } } }) : shut, view = edges(skin), boards = Object.values(screens).map(({ target: { width, height } }) => {
      const c = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true })
      return Object.assign(c, { textAlign: 'center', textBaseline: 'middle' })
    })
    const draw = now => {
      if (state === 'on') for (const [i, screen] of Object.values(screens).entries()) {
        const { width, height } = screen.target
        CONTENT[content](boards[i], width, height, now, words)
        screen.draw(boards[i].getImageData(0, 0, width, height))
      }
      show(around(showing(skin, screens, { power, signal }), textures, { size, yaw, pitch, ...view, far: view.far * 0.8 }))
    }
    if (state === 'on') animate(canvas, draw)
    else draw(0)
  })
  return canvas
}
Screens.args = { prop: 'monitor_crt_17', state: 'on', power: true, signal: true, content: 'ball', words: 'HELLO', detail: 0.25, scale: 2, yaw: 24, pitch: 10 }
Screens.argTypes = {
  prop: pick(lookedAt), state: { control: { type: 'radio' }, options: STATES }, content: { control: { type: 'radio' }, options: Object.keys(CONTENT) }, detail: { control: { type: 'radio' }, options: [0.125, 0.25, 0.5] },
  scale: { control: { type: 'radio' }, options: [1, 2, 3] }, yaw: { control: { type: 'range', min: -180, max: 180, step: 4 } }, pitch: { control: { type: 'range', min: -20, max: 80, step: 2 } },
}

// Places that have an hour can be seen at any other, and cycle goes through a whole day in a minute
export const Places = ({ place, scale, yaw, step, hour, cycle, play }) => {
  const { canvas, show } = picture(320, 200, scale), chosen = whole(places[place], places), timed = chosen.hour !== undefined
  // Turn the view on the spot and walk along it
  const { eye, look } = chosen, a = (-yaw * Math.PI) / 180, dx = look[0] - eye[0], dz = look[2] - eye[2], far = Math.hypot(dx, dz)
  const tx = dx * Math.cos(a) + dz * Math.sin(a), tz = dz * Math.cos(a) - dx * Math.sin(a), walk = [(tx / far) * step, 0, (tz / far) * step]
  const view = { ...chosen, eye: eye.map((v, i) => v + walk[i]), look: [eye[0] + tx + walk[0], look[1], eye[2] + tz + walk[2]] }
  Promise.all([gather(neededBy(chosen, props), texture), gather(chosen.sprites.map(s => s.sprite), sprite)]).then(([textures, sprites]) => {
    const at = scene(chosen, props, fits, wardrobe(textures)), draw = seconds => show(stage(at(play ? seconds : 0, view.eye, timed ? (cycle ? (hour + seconds * 0.4) % 24 : hour) : undefined), { textures, sprites }, { ...view, seconds }))
    if (play || (cycle && timed)) animate(canvas, draw)
    else draw(0)
  })
  return canvas
}
Places.args = { place: 'building_corner', scale: 3, yaw: 0, step: 0, hour: 14, cycle: false, play: false }
Places.argTypes = {
  place: { control: { type: 'select' }, options: Object.keys(places) },
  scale: { control: { type: 'radio' }, options: [1, 2, 3] },
  yaw: { control: { type: 'range', min: -180, max: 180, step: 5 } },
  step: { control: { type: 'range', min: -2, max: 6, step: 0.25 } },
  hour: { control: { type: 'range', min: 0, max: 24, step: 0.25 } },
}

// What is behind everything: one sky of gas or weather and one of stars, each as strong as it needs to be
const cubes = Object.keys(surfaces).filter(name => surfaces[name].fit === 'cube'), gases = cubes.filter(name => !name.startsWith('starfield_')), starfields = cubes.filter(name => name.startsWith('starfield_'))
export const Skies = ({ gas, strength, stars, brightness, pitch, fov, scale }) => {
  const { canvas, show } = picture(400, 240, scale), layers = [[gas, strength], [stars, brightness]].filter(([name]) => name !== 'none')
  gather(layers.map(([name]) => name), texture).then(textures => animate(canvas, seconds => {
    show(stage([], { textures, sprites: {} }, { width: 400, height: 240, fov, eye: [0, 0, 0], look: [0, Math.tan((pitch * Math.PI) / 180), 1], sky: { zenith: '#1f242e', horizon: '#1f242e', cubes: layers, turn: seconds * 6 } }))
  }))
  return canvas
}
Skies.args = { gas: 'sky_twilight', strength: 0.7, stars: 'starfield_dense', brightness: 1, pitch: 8, fov: 75, scale: 2 }
Skies.argTypes = {
  gas: { control: { type: 'select' }, options: ['none', ...gases] }, strength: { control: { type: 'range', min: 0, max: 1.5, step: 0.05 } },
  stars: { control: { type: 'select' }, options: ['none', ...starfields] }, brightness: { control: { type: 'range', min: 0, max: 1.5, step: 0.05 } },
  pitch: { control: { type: 'range', min: -80, max: 80, step: 2 } }, fov: { control: { type: 'range', min: 30, max: 110, step: 5 } },
  scale: { control: { type: 'radio' }, options: [1, 2, 3] },
}
