// Renders upscaled sampler images into docs/ for the readme.
// GitHub does not pixel scale images, so the 4x scaling is baked into the PNGs.
// Usage: node scripts/showcase.js
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import { atlas } from './lib/palette.js'
import { encodeIndexedPng, encodeRgbPng } from './lib/png.js'
import { shade } from './lib/material.js'
import { build, needed, neededBy, scene, shown, whole } from './lib/mesh.js'
import { portrait, stage } from './lib/stage.js'
import { head, person } from './lib/person.js'
import { ACTIONS, MOVES, measure } from './lib/humanoid.js'
import { posed } from './lib/rig.js'
import { perform, together, wound } from './lib/performer.js'
import { handler } from './lib/handling.js'
import { DEMOS, gathered, partsOf, standing } from './lib/demos.js'
import { needs, view } from './lib/world.js'
import { SIZE, compose as composeScene } from './lib/scene.js'
import { listSprites, listTextures, loadArt, loadMaterial, loadScene, loadSprite, readIndexed } from './lib/sheet.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src', 'icons')
const OUT = join(ROOT, 'docs')
const SCALE = 4
const BG = '#dde1e8'

// Hand picked icons for the hero strip, one or two per domain
const HERO = [
  'system/folder-open', 'system/page-code', 'devices/laptop-linux', 'storage/usb', 'mail/urgent',
  'control/security', 'actions/save', 'components/3d', 'apps/nucleus', 'apps/bloom-encore', 'audio/headphones',
  'science/flask', 'editor/bucket-fill', 'profile/generic-cat-1', 'emoji/face-heart-eyes',
  'emoji/rocket', 'emoji/pizza', 'traffic/green', 'status/bulb-on',
]

// Rasterise an SVG at its native size and return a data uri
const rasterUri = path => {
  const svg = readFileSync(path, 'utf8')
  const png = new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng().toString('base64')
  return `data:image/png;base64,${png}`
}
const dataUri = (id, size) => rasterUri(join(SRC, `${id}.${size}.svg`))

// Compose placed images into one upscaled PNG with hard pixels
function compose(width, height, images, file, scale = SCALE) {
  const parts = images.map(i => `<image x="${i.x}" y="${i.y}" width="${i.size}" height="${i.size}" image-rendering="optimizeSpeed" xlink:href="${i.uri}"/>`)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width * scale}" height="${height * scale}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${BG}"/>${parts.join('')}</svg>`
  writeFileSync(join(OUT, file), new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng())
  console.log(`wrote docs/${file}`)
}

mkdirSync(OUT, { recursive: true })

// Hero strip: the brand mark at 64, then each icon at 32 with its 16 sibling tucked beside it
const cell = 56
const lead = 80
compose(lead + 8 + HERO.length * cell, 80, [
  { x: 8, y: 8, size: 64, uri: dataUri('brand/nucleus', 64) },
  ...HERO.flatMap((id, i) => [
    { x: lead + 8 + i * cell, y: 24, size: 32, uri: dataUri(id, 32) },
    { x: lead + 8 + i * cell + 36, y: 40, size: 16, uri: dataUri(id, 16) },
  ]),
], 'hero.png')

// Domain sampler: the first eight icons of every domain at 32 in a row per domain
const domains = readdirSync(SRC, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)
const perRow = 8
const images = []
domains.forEach((domain, row) => {
  const names = readdirSync(join(SRC, domain)).filter(f => f.endsWith('.32.svg')).map(f => f.replace('.32.svg', '')).slice(0, perRow)
  names.forEach((name, col) => images.push({ x: 8 + col * 40, y: 8 + row * 40, size: 32, uri: dataUri(`${domain}/${name}`, 32) }))
})
compose(16 + perRow * 40, 16 + domains.length * 40, images, 'domains.png')

