// What everything is made of, and so what it weighs and what it can bear. Runs in any JS host. A texture says what a part is made
// of, and its shape how much of that there is. Kilos, metres, and megapascals, which are newtons on a square millimetre
import { cross, dot, sub } from './bones.js'
import { build } from './mesh.js'
import { measure } from './humanoid.js'

// density is for a cubic metre. wall is how thick it is where it is not solid, as a steel box is not steel all through, and fill
// the density of what is inside. bends is the stress at which it breaks when bent. The first that matches counts
const of = (match, density, wall = Infinity, { fill = 0, bends = 0 } = {}) => ({ match, density, wall, fill, bends })
const MATERIALS = {
  light: of(/^(air_|beam_(blue|green|red|head|horn)|blast_|clouds_|comb_|corona_|galax|hologram|jump_portal|nebula_|plume_|pulsar|shield_(?!cross)|star_(?!fish)|rings_|decal_|void_|puddle|court_lines|hopscotch|cluster_|lamp_paper|face_|neon_|soot|reflective|flame_(ember|soul)|quill_)/, 0),
  hair: of(/^hair_/, 300, 0.0003), food_light: of(/^(crisps_|vorps_|bread_|crust|croissant|crumpet|burger_bun|hot_cross|pastry|cake|toast|cereal_|popcorn|toilet_roll|kitchen_roll|tissue|nappies|sea_sponge|tea$)/, 150),
  flesh: of(/^(skin_(?!.*shark)|flesh_|meat|hide_|pelt_|scales|fish_|shark_|octopus|fin$|horn(?!_polished)|slime|jellyfish|anemone|eye_|alien_(flesh|eye|eggs|fungus|chitin)|crab_|urchin|starfish|tongue|brain|kelp|coral_)/, 1010), feathers: of(/^feathers_/, 420),
  water: of(/^(water|drink_|juice_|slush_|milk_|coffee$|coolant)/, 1000, Infinity), label: of(/label|^jar_(?!fill|glass)|price_strip|sticker|tag_|spice_(?!fill)|poster|sign_|notes|receipt|paper|painting|magazine|newspaper|number_plate/, 800, 0.0004),
  food: of(/^(tin_(?!side)|jar_fill|spice_fill|can_|choc|bar_|butter|chedd|cheese|yoghurt|pot_(custard|trifle|curry)|meal_(?!film)|food_|cut_|sausage|steak|bacon|egg|apple|banana|cabbage|carrot|grape|honeydew|lemon|lime|melon|onion|orange|potato|pumpkin|strawberr|watermelon|ice_|icing|pancake|biscuits|gum_|lolly|kibble|ketchup|mayonnaise|mustard|.*_sauce|salad|vinegar|oil_|bag_|dry_|soap|shampoo|shower|bleach|washing_|toothpaste|dishwasher|batteries|jelly)/, 950),
  box: of(/^(pizza_box|cardboard|carrier|lamp_shade|cork|meal_film|wallpaper|bin_bags|eggs_)/, 400, 0.003, { bends: 8 }), book: of(/^book/, 700),
  foliage: of(/^(leaves|leaf_spring|ivy|vines|grass|moss$|thatch|straw|flower)/, 12), soil: of(/^(dirt|gravel|rubble|regolith|sand$|mud|compost|snow)/, 1600),
  cloth: of(/^(cotton|garment|denim|linen|wool|velvet|knit|flannel|houndstooth|tweed|corduroy|lace|satin|brocade|canvas|puffer|curtain|carpet|towel|felt|polka|homespun|burlap|sack|awning|ripstop|aran|suede|hi_vis|shoe_canvas|cushion|pillow|duvet|mattress|silk|seigaiha|floral|tissues|net_|rope|backpack|hilt|insulation|tatami|broom|comb)/, 500, 0.0012, { fill: 35 }),
  leather: of(/^(leather|belt_|car_seat|brigandine|armour_strap)/, 860, 0.002, { fill: 45 }), foam: of(/^(foam|speaker_grille|module_quilted)/, 60),
  rubber: of(/^(rubber|tyre|conveyor|trim_seal)/, 1100, 0.012, { bends: 10 }), glass: of(/^(glass|window|mirror|lantern_glass|light_|crystal|canopy|jar_glass|bottle|lamp_(?!shade)|screen_|tail|car_glass|indicator|plastic_clear|chandelier|solar_)/, 2500, 0.003, { bends: 40 }),
  gold: of(/^(coins|gold_leaf)/, 15000), gem: of(/^(gem_|resin|lapis|malachite|turquoise|horn_polished|pearl|mother|obsidian|ivory|bone|antler|shell|turtle|claw)/, 2000, Infinity, { bends: 60 }),
  anvil: of(/^(anvil|meteorite|asteroid_ore)/, 7600, Infinity, { bends: 150 }), cast: of(/^(iron_cast|pot_iron|grille_|engine|reactor|radiator|bronze|organ_pipes|pot_copper)/, 7300, 0.008, { bends: 150 }), copper: of(/^(metal_copper|metal_gold|gold_|pipes_|gilded|plate_gilt|silver)/, 8700, 0.0015, { bends: 200 }),
  girder: of(/^(girder|truss|trolley|beam_vermilion|deck|metal_tread|metal_grate|catwalk|container|steel_riveted|iron_wrought)/, 7850, 0.006, { bends: 250 }), armour: of(/^(armour|chainmail|shield_cross|sword)/, 7850, 0.0015, { bends: 400 }),
  hull: of(/^(hull_|module_hull|missile|trim_|space|satellite|alien_|cargo_|console_|corridor|airlock)/, 2700, 0.008, { bends: 200 }),
  steel: of(/^(metal_|moonsteel|nightsteel|engraved_|leaf_(silver|gold)|chrome|steel|sink|aluminium|plate_|car_|truck|wheel|livery|door_(lift|roller)|hangar|enamel|vent|fan_|mesh|heatsink|wall_machinery|control_panel|switch_panel|circuit|keypad|letter|barrel_oil|tin_side|shutter|signal|hazard|lock|stove|fridge|oven|server_rack|drawers|basket_(red|green)|label_voltage|iron|lantern_stone_metal|till_keys)/, 7850, 0.0012, { bends: 250 }),
  stone: of(/^(stone|granite|marble|slate|sandstone|cobble|paving|natural|mossy|lantern_stone|column|relief|kerb|reef|asteroid|moon_|obelisk|cuneiform|tablet|rock|terrazzo|mosaic|natural_stone|flag)/, 2500, Infinity, { bends: 10 }), concrete: of(/^(concrete|asphalt|road|render|regolith_block)/, 2400, Infinity, { bends: 4 }), brick: of(/^(brick|firebrick|roof_|tile_|chimney)/, 1900, Infinity, { bends: 3 }),
  ceramic: of(/^(porcelain|ceramic|pot_|basin|sink_white|enamel_bath)/, 2300, 0.008, { bends: 40 }), plaster: of(/^(plaster|paint_|board_)/, 800, 0.025, { bends: 3 }),
  wood: of(/^(wood|lacquer_|plywood|laminate|bark|panel_|crate_wood|chest|barrel|bucket|parquet|torii|facade|door_|tansu|bookcase|shelf|bench|piano|pegboard|wicker|basket|beam)/, 650, 0.02, { bends: 40 }), wax: of(/^(wax|candle|glue|tar)/, 900),
  plastic: of(/./, 1050, 0.0025, { bends: 45 }),
}
const known = new Map()
export const materialOf = texture => {
  if (!known.has(texture)) {
    const [name, it] = Object.entries(MATERIALS).find(([, { match }]) => match.test(texture))
    known.set(texture, { name, ...it })
  }
  return known.get(texture)
}

