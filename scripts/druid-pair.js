// Run from the repository root with node scripts/druid-pair.js
import { readFileSync, writeFileSync } from 'node:fs'
import { SETS, dress, readyAt } from './lib/equipment.js'
import { posed } from './lib/rig.js'
import { needed } from './lib/mesh.js'
import { stage } from './lib/stage.js'
import { loadArt } from './lib/sheet.js'
import { encodeRgbPng } from './lib/png.js'

const surfaces = JSON.parse(readFileSync('src/textures/surfaces.json'))
const fits = Object.fromEntries(Object.entries(surfaces).map(([id, v]) => [id, v.fit]))
const width = 600, height = 760
const image = Buffer.alloc(width * 2 * height * 3)
function render(set, look, angle, side) {
  const loadout = { ...SETS[set], main: 'staff_' + set }
  const who = dress(look, loadout, fits)
  const pose = readyAt(who, { blink: false, wind: [6, 12] })
  const triangles = posed(who.triangles, who.rig, pose)
  const textures = needed(who.triangles)
  const used = new Set(who.triangles.map(t => t.piece?.split('/')[0]))
  const missing = Object.values(SETS[set]).filter(id => !used.has(id))
  if (missing.length) throw Error(missing.join(', '))
  for (const t of triangles) {
    if (!t.p.flat().every(Number.isFinite)) throw Error(set + ' invalid mesh')
    for (const key of t.texture.split('@')) if (!surfaces[key]) throw Error(key)
  }
  console.log(set, Object.keys(loadout).length, 'pieces,', triangles.length, 'triangles')
  const art = loadArt('src', { textures, sprites: [] })
  const bounds = pick => [0, 1, 2].map(k => triangles.reduce((m, t) => t.p.reduce((n, v) => pick(n, v[k]), m), triangles[0].p[0][k]))
  const low = bounds(Math.min), high = bounds(Math.max)
  const mid = low.map((x, i) => (x + high[i]) / 2)
  mid[0] += 0.15
  mid[1] += 0.03
  const far = (high[1] - low[1]) * 2.22
  const sky = side ? { zenith: '#161328', horizon: '#7d799c' } : { zenith: '#102d29', horizon: '#829e82' }
  const pixels = stage(triangles, art, {
    width, height, fov: 24, eye: [mid[0] + Math.sin(angle) * far, mid[1] + far * 0.045, mid[2] + Math.cos(angle) * far],
    look: mid, shadows: 1024, sky, key: { from: [-0.55, 1, 0.85], color: '#fff2db', power: 1.35 },
    ambient: side ? '#dddafa' : '#f1ead3', fill: 0.57,
  })
  for (let i = 0; i < width * height; i++) {
    const offset = (Math.floor(i / width) * width * 2 + side * width + i % width) * 3
    image.set(pixels.subarray(i * 4, i * 4 + 3), offset)
  }
}
render('oakwarden', { build: 'athletic', face: 'masculine', beard: 'full', hair: 'auburn', cut: 'long' }, 0.68, 0)
render('moonbloom', { build: 'slim', face: 'feminine', skin: 'brown', hair: 'white', cut: 'long' }, 0.72, 1)
writeFileSync('docs/druid-pair.png', encodeRgbPng(image, width * 2, height))