// Wallpaper sampler: every tile repeated over a 256 pixel panel, four to a row at 2x
const WALLS = join(ROOT, 'src', 'wallpapers')
const panel = 256
const walls = readdirSync(WALLS).filter(f => f.endsWith('.svg'))
const repeats = walls.flatMap((file, i) => {
  const path = join(WALLS, file)
  const size = Number(/width="(\d+)"/.exec(readFileSync(path, 'utf8'))[1])
  const uri = rasterUri(path), n = panel / size
  const left = 8 + (i % 4) * (panel + 8), top = 8 + Math.floor(i / 4) * (panel + 8)
  return Array.from({ length: n * n }, (_, k) => ({ x: left + (k % n) * size, y: top + Math.floor(k / n) * size, size, uri }))
})
compose(8 + 4 * (panel + 8), 8 + Math.ceil(walls.length / 4) * (panel + 8), repeats, 'wallpapers.png', 2)

// Lay out blocks on a page with an 8 pixel gutter, upscaled by whole pixels.
// A block gives the palette index of a pixel, or its colour as [r, g, b] when rgb is set
function mosaic(blocks, width, height, columns, scale, file, rgb = false) {
  const gap = 8, w = width * scale + gap, h = height * scale + gap
  const W = columns * w + gap, H = Math.ceil(blocks.length / columns) * h + gap
  const paper = atlas.findIndex(([r, g, b]) => r === 0xdd && g === 0xe1 && b === 0xe8)
  const page = rgb ? Uint8Array.from({ length: W * H * 3 }, (_, i) => atlas[paper][i % 3]) : new Uint8Array(W * H).fill(paper)
  for (const [i, at] of blocks.entries()) {
    const left = gap + (i % columns) * w, top = gap + Math.floor(i / columns) * h
    for (const y of Array(height * scale).keys()) for (const x of Array(width * scale).keys()) {
      const pixel = (top + y) * W + left + x, value = at(Math.floor(x / scale), Math.floor(y / scale))
      if (rgb) page.set(value, pixel * 3)
      else page[pixel] = value
    }
  }
  writeFileSync(join(OUT, file), rgb ? encodeRgbPng(page, W, H) : encodeIndexedPng(page, W, H, atlas))
  console.log(`wrote docs/${file}`)
}

// Scene sampler: each scene at dawn, noon, dusk and night, cropped as on a 16:10 screen
const SCENES = join(ROOT, 'src', 'scenes')
const shots = readdirSync(SCENES).flatMap(name => {
  const { scene, sheets } = loadScene(join(SCENES, name))
  return [6.75, 12, 18.75, 0].map(hour => {
    const art = composeScene(scene, sheets, { hour, seconds: 2 })
    return (x, y) => art[(y + (SIZE - 320) / 2) * SIZE + x]
  })
})
mosaic(shots, SIZE, 320, 4, 1, 'scenes.png')

// Texture sampler: every texture repeated twice each way
const TEXTURES = join(ROOT, 'src', 'textures')
const surfaces = JSON.parse(readFileSync(join(TEXTURES, 'surfaces.json'), 'utf8')), textures = listTextures(TEXTURES)
const swatches = textures.filter(({ file }) => surfaces[file.slice(0, -4)].fit !== 'cube').map(({ path }) => {
  const { data, width: w, height: h } = readIndexed(path), shrink = w > 64 ? 2 : 1, dy = w > 64 ? (128 - h / shrink) / 2 : 0
  return (x, y) => (w > 64 ? data[(((y - dy) * shrink + h * 2) % h) * w + ((x * shrink) % w)] : data[(y % h) * w + (x % w)])
})
mosaic(swatches, 128, 128, 16, 1, 'textures.png')

// Material sampler: colour, height, roughness and emissive, then the four of them lit. Two textures to a row
const picks = ['cobblestone_mossy', 'lava_crust', 'mud', 'crystal_amethyst', 'roof_shingles', 'metal_copper', 'leaves_jungle', 'ore_gold', 'metal_plate', 'dirt_farmland_wet']
const panels = (name, maps) => {
  const art = loadMaterial(textures.find(t => t.file === `${name}.png`).path)
  const lit = shade(art, surfaces[name], { width: 128, height: 128, zoom: 2 })
  const colour = data => (x, y) => [0, 1, 2].map(c => data[((y >> 1) * 64 + (x >> 1)) * 3 + c])
  const grey = data => (x, y) => Array(3).fill(data[(y >> 1) * 64 + (x >> 1)])
  return [...maps.map(map => (map === 'color' || map === 'emissive' ? colour : grey)(art[map])), (x, y) => lit.subarray((y * 128 + x) * 4, (y * 128 + x) * 4 + 3)]
}
mosaic(picks.flatMap(name => panels(name, ['color', 'height', 'roughness', 'emissive'])), 128, 128, 10, 1, 'materials.png', true)

