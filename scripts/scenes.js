// Compiles the layered desktops in src/scenes into dist/.
// Output: nucleus-scene-<scene>-<layer>.png sheets on the atlas palette and nucleus-scenes.json.
// Usage: node scripts/scenes.js [--check]
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { atlas } from './lib/palette.js'
import { encodeIndexedPng } from './lib/png.js'
import { SIZE, compose } from './lib/scene.js'
import { loadScene } from './lib/sheet.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src', 'scenes')
const DIST = join(ROOT, 'dist')
const problems = []
const fail = msg => problems.push(msg)

const scenes = readdirSync(SRC).map(name => ({ name, ...loadScene(join(SRC, name)) }))
for (const { name, scene, sheets } of scenes) {
  for (const layer of scene.layers) {
    const { width, height, snapped } = sheets[layer.name]
    const rows = layer.phased ? scene.phases.length : 1
    if (width !== layer.w * layer.frames || height !== layer.h * rows) fail(`${name}/${layer.name}: sheet is ${width}x${height}, scene.json expects ${layer.w * layer.frames}x${layer.h * rows}`)
    if (snapped) fail(`${name}/${layer.name}: ${snapped} pixel(s) are not in src/palette.json`)
  }
  if (problems.length) continue
  // Nothing may show through at any hour
  for (const hour of Array(24).keys()) {
    if (compose(scene, sheets, { hour }).includes(0)) fail(`${name}: the canvas is not fully covered at ${hour}:00`)
  }
}

if (problems.length) {
  console.error(`${problems.length} problem(s):`)
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log(`${scenes.length} scenes, ${scenes.reduce((n, s) => n + s.scene.layers.length, 0)} layers, sources valid`)

if (!process.argv.includes('--check')) {
  mkdirSync(DIST, { recursive: true })
  const manifest = { size: SIZE, scenes: {} }
  for (const { name, scene, sheets } of scenes) {
    const layers = scene.layers.map(layer => {
      const file = `nucleus-scene-${name}-${layer.name}.png`, { width, height, data } = sheets[layer.name]
      writeFileSync(join(DIST, file), encodeIndexedPng(data, width, height, atlas))
      return { file, ...layer }
    })
    manifest.scenes[name] = { ...scene, layers }
  }
  writeFileSync(join(DIST, 'nucleus-scenes.json'), JSON.stringify(manifest, null, 2) + '\n')
  console.log('wrote scene layers and nucleus-scenes.json to dist/')
}
