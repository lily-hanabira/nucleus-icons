// Local build cache for trusted Node tools. Never deserialize third-party files.
import { readFileSync, writeFileSync } from 'node:fs'
import { serialize } from 'node:v8'
import { SETS, dress } from './lib/equipment.js'
import { bakeOutfit } from './lib/outfit.js'

const [, , source, target] = process.argv
if (!source || !target) throw Error('Usage: node scripts/bake-outfit.js recipe.json output.v8')
const { look = {}, set, loadout = {} } = JSON.parse(readFileSync(source))
if (set != null && !Object.hasOwn(SETS, set)) throw Error('Unknown armour set ' + set)
const surfaces = JSON.parse(readFileSync(new URL('../src/textures/surfaces.json', import.meta.url)))
const fits = Object.fromEntries(Object.entries(surfaces).map(([k,v]) => [k,v.fit]))
const bake = bakeOutfit(dress(look, { ...SETS[set], ...loadout }, fits))
const bytes = serialize(bake)
writeFileSync(target, bytes, { flag:'wx' })
console.log(target, bytes.length, 'bytes,', bake.index.length/3, 'triangles,', bake.attached, 'surface bindings')