// See-through sampler: colour, alpha and the lit result over a checked board. Three textures to a row
const clear = ['glass_stained', 'ice_clear_cracked', 'slime_clear', 'crystal_clear_violet', 'window_pane', 'glass_dirty', 'resin_amber', 'force_field', 'water_clear', 'leaves_open', 'mesh_chainlink', 'fence_wood']
mosaic(clear.flatMap(name => panels(name, ['color', 'alpha'])), 128, 128, 9, 1, 'translucent.png', true)

// Sprite sampler: the fullest frame of each sprite, over slate or over night for the ones that add light
const portraits = listSprites(join(ROOT, 'src', 'sprites')).filter(([, s]) => s.width === 64).map(([, info]) => {
  const s = loadSprite(info), strip = s.width * s.frames
  const cover = f => Array.from({ length: 64 * 64 }, (_, i) => s.data[(Math.floor(i / 64) * strip + f * 64 + (i % 64)) * 4 + 3]).reduce((a, v) => a + v, 0)
  const best = Array.from({ length: s.frames }, (_, f) => [cover(f), f]).sort((a, b) => b[0] - a[0])[0][1], back = s.blend === 'add' ? [0x1e, 0x24, 0x30] : [0x5c, 0x64, 0x78]
  return (x, y) => {
    const i = (y * strip + best * 64 + x) * 4, a = s.data[i + 3] / 255
    return back.map((v, c) => Math.min(255, s.blend === 'add' ? v + s.data[i + c] * a : v * (1 - a) + s.data[i + c] * a))
  }
})
mosaic(portraits, 64, 64, 16, 1, 'sprites.png', true)

// Region sampler: each region by day, then a few at other hours and in other weather
const atmospheres = JSON.parse(readFileSync(join(ROOT, 'src', 'atmospheres.json'), 'utf8'))
const extra = [['meadow', 'night', 'clear'], ['savanna', 'dusk', 'clear'], ['boreal', 'night', 'clear'], ['volcanic', 'night', 'clear'], ['coast', 'dusk', 'clear'], ['jungle', 'day', 'monsoon']]
const visits = [...Object.keys(atmospheres.regions).map(name => [name, 'day', 'clear']), ...extra].map(([region, time, weather]) => {
  const picture = view(atmospheres, loadArt(join(ROOT, 'src'), needs(atmospheres, region)), { region, time, weather, seconds: 3 })
  return (x, y) => picture.subarray((y * 320 + x) * 4, (y * 320 + x) * 4 + 3)
})
mosaic(visits, 320, 200, 4, 1, 'regions.png', true)

// World kit samplers: every prop on its own, then each place from its first view
const props = JSON.parse(readFileSync(join(ROOT, 'src', 'props.json'), 'utf8')), places = JSON.parse(readFileSync(join(ROOT, 'src', 'places.json'), 'utf8'))
const fits = Object.fromEntries(Object.entries(surfaces).map(([name, { fit }]) => [name, fit]))
const color = (picture, width) => (x, y) => picture.subarray((y * width + x) * 4, (y * width + x) * 4 + 3)
const models = Object.values(props).map(prop => {
  const art = loadArt(join(ROOT, 'src'), { textures: needed(prop.parts, prop.rig), sprites: [] })
  return color(portrait(shown(prop, fits, { blink: false }), art, { sky: { zenith: '#7c8296', horizon: '#c3c8d4' } }), 128)
})
mosaic(models, 128, 128, 12, 1, 'props.png', true)
// A place from its first view, at the hours given
const visit = (place, width, height, hours = [place.hour]) => {
  const all = whole(place, places), art = loadArt(join(ROOT, 'src'), { textures: neededBy(all, props), sprites: [...new Set(all.sprites.map(s => s.sprite))] }), at = scene(all, props, fits)
  return hours.map(hour => color(stage(at(2.6, all.eye, hour), art, { ...all, width, height, seconds: 1 }), width))
}
const rooms = Object.values(places).filter(place => !place.kind).flatMap(place => visit(place, 480, 300))
mosaic(rooms, 480, 300, 2, 1, 'places.png', true)

