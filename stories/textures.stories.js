// Every world texture, repeated so the seams and the rhythm can be judged
import { el } from './lib/render.js'
import { animate, readImage } from './lib/pixels.js'
import * as styles from './lib/styles.js'
import { shade } from '../scripts/lib/material.js'
import surfaces from '../src/textures/surfaces.json'

const files = import.meta.glob('../src/textures/*/*.png', { query: '?url', import: 'default', eager: true })
const MAPS = ['height', 'roughness', 'emissive', 'alpha', 'metalness']
const groups = new Map()
for (const [path, url] of Object.entries(files)) {
  const [, group, name] = /\/textures\/([^/]+)\/([^/]+)\.png$/.exec(path)
  if (MAPS.some(map => name.endsWith(`_${map}`))) continue
  if (!groups.has(group)) groups.set(group, [])
  groups.get(group).push({ name, url, maps: Object.fromEntries(MAPS.map(map => [map, files[path.replace('.png', `_${map}.png`)]]).filter(([, source]) => source)) })
}

export default {
  title: 'Release/Textures',
  args: { group: 'all', scale: 2, repeat: 2 },
  argTypes: {
    group: { control: { type: 'select' }, options: ['all', ...groups.keys()] },
    scale: { control: { type: 'radio' }, options: [1, 2, 4] },
    repeat: { control: { type: 'radio' }, options: [1, 2, 4] },
  },
}

export const Tiles = ({ group, scale, repeat }) => {
  const wrap = el('div')
  for (const [name, list] of groups) {
    if (group !== 'all' && group !== name) continue
    const grid = el('div', styles.grid)
    for (const { name: id, url } of list) {
      const card = el('div', styles.card), side = `${64 * scale * repeat}px`
      card.append(el('div', { width: side, height: side, backgroundImage: `url(${url})`, backgroundSize: `${64 * scale}px`, imageRendering: 'pixelated' }), el('code', null, id))
      grid.append(card)
    }
    wrap.append(el('h3', { fontFamily: styles.grid.fontFamily }, name), grid)
  }
  return wrap
}

// The colour texture beside its maps
export const Maps = ({ group, scale, repeat }) => {
  const wrap = el('div', styles.grid)
  for (const [name, list] of groups) {
    if (group !== 'all' && group !== name) continue
    for (const { name: id, url, maps } of list) {
      const card = el('div', styles.card), row = el('div', styles.pair), side = `${64 * scale * repeat}px`
      for (const [map, source] of Object.entries({ color: url, ...maps })) {
        const tile = el('div', { width: side, height: side, backgroundImage: `url(${source})`, backgroundSize: `${64 * scale}px`, imageRendering: 'pixelated' })
        tile.title = map
        row.append(tile)
      }
      card.append(row, el('code', null, id))
      wrap.append(card)
    }
  }
  return wrap
}
Maps.args = { group: 'stone', scale: 2, repeat: 1 }

// All the maps together on a tilted slab, with a lamp that can circle it
export const Lit = ({ group, scale, pitch, light, sun, sky, orbit }) => {
  const wrap = el('div', styles.grid), slabs = [], size = 128
  const draw = ({ ctx, maps, surface }, turn) => {
    ctx.putImageData(new ImageData(shade(maps, surface, { width: size, height: size, pitch, light: turn, sun, sky }), size, size), 0, 0)
  }
  for (const [name, list] of groups) {
    if (group !== 'all' && group !== name) continue
    for (const { name: id, url, maps } of list) {
      const card = el('div', styles.card), canvas = el('canvas', { ...styles.pixel, width: `${size * scale}px`, height: `${size * scale}px` })
      canvas.width = size
      canvas.height = size
      card.append(canvas, el('code', null, id))
      wrap.append(card)
      Promise.all([['color', url], ...Object.entries(maps)].map(async ([map, source]) => [map, await readImage(source, map === 'color' || map === 'emissive' ? 3 : 1)])).then(read => {
        const slab = { ctx: canvas.getContext('2d'), maps: Object.fromEntries(read), surface: surfaces[id] }
        draw(slab, light)
        slabs.push(slab)
      })
    }
  }
  if (orbit) {
    // One slab a frame keeps the page responsive
    let next = 0
    animate(wrap, now => { if (slabs.length) draw(slabs[next++ % slabs.length], light + now * 33) })
  }
  return wrap
}
Lit.args = { group: 'stone', scale: 2, pitch: 40, light: 135, sun: 2, sky: 0.42, orbit: true }
Lit.argTypes = {
  repeat: { table: { disable: true } },
  pitch: { control: { type: 'range', min: 0, max: 70, step: 1 } },
  light: { control: { type: 'range', min: 0, max: 360, step: 1 } },
  sun: { control: { type: 'range', min: 0, max: 4, step: 0.1 } },
  sky: { control: { type: 'range', min: 0, max: 1, step: 0.02 } },
}
