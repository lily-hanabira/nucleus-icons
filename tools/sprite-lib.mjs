// Sprite helpers shared by the particle and nature painters. A sprite is a row of frames with palette colours and
// an alpha channel of 16 steps, so it converts to a 4 bit alpha texture without loss.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { range, mod, clamp, random, bayer, dither, noise } from './pixels.mjs'
import { encodeRgbaPng } from '../scripts/lib/png.js'

export const N = 64
export const TAU = Math.PI * 2
export const soft = d => {
  const t = clamp(1 - d, 0, 1)
  return t * t * (3 - 2 * t)
}
// Repeating noise sampled at any point, periodic over n pixels
export const field = (seed, cells = 4, octaves = 3, n = N) => {
  const f = noise(n, seed, cells, octaves)
  return (x, y) => f(mod(x, n), mod(y, n))
}
// Steps of 1/15, dithered so wide glows do not band
const step = (a, x, y) => {
  const v = clamp(a, 0, 1) * 15, low = Math.floor(v)
  return Math.min(15, low + (v - low > (bayer[mod(y, 4)][mod(x, 4)] + 0.5) / 16 ? 1 : 0))
}

const groups = {}
let group = null
export const section = name => { group = groups[name] = {} }

// blend: add for light, alpha for anything soft, cutout for hard edges that can write depth
// anchor: center, bottom for things that stand on the ground, tile for both axes, horizon for a strip that wraps sideways
// fps 0 with more than one frame means the frames are variants to pick from
const define = (name, { frames = 1, fps = 0, loop = true, blend = 'alpha', anchor = 'center', width = N, height = N, scroll } = {}, fill) => {
  const px = Array(width * frames * height).fill(null)
  for (const f of range(0, frames)) {
    const set = (x, y, c, a = 1) => {
      const i = anchor === 'tile' || anchor === 'horizon' ? mod(x, width) : x, j = anchor === 'tile' ? mod(y, height) : y
      if (i < 0 || j < 0 || i >= width || j >= height) return
      const level = step(a, i, j)
      if (level) px[j * width * frames + f * width + i] = [c, level]
    }
    fill(set, f, f / frames)
  }
  const info = { width, height, frames, fps, loop: fps > 0 && loop, blend, anchor }
  if (scroll) info.scroll = scroll
  group[name] = { px, info }
}

// Paint by function. at gets the offset from the centre from -1 to 1, the time, and the pixel and frame.
// It returns [ramp, light, alpha], or nothing for a clear pixel
export const sprite = (name, info, at) => define(name, info, (set, f, t) => {
  const { width = N, height = N } = info
  for (const y of range(0, height)) for (const x of range(0, width)) {
    const out = at(((x + 0.5) / width) * 2 - 1, ((y + 0.5) / height) * 2 - 1, t, x, y, f)
    if (out && out[2] > 0) set(x, y, dither(out[0], clamp(out[1], 0, 1) * (out[0].length - 1), x, y), out[2])
  }
})

// Draw with a pen: single pixels, limbs and leafy blobs lit from the top left
export const drawn = (name, info, draw) => define(name, info, (set, f, t) => {
  const pen = {
    set,
    limb(x0, y0, x1, y1, w0, w1, ramp) {
      const len = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2)
      for (const k of range(0, len + 1)) {
        const s = k / len, w = w0 + (w1 - w0) * s, cx = x0 + (x1 - x0) * s, cy = y0 + (y1 - y0) * s
        for (const i of range(0, Math.max(1, Math.round(w)))) {
          const x = Math.round(cx - w / 2 + i), y = Math.round(cy)
          set(x, y, dither(ramp, (1 - (i + 0.5) / Math.max(1, w)) * (ramp.length - 1), x, y))
        }
      }
    },
    blob(cx, cy, rx, ry, ramp, { seed = 1, ragged = 0.35, clump = 0.5, light = 0.55, cells = 9 } = {}) {
      const n = field(seed, cells, 3)
      for (const y of range(Math.floor(cy - ry * 1.4), Math.ceil(cy + ry * 1.4))) for (const x of range(Math.floor(cx - rx * 1.4), Math.ceil(cx + rx * 1.4))) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = Math.hypot(u, v) + (n(x, y) - 0.5) * ragged * 2
        if (d >= 1) continue
        const lit = light - (u * 0.5 + v) * 0.3 + (n(x + 1, y + 1) - n(x - 1, y - 1)) * clump * 3 - (d > 0.82 && v > 0 ? 0.2 : 0)
        set(x, y, dither(ramp, clamp(lit, 0, 1) * (ramp.length - 1), x, y))
      }
    },
  }
  draw(pen, random(f * 97 + 5), t, f)
})

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))

export function writeSprites() {
  const out = new URL('../src/sprites/', import.meta.url)
  for (const [name, sprites] of Object.entries(groups)) {
    const dir = new URL(`${name}/`, out)
    rmSync(dir, { recursive: true, force: true })
    mkdirSync(dir, { recursive: true })
    for (const [id, { px, info }] of Object.entries(sprites)) {
      const width = info.width * info.frames, data = new Uint8Array(px.length * 4)
      // Clear pixels take the colour of their nearest neighbour, so a filtered edge does not pick up a fringe
      const color = px.map(p => p?.[0])
      let edge = px.flatMap((p, i) => (p ? [i] : []))
      if (!edge.length) throw new Error(`${id} is empty`)
      while (edge.length) {
        const next = []
        for (const i of edge) {
          const x = i % width, y = Math.floor(i / width), cell = Math.floor(x / info.width)
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const u = x + dx, v = y + dy, j = v * width + u
            if (u < 0 || v < 0 || u >= width || v >= info.height || Math.floor(u / info.width) !== cell || color[j]) continue
            color[j] = color[i]
            next.push(j)
          }
        }
        edge = next
      }
      for (const [i, p] of px.entries()) data.set([...rgb(color[i] ?? '#ffffff'), p ? p[1] * 17 : 0], i * 4)
      writeFileSync(new URL(`${id}.png`, dir), encodeRgbaPng(data, width, info.height))
    }
    const lines = Object.entries(sprites).map(([id, { info }]) => `  ${JSON.stringify(id)}: ${JSON.stringify(info)}`)
    writeFileSync(new URL('sprites.json', dir), `{\n${lines.join(',\n')}\n}\n`)
    console.log(`${name}: ${Object.keys(sprites).length} sprites`)
  }
}