// Building sampler: each shop and building by day and after dark
mosaic(Object.values(places).filter(place => place.kind).flatMap(place => visit(place, 320, 320, [14, 20])), 320, 320, 6, 1, 'buildings.png', true)

// City sampler: the whole block, then the crossing, an alley and the yard behind
const city = whole(places.city, places), town = loadArt(join(ROOT, 'src'), { textures: neededBy(city, props), sprites: [] }), block = scene(city, props, fits)
const corners = [{}, { eye: [-0.5, 1.9, -1.2], look: [0.8, 1.1, -9] }, { eye: [-6.9, 1.75, -20.9], look: [-30, 1.5, -21.6] }, { eye: [-20, 6, -21], look: [-28, 0, -32] }].map(from => {
  const seen = { ...city, ...from }
  return color(stage(block(2.6, seen.eye), town, { ...seen, width: 640, height: 400, seconds: 1 }), 640)
})
mosaic(corners, 640, 400, 2, 1, 'city.png', true)
// Daylight sampler: one corner of it from before sunrise until the night. Nothing changes but the hour
const corner = { ...city, eye: [-4, 2, 2], look: [12, 3, -10] }
mosaic([6.2, 9, 13, 17.6, 19, 22].map(hour => color(stage(block(2.6, corner.eye, hour), town, { ...corner, width: 560, height: 350, seconds: 1 }), 560)), 560, 350, 2, 1, 'daylight.png', true)

// Sky samplers: space with stars over it, then weather, and after them worlds, ships and stations against the dark
const gases = Object.keys(surfaces).filter(name => name.startsWith('sky_'))
const sights = gases.map((gas, i) => {
  const stars = /way|core/.test(gas) ? 'starfield_band' : ['starfield_sparse', 'starfield_dense'][i % 2], art = loadArt(join(ROOT, 'src'), { textures: [gas, stars], sprites: [] })
  const seen = (cubes, turn, width, height) => stage([], art, { width, height, fov: 85, eye: [0, 0, 0], look: [1, 0, 1.2], sky: { zenith: '#1f242e', horizon: '#1f242e', cubes, turn } })
  // Look where there is most to see
  const [[, best]] = Array.from({ length: 18 }, (_, k) => [seen([[gas, 1]], k * 20, 48, 30).reduce((sum, v) => sum + v, 0), k * 20]).sort((a, b) => b[0] - a[0])
  return color(seen([[gas, 1], [stars, 1]], best, 320, 200), 320)
})
mosaic(sights, 320, 200, 5, 1, 'skies.png', true)
const weather = Object.keys(surfaces).filter(name => name.startsWith('skybox_')).map(name => {
  const cubes = [[name, 1], ...(/night$|aurora|moonlit/.test(name) ? [['starfield_dense', 0.8]] : [])]
  return color(stage([], loadArt(join(ROOT, 'src'), { textures: cubes.map(([cube]) => cube), sprites: [] }), { width: 320, height: 200, fov: 85, eye: [0, 0, 0], look: [1, 0.38, 0.7], sky: { zenith: '#1f242e', horizon: '#1f242e', cubes } }), 320)
})
mosaic(weather, 320, 200, 5, 1, 'skyboxes.png', true)
const space = Object.values(props).filter(({ group }) => ['world', 'star', 'ship', 'drone', 'station'].includes(group)).map(prop => {
  const art = loadArt(join(ROOT, 'src'), { textures: [...needed(prop.parts, prop.rig), 'starfield_faint'], sprites: [] })
  const large = color(portrait(shown(prop, fits, { blink: false }), art, { width: 224, height: 224, sky: { zenith: '#1f242e', horizon: '#1f242e', cubes: [['starfield_faint', 1]] }, fill: 0.3, ambient: '#8aa0d0' }), 224)
  return (x, y) => large(x + 32, y + 32)
})
mosaic(space, 160, 160, 12, 1, 'space.png', true)

