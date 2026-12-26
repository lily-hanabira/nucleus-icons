// A prop of every book in volumes.mjs, which opens and has pages that turn, and bookcases that are full of them
import { widened } from '../../scripts/lib/concepts.js'
import { bind, bound } from '../../scripts/lib/bindings.js'
import { shelve } from '../../scripts/lib/book.js'
import { weighs } from '../../scripts/lib/mass.js'
import { range } from '../pixels.mjs'
import { box } from '../prop-lib.mjs'
import { VOLUMES, recipeOf } from './volumes.mjs'

const BOUND = { hardback: 'hardback', jacketed: 'hardback', padded: 'hardback', paperback: 'paperback', tome: 'tome' }, ERAS = { victorian: ['victorian', 'vintage'] }
// Only what does not follow from the others, as concepts.js asks
const tagged = list => {
  const all = [...new Set(list.filter(Boolean))]
  return all.filter(t => !all.some(o => o !== t && widened([o]).includes(t)))
}
const kept = v => +v.toPrecision(3)

export function books({ props }) {
  for (const [key, { title, era, binding, tags }] of Object.entries(VOLUMES)) props[`book_${key}`] = { group: 'book', title, tags: tagged(['book', BOUND[binding], ...tags, ...(ERAS[era] ?? [era])]), ...bind(recipeOf(key)) }

  // What a book on a shelf needs: nothing of what is inside it
  const shut = key => {
    const { faces: { pages, lining, ...faces }, ...how } = bind(recipeOf(key)).parts[0]
    return { ...how, shut: true, faces }
  }
  // Books of some kinds, with the encyclopaedia as a set
  const stock = keep => {
    const all = Object.entries(VOLUMES).filter(([key, v]) => keep(v, key)), entry = ([key, { size }]) => [key, size], set = all.filter(([, v]) => v.letters)
    return [...all.filter(([, v]) => !v.letters).map(entry), ...(set.length ? [set.map(entry)] : [])]
  }
  // rows is the room above each shelf, from the bottom one up
  const bookcase = (name, title, wood, { wide = 0.9, rows, stock: list, seed, tidy = 0.5, full = 0.97, tags }) => {
    const deep = 0.32, t = 0.024, foot = 0.07, tall = foot + rows.reduce((s, h) => s + h + t, 0) + t, inner = wide - t * 2, grain = { tile: 0.9 }
    const levels = rows.map((_, i) => foot + t + rows.slice(0, i).reduce((s, h) => s + h + t, 0))
    const frame = [
      ...[-1, 1].map(s => box(wood, [t, tall, deep], [s * (wide - t) / 2, 0, 0], grain)), box(wood, [wide + 0.03, t, deep + 0.02], [0, tall, 0], grain), box(wood, [inner, tall, 0.01], [0, 0, 0.005 - deep / 2], grain),
      ...levels.map(y => box(wood, [inner, t, deep - 0.01], [0, y - t, 0.005], grain)), box(wood, [inner, foot, t], [0, 0, deep / 2 - 0.03], grain), box(wood, [inner, t, deep - 0.01], [0, tall - t, 0.005], grain),
    ]
    const used = new Map(), stood = levels.flatMap((y, i) => shelve(list, inner, { high: rows[i] - 0.012, seed: seed + i * 101, tidy, full: full - (i % 3) * 0.03, used }).map(({ name: key, at, turn }) => ({ ...shut(key), at: [at[0] - inner / 2, y + at[1], deep / 2 - 0.02 + at[2]], ...(turn[2] && { turn }) })))
    props[name] = { group: 'bookcase', title, tags: tagged(['bookcase', ...tags]), kilos: kept(weighs({ parts: frame }) + stood.reduce((s, p) => s + bound(p).kilos, 0)), parts: [...frame, ...stood] }
  }
  const of = (...eras) => v => eras.includes(v.era), thin = v => !v.tags.includes('childrens')
  const low = [0.37, 0.36, 0.34, 0.3, 0.27]
  bookcase('bookcase_magic', "Witch's bookcase", 'wood_walnut', { rows: low.slice(0, 4), stock: stock(v => v.era === 'fantasy'), seed: 7, tidy: 0.1, full: 0.94, tags: ['fantasy', 'magic'] })
  bookcase('bookcase_victorian', 'Victorian library bookcase', 'wood_walnut', { wide: 1.1, rows: low, stock: stock(of('victorian')), seed: 23, tidy: 0.95, tags: ['victorian', 'vintage'] })
  bookcase('bookcase_modern', 'Bookcase of novels', 'wood_oak', { rows: [0.31, 0.28, 0.27, 0.26, 0.25], stock: stock(v => of('modern', 'vintage')(v) && v.tags.some(t => ['novel', 'fiction', 'nonfiction', 'reference'].includes(t)) && thin(v)), seed: 41, tidy: 0.3, tags: ['modern', 'fiction'] })
  bookcase('bookcase_office', 'Bookcase for work', 'wood_oak', { rows: [0.34, 0.32, 0.31, 0.3], stock: stock((v, key) => (of('modern', 'vintage')(v) && v.tags.some(t => ['professional', 'textbook', 'reference', 'notebook', 'nonfiction'].includes(t))) || ['law_reports', 'anatomy'].includes(key)), seed: 59, tidy: 0.8, tags: ['modern', 'professional'] })
  bookcase('bookcase_mixed', 'Bookcase of all sorts', 'wood_cherry', { wide: 1.2, rows: low, stock: stock(() => true), seed: 97, tidy: 0.25, tags: [] })
  bookcase('bookcase_small', "Child's bookcase", 'wood_oak', { wide: 0.75, rows: [0.32, 0.28], stock: stock((v, key) => v.tags.some(t => ['childrens', 'textbook'].includes(t)) || ['manga', 'dragon_saga', 'bird_guide'].includes(key)), seed: 13, tidy: 0.1, full: 0.85, tags: ['childrens'] })
}
