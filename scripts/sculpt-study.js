// node scripts/sculpt-study.js output.png [build ...]
// Front and profile at the same distance. No per-figure camera fitting.
import { readFileSync, writeFileSync } from 'node:fs'
import { dress } from './lib/equipment.js'
import { moodAt, posed } from './lib/rig.js'
import { build, needed } from './lib/mesh.js'
import { box } from './lib/shapes.js'
import { stage } from './lib/stage.js'
import { loadArt } from './lib/sheet.js'
import { encodeRgbPng } from './lib/png.js'
const surfaces = JSON.parse(readFileSync('src/textures/surfaces.json'))
const fits = Object.fromEntries(Object.entries(surfaces).map(([k, v]) => [k, v.fit]))
const cases = process.argv.slice(3).length ? process.argv.slice(3).map(build => [build, 'feminine']) :
  ['average', 'chunky'].flatMap(build => ['feminine', 'masculine'].map(face => [build, face]))
const w = 248, h = 530, width = w * cases.length, pixels = Buffer.alloc(width * h * 6)
const floor = build([box('concrete', [24, 0.1, 24], [0, -0.104, 0], { repeat: [4, 4] })], fits)
for (const [i, [build, face]] of cases.entries()) {
  const { triangles, rig } = dress({ heightCm: 178, build, face, feet: 'skin_fair', hair: 'auburn',
    sleeves: 'short', top: 'cotton_teal' }, {}, fits)
  const model = posed(triangles, rig, moodAt(rig, { move: 'stand', blink: false }))
  const all = [...model, ...floor]
  const art = loadArt('src', { textures: [...needed(all)], sprites: [] })
  for (const [row, yaw] of [0, -1.571].entries()) {
    const frame = stage(all, art, {
      width: w, height: h, fov: 6.9, eye: [Math.sin(yaw) * 8.15, 1.18, Math.cos(yaw) * 8.15], look: [0, 0.9, 0],
      shadows: 512, sky: { zenith: '#34445a', horizon: '#a5b7c5' }, ambient: '#ecedff', fill: 0.6,
      key: { from: [-0.65, 1, 0.75], color: '#fff3de', power: 1.32 }, dither: false,
    })
    for (let j = 0; j < w * h; j++) {
      const offset = ((row * h + Math.floor(j / w)) * width + i * w + j % w) * 3
      for (let c = 0; c < 3; c++) pixels[offset + c] = frame[j * 4 + c]
    }
  }
}
writeFileSync(process.argv[2], encodeRgbPng(pixels, width, h * 2))