// People sampler: faces of different bones and features
const me = { face: 'feminine', skin: 'brown', iris: 'hazel', hair: 'black', cut: 'widows_peak', marks: ['freckles'] }
const looks = [
  { face: 'feminine_sharp', skin: 'porcelain', iris: 'grey', hair: 'pink', cut: 'undercut', mouth: 'thin', ears: 'small' }, { face: 'masculine_heavy', skin: 'rose', iris: 'blue', hair: 'auburn', cut: 'receding', beard: 'handlebar', mouth: 'smile', marks: ['blush'], nose: 'broad' },
  { face: 'youth', skin: 'freckled', iris: 'green', eyes: 'lashes', hair: 'auburn', cut: 'pigtails', mouth: 'smile', nose: 'button' }, { face: 'masculine_sharp', skin: 'golden', iris: 'dark', eyes: 'narrow', hair: 'black', cut: 'topknot', brows: 'straight' },
  { face: 'elder_masculine', skin: 'olive', iris: 'brown', eyes: 'tired', hair: 'grey', cut: 'balding', beard: 'short', mouth: 'frown', marks: ['wrinkles_brow', 'wrinkles_eyes', 'wrinkles_mouth'] }, { face: 'feminine_soft', skin: 'tan', iris: 'blue', hair: 'blonde', cut: 'bob', worn: 'glasses_round', mouth: 'smile' },
  { face: 'feminine', skin: 'deep', iris: 'brown', eyes: 'lashes', hair: 'curly_black', cut: 'afro', mouth: 'grin', marks: ['dimples'] }, { face: 'masculine', skin: 'umber', iris: 'amber', hair: 'black', cut: 'cropped', beard: 'full', brows: 'thick' },
  { face: 'feminine_sharp', skin: 'porcelain', iris: 'violet', eyes: 'upturned', hair: 'white', cut: 'long', ears: 'elf', mouth: 'smirk', nose: 'button' }, { face: { like: 'masculine_heavy', brute: 0.85, jaw: 0.3 }, skin: 'green', iris: 'red', eyes: 'narrow', eyed: 0.86, brows: 'heavy', lips: 'heavy_jaw', hair: 'black', cut: 'mohawk', ears: 'pointed', mouth: 'fangs', nose: 'bulbous', marks: ['warpaint', 'scar_eye'] },
  { face: 'gaunt', skin: 'undead', iris: 'blind', eyes: 'wide', hair: 'grey', cut: 'balding', mouth: 'teeth' }, { face: 'elder_feminine', skin: 'golden', iris: 'brown', hair: 'white', cut: 'bun', mouth: 'smile', marks: ['wrinkles_brow', 'wrinkles_eyes'] },
]
const faces = looks.map(look => {
  const parts = head(look)
  const large = color(portrait(build(parts, fits), loadArt(join(ROOT, 'src'), { textures: needed(parts), sprites: [] }), { width: 256, height: 256, yaw: 22, pitch: 6, sky: { zenith: '#7c8296', horizon: '#c3c8d4' } }), 256)
  return (x, y) => large(x + 32, y + 32)
})
mosaic(faces, 192, 192, 6, 1, 'people.png', true)

