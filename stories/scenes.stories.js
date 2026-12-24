// Plays the layered scenes at real screen sizes with the reference compositor
import { atlas } from '../scripts/lib/palette.js'
import { SIZE, fit, compose, phaseMix } from '../scripts/lib/scene.js'
import { el } from './lib/render.js'
import * as styles from './lib/styles.js'

const files = import.meta.glob('../src/scenes/*/*.png', { query: '?url', import: 'default', eager: true })
const metas = import.meta.glob('../src/scenes/*/scene.json', { import: 'default', eager: true })
const scenes = Object.fromEntries(Object.entries(metas).map(([path, scene]) => [/\/scenes\/([^/]+)\//.exec(path)[1], scene]))

const indexOf = new Map(atlas.slice(1).map(([r, g, b], i) => [r << 16 | g << 8 | b, i + 1]))
async function loadSheet(url) {
  const img = new Image()
  img.src = url
  await img.decode()
  const canvas = el('canvas')
  canvas.width = img.width
  canvas.height = img.height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0)
  const { data } = ctx.getImageData(0, 0, img.width, img.height)
  const indices = new Uint8Array(img.width * img.height)
  for (const i of indices.keys()) {
    const o = i * 4
    if (data[o + 3]) indices[i] = indexOf.get(data[o] << 16 | data[o + 1] << 8 | data[o + 2]) ?? 0
  }
  return { width: img.width, data: indices }
}
const loaded = {}
const load = name => loaded[name] ??= Promise.all(scenes[name].layers.map(async l => [l.name, await loadSheet(files[`../src/scenes/${name}/${l.name}.png`])])).then(Object.fromEntries)

const clockText = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`

export default {
  title: 'Release/Scenes',
  args: { scene: 'bastion', screen: '1280x720', hour: 18.5, hoursPerSecond: 0, fade: 'blend' },
  argTypes: {
    scene: { control: { type: 'radio' }, options: Object.keys(scenes) },
    screen: { control: { type: 'select' }, options: ['640x480', '800x600', '1024x640', '1024x768', '1280x720', '1366x768', '1920x1080', '1920x1200', '2560x1080', '720x1280'] },
    hour: { control: { type: 'range', min: 0, max: 23.75, step: 0.25 } },
    hoursPerSecond: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    fade: { control: { type: 'radio' }, options: ['blend', 'dither'] },
  },
}

export const Player = args => {
  const scene = scenes[args.scene]
  const [width, height] = args.screen.split('x').map(Number)
  const view = fit(width, height), levels = {}
  const wrap = el('div', { ...styles.grid, flexDirection: 'column' })
  const caption = el('code')
  const screen = el('canvas', { ...styles.pixel, border: '1px solid #b8bec9' })
  screen.width = width
  screen.height = height
  const sliders = el('div', { ...styles.grid, gap: '8px 16px' })
  for (const { name } of scene.layers) {
    const label = el('label', { display: 'flex', alignItems: 'center', gap: '6px' })
    const input = el('input', { width: '80px' })
    Object.assign(input, { type: 'range', min: 0, max: 1, step: 0.05, value: 1 })
    input.oninput = () => { levels[name] = Number(input.value) }
    label.append(input, el('span', null, name))
    sliders.append(label)
  }
  wrap.append(caption, screen, sliders)

  load(args.scene).then(sheets => {
    const art = el('canvas')
    art.width = SIZE
    art.height = SIZE
    const ctx = art.getContext('2d'), out = screen.getContext('2d'), image = ctx.createImageData(SIZE, SIZE)
    const from = new Uint8Array(SIZE * SIZE), to = new Uint8Array(SIZE * SIZE), start = performance.now()
    image.data.fill(255)
    out.imageSmoothingEnabled = false
    const tick = () => {
      const seconds = (performance.now() - start) / 1000
      const hour = (args.hour + seconds * args.hoursPerSecond) % 24
      const t = args.fade === 'blend' ? phaseMix(scene, hour) : 0
      const shared = { hour, seconds, levels, view }
      compose(scene, sheets, { ...shared, mix: args.fade === 'blend' ? 0 : undefined, out: from })
      if (t) compose(scene, sheets, { ...shared, mix: 1, out: to })
      for (const i of from.keys()) {
        const a = atlas[from[i]], b = t ? atlas[to[i]] : a, o = i * 4
        image.data[o] = a[0] + (b[0] - a[0]) * t
        image.data[o + 1] = a[1] + (b[1] - a[1]) * t
        image.data[o + 2] = a[2] + (b[2] - a[2]) * t
      }
      ctx.putImageData(image, 0, 0)
      out.drawImage(art, view.x, view.y, SIZE * view.scale, SIZE * view.scale)
      caption.textContent = `${args.scene} at ${clockText(hour)}, ${width}x${height} screen, ${view.scale}x scale, art offset ${view.x}, ${view.y}`
      if (screen.isConnected) setTimeout(tick, 100)
    }
    tick()
  })
  return wrap
}
