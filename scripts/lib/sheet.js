// Reads PNG sheets from disk as palette indices, for the node scripts.
// resvg does the decoding, so a PNG saved by any editor will do
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import { quantize } from './palette.js'
import { decodeRgbaPng } from './png.js'

// Decode to RGBA bytes
export function readPixels(path) {
  const png = readFileSync(path)
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20)
  const href = `data:image/png;base64,${png.toString('base64')}`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}"><image width="${width}" height="${height}" image-rendering="optimizeSpeed" xlink:href="${href}"/></svg>`
  return { width, height, pixels: new Resvg(svg, { font: { loadSystemFonts: false } }).render().pixels }
}

export function readIndexed(path) {
  const { width, height, pixels } = readPixels(path)
  const { indices, snapped } = quantize(pixels, width, height)
  return { width, height, data: indices, snapped }
}

// Keep some of the channels: 1 for a grey map, 3 for a colour one
export function readChannels(path, count) {
  const { width, height, pixels } = readPixels(path)
  return { width, height, data: Uint8Array.from({ length: width * height * count }, (_, i) => pixels[Math.floor(i / count) * 4 + (i % count)]) }
}

// Every texture under src/textures. The files ending in a map name belong to the texture they are named after
// alpha only exists for textures one can see through, metalness for those that are partly metal
export const MAPS = ['height', 'roughness', 'emissive']
export const EXTRA_MAPS = ['alpha', 'metalness']
export const isMap = file => [...MAPS, ...EXTRA_MAPS].some(map => file.endsWith(`_${map}.png`))
export function listTextures(dir) {
  const folders = readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort()
  return folders.flatMap(group => readdirSync(join(dir, group)).filter(file => !isMap(file)).sort().map(file => ({ group, file, path: join(dir, group, file) })))
}
export function loadMaterial(path) {
  const map = (name, count) => readChannels(path.replace('.png', `_${name}.png`), count).data
  const extra = EXTRA_MAPS.filter(name => existsSync(path.replace('.png', `_${name}.png`)))
  return { color: readChannels(path, 3).data, height: map('height', 1), roughness: map('roughness', 1), emissive: map('emissive', 3), ...Object.fromEntries(extra.map(name => [name, map(name, 1)])) }
}

export function loadScene(dir) {
  const scene = JSON.parse(readFileSync(join(dir, 'scene.json'), 'utf8'))
  const sheets = Object.fromEntries(scene.layers.map(({ name }) => [name, readIndexed(join(dir, `${name}.png`))]))
  return { scene, sheets }
}

// Every sprite under src/sprites as [name, { group, path, ...its entry in sprites.json }]
export function listSprites(dir) {
  const folders = readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort()
  return folders.flatMap(group => Object.entries(JSON.parse(readFileSync(join(dir, group, 'sprites.json'), 'utf8'))).map(([name, info]) => [name, { group, path: join(dir, group, `${name}.png`), ...info }]))
}
export const loadSprite = info => ({ ...info, data: decodeRgbaPng(readFileSync(info.path)).data })

// Textures and sprites by name, for world.js
export function loadArt(src, { textures, sprites }) {
  const files = listTextures(join(src, 'textures')), surfaces = JSON.parse(readFileSync(join(src, 'textures', 'surfaces.json'), 'utf8')), known = new Map(listSprites(join(src, 'sprites')))
  const load = name => {
    const { path } = files.find(t => t.file === `${name}.png`), surface = surfaces[name]
    return { maps: surface.fit === 'cube' ? { color: readChannels(path, 3).data } : loadMaterial(path), surface }
  }
  return {
    textures: Object.fromEntries([...new Set(textures.flatMap(name => name.split('@')))].map(name => [name, load(name)])),
    sprites: Object.fromEntries(sprites.map(name => [name, loadSprite(known.get(name))])),
  }
}