// The frame stays put, so that sizes can be told apart
const still = ({ parts, rig }, play, { width = 160, height = 208, yaw = 28, mid = 0.95, tall = 2.3 } = {}) => {
  const a = (yaw * Math.PI) / 180, art = loadArt(join(ROOT, 'src'), { textures: needed(parts, rig), sprites: [] })
  return color(stage(shown({ parts, rig }, fits, { blink: false, ...play }), art, { width, height, fov: 24, eye: [Math.sin(a) * tall * 2.2, mid + tall * 0.3, Math.cos(a) * tall * 2.2], look: [0, mid, 0], sky: { zenith: '#7c8296', horizon: '#c3c8d4' }, key: { from: [-0.5, 0.8, 0.6], color: '#fdf5d9', power: 1.2 }, ambient: '#c3c8d4', fill: 0.5 }), width)
}
// Body sampler: every kind of people, then every build on both
const plain = { top: 'garment_tshirt', sleeves: 'short', legs: 'denim' }, shapes = ['thin', 'average', 'athletic', 'muscular', 'overweight', 'obese']
const bodies = [...['human', 'elf', 'dwarf', 'gnome', 'goblin', 'alien', 'orc', 'troll'].map(species => ({ species, top: 'garment_tunic', sleeve: 'linen_natural', legs: 'suede', ...(species !== 'alien' && { cut: ['orc', 'troll'].includes(species) ? 'mohawk' : 'swept' }) })), ...['masculine', 'feminine'].flatMap(face => shapes.map(build => ({ ...plain, face, build, cut: face === 'feminine' ? 'ponytail' : 'cropped', skin: face === 'feminine' ? 'brown' : 'fair', hair: face === 'feminine' ? 'black' : 'auburn' }))), { species: 'ogre', build: 'overweight', skin: 'olive', top: 'burlap', sleeves: 'none', skirt: 'pelt_bear' }, { species: 'ogre', build: 'muscular', skin: 'green', top: 'leather_studded', sleeves: 'none', skirt: 'pelt_fox', cut: 'topknot' }]
mosaic(bodies.map(look => still(person(look), { move: 'relax' }, look.species ? { mid: 1.2, tall: 2.15 } : { mid: 0.92, tall: 1.72 })), 160, 208, 10, 1, 'bodies.png', true)

// Movement sampler: each move, then each action in the middle of it
const hands = { hold: 'mug', carry: 'briefcase', staff: 'staff', guard: ['sword', 'shield'], guard_2h: 'greatsword', read: 'book', phone: 'phone', sweep: 'broom', chop: 'axe', dig: 'spade', hammer: 'hammer', drink: 'mug', eat: 'drumstick', swing_1h: ['sword', 'shield'], swing_back: 'sword', stab: 'dagger', swing_2h: 'greatsword', slam: 'warhammer', whirl: 'battleaxe', block: ['sword', 'shield'], shoot_bow: 'bow', hold_left: 'basket' }
const actor = (i, gear = []) => person({ face: i % 2 ? 'feminine' : 'masculine', cut: i % 2 ? 'ponytail' : 'swept', hair: ['brown', 'auburn', 'black', 'blonde'][i % 4], skin: ['fair', 'brown', 'golden', 'deep', 'tan'][i % 5], top: 'garment_tunic', sleeve: ['cotton_blue', 'homespun_green', 'cotton_red'][i % 3], legs: 'suede', feet: 'leather_brown', gear })
const acts = [...Object.entries(MOVES).map(([move, { seconds }], i) => [actor(i), { move, seconds: seconds * 0.3 }]), ...Object.entries(ACTIONS).map(([action, { seconds, hit = 0.45 }], i) => [actor(i, [hands[action] ?? []].flat()), { action, seconds: seconds * hit }])]
mosaic(acts.map(([who, play]) => still(who, play, { width: 144, height: 144, tall: 2.25, mid: 0.98 })), 144, 144, 12, 1, 'moves.png', true)

