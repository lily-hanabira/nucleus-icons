// Plays every animation under src/motion on a canvas at the chosen scale
import { quantize, atlas } from '../scripts/lib/palette.js'
import { el } from './lib/render.js'
import * as styles from './lib/styles.js'

const files = import.meta.glob('../src/motion/*/*.svg', { query: '?raw', import: 'default', eager: true })
const metas = import.meta.glob('../src/motion/*/meta.json', { import: 'default', eager: true })

const animations = Object.entries(metas).map(([path, meta]) => {
  const name = /\/motion\/([^/]+)\//.exec(path)[1]
  const frames = Object.entries(files)
    .filter(([p]) => p.includes(`/motion/${name}/`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, svg]) => svg)
  return { name, meta, frames }
})

export default {
  title: 'Release/Motion',
  args: { scale: 4, background: 'dark' },
  argTypes: {
    scale: { control: { type: 'radio' }, options: [1, 2, 4, 8] },
    background: { control: { type: 'radio' }, options: ['light', 'dark', 'checker'] },
  },
}

// Rasterise a frame at native size through the palette, like the build does
const rasterise = (svg, width, height) => new Promise(resolve => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const img = new Image()
  img.onload = () => {
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0, width, height)
    const data = ctx.getImageData(0, 0, width, height)
    const { indices } = quantize(data.data, width, height)
    for (const [i, idx] of indices.entries()) {
      const [r, g, b] = atlas[idx]
      data.data.set([r, g, b, idx === 0 ? 0 : 255], i * 4)
    }
    ctx.putImageData(data, 0, 0)
    resolve(canvas)
  }
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
})

export const Player = args => {
  const wrap = el('div', { ...styles.grid, flexDirection: 'column', alignItems: 'flex-start' })
  for (const { name, meta, frames } of animations) {
    const card = el('div', { ...styles.card, ...styles.backgrounds[args.background], alignItems: 'flex-start' })
    const canvas = el('canvas', styles.pixel)
    canvas.width = meta.width
    canvas.height = meta.height
    canvas.style.width = `${meta.width * args.scale}px`
    canvas.style.height = `${meta.height * args.scale}px`
    card.append(canvas, el('code', null, `${name} ${meta.width}x${meta.height} ${frames.length} frames ${meta.fps} fps`))
    wrap.append(card)
    Promise.all(frames.map(f => rasterise(f, meta.width, meta.height))).then(rendered => {
      const ctx = canvas.getContext('2d')
      let i = 0
      const tick = () => {
        ctx.clearRect(0, 0, meta.width, meta.height)
        ctx.drawImage(rendered[i], 0, 0)
        i = (i + 1) % rendered.length
        if (canvas.isConnected) setTimeout(tick, 1000 / meta.fps)
      }
      tick()
    })
  }
  return wrap
}
