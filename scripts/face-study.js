// node scripts/face-study.js portraits.png
// Same camera, light and stance for every comparison. Rows are identities.
import { readFileSync, writeFileSync } from 'node:fs'
import { dress } from './lib/equipment.js'
import { bonesAt, moodAt, posed } from './lib/rig.js'
import { needed } from './lib/mesh.js'
import { stage } from './lib/stage.js'
import { loadArt } from './lib/sheet.js'
import { encodeRgbPng } from './lib/png.js'

const fits = Object.fromEntries(Object.entries(JSON.parse(readFileSync('src/textures/surfaces.json'))).map(([k, v]) => [k, v.fit]))
const kin = process.argv.includes('--kin')
const movement = process.argv.includes('--movement')
const skinStudy = movement || process.argv.includes('--skin')
const subjects = skinStudy ? (movement ? ['fair','tan'] : ['fair', 'tan', 'umber']).map(skin => ({
  face: 'feminine', cut: 'bald', hair: 'brown', skin,
})) : kin ? [
  { species: 'elf', face: 'feminine' },
  { species: 'orc', face: 'masculine' },
  { species: 'ogre', face: 'even' },
] : [
  { face: 'feminine', hair: 'auburn' },
  { face: 'masculine', hair: 'brown', nose: 'broad', brows: 'heavy' },
  { face: 'feminine_sharp', hair: 'grey', nose: 'long', lifeStage: 'older' },
]
const expressions = process.argv.includes('--expressions')
const views = movement ? [
  [10, {}], [10, { puff: 1 }], [10, { puff: -1, purse: 0.6 }], [10, { jaw: 0.42, wide: -0.8, purse: 0.85 }],
  [10, { jawSide: 0.94, jaw: 0.7 }], [10, { snarl: 0.9, squint: 0.32, bare: 0.4, frown: 0.7 }],
  [10, { smile: 0.94, squint: 0.2, bare: 0.58, jaw: 0.28 }],
] : skinStudy ? [[0, {}], [38, {}], [90, {}]] : expressions ? [
  [15, {}], [15, { smile: 0.8, skew: 0.14, eyes: [-8, 0] }],
  [15, { brow: 0.55, frown: 0.48, jaw: 0.32, wide: -0.75, eyes: [9, 0] }],
  [15, { lid: 1 }],
] : [[0, {}], [42, {}], [90, {}], [15, { smile: 0.95, wide: 0.35, bare: 0.5, jaw: kin ? 0.6 : 0.09 }]]
const size = movement ? 300 : skinStudy ? 448 : 400, width = size * views.length
const pixels = Buffer.alloc(width * size * subjects.length * 3)
for (const [row, subject] of subjects.entries()) {
  const { triangles, rig } = dress({ heightCm: 178, top: 'cotton_teal', ...subject }, {}, fits)
  const pose = moodAt(rig, { move: 'stand', blink: false })
  const head = bonesAt(rig, pose.stance).head.at
  const look = [0, head[1] + 0.11, head[2] + 0.005]
  const art = loadArt('src', { textures: [...needed(triangles)], sprites: [] })
  for (const [col, [angle, expression]] of views.entries()) {
    const yaw = angle * Math.PI / 180
    const stance = { ...pose.stance, head: [0, 0, 0], eyes: [0, 0], ...expression }
    const model = posed(triangles, rig, { ...pose, stance }).filter(({ p }) => p.some(v => v[1] > head[1] - 0.18))
    if (!model.length || model.some(({ p }) => !p.flat().every(Number.isFinite))) throw Error('Invalid portrait mesh')
    const cheek = bonesAt(rig, stance).cheek_l.at
    const base = bonesAt(rig, { ...stance, smile: 0, skew: 0 }).cheek_l.at
    const travel = Math.hypot(...cheek.map((v, i) => v - base[i]))
    if (expression.smile && !(travel > 0 && travel < 0.012)) throw Error('Review cheek movement')
    const lights = skinStudy ? [[-0.42, 0.48, 0.91], [-0.86, 0.68, 0.58], [-0.64, 0.26, 0.76]] : [[-0.62, 0.76, 0.78]]
    const frames = lights.map(from => stage(model, art, {
      width: size, height: size, fov: skinStudy ? 16.4 : kin ? 23 : 18.5, eye: [Math.sin(yaw), look[1] + 0.006, look[2] + Math.cos(yaw)], look,
      shadows: 1024, sky: { zenith: '#34445c', horizon: '#6f8294' }, ambient: '#eeefff', fill: 0.45, dither: false,
      key: { from, color: skinStudy ? '#fffaf6' : '#fff3de', power: skinStudy ? 0.89 : 1.12 },
    }))
    for (let j = 0; j < size * size; j++) {
      const offset = ((row * size + Math.floor(j / size)) * width + col * size + j % size) * 3
      for (let c = 0; c < 3; c++) pixels[offset + c] = Math.round(frames.reduce((sum, frame) => sum + frame[j * 4 + c] ** 2.2, 0) ** (1 / 2.2) / frames.length ** (1 / 2.2))
    }
  }
}
writeFileSync(process.argv[2], encodeRgbPng(pixels, width, size * subjects.length))