// Instrument sampler: every way to have one, and most of what can be done with it
const band = [
  { who: { face: 'feminine', cut: 'afro', hair: 'black', skin: 'deep', top: 'garment_hoodie', sleeve: 'wool_grey', legs: 'denim' }, prop: 'piano_grand_digital', stool: 'piano_bench', play: { tune: 'waltz', seconds: 2 }, yaw: -120, tall: 2.5 },
  { who: { face: 'masculine', cut: 'swept', hair: 'black', top: 'garment_shirt_flannel', sleeve: 'flannel_plaid', legs: 'denim' }, prop: 'piano_upright_parlour', stool: 'piano_stool', play: { act: 'chords', seconds: 1.4 }, yaw: -132, tall: 2.2 },
  { who: { face: 'feminine', cut: 'bob', hair: 'auburn', skin: 'fair', top: 'garment_tshirt', sleeves: 'short', legs: 'denim', feet: 'shoe_canvas' }, prop: 'piano_electric_standing', play: { act: 'glide', seconds: 0.9 }, yaw: 58, tall: 2.2 },
  { who: { species: 'child', cut: 'cropped', hair: 'brown', top: 'garment_tshirt', sleeves: 'short', legs: 'denim' }, prop: 'piano_upright_spinet', stool: 'piano_stool', play: { act: 'scale', seconds: 1.2 }, yaw: -118, tall: 2 },
  { who: { face: 'masculine', cut: 'topknot', hair: 'brown', skin: 'tan', beard: 'full', top: 'garment_shirt_flannel', sleeve: 'flannel_plaid', legs: 'denim' }, prop: 'guitar_dreadnought', stool: 'piano_stool', play: { act: 'pick', tune: 'folk', seconds: 1.6 }, yaw: 20, tall: 1.6, mid: 0.8 },
  { who: { face: 'feminine', cut: 'ponytail', hair: 'blonde', top: 'garment_tshirt', sleeves: 'short', legs: 'denim' }, prop: 'guitar_electric_double', play: { act: 'strum', tune: 'blues', seconds: 1.1 }, yaw: 16, tall: 1.6, mid: 1.05 },
  { who: { face: 'masculine', cut: 'mohawk', hair: 'black', skin: 'brown', top: 'garment_tshirt', sleeves: 'short', legs: 'denim' }, prop: 'guitar_electric_vee', play: { act: 'solo', seconds: 2.2 }, yaw: 30, tall: 1.6, mid: 1.05 },
  { who: { species: 'ogre', top: 'garment_tunic', sleeve: 'linen_natural', legs: 'suede' }, prop: 'guitar_parlour', play: { way: 'strap', seconds: 0.8 }, yaw: 20, tall: 2.4, mid: 1.4 },
  { who: { face: 'feminine', cut: 'long', hair: 'auburn', top: 'garment_hoodie', sleeve: 'wool_grey', legs: 'denim' }, prop: 'guitar_electric_carved', play: { act: 'take', seconds: 1.25 }, yaw: -50, tall: 2.1 },
  { who: { face: 'masculine', cut: 'swept', hair: 'brown', top: 'garment_tshirt', sleeves: 'short', legs: 'denim' }, prop: 'guitar_classical', play: { way: 'back', move: 'walk', seconds: 0.4 }, yaw: 150, tall: 2.1 },
  { who: { face: 'feminine', cut: 'bob', hair: 'black', skin: 'golden', top: 'garment_tshirt', sleeves: 'short', legs: 'denim' }, prop: 'guitar_jumbo', play: { way: 'carry', move: 'walk', seconds: 0.8 }, yaw: -50, tall: 2.1 },
  { who: { face: 'masculine', cut: 'cropped', hair: 'black', skin: 'umber', top: 'garment_shirt_flannel', sleeve: 'flannel_plaid', legs: 'denim' }, prop: 'guitar_electric_hollow', play: { act: 'tune', seconds: 2 }, yaw: 30, tall: 1.6, mid: 1.05 },
]
const played = band.map(({ who: look, prop, stool, play, yaw, tall, mid = 0.85 }) => {
  const who = person(look), made = props[prop], skin = build(who.parts, fits), a = (yaw * Math.PI) / 180, seat = stool ? props[stool].parts : []
  const triangles = [...together(skin, who.rig, build(made.parts, fits), made.rig, perform(who.rig, made.rig, play)), ...(stool ? wound(build(seat, fits), skin, who.rig) : [])]
  const art = loadArt(join(ROOT, 'src'), { textures: [...new Set([...needed(who.parts, who.rig), ...needed([...made.parts, ...seat])])], sprites: [] })
  return color(stage(triangles, art, { width: 240, height: 240, fov: 24, eye: [Math.sin(a) * tall * 2.4, mid + tall * 0.4, Math.cos(a) * tall * 2.4], look: [0, mid, 0.15], sky: { zenith: '#7c8296', horizon: '#c3c8d4' }, key: { from: [-0.5, 0.8, 0.6], color: '#fdf5d9', power: 1.2 }, ambient: '#c3c8d4', fill: 0.5 }), 240)
})
mosaic(played, 240, 240, 6, 1, 'instruments.png', true)

