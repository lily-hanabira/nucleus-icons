// Every book of the kit: how it is bound, how large it is, and what is inside. library.mjs paints them and books.mjs makes props of them.
// of(title, binding, [wide, high, thick], base, skin, { pages, edge, lining, tags, ... }) has the size in metres. base is the colour it is bound
// in as [dark, middle, light], and tags are what concepts.js calls it, beside what follows from its time and its binding
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, gr1, gr2, gr3, a1, a2, a3, a4, r1, r2, r3, p1, p2, p3, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'

const [t1, t2, t3] = ramps.teal
const of = (title, binding, size, base, skin, { pages = 'novel', edge = 'cream', lining = 'plain', tags = [], ...more } = {}) => ({ title, binding, size, base, skin, pages: `book_pages_${pages}`, edge: `book_edge_${edge}`, lining: `book_lining_${lining}`, tags, ...more })
const gilt = { corners: 'gold_hammered', clasps: 'gold_hammered' }, iron = { corners: 'iron_cast', clasps: 'iron_cast' }, silver = { corners: 'silver_engraved', clasps: 'silver_engraved' }
const spell = { pages: 'spells', edge: 'deckle', lining: 'marbled', tags: ['grimoire'] }, era = (name, list) => Object.entries(list).map(([key, v]) => [key, { ...v, era: name }])

