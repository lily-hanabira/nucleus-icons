// The world kit: props made of simple shapes and textures, and whole places made of props
import { assemble, build, worn } from '../scripts/lib/mesh.js'
import { portrait, stage } from '../scripts/lib/stage.js'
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

// Each texture is read once and shared
const known = new Map()
const texture = name => {
  if (!known.has(name)) {
    const maps = Object.entries(MAPS).map(([map, count]) => [map, textureUrls[map === 'color' ? name : `${name}_${map}`], count]).filter(([, url]) => url)
    known.set(name, Promise.all(maps.map(async ([map, url, count]) => [map, await readImage(await url(), count)])).then(read => ({ maps: Object.fromEntries(read), surface: surfaces[name] })))
  }
  return known.get(name)
}
const gather = async (names, load) => Object.fromEntries(await Promise.all([...new Set(names)].map(async name => [name, await load(name)])))
const sprite = async name => ({ ...spriteInfo[name], data: await readImage(await spriteUrls[name]()) })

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
  for (const [name, { group: own, parts }] of Object.entries(props)) {
    if (group !== 'all' && group !== own) continue
    const card = el('div', styles.card), { canvas, show } = picture(128, 128, scale)
    card.append(canvas, el('code', null, name))
    wrap.append(card)
    gather(worn(parts), texture).then(textures => show(portrait(build(parts, fits), { textures, sprites: {} }, { yaw, pitch })))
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

export const Turntable = ({ prop, scale, pitch, spin }) => {
  const { canvas, show } = picture(160, 160, scale), { parts } = props[prop], triangles = build(parts, fits)
  gather(worn(parts), texture).then(textures => {
    const draw = now => show(portrait(triangles, { textures, sprites: {} }, { width: 160, height: 160, yaw: 32 + now * 40, pitch }))
    if (spin) animate(canvas, draw)
    else draw(0)
  })
  return canvas
}
Turntable.args = { prop: 'armchair', scale: 3, pitch: 18, spin: true }
Turntable.argTypes = {
  prop: { control: { type: 'select' }, options: Object.keys(props) },
  scale: { control: { type: 'radio' }, options: [1, 2, 3, 4] },
  pitch: { control: { type: 'range', min: -20, max: 80, step: 2 } },
}

export const Places = ({ place, scale, yaw, step, play }) => {
  const { canvas, show } = picture(320, 200, scale), scene = places[place], triangles = assemble(scene, props, fits)
  // Turn the view on the spot and walk along it
  const { eye, look } = scene, a = (-yaw * Math.PI) / 180, dx = look[0] - eye[0], dz = look[2] - eye[2], far = Math.hypot(dx, dz)
  const tx = dx * Math.cos(a) + dz * Math.sin(a), tz = dz * Math.cos(a) - dx * Math.sin(a), walk = [(tx / far) * step, 0, (tz / far) * step]
  const view = { ...scene, eye: eye.map((v, i) => v + walk[i]), look: [eye[0] + tx + walk[0], look[1], eye[2] + tz + walk[2]] }
  Promise.all([gather([...worn(scene.parts), ...scene.props.flatMap(p => worn(props[p.prop].parts))], texture), gather(scene.sprites.map(s => s.sprite), sprite)]).then(([textures, sprites]) => {
    const draw = seconds => show(stage(triangles, { textures, sprites }, { ...view, seconds }))
    if (play) animate(canvas, draw)
    else draw(0)
  })
  return canvas
}
Places.args = { place: 'tavern', scale: 3, yaw: 0, step: 0, play: false }
Places.argTypes = {
  place: { control: { type: 'select' }, options: Object.keys(places) },
  scale: { control: { type: 'radio' }, options: [1, 2, 3] },
  yaw: { control: { type: 'range', min: -180, max: 180, step: 5 } },
  step: { control: { type: 'range', min: -2, max: 6, step: 0.25 } },
}