// The skin of a part in square metres and the room inside it in cubic metres
function sized(triangles) {
  let area = 0, room = 0
  for (const { p: [a, b, c], n } of triangles) {
    const x = cross(sub(b, a), sub(c, a)), out = n.reduce((sum, v) => sum + dot(v, x), 0) < 0 ? -1 : 1
    area += Math.hypot(...x) / 2
    room += (out * dot(a, x)) / 6
  }
  return { area, room: Math.max(0, room) }
}
// A rather rough skin weighs the same as a fine one, but not where it is too thin for that. Clothes only need their area
const built = ({ cling, bone, follow, ...part }, rough = 1.7) => {
  const thick = part.cell && (rough > 3 || part.blobs.every(({ r, flat = [1] }) => Math.max(...r) * Math.min(...flat) > part.cell * 2))
  return build([thick ? { ...part, cell: part.cell * rough, fine: undefined } : part], {})
}
// What one part weighs. What is open or flat is only as thick as its wall, and no more than a few millimetres
const OPEN = new Set(['panel', 'sheet', 'lock'])
function partWeighs(part) {
  const { density, wall, fill } = materialOf(part.texture?.split('@')[0] ?? '')
  if (!density || part.shape === 'visage' || part.shape === 'ear') return 0
  const { area, room } = sized(built(part))
  if (part.shape === 'lock') return area * 0.02
  if (OPEN.has(part.shape) || part.open) return area * Math.min(wall, 0.003) * density
  const own = area ? Math.min(room, area * wall) : 0
  return own * density + (room - own) * fill
}

// A person. Shares of the weight of a grown person of 1.75 m, scaled by how long and how wide each part of this one is
const SHARES = { head: 5.7, torso: 34.5, arms: 7.2, legs: 22.6 }
export function bodyWeighs(rig) {
  if (rig.bodyKg != null) return rig.bodyKg
  const m = measure(rig), { weight = 0, muscle = 0, masculine = 0 } = rig, { shoulders, hips, girth, limbs } = m.wide, fat = Math.max(0, weight), thin = Math.min(0, weight), wide = ((shoulders + hips) / 2) * girth
  return SHARES.head * m.head ** 3 + SHARES.torso * m.torso * wide * (1 + fat * 0.5 + thin * 0.24 + muscle * 0.14 + masculine * 0.07) + SHARES.arms * m.arm * limbs ** 2 * (1 + fat * 0.3 + thin * 0.25 + muscle * 0.35 + masculine * 0.12) + SHARES.legs * m.leg * limbs ** 2 * (1 + fat * 0.3 + thin * 0.2 + muscle * 0.14)
}
const SKINNED = /^(skin_|hair_|scales|pelt_)/
// What a prop weighs, in kilos. One that says so itself is right, and a rig with a body weighs that and what it wears
export function weighs(prop) {
  if (prop.kilos !== undefined) return prop.kilos
  const biped = prop.rig?.kind === 'biped'
  let sum = biped ? bodyWeighs(prop.rig) : 0
  for (const part of prop.parts) {
    // Clothes cover a body and have nothing else in them
    if (biped && SKINNED.test(part.texture ?? '')) continue
    const { name, density, wall } = materialOf(part.texture?.split('@')[0] ?? ''), worn = biped && (part.shape === 'flesh' || name === 'cloth' || name === 'leather')
    sum += worn ? (part.shape === 'visage' ? 0 : sized(built(part, 3.5)).area * Math.min(wall, 0.0012) * density) : partWeighs(part)
  }
  return sum
}
// Three figures are enough for anyone
export const rounded = kilos => +kilos.toPrecision(3)
