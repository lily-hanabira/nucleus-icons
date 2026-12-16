// Skies seen from the ground, as cubes like those of space. They are painted in light of any shade, and the dither mixes it
// from the palette. The sun or moon always stands to the right, toward +x, so that a place can turn it to suit its own light
import { ramps } from '../lib.mjs'
import { clamp, mix } from '../pixels.mjs'
import { section, sky } from '../texture-lib.mjs'
import { BAYER, dot, layered, onBall, ridged, smooth, warped } from './noise.mjs'

const RGB = [0, 1, 2], light = hex => RGB.map(i => (parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255) ** 2.2), inks = [{ hex: null, c: [0, 0, 0], tone: 0 }, ...[...new Set(Object.values(ramps).flat())].map(hex => ({ hex, c: light(hex), tone: dot(light(hex), [0.3, 0.6, 0.1]) }))]
const blend = (a, b, t) => RGB.map(i => mix(a[i], b[i], t)), over = (a, b, t) => RGB.map(i => a[i] + b[i] * t)

// The sixteen colours that come closest to a shade when seen together, dark to light. Those far from it count against it, as
// they would look like grit
const mixes = new Map()
const recipe = want => {
  const key = want.map(v => Math.round(clamp(v, 0, 1) ** 0.5 * 63)).join()
  if (mixes.has(key)) return mixes.get(key)
  const goal = key.split(',').map(v => (v / 63) ** 2), sum = [0, 0, 0], list = []
  while (list.length < 16) {
    const n = list.length + 1, cost = ({ c }) => RGB.reduce((s, i) => s + ((sum[i] + c[i]) / n - goal[i]) ** 2 + (c[i] - goal[i]) ** 2 * 0.06, 0), best = inks.reduce((a, b) => (cost(b) < cost(a) ? b : a))
    list.push(best)
    for (const i of RGB) sum[i] += best.c[i]
  }
  mixes.set(key, list.sort((a, b) => a.tone - b.tone).map(({ hex }) => hex))
  return mixes.get(key)
}

section('skybox')
const puffs = warped(layered(16101, 1.1, 6), 16110, 1.3, 0.5), sheet = warped(layered(16120, 0.8, 5), 16130, 0.9, 0.7), streaks = warped(ridged(16140, 1.2, 5), 16150, 0.7, 0.9), bank = warped(layered(16160, 2.6, 6), 16170, 3, 0.22), folds = layered(16180, 1.6, 4), rays = layered(16190, 9, 3)