export const VOLUMES = Object.fromEntries([
  ...era('fantasy', {
    // ---- Magic
    grimoire_bone: of('The Bone Grimoire', 'tome', [0.23, 0.31, 0.085], [ink, ink, g1], 'hide', { ...spell, trim: { ...iron, boss: 'bone', strap: 'leather_black' } }),
    grimoire_stitched: of('The Stitched Grimoire', 'tome', [0.2, 0.27, 0.07], [n1, n2, n3], 'patches', { ...spell, trim: { clasps: 'iron_cast', strap: 'leather_black' }, cords: 3 }),
    tome_ember: of('Tome of Embers', 'tome', [0.22, 0.3, 0.075], [ink, r1, r2], 'leather', { ...spell, trim: { ...gilt, gem: 'gem_ruby', strap: 'leather_black' }, glow: true }),
    tome_frost: of('Tome of Frost', 'tome', [0.21, 0.29, 0.06], [ink, b1, b2], 'leather', { ...spell, trim: { ...silver, gem: 'gem_sapphire', strap: 'leather_black' }, glow: true }),
    tome_arcane: of('Tome of the Arcane Eye', 'tome', [0.22, 0.3, 0.08], [ink, p1, p2], 'leather', { ...spell, trim: { ...gilt, gem: 'gem_amethyst' }, glow: true }),
    tome_grove: of('Tome of the Grove', 'tome', [0.21, 0.28, 0.065], [ink, gr1, gr2], 'leather', { ...spell, pages: 'herbal', trim: { corners: 'wood_walnut', gem: 'gem_emerald', clasps: 'wood_walnut' } }),
    witch_herbal: of("A Hedge Witch's Herbal", 'stitched', [0.16, 0.21, 0.045], [n1, n1, n2], 'leather', { pages: 'herbal', edge: 'deckle', tags: ['grimoire'], trim: { clasps: 'bone', strap: 'leather_tan' }, clasp: 1 }),
    potions: of('Brews and Potions', 'hardback', [0.15, 0.21, 0.04], [ink, t1, t2], 'leather', { ...spell, pages: 'herbal', lining: 'marbled' }),
    rune_boards: of('Rune Boards', 'stitched', [0.18, 0.24, 0.05], [n1, n2, n3], 'wood', { ...spell, lining: 'plain', trim: { clasps: 'iron_cast', strap: 'leather_black' } }),
    star_almanac: of('Almanac of the Stars', 'tome', [0.19, 0.26, 0.045], [ink, b1, b2], 'cloth', { pages: 'stars', edge: 'gilt', lining: 'marbled', tags: ['grimoire', 'reference'], trim: { corners: 'gold_hammered' }, cords: 3 }),
    // ---- And what everyone else reads
    bestiary: of('A Book of Beasts', 'tome', [0.23, 0.31, 0.07], [n1, a1, n2], 'leather', { pages: 'chronicle', edge: 'aged', lining: 'marbled', tags: ['reference'], trim: { boss: 'gold_hammered' } }),
    chronicle_kings: of('The Chronicle of Kings II', 'tome', [0.24, 0.33, 0.09], [ink, b1, b2], 'leather', { pages: 'chronicle', edge: 'gilt', lining: 'marbled', tags: ['nonfiction'], trim: gilt, cords: 5 }),
    scripture_sun: of('Scripture of the Sun', 'tome', [0.2, 0.28, 0.08], [n4, n5, white], 'leather', { pages: 'chronicle', edge: 'gilt', tags: ['nonfiction'], trim: { ...gilt, strap: 'leather_tan' } }),
    ironbound: of('The Ironbound Annals', 'tome', [0.22, 0.28, 0.08], [g1, g2, g3], 'plate', { pages: 'chronicle', edge: 'aged', tags: ['nonfiction'], trim: { corners: 'gold_hammered', boss: 'gold_hammered', clasps: 'gold_hammered', strap: 'iron_cast' }, cords: 3 }),
    leaf_verse: of('Verses in Leaf', 'hardback', [0.12, 0.22, 0.022], [gr3, '#a9ea9a', g6], 'cloth', { pages: 'poem', edge: 'gilt', lining: 'floral', tags: ['fiction'] }),
    bard_songs: of('Songs for the Road', 'hardback', [0.13, 0.18, 0.03], [r1, r2, r3], 'leather', { pages: 'chronicle', edge: 'aged', tags: ['fiction'] }),
    tavern_ledger: of('Debts of the Boar', 'stitched', [0.17, 0.25, 0.035], [n1, n2, n3], 'leather', { pages: 'ledger', edge: 'deckle', tags: ['notebook'], trim: { clasps: 'iron_cast', strap: 'leather_brown' }, clasp: 1 }),
    traveller_journal: of("A Traveller's Journal", 'stitched', [0.12, 0.17, 0.028], [ink, n1, n2], 'leather', { pages: 'journal', edge: 'deckle', tags: ['notebook'], trim: { clasps: 'leather_tan', strap: 'leather_tan' } }),
  }),
  ...era('victorian', {
    // Until 1901
    ...Object.fromEntries(['A TO E', 'F TO L', 'M TO R', 'S TO Z'].map((letters, i) => [`encyclopaedia_${i + 1}`, of(`Encyclopaedia, ${letters[0]} to ${letters.at(-1)}`, 'tome', [0.19, 0.27, 0.062], [ink, r1, r2], 'leather', { pages: 'encyclopaedia', edge: 'marbled', lining: 'marbled', tags: ['encyclopedia'], letters, cords: 4, board: 0.004, pad: 0.0004 })])),
    dictionary_great: of('The Great Dictionary', 'tome', [0.22, 0.29, 0.1], [n2, n3, n4], 'leather', { pages: 'encyclopaedia', edge: 'index', lining: 'marbled', tags: ['reference'], cords: 5, board: 0.004, pad: 0.0004 }),
    law_reports: of('Law Reports, Volume 12', 'tome', [0.17, 0.25, 0.055], [n3, n4, n5], 'leather', { pages: 'law', edge: 'red', tags: ['professional'], cords: 4, board: 0.0035, pad: 0.0004 }),
    anatomy: of('Anatomy', 'hardback', [0.18, 0.26, 0.055], [ink, ink, g1], 'cloth', { pages: 'anatomy', edge: 'aged', tags: ['professional'] }),
    botany: of('Botany', 'hardback', [0.17, 0.24, 0.035], [ink, gr1, gr2], 'cloth', { pages: 'herbal', edge: 'gilt', lining: 'floral', tags: ['nonfiction'] }),
    atlas_world: of('Atlas of the World', 'hardback', [0.27, 0.35, 0.03], [ink, b1, b2], 'cloth', { pages: 'atlas', edge: 'aged', lining: 'marbled', tags: ['reference'] }),
    gothic_novel: of('Ravenmoor', 'hardback', [0.13, 0.195, 0.038], [ink, gr1, gr2], 'cloth', { pages: 'novel_old', edge: 'aged', lining: 'floral', tags: ['novel'] }),
    sea_adventure: of('Salt and Storm', 'hardback', [0.13, 0.195, 0.036], [b1, b2, b3], 'cloth', { pages: 'novel_old', edge: 'aged', lining: 'map', tags: ['novel'] }),
    garden_romance: of('The Rose Garden', 'hardback', [0.125, 0.19, 0.03], [k1, k2, k3], 'cloth', { pages: 'novel_old', edge: 'gilt', lining: 'floral', tags: ['novel'] }),
    hymnal: of('Hymns', 'hardback', [0.1, 0.15, 0.034], [ink, ink, g1], 'leather', { pages: 'music', edge: 'red', tags: ['nonfiction'] }),
    household_cookery: of('Household Cookery', 'hardback', [0.14, 0.21, 0.056], [r1, r2, r3], 'cloth', { pages: 'encyclopaedia', edge: 'aged', tags: ['reference'] }),
    fairy_tales: of('Fairy Tales', 'hardback', [0.17, 0.23, 0.04], [p1, p2, p3], 'cloth', { pages: 'picture_old', edge: 'gilt', lining: 'floral', tags: ['fiction', 'childrens'] }),
  }),
  ...era('vintage', {
    // Until 1949
    account_ledger: of('Accounts, 1912', 'hardback', [0.21, 0.33, 0.04], [n1, n2, n3], 'marbled', { pages: 'ledger', edge: 'red', lining: 'marbled', tags: ['professional', 'notebook'] }),
    poems_slim: of('Poems', 'hardback', [0.11, 0.17, 0.014], [n4, n5, white], 'cloth', { pages: 'poem', edge: 'deckle', tags: ['fiction'] }),
    school_arithmetic: of('New School Arithmetic, Book III', 'hardback', [0.12, 0.18, 0.018], [a1, n2, n3], 'cloth', { pages: 'arithmetic', edge: 'aged', tags: ['textbook'] }),
    wireless_handbook: of('Wireless for All', 'hardback', [0.14, 0.21, 0.025], [a1, a2, a3], 'cloth', { pages: 'technical', edge: 'aged', tags: ['nonfiction'] }),
    detective_1934: of('The Blue Lamp', 'jacketed', [0.13, 0.195, 0.032], [a2, a3, a4], 'matte', { pages: 'novel_old', edge: 'aged', tags: ['novel'] }),
    bird_guide: of('Birds, a Pocket Guide', 'jacketed', [0.12, 0.18, 0.026], [n4, n5, white], 'matte', { pages: 'herbal', edge: 'aged', tags: ['reference'] }),
    pocket_mystery: of('The Last Tram', 'paperback', [0.108, 0.178, 0.018], [t1, t2, t3], 'worn', { pages: 'novel_old', edge: 'aged', tags: ['novel'] }),
  }),
  ...era('modern', {
    thriller: of('Zero Hour', 'paperback', [0.11, 0.178, 0.036], [ink, ink, g1], 'gloss', { tags: ['novel'] }),
    romance_beach: of('One More Summer', 'paperback', [0.128, 0.197, 0.024], [k1, k2, k3], 'gloss', { tags: ['novel'] }),
    space_opera: of('Orbit', 'paperback', [0.11, 0.178, 0.042], [ink, p1, p2], 'gloss', { tags: ['novel'] }),
    horror: of('Gnaw', 'paperback', [0.11, 0.178, 0.032], [ink, r1, r2], 'gloss', { tags: ['novel'] }),
    dragon_saga: of('Ember and Crown', 'jacketed', [0.155, 0.234, 0.058], [ink, gr1, gr2], 'gloss', { lining: 'map', tags: ['novel'] }),
    literary_shapes: of('A Quiet Geometry', 'jacketed', [0.14, 0.216, 0.03], [n4, n5, white], 'matte', { edge: 'white', tags: ['novel'] }),
    crime_house: of('She Left a Light On', 'jacketed', [0.145, 0.222, 0.036], [ink, b1, b2], 'matte', { tags: ['novel'] }),
    classic_pocket: of('The Mill Road', 'paperback', [0.128, 0.197, 0.022], [ink, ink, g1], 'worn', { tags: ['novel'] }),
    manga: of('Kaze 7', 'paperback', [0.115, 0.172, 0.02], [g5, white, white], 'gloss', { pages: 'comic', edge: 'white', tags: ['fiction'] }),
    maths_textbook: of('Pure Maths 2', 'hardback', [0.205, 0.265, 0.038], [b1, b2, b3], 'gloss', { pages: 'textbook', edge: 'white', tags: ['textbook'], puff: 0.08, flat: 4 }),
    biology_textbook: of('Biology', 'hardback', [0.21, 0.275, 0.045], [gr1, gr2, gr3], 'gloss', { pages: 'textbook', edge: 'white', tags: ['textbook'], puff: 0.08, flat: 4 }),
    chemistry_revision: of('Chemistry Revision', 'paperback', [0.21, 0.297, 0.014], [a2, a3, a4], 'gloss', { pages: 'textbook', edge: 'white', tags: ['textbook'] }),
    software_systems: of('Distributed Systems', 'paperback', [0.178, 0.233, 0.034], [g5, white, white], 'matte', { pages: 'technical_new', edge: 'white', tags: ['professional'] }),
    clinical_medicine: of('Clinical Medicine', 'hardback', [0.2, 0.27, 0.07], [g5, white, white], 'gloss', { pages: 'anatomy', edge: 'index', tags: ['professional'], puff: 0.08, flat: 4 }),
    contract_law: of('Contract Law', 'paperback', [0.17, 0.245, 0.052], [ink, r1, r2], 'matte', { pages: 'law', edge: 'white', tags: ['professional'] }),
    think_bigger: of('Think Bigger', 'jacketed', [0.14, 0.215, 0.024], [a3, a4, white], 'matte', { edge: 'white', tags: ['nonfiction'] }),
    kitchen_table: of('Kitchen Table', 'jacketed', [0.195, 0.255, 0.03], [g5, white, white], 'matte', { pages: 'cookbook', edge: 'white', tags: ['nonfiction'] }),
    city_guide: of('Harbour City Guide', 'paperback', [0.11, 0.19, 0.02], [a1, a2, a3], 'gloss', { pages: 'atlas', edge: 'white', tags: ['reference'] }),
    photograph_album: of('Our Album', 'padded', [0.25, 0.25, 0.04], [g5, g6, white], 'leather', { pages: 'photographs', edge: 'gilt', tags: [] }),
    bear_picture_book: of('Bear Finds a Friend', 'hardback', [0.24, 0.24, 0.012], [b3, b4, '#d6eefc'], 'gloss', { pages: 'picture', edge: 'white', tags: ['fiction', 'childrens'], puff: 0.05, flat: 5 }),
    modern_art: of('Modern, a Century of Art', 'jacketed', [0.26, 0.29, 0.032], [g5, white, white], 'matte', { pages: 'photographs', edge: 'white', tags: ['nonfiction'] }),
    lab_notebook: of('Lab Notebook', 'wirebound', [0.175, 0.25, 0.014], [ink, g1, g2], 'matte', { pages: 'journal_new', edge: 'white', tags: ['notebook'] }),
  }),
])
// The recipe of one, for bind in bindings.js
export const recipeOf = (key, { binding, size, pages, edge, lining, trim, cords, clasp, board, pad, puff, flat } = VOLUMES[key]) => ({ binding, size, texture: `book_${key}`, faces: { pages, edge, lining, ...trim }, ...Object.fromEntries(Object.entries({ cords, clasp, board, pad, puff, flat }).filter(([, v]) => v !== undefined)) })
