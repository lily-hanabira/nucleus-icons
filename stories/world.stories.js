// A walk through the regions: textures, sprites and atmospheres together in a software 3D view
import { needs, view } from '../scripts/lib/world.js'
import atmospheres from '../src/atmospheres.json'
import surfaces from '../src/textures/surfaces.json'
import { el } from './lib/render.js'
import { animate, readImage } from './lib/pixels.js'
import * as styles from './lib/styles.js'

// Loaded when a story asks for them, as there are thousands
const textureFiles = import.meta.glob('../src/textures/*/*.png', { query: '?url', import: 'default' })
const spriteFiles = import.meta.glob('../src/sprites/*/*.png', { query: '?url', import: 'default' })
const spriteLists = import.meta.glob('../src/sprites/*/sprites.json', { import: 'default', eager: true })
const byName = files => Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.png', ''), url]))
const textureUrls = byName(textureFiles), spriteUrls = byName(spriteFiles), sprites = Object.assign({}, ...Object.values(spriteLists))

async function load(region) {
  const wanted = needs(atmospheres, region)
  const textures = await Promise.all(wanted.textures.map(async name => {
    const map = async (end, count) => readImage(await textureUrls[name + end](), count)
    const [color, height, roughness, emissive] = await Promise.all([map('', 3), map('_height', 1), map('_roughness', 1), map('_emissive', 3)])
    return [name, { maps: { color, height, roughness, emissive }, surface: surfaces[name] }]
  }))
  const loaded = await Promise.all(wanted.sprites.map(async name => [name, { ...sprites[name], data: await readImage(await spriteUrls[name]()) }]))
  return { textures: Object.fromEntries(textures), sprites: Object.fromEntries(loaded) }
}

export default {
  title: 'Release/World',
  args: { region: 'meadow', time: 'day', weather: 'usual', yaw: 0, scale: 2, play: true },
  argTypes: {
    region: { control: { type: 'select' }, options: Object.keys(atmospheres.regions) },
    time: { control: { type: 'radio' }, options: Object.keys(atmospheres.times) },
    weather: { control: { type: 'select' }, options: ['usual', ...Object.keys(atmospheres.weather)] },
    yaw: { control: { type: 'range', min: -40, max: 40, step: 1 } },
    scale: { control: { type: 'radio' }, options: [1, 2, 3] },
  },
}

export const World = ({ region, time, weather, yaw, scale, play }) => {
  const canvas = el('canvas', { ...styles.pixel, width: `${320 * scale}px`, height: `${200 * scale}px` })
  canvas.width = 320
  canvas.height = 200
  const options = { region, time, weather: weather === 'usual' ? undefined : weather, yaw: (yaw * Math.PI) / 180 }
  load(region).then(art => {
    const ctx = canvas.getContext('2d'), draw = seconds => ctx.putImageData(new ImageData(view(atmospheres, art, { ...options, seconds }), 320, 200), 0, 0)
    if (play) animate(canvas, draw)
    else draw(0)
  })
  return canvas
}