// top, middle and low are the colours from overhead to the horizon, and ground is below it. sun is { at: its height in
// degrees, size, colour, glow: how far it lights the air }. clouds are { cover, size, lit, shade, dark: how deep their
// shadow is, thin }, banks stand round the horizon with a height, and wisps are high streaks of ice
const heaven = (name, { top, middle, low, ground, sun, clouds, banks, wisps, aurora, glow = 1.1, seed = 0 }) => {
  const [c0, c1, c2, c3] = [top, middle, low, ground].map(light), to = sun && onBall(Math.PI / 2, (sun.at * Math.PI) / 180), disc = sun && light(sun.colour), air = sun && light(sun.air ?? sun.colour)
  const lit = clouds && light(clouds.lit), shade = clouds && light(clouds.shade), bright = banks && light(banks.lit), dim = banks && light(banks.shade)
  sky(`skybox_${name}`, 256, { glow }, (d, x, y) => {
    const up = Math.max(0, d[1]), near = sun ? Math.max(0, dot(d, to)) : 0
    let c = up < 0.3 ? blend(c2, c1, smooth(up, -0.1, 0.3)) : blend(c1, c0, smooth(up, 0.3, 1.1))
    if (sun) c = over(c, air, (near ** 5 * 0.16 + near ** 40 * 0.35) * sun.glow)
    if (aurora) {
      const a = Math.atan2(d[0], d[2]), wave = folds([d[0] * 1.5, 3, d[2] * 1.5]), foot = 0.06 + wave * 0.42, h = up - foot, ray = 0.15 + rays([d[0] * 1.6, 0, d[2] * 1.6]) ** 2 * 1.9, show = h > 0 ? Math.exp(-h * 4.2) * smooth(h, 0, 0.04) * ray * smooth(folds([d[0] + 5, 9, d[2]]), 0.2, 0.5) : 0
      c = over(c, blend(light('#5ccb5f'), light('#7d4fc9'), smooth(h + Math.sin(a * 3) * 0.05, 0.12, 0.5)), show * aurora)
    }
    let hidden = 0
    const flat = k => [(d[0] / (up + 0.14)) * k + seed, seed * 0.7, (d[2] / (up + 0.14)) * k]
    if (wisps) {
      const [a, , b] = flat(1), curl = (folds([a * 0.5, seed, b * 0.5]) - 0.5) * 2.4, v = smooth(streaks([a * 0.55 + b * 0.25, seed, b * 1.5 - a * 0.3 + curl]), 0.56, 1.05) * smooth(folds([a * 0.45 + 7, seed, b * 0.45]), 0.3, 0.75) * smooth(up, 0.02, 0.2) * wisps.much
      c = blend(c, light(wisps.lit), v * 0.8)
      hidden = v * 0.4
    }
    if (clouds) {
      const size = clouds.size ?? 1, p = flat(size), field = clouds.thin ? sheet : puffs, v = field(p), thick = smooth(v, 1 - clouds.cover - 0.06, 1 - clouds.cover + (clouds.thin ?? 0.16)), cover = thick * smooth(up, 0, 0.07)
      if (cover > 0.01) {
        // Brighter where there is less cloud on the way to the sun
        const way = to ?? [0.3, 1, 0.2], side = field([p[0] + way[0] * 0.2 * size, p[1], p[2] + way[2] * 0.2 * size]), tone = clamp(0.72 + (v - side) * 3.2 - (v - 1 + clouds.cover) * (clouds.dark ?? 1), 0, 1)
        c = blend(c, over(blend(shade, lit, tone), air ?? lit, near ** 12 * 0.25 * (sun?.glow ?? 0)), cover)
        hidden = Math.max(hidden, cover)
      }
    }
    if (banks) {
      const p = [d[0] * 1.3 + seed, d[1] * 2.4, d[2] * 1.3 + seed], high = banks.high * (0.4 + folds([d[0] * 1.6 + seed, 1, d[2] * 1.6]) * 2.6), v = bank(p) * 0.75 + 0.42 - (d[1] - 0.03) / high, thick = smooth(v, 0.42, 0.52) * smooth(d[1], 0.015, 0.05)
      if (thick > 0.01) {
        const above = bank([p[0] + (to?.[0] ?? 0) * 0.06, p[1] + 0.12, p[2]]), tone = clamp(0.42 + (bank(p) - above) * 2.6 + (d[1] / high) * 0.5, 0, 1)
        c = blend(c, blend(dim, bright, tone), thick * (banks.solid ?? 1))
        hidden = Math.max(hidden, thick)
      }
    }
    if (sun?.size) {
      const far = Math.acos(clamp(dot(d, to), -1, 1)) * 57.3, round = smooth(sun.size - far, -0.3, 0.3)
      if (round > 0) c = blend(c, sun.moon ? blend(disc, light('#8a93a6'), smooth(folds(d.map(v => v * 22)), 0.5, 0.7) * 0.75) : disc, round * (1 - hidden * 0.85))
    }
    // The air is thickest low down, and takes the colour of the horizon
    c = blend(c, c2, Math.exp(-up * 26) * 0.75)
    if (d[1] < 0) c = blend(c2, c3, smooth(-d[1], 0, 0.22))
    return recipe(c)[BAYER[(y % 4) * 4 + (x % 4)]]
  })
}