// Handling sampler: six moments of each job, one job to a row
const jobs = [['shop', { face: 'feminine', cut: 'bob', hair: 'auburn', skin: 'fair' }], ['plug', { face: 'masculine', cut: 'swept', hair: 'black', skin: 'tan' }], ['sledgehammer', { species: 'dwarf', beard: 'full' }], ['sword', { face: 'feminine', cut: 'ponytail', hair: 'black', skin: 'brown' }], ['bat', { species: 'goblin' }]]
const handled = jobs.flatMap(([job, look]) => {
  const who = person({ top: 'garment_tshirt', sleeves: 'short', legs: 'denim', ...look }), foe = person({ species: 'orc', top: 'garment_tunic', sleeve: 'linen_natural', legs: 'suede' }), me = handler(who.rig), set = DEMOS[job].set(me, { rig: who.rig, foe, props }), still = set.still ?? [], frames = []
  let met = null
  while (me.busy && frames.length < 2400) {
    const { stance, events } = me.step(1 / 60)
    met ??= events.some(e => e.kind === 'hit') ? frames.length : null
    frames.push({ stance, things: new Map([...me.things].map(([id, { at, axes }]) => [id, { id, at, axes }])) })
  }
  const names = [...new Set([...me.things.keys(), ...still.map(s => s.prop)])], skins = Object.fromEntries(names.map(name => [name, build(partsOf(name, props), fits)])), body = build(who.parts, fits), theirs = set.foe ? posed(build(foe.parts, fits), foe.rig, { stance: {} }) : []
  const art = loadArt(join(ROOT, 'src'), { textures: [...new Set([...needed(who.parts, who.rig), ...(set.foe ? needed(foe.parts, foe.rig) : []), ...names.flatMap(name => needed(partsOf(name, props)))])], sprites: [] })
  const moments = met === null ? [0.08, 0.25, 0.42, 0.58, 0.75, 0.92].map(t => Math.floor(t * frames.length)) : [-45, -24, -10, 0, 14, 34].map(n => Math.max(0, met + n)), tall = measure(who.rig).tall, mid = (set.foe ? 1.1 : 0.95) * tall, far = (set.foe ? 5.6 : 4.2) * tall, ahead = set.foe ? set.foe.at[2] / 2 : 0.35
  return moments.map(n => color(stage([...gathered(posed(body, who.rig, { stance: frames[n].stance }), { where: me.where, things: frames[n].things }, still, name => skins[name]), ...(set.foe ? standing(theirs, set.foe) : [])], art, { width: 240, height: 240, fov: 28, eye: [-0.8 * far, mid + 0.18 * far, ahead + 0.6 * far], look: [0, mid, ahead], sky: { zenith: '#7c8296', horizon: '#c3c8d4' }, key: { from: [-0.9, 1, 0.5], color: '#fdf5d9', power: 1.2 }, ambient: '#c3c8d4', fill: 0.5 }), 240))
})
mosaic(handled, 240, 240, 6, 1, 'handling.png', true)

// Wiring sampler: a cabinet from both sides, the same after its switch is torn out, and a lead on the floor
const torn = w => {
  w.take('switch')
  w.move('switch', [-0.75, 0, 0.25], { force: 3000 })
}
const wiredUp = [['network_room', [-0.75, 1.2, 0.35], [-1.2, 0.72, -1.2]], ['network_room', [-1.65, 1.45, -2.2], [-1.25, 0.75, -1.3]], ['network_room', [0.1, 1.3, 1.5], [-1, 0.5, -0.8], torn], ['music_room', [0.5, 1.1, 0.2], [2.6, 0.5, -2.2]]].map(([name, eye, look, change]) => {
  const place = places[name], at = scene(place, props, fits), art = loadArt(join(ROOT, 'src'), { textures: neededBy(place, props), sprites: [] })
  at(1, eye)
  change?.(at.wiring)
  return color(stage(at(1, eye), art, { ...place, eye, look, seconds: 1, width: 480, height: 340 }), 480)
})
mosaic(wiredUp, 480, 340, 2, 1, 'wiring.png', true)
