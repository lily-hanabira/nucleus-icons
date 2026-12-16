// Compiles the seamless tiles in src/wallpapers into dist/.
// Output: nucleus-wallpaper-<name>.png, one indexed PNG per tile on the atlas palette, and nucleus-wallpapers.json.
// Usage: node scripts/wallpapers.js [--check]
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import { atlas, hexes, quantize } from './lib/palette.js'
import { encodeIndexedPng } from './lib/png.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src', 'wallpapers')
const DIST = join(ROOT, 'dist')
const checkOnly = process.argv.includes('--check')
const problems = []
const fail = msg => problems.push(msg)

const tiles = []
for (const file of readdirSync(SRC).sort()) {
  const name = /^([a-z0-9-]+)\.svg$/.exec(file)?.[1]
  if (!name) {
    fail(`${file}: file name must be <name>.svg in lowercase kebab case`)
    continue
  }
  const svg = readFileSync(join(SRC, file), 'utf8')
  const size = Number(/width="(64|128)" height="\1" viewBox="0 0 \1 \1"/.exec(svg)?.[1])
  if (!size) {
    fail(`${name}: width, height and viewBox must all be 64 or 128`)
    continue
  }
  for (const [, hex] of svg.matchAll(/#([0-9a-fA-F]{3,8})\b/g)) {
    if (!hexes.has(`#${hex.toLowerCase()}`)) fail(`${name}: #${hex} is not in src/palette.json`)
  }
  const image = new Resvg(svg, { font: { loadSystemFonts: false } }).render()
  const { indices } = quantize(image.pixels, size, size)
  if (indices.includes(0)) fail(`${name}: every pixel must be opaque`)
  tiles.push({ name, size, indices })
}

if (problems.length) {
  console.error(`${problems.length} problem(s):`)
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log(`${tiles.length} wallpapers, sources valid`)

if (!checkOnly) {
  mkdirSync(DIST, { recursive: true })
  const manifest = {}
  for (const { name, size, indices } of tiles) {
    const file = `nucleus-wallpaper-${name}.png`
    writeFileSync(join(DIST, file), encodeIndexedPng(indices, size, size, atlas))
    manifest[name] = { file, width: size, height: size, layout: 'tile' }
  }
  writeFileSync(join(DIST, 'nucleus-wallpapers.json'), JSON.stringify(manifest, null, 2) + '\n')
  console.log('wrote wallpaper tiles and nucleus-wallpapers.json to dist/')
}
