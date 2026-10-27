// Compiles the animations in src/motion into frame strips in dist/.
// Each src/motion/<name>/ holds numbered frame SVGs and a meta.json with width, height and fps.
// Output: nucleus-motion-<name>.png, a vertical strip of frames on the atlas palette, and nucleus-motion.json.
// Usage: node scripts/motion.js [--check]
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import { atlas, hexes, quantize } from './lib/palette.js'
import { encodeIndexedPng } from './lib/png.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src', 'motion')
const DIST = join(ROOT, 'dist')
const checkOnly = process.argv.includes('--check')
const problems = []
const fail = msg => problems.push(msg)

function collect() {
  if (!existsSync(SRC)) return []
  return readdirSync(SRC, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => {
    const dir = join(SRC, d.name)
    const meta = JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8'))
    const frames = readdirSync(dir).filter(f => /^\d+\.svg$/.test(f)).sort().map(f => join(dir, f))
    return { name: d.name, dir, meta, frames }
  })
}

function validate(animation) {
  const { name, meta, frames } = animation
  if (frames.length !== meta.frames) fail(`${name}: meta says ${meta.frames} frames, found ${frames.length}`)
  const dimsRe = new RegExp(`width="${meta.width}"\\s+height="${meta.height}"\\s+viewBox="0 0 ${meta.width} ${meta.height}"`)
  frames.forEach((file, i) => {
    const svg = readFileSync(file, 'utf8')
    if (!dimsRe.test(svg)) fail(`${name} frame ${i}: size must be ${meta.width}x${meta.height}`)
    for (const [, hex] of svg.matchAll(/#([0-9a-fA-F]{3,8})\b/g)) {
      if (!hexes.has(`#${hex.toLowerCase()}`)) fail(`${name} frame ${i}: #${hex} is not in src/palette.json`)
    }
  })
}

function render(svg, width) {
  const image = new Resvg(svg, { fitTo: { mode: 'width', value: width }, background: 'rgba(0,0,0,0)', font: { loadSystemFonts: false } }).render()
  return { width: image.width, height: image.height, pixels: image.pixels }
}

function main() {
  const animations = collect()
  animations.forEach(validate)
  if (problems.length) {
    console.error(`${problems.length} problem(s):`)
    for (const p of problems) console.error(`  ${p}`)
    process.exit(1)
  }
  console.log(`${animations.length} animation(s), ${animations.reduce((n, a) => n + a.frames.length, 0)} frames, sources valid`)
  if (checkOnly || !animations.length) return

  mkdirSync(DIST, { recursive: true })
  const manifest = {}
  for (const { name, meta, frames } of animations) {
    const { width, height } = meta
    const strip = new Uint8Array(width * height * frames.length)
    let snapped = 0
    frames.forEach((file, i) => {
      const img = render(readFileSync(file, 'utf8'), width)
      const q = quantize(img.pixels, img.width, img.height)
      snapped += q.snapped
      strip.set(q.indices, i * width * height)
    })
    const file = `nucleus-motion-${name}.png`
    writeFileSync(join(DIST, file), encodeIndexedPng(strip, width, height * frames.length, atlas))
    manifest[name] = { file, width, height, frames: frames.length, fps: meta.fps, layout: 'vertical' }
    console.log(`${file}: ${frames.length} frames of ${width}x${height} at ${meta.fps} fps, ${snapped} pixel(s) snapped to palette`)
  }
  writeFileSync(join(DIST, 'nucleus-motion.json'), JSON.stringify(manifest, null, 2) + '\n')
  console.log('wrote nucleus-motion.json to dist/')
}

main()
