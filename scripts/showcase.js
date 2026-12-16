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
import { assemble, build, worn } from './lib/mesh.js'
import { portrait, stage } from './lib/stage.js'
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
const textures = listTextures(TEXTURES)
const swatches = textures.map(({ path }) => {
  const { data } = readIndexed(path)
  return (x, y) => data[(y % 64) * 64 + (x % 64)]
})
mosaic(swatches, 128, 128, 16, 1, 'textures.png')

// Material sampler: colour, height, roughness and emissive, then the four of them lit. Two textures to a row
const surfaces = JSON.parse(readFileSync(join(TEXTURES, 'surfaces.json'), 'utf8'))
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
const models = Object.values(props).map(({ parts }) => {
  const art = loadArt(join(ROOT, 'src'), { textures: worn(parts), sprites: [] })
  return color(portrait(build(parts, fits), art, { sky: { zenith: '#7c8296', horizon: '#c3c8d4' } }), 128)
})
mosaic(models, 128, 128, 12, 1, 'props.png', true)
const rooms = Object.values(places).map(place => {
  const art = loadArt(join(ROOT, 'src'), { textures: [...new Set([...worn(place.parts), ...place.props.flatMap(({ prop }) => worn(props[prop].parts))])], sprites: [...new Set(place.sprites.map(s => s.sprite))] })
  return color(stage(assemble(place, props, fits), art, { ...place, width: 480, height: 300, seconds: 1 }), 480)
})
mosaic(rooms, 480, 300, 2, 1, 'places.png', true)