const day = { top: '#1f5fb8', middle: '#4d9fe8', low: '#cfe8f8', ground: '#8a9480' }
heaven('summer', { ...day, sun: { at: 52, size: 2.6, colour: '#ffffff', air: '#fdf1c8', glow: 1 }, wisps: { lit: '#ffffff', much: 0.5 }, banks: { lit: '#ffffff', shade: '#a9c4e0', high: 0.16, solid: 0.9 } })
heaven('fair', { ...day, seed: 3.1, sun: { at: 45, size: 2.6, colour: '#ffffff', air: '#fdf1c8', glow: 1 }, clouds: { cover: 0.47, lit: '#ffffff', shade: '#8fa9c9' }, banks: { lit: '#ffffff', shade: '#9ab4d2', high: 0.2, solid: 0.95 } })
heaven('cloudy', { top: '#2f6fb8', middle: '#78aeda', low: '#d3e0ea', ground: '#848c80', seed: 7.4, sun: { at: 45, size: 2.4, colour: '#ffffff', glow: 0.7 }, clouds: { cover: 0.64, lit: '#f4f8fc', shade: '#75879e', dark: 1.3 }, banks: { lit: '#e8eef4', shade: '#8496ac', high: 0.24 } })
heaven('overcast', { top: '#8a95a4', middle: '#a3adba', low: '#ccd3da', ground: '#7c8480', seed: 11.2, clouds: { cover: 0.86, size: 0.9, lit: '#c8d0d8', shade: '#717c8c', thin: 0.5, dark: 0.7 } })
heaven('thunder', { top: '#2a303c', middle: '#454e5c', low: '#8e968e', ground: '#3c423e', seed: 15.7, sun: { at: 24, colour: '#e8e2b0', glow: 0.35 }, clouds: { cover: 0.82, size: 0.8, lit: '#828a94', shade: '#1b2029', dark: 1.1 }, banks: { lit: '#6f7884', shade: '#262c36', high: 0.3 } })
heaven('winter', { top: '#7da4cc', middle: '#b4cee4', low: '#eef4f8', ground: '#dfe6ee', seed: 19.3, sun: { at: 18, size: 2.4, colour: '#ffffff', air: '#fdf1c8', glow: 0.8 }, wisps: { lit: '#ffffff', much: 0.9 } })
heaven('tropical', { top: '#1f6fc8', middle: '#3fb0dc', low: '#c8f0ec', ground: '#3f9aa0', seed: 23.9, sun: { at: 58, size: 2.8, colour: '#ffffff', air: '#fdf5d9', glow: 1.1 }, clouds: { cover: 0.3, size: 1.5, lit: '#ffffff', shade: '#a0c4dc' }, banks: { lit: '#ffffff', shade: '#8fb4d0', high: 0.42 } })
heaven('desert', { top: '#3a7cc0', middle: '#92bcd4', low: '#f0dcae', ground: '#c9a56c', seed: 27.1, sun: { at: 44, size: 2.8, colour: '#ffffff', air: '#fbe08a', glow: 1.2 }, wisps: { lit: '#fdf5d9', much: 0.45 } })
heaven('dawn', { top: '#5d7fc0', middle: '#d3b4d4', low: '#fbdcb8', ground: '#8f8494', seed: 31.6, sun: { at: 9, size: 2.8, colour: '#fff6d8', air: '#f9c890', glow: 1.1 }, wisps: { lit: '#fbd0cc', much: 0.9 }, banks: { lit: '#f8d0c0', shade: '#a791b8', high: 0.11, solid: 0.8 } })
heaven('sunset', { top: '#34406e', middle: '#c0688a', low: '#f7a048', ground: '#4a3844', seed: 35.2, sun: { at: 5, size: 3, colour: '#fdf1c8', air: '#f2862a', glow: 1.3 }, clouds: { cover: 0.5, size: 0.8, lit: '#f08a5c', shade: '#5a3c66', thin: 0.3, dark: 0.8 }, wisps: { lit: '#f9a878', much: 0.8 } })
heaven('dusk', { top: '#0f1830', middle: '#33437c', low: '#d08868', ground: '#1c2230', seed: 39.8, sun: { at: -5, colour: '#f2a060', glow: 0.8 }, wisps: { lit: '#8a6494', much: 0.8 }, banks: { lit: '#5c5684', shade: '#262c4c', high: 0.1, solid: 0.9 } })
heaven('night', { top: '#070e22', middle: '#0e1c3c', low: '#1a2c50', ground: '#080b12', seed: 43.3, glow: 1 })
heaven('moonlit', { top: '#070c1c', middle: '#101c3a', low: '#2c416a', ground: '#0c111c', seed: 47.9, glow: 1.1, sun: { at: 34, size: 3, colour: '#f4f8fc', air: '#6c86b8', glow: 0.7, moon: true }, clouds: { cover: 0.45, lit: '#7486a8', shade: '#141d34', thin: 0.24 } })
heaven('night_cloudy', { top: '#0b101c', middle: '#141c2e', low: '#2a3346', ground: '#0b0e16', seed: 51.5, glow: 1, clouds: { cover: 0.74, lit: '#323e58', shade: '#0a0e18', thin: 0.3 } })
heaven('aurora', { top: '#070e22', middle: '#0c1c38', low: '#183450', ground: '#0a1018', seed: 55.1, glow: 1.1, aurora: 1.1 })
heaven('city_night', { top: '#0a0e1c', middle: '#1c2036', low: '#8a5a44', ground: '#1a1a22', seed: 59.4, glow: 1, clouds: { cover: 0.56, lit: '#7a5450', shade: '#1a1e30', thin: 0.3 } })
heaven('toxic', { top: '#2c4a34', middle: '#7c9444', low: '#dcd47c', ground: '#4c5430', seed: 63.2, sun: { at: 30, size: 4, colour: '#fdf5c0', air: '#d8e070', glow: 0.9 }, clouds: { cover: 0.6, lit: '#b8c468', shade: '#3c5030', thin: 0.3 } })
heaven('alien', { top: '#2a1a50', middle: '#8a4fa8', low: '#f0a8c0', ground: '#4a3058', seed: 67.7, sun: { at: 26, size: 6, colour: '#d8f4f4', air: '#80d8d8', glow: 0.9 }, clouds: { cover: 0.4, size: 0.8, lit: '#f4c0dc', shade: '#6a3c8c' }, wisps: { lit: '#90d8d8', much: 0.6 } })
heaven('ash', { top: '#2a2426', middle: '#5c4038', low: '#c86030', ground: '#2c2220', seed: 71.3, sun: { at: 14, size: 3, colour: '#f8b070', air: '#d85828', glow: 0.8 }, clouds: { cover: 0.76, lit: '#7c5a4c', shade: '#1c181a', dark: 1 } })
