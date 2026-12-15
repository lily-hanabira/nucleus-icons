// Hand drawn icons: the pixel grids in drawn.txt become one SVG per size
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { ramps, emit } from './lib.mjs'

// Colour letters, each ramp from dark to light
const letters = { gray: 'KDdslLwW', blue: 'NBbcCP', teal: 'QqaA', green: 'GghH', amber: 'OoyY', red: 'RreE', purple: 'IivJ', tan: 'TtuUV', pink: 'Mmn' }
const colours = { '.': null }
for (const [ramp, keys] of Object.entries(letters)) [...keys].forEach((key, i) => { colours[key] = ramps[ramp][i] })

const out = process.argv[2]
const text = readFileSync(new URL('./drawn.txt', import.meta.url), 'utf8')
const entries = text.split(/^= /m).slice(1)
for (const entry of entries) {
  const [head, ...lines] = entry.trim().split('\n')
  const [id, size] = head.split(' ')
  const [domain, name] = id.split('/')
  const n = Number(size)
  if (lines.length !== n || lines.some(line => line.length !== n)) throw new Error(`${id} ${size}: the grid must be ${n} by ${n}`)
  const pixels = [...lines.join('')].map(key => {
    if (colours[key] === undefined) throw new Error(`${id} ${size}: unknown colour letter ${key}`)
    return colours[key]
  })
  mkdirSync(`${out}/${domain}`, { recursive: true })
  writeFileSync(`${out}/${domain}/${name}.${n}.svg`, emit(n, pixels, name))
}
console.log('wrote', entries.length, 'drawn grids')
