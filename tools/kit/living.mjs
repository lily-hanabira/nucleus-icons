// Signs of life for props.mjs: people and what they wear, animals, the reef, the larder and what is left in the end
import { range } from '../pixels.mjs'
import { box, panel, lathe, tube, ball, each, ring, shift } from '../prop-lib.mjs'
import { head, person } from '../../scripts/lib/person.js'
import { bind, measure, toesOf } from '../../scripts/lib/humanoid.js'
import { blob, eyed } from './beasts.mjs'
import { onSkin } from '../../scripts/lib/flesh.js'
import { boned, facing, limb } from '../../scripts/lib/shapes.js'

const round = { fit: 'face' }
// The near half of an eyeball, looking along +z until it is turned
const eye = (texture, r, at, extra) => ball(texture, r, at, { ...round, arc: 180, sides: 8, ...extra })
// Something long and round lying along z, its nose toward +z. The profile runs from the nose back
const lying = (texture, profile, at, extra) => lathe(texture, profile, at, { turn: [-90, 0, 0], sides: 12, ...extra })

export function living({ kind, prop, rigged, props }) {
  kind('people')
  const one = (name, look) => {
    const { parts, rig } = person(look)
    rigged(name, rig, parts)
  }
  const iron = { sleeve: 'chainmail', legs: 'plate_steel', feet: 'plate_steel', gloves: 'plate_steel', collar: 'chainmail' }
  one('knight', { ...iron, face: 'feminine_strong', build: 'athletic', pose: { action: 'guard' }, top: 'garment_surcoat', skirt: 'cotton_red', cut: 'bald', gear: ['great_helm', 'pauldrons', 'sword', 'shield'] })
  one('knight_captain', { ...iron, face: 'masculine', build: 'muscular', pose: { move: 'relax' }, top: 'armour_breastplate', skirt: 'cotton_blue', legs: 'plate_gilt', skin: 'brown', iris: 'dark', hair: 'black', cut: 'cropped', beard: 'short', brows: 'thick', marks: ['scar_cheek'], gear: ['pauldrons:plate_gilt', 'cape:wool_navy', 'scabbard'] })
  one('guard', { face: 'masculine_heavy', build: 'stocky', pose: { action: 'staff' }, top: 'brigandine', skirt: 'homespun_rust', sleeve: 'gambeson', legs: 'homespun_brown', gloves: 'leather_brown', skin: 'olive', hair: 'black', cut: 'cropped', beard: 'moustache', brows: 'straight', gear: ['kettle_helm', 'spear'] })
  one('mage', { face: 'elder_masculine', build: 'slim', pose: { action: 'staff' }, robe: 'garment_robe_mage', sleeve: 'satin_violet', feet: 'leather_black', iris: 'blue', hair: 'white', cut: 'long', beard: 'full', brows: 'thick', marks: ['wrinkles_brow', 'wrinkles_eyes'], nose: 'hooked', gear: ['wizard_hat:satin_violet', 'staff'] })
  one('witch', { face: 'elder_feminine', build: 'thin', pose: { action: 'read', mood: 'smug' }, robe: 'garment_robe_necromancer', sleeve: 'cotton_black', feet: 'leather_black', skin: 'green', iris: 'amber', eyes: 'upturned', hair: 'black', cut: 'long', mouth: 'smirk', nose: 'long', marks: ['mole', 'wrinkles_mouth'], ears: 'pointed', gear: ['wizard_hat:cotton_black', 'book:spells'] })
  one('elf', { species: 'elf', face: 'feminine_sharp', pose: { move: 'relax' }, top: 'garment_tunic', skirt: 'homespun_green', sleeve: 'linen_natural', legs: 'suede', feet: 'leather_tan', skin: 'porcelain', iris: 'green', eyes: 'upturned', hair: 'blonde', cut: 'long', gear: ['cloak_short:homespun_green', 'quiver', 'bow'] })
  one('priest', { face: 'masculine_soft', pose: { action: 'read' }, robe: 'garment_vestment', sleeve: 'cotton_white', feet: 'leather_black', skin: 'umber', iris: 'dark', hair: 'grey', cut: 'balding', beard: 'short', mouth: 'smile', marks: ['wrinkles_brow', 'wrinkles_eyes'], gear: ['beads', 'book'] })
  one('bishop', { face: 'elder_masculine', build: 'overweight', pose: { action: 'staff' }, robe: 'garment_vestment', sleeve: 'cotton_white', feet: 'leather_black', skin: 'golden', eyes: 'narrow', hair: 'white', cut: 'cropped', marks: ['wrinkles_eyes', 'wrinkles_mouth'], gear: ['cape:brocade_gold', 'mitre', 'crozier'] })
  one('monk', { face: 'round', build: 'overweight', pose: { move: 'kneel', action: 'pray' }, robe: 'garment_habit', sleeve: 'homespun_brown', skin: 'rose', hair: 'brown', cut: 'tonsure', eyes: 'closed', collar: 'homespun_brown', nose: 'broad' })
  one('monk_temple', { face: 'masculine_soft', pose: { action: 'sweep' }, robe: 'garment_kesa', sleeve: 'wool_grey', feet: 'straw_woven', skin: 'golden', iris: 'dark', eyes: 'narrow', cut: 'bald', mouth: 'smile', nose: 'button', gear: ['broom'] })
  one('farmer', { face: 'masculine', build: 'athletic', pose: { action: 'staff' }, top: 'garment_shirt_laced', sleeve: 'linen_natural', legs: 'homespun_brown', skin: 'tan', iris: 'hazel', hair: 'auburn', cut: 'parted', beard: 'short', mouth: 'smile', marks: ['dirt'], gear: ['straw_hat', 'pitchfork'] })
  one('innkeeper', { face: 'masculine_heavy', build: 'obese', pose: { action: 'hold', mood: 'happy' }, top: 'garment_apron', skirt: 'linen_natural', sleeve: 'cotton_blue', legs: 'homespun_brown', skin: 'rose', iris: 'blue', hair: 'auburn', cut: 'receding', beard: 'handlebar', mouth: 'smile', marks: ['blush'], nose: 'broad', gear: ['mug'] })
  one('villager', { face: 'feminine_soft', pose: { action: 'hold_left' }, top: 'garment_bodice', skirt: 'homespun_rust', hem: 0.74, sleeve: 'linen_natural', legs: 'linen_natural', skin: 'freckled', iris: 'green', eyes: 'lashes', hair: 'auburn', cut: 'braid', mouth: 'smile', marks: ['blush'], nose: 'button', gear: ['basket'] })
  one('beggar', { face: 'gaunt', build: 'thin', pose: { move: 'sit_ground', mood: 'sad' }, top: 'garment_patched', sleeve: 'burlap', legs: 'homespun_brown', feet: 'burlap', skin: 'olive', eyes: 'tired', hair: 'grey', cut: 'balding', beard: 'full', mouth: 'frown', marks: ['dirt', 'wrinkles_brow', 'wrinkles_eyes'] })
  one('monarch', { face: 'feminine_strong', pose: { move: 'sit', action: 'hold_low' }, robe: 'garment_robe_crimson', sleeve: 'velvet_red', feet: 'satin_gold', skin: 'deep', eyes: 'lashes', hair: 'black', cut: 'braid', mouth: 'berry', marks: ['eyeshadow'], collar: 'pelt_white', gear: ['crown', 'scepter'] })
  one('peasant', { face: 'elder_feminine', build: 'stocky', pose: { action: 'hands_on_hips' }, top: 'garment_apron', skirt: 'homespun_brown', hem: 0.78, sleeve: 'homespun_rust', legs: 'linen_natural', skin: 'golden', hair: 'grey', cut: 'bun', mouth: 'thin', marks: ['wrinkles_brow', 'wrinkles_eyes'], gear: ['pouch'] })
  one('ranger', { face: 'masculine_sharp', build: 'athletic', pose: { move: 'sneak' }, top: 'leather_studded', skirt: 'homespun_green', sleeve: 'homespun_green', legs: 'suede', gloves: 'leather_brown', skin: 'fair', iris: 'grey', hair: 'brown', cut: 'swept', beard: 'stubble', gear: ['hood:homespun_green', 'cloak_short:homespun_green', 'quiver', 'bow'] })
  // Modern
  one('person_casual', { face: 'masculine_soft', pose: { action: 'phone' }, top: 'garment_hoodie', sleeve: 'wool_grey', feet: 'shoe_canvas', skin: 'brown', hair: 'curly_black', cut: 'curly', mouth: 'smile', worn: 'glasses_square', gear: ['phone', 'backpack'] })
  one('person_tshirt', { face: 'feminine', build: 'athletic', pose: { move: 'walk', seconds: 0.12 }, sleeves: 'short', feet: 'cotton_white', iris: 'blue', hair: 'blonde', cut: 'ponytail', eyes: 'lashes', mouth: 'smile', marks: ['freckles'], nose: 'button' })
  one('person_suit', { face: 'masculine_sharp', build: 'slim', pose: { move: 'walk', action: 'carry', seconds: 0.12 }, top: 'garment_suit', sleeve: 'cotton_black', legs: 'cotton_black', feet: 'leather_black', skin: 'golden', iris: 'dark', eyes: 'narrow', hair: 'black', cut: 'parted', brows: 'straight', gear: ['briefcase'] })
  one('person_flannel', { face: 'masculine', build: 'overweight', pose: { move: 'relax', action: 'fold_arms' }, top: 'garment_shirt_flannel', sleeve: 'flannel_plaid', feet: 'leather_tan', skin: 'tan', iris: 'green', hair: 'brown', cut: 'topknot', beard: 'full', mouth: 'smile' })
  one('person_dress', { face: 'feminine', build: 'overweight', pose: { action: 'wave', mood: 'joyful' }, top: 'garment_dress', skirt: 'floral_print', hem: 0.5, sleeve: 'cotton_red', sleeves: 'short', shorts: 'none', feet: 'leather_black', skin: 'deep', eyes: 'lashes', hair: 'curly_black', cut: 'afro', mouth: 'smile', marks: ['dimples'] })
  one('person_puffer', { face: 'youth', build: 'slim', pose: { move: 'relax' }, top: 'puffer_nylon', sleeve: 'puffer_nylon', legs: 'corduroy', skin: 'porcelain', iris: 'grey', hair: 'pink', cut: 'undercut', ears: 'small', mouth: 'thin', collar: 'puffer_nylon', gear: ['beanie', 'scarf:wool_grey'] })
  one('person_jogger', { face: 'feminine_sharp', build: 'athletic', pose: { move: 'jog', seconds: 0.1 }, top: 'hi_vis', sleeve: 'hi_vis', sleeves: 'short', shorts: 'short', legs: 'cotton_black', feet: 'shoe_canvas', skin: 'umber', hair: 'black', cut: 'bun', gear: ['headband:cotton_white'] })
  one('scientist', { face: 'feminine_sharp', pose: { action: 'hold_left', mood: 'focused' }, top: 'garment_labcoat', skirt: 'cotton_white', hem: 0.5, sleeve: 'cotton_white', legs: 'cotton_black', feet: 'leather_black', skin: 'umber', hair: 'black', cut: 'bun', worn: 'glasses_round', gear: ['clipboard'] })
  one('operator', { face: 'feminine', pose: { move: 'sit', action: 'type' }, top: 'garment_uniform', sleeve: 'cotton_blue', legs: 'wool_navy', feet: 'leather_black', skin: 'olive', iris: 'dark', hair: 'black', cut: 'fringe', gear: [{ item: 'headphones', under: true }] })
  one('worker', { face: 'elder_masculine', build: 'overweight', pose: { action: 'hands_on_hips' }, top: 'garment_vest_hi_vis', sleeve: 'cotton_blue', feet: 'leather_tan', gloves: 'leather_tan', iris: 'grey', hair: 'grey', cut: 'cropped', beard: 'stubble', marks: ['wrinkles_brow'], gear: ['hard_hat'] })
  one('shopkeeper', { face: 'feminine_soft', pose: { move: 'relax', action: 'hands_on_hips', mood: 'happy' }, top: 'garment_apron', sleeve: 'cotton_white', sleeves: 'short', legs: 'cotton_black', feet: 'shoe_canvas', skin: 'tan', iris: 'hazel', eyes: 'lashes', hair: 'brown', cut: 'ponytail', mouth: 'smile', marks: ['blush'] })
  one('reader', { face: 'elder_feminine', pose: { move: 'sit', action: 'read' }, top: 'aran_cable', sleeve: 'aran_cable', legs: 'corduroy', feet: 'fleece', skin: 'rose', iris: 'blue', hair: 'white', cut: 'bob', worn: 'glasses_round', mouth: 'smile', marks: ['wrinkles_eyes', 'blush'], gear: ['book'] })
  one('drinker', { species: 'dwarf', face: 'masculine', build: 'stocky', pose: { move: 'sit', action: 'drink', mood: 'happy', seconds: 2.2 }, top: 'garment_tunic', sleeve: 'homespun_green', legs: 'homespun_brown', iris: 'green', hair: 'auburn', cut: 'long', beard: 'full', mouth: 'smile', marks: ['blush'], gear: ['mug'] })
  one('diner', { face: 'masculine_sharp', pose: { move: 'sit', action: 'eat', seconds: 0.2 }, top: 'garment_shirt_laced', sleeve: 'linen_natural', legs: 'suede', skin: 'brown', iris: 'amber', hair: 'black', cut: 'long', worn: 'eyepatch', mouth: 'smirk', marks: ['tattoo'], gear: ['drumstick'] })
  // Who one meets in shops and schools
  one('baker', { face: 'masculine_heavy', build: 'overweight', pose: { move: 'relax', action: 'hold_both', mood: 'happy' }, top: 'garment_apron', skirt: 'cotton_white', sleeve: 'cotton_white', legs: 'houndstooth', feet: 'leather_black', skin: 'olive', iris: 'brown', hair: 'black', cut: 'cropped', beard: 'handlebar', mouth: 'smile', gear: ['beanie:cotton_white'] })
  one('florist', { face: 'feminine_strong', pose: { action: 'hold' }, top: 'garment_apron', skirt: 'cotton_green', sleeve: 'cotton_green', sleeves: 'short', legs: 'denim', feet: 'leather_brown', skin: 'freckled', iris: 'green', hair: 'auburn', cut: 'bun', mouth: 'smile', marks: ['freckles'], gear: ['headband:cotton_yellow'] })
  one('barber', { face: 'masculine', build: 'athletic', pose: { action: 'hold_both' }, top: 'garment_shirt_laced', sleeve: 'cotton_white', sleeves: 'short', legs: 'cotton_black', feet: 'leather_black', skin: 'tattooed', iris: 'dark', hair: 'black', cut: 'undercut', beard: 'full', brows: 'thick' })
  one('model', { face: 'feminine_sharp', build: 'slim', pose: { move: 'relax', action: 'hands_on_hips' }, top: 'cotton_black', skirt: 'cotton_black', hem: 0.6, sleeve: 'cotton_black', legs: 'cotton_black', feet: 'leather_black', skin: 'deep', iris: 'amber', eyes: 'upturned', brows: 'arched', hair: 'black', cut: 'bun', mouth: 'berry', gear: ['scarf:satin_gold'] })
  one('mechanic', { face: 'feminine', build: 'athletic', pose: { action: 'hold' }, top: 'denim', sleeve: 'denim', legs: 'denim', feet: 'leather_black', skin: 'brown', iris: 'dark', hair: 'curly_black', cut: 'curly', mouth: 'smile', marks: ['dirt'], gloves: 'leather_black', gear: ['cap'] })
  one('teacher', { face: 'masculine_soft', pose: { action: 'point' }, top: 'corduroy', sleeve: 'corduroy', legs: 'wool_grey', feet: 'leather_brown', skin: 'umber', iris: 'dark', hair: 'grey', cut: 'receding', beard: 'short', worn: 'glasses_round', mouth: 'smile' })
  one('publican', { face: 'elder_feminine', build: 'stocky', pose: { action: 'hold', mood: 'happy' }, top: 'garment_bodice', skirt: 'cotton_black', sleeve: 'cotton_red', legs: 'cotton_black', feet: 'leather_black', skin: 'rose', iris: 'blue', hair: 'blonde', cut: 'bob', mouth: 'red', marks: ['wrinkles_eyes', 'blush'] })
  // On their way home with something. wear puts another shop's name on the bag
  one('shopper', { face: 'feminine_soft', build: 'average', pose: { move: 'walk', action: 'carry', seconds: 0.1 }, top: 'wool_grey', skirt: 'wool_grey', hem: 0.55, sleeve: 'wool_grey', legs: 'denim', feet: 'leather_brown', skin: 'golden', iris: 'dark', hair: 'black', cut: 'bob', mouth: 'smile', gear: ['carrier', 'scarf:cotton_red'] })
  one('shopper_tweed', { face: 'elder_masculine', build: 'overweight', pose: { move: 'walk', action: 'carry', seconds: 0.4 }, top: 'tweed', sleeve: 'tweed', legs: 'corduroy', feet: 'leather_brown', skin: 'rose', iris: 'blue', hair: 'white', cut: 'balding', beard: 'moustache', brows: 'thick', mouth: 'smile', marks: ['wrinkles_eyes'], gear: ['carrier', 'cap:tweed'] })
  one('shopper_basket', { face: 'masculine_sharp', build: 'slim', pose: { move: 'relax', action: 'hold_left' }, top: 'garment_hoodie', sleeve: 'cotton_green', legs: 'denim', feet: 'shoe_canvas', skin: 'deep', iris: 'brown', hair: 'curly_black', cut: 'cropped', mouth: 'smile', gear: ['basket_shop'] })
  const uniform = { species: 'child', build: 'slim', top: 'cotton_green', sleeve: 'cotton_green', collar: 'cotton_white', legs: 'wool_grey', feet: 'leather_black' }
  one('pupil', { ...uniform, face: 'youth', pose: { move: 'run' }, skin: 'golden', hair: 'black', cut: 'fringe', mouth: 'smile', gear: ['backpack'] })
  one('pupil_curly', { ...uniform, face: 'youth', pose: { action: 'wave' }, skin: 'deep', hair: 'curly_black', cut: 'curly', mouth: 'grin', worn: 'glasses_round' })
  one('pupil_pigtails', { ...uniform, face: 'youth', pose: { move: 'sit' }, skin: 'freckled', iris: 'blue', hair: 'auburn', cut: 'pigtails', mouth: 'smile', marks: ['freckles'] })
  // Out there
  one('astronaut', { face: 'feminine_strong', build: 'stocky', pose: { action: 'wave' }, top: 'garment_spacesuit', sleeve: 'module_quilted', legs: 'module_quilted', feet: 'plastic_grey', gloves: 'plastic_grey', gear: ['helmet_space', 'life_support'] })
  one('pilot', { face: 'masculine_sharp', build: 'athletic', pose: { move: 'relax', action: 'hands_on_hips', mood: 'happy' }, top: 'garment_flightsuit', sleeve: 'ripstop', legs: 'ripstop', feet: 'leather_black', gloves: 'leather_black', skin: 'umber', iris: 'hazel', hair: 'black', cut: 'cropped', mouth: 'smirk', gear: ['helmet_pilot'] })
  one('ship_captain', { face: 'feminine_sharp', pose: { move: 'sit', mood: 'focused' }, top: 'garment_uniform', sleeve: 'cotton_black', legs: 'cotton_black', feet: 'leather_black', skin: 'tan', iris: 'grey', hair: 'grey', cut: 'swept', brows: 'arched' })
  one('trooper', { face: 'masculine', build: 'muscular', pose: { action: 'guard' }, top: 'garment_exosuit', sleeve: 'hull_dark', legs: 'hull_dark', feet: 'hull_dark', gloves: 'rubber', gear: ['helmet_space:hull_dark', 'life_support'] })
  // Others
  one('gnome', { species: 'gnome', face: 'masculine_soft', pose: { action: 'point' }, top: 'garment_tunic', sleeve: 'cotton_red', legs: 'cotton_blue', skin: 'rose', iris: 'blue', hair: 'white', cut: 'cropped', beard: 'full', mouth: 'smile', marks: ['blush'], gear: ['wizard_hat:cotton_red', 'pouch'] })
  one('goblin', { species: 'goblin', build: 'slim', pose: { move: 'sneak', mood: 'smug' }, top: 'garment_patched', sleeve: 'burlap', sleeves: 'short', legs: 'burlap', shorts: 'short', feet: 'skin_green', cut: 'bald', gear: ['dagger', 'pouch'] })
  one('orc', { species: 'orc', face: 'masculine', build: 'muscular', pose: { action: 'staff', mood: 'angry' }, top: 'leather_studded', skirt: 'pelt_bear', sleeves: 'none', legs: 'pelt_bear', feet: 'leather_black', brows: 'angry', hair: 'black', cut: 'mohawk', mouth: 'thin', marks: ['warpaint', 'scar_eye'], gear: [{ item: 'pauldrons:plate_rusted', mount: 'shoulder_l' }, { item: 'battleaxe', mount: 'upright_r' }] })
  one('ogre', { species: 'ogre', face: 'masculine_heavy', build: 'overweight', pose: { move: 'relax', action: 'guard_2h', mood: 'angry' }, top: 'burlap', sleeves: 'none', skirt: 'pelt_bear', legs: 'skin_olive', feet: 'skin_olive', brows: 'thick', hair: 'black', mouth: 'frown', gear: ['warhammer'] })
  one('troll', { species: 'troll', face: 'masculine_sharp', build: 'athletic', pose: { action: 'staff' }, top: 'pelt_fox', sleeves: 'none', skirt: 'leather_tan', legs: 'skin_blue', feet: 'skin_blue', hair: 'auburn', cut: 'mohawk', marks: ['tattoo'], gear: ['beads', 'spear'] })
  one('undead', { face: 'gaunt', build: 'thin', pose: { action: 'zombie' }, top: 'garment_patched', sleeve: 'burlap', sleeves: 'short', legs: 'homespun_brown', feet: 'skin_undead', skin: 'undead', iris: 'blind', eyes: 'wide', hair: 'grey', cut: 'balding', mouth: 'teeth', marks: ['burn'] })
  const fluke = (b, m) => [limb('scales_fish', [0, m.hip + 0.07, 0], [0, 0.12, 0], 0.168, 0.034, { radii: [[0.12, 0.172], [0.45, 0.115], [0.75, 0.07]], sides: 14, stretch: [1.05, 1, 0.9], follow: { axis: 'y', stops: [['hips', 0.04], ['thigh_r', 0.22], ['thigh_r', 0.36], ['shin_r', 0.56], ['shin_r', 0.7], ['foot_r', 0.82]] } }), ...boned('foot_r', [-1, 1].map(s => box('fin', [0.16, 0.34, 0.012], [s * 0.015, 0.15, 0], { turn: [0, 0, s * -150], taper: [1.7, 1], tile: 0.2, double: true })))]
  one('merfolk', { face: 'feminine', pose: { move: 'undulate', mood: 'happy' }, tail: fluke, top: 'scales_fish', sleeves: 'none', skin: 'blue', iris: 'arcane', hair: 'blue', cut: 'long', ears: 'elf', marks: ['gills', 'scales'], mouth: 'smile', eyes: 'upturned' })
  one('explorer', { face: 'feminine_strong', build: 'athletic', pose: { action: 'hold' }, top: 'garment_shirt_laced', sleeve: 'linen_natural', legs: 'suede', skin: 'tan', iris: 'grey', hair: 'brown', cut: 'bob', mouth: 'smile', marks: ['dirt', 'freckles'], gear: ['fedora', 'backpack', 'lantern'] })
  one('visitor', { species: 'alien', pose: { action: 'cast_channel' }, feet: 'leather_black', robe: 'garment_robe_necromancer', sleeve: 'cotton_black' })
  one('acolyte', { species: 'alien', pose: { action: 'pray' }, feet: 'leather_black', robe: 'garment_habit', sleeve: 'homespun_brown', gear: [{ item: 'hood:homespun_brown', under: true }] })
  // A head like any other, all of one stone
  const carved = head({ face: 'masculine', cut: 'curly', brows: null, nose: 'hooked' }).map(({ bone, pulls, follow, layers, tones, ...p }) => ({ ...p, texture: p.texture.includes('@') ? p.texture.replace(/^[^@]+/, 'marble') : 'marble', tile: 0.4, at: [p.at[0], p.at[1] + 0.36, p.at[2]] }))
  prop('bust', tube('marble', 0.14, 0.05), tube('marble', 0.07, 0.1, [0, 0.05, 0], { top: 0.05 }), ball('marble', 0.13, [0, 0.12, 0], { stretch: [1.4, 0.8, 0.8], tile: 0.4, sides: 16 }), carved)

  kind('reef')
  // A fish hangs in the air at its middle, as it does in water
  const fish = (texture, long, { tall = 0.2, thin = 0.5, fin = 'fin', tail = 0.28, skin } = {}) => {
    const r = long * tall, half = long * 0.4, own = skin ?? `fish_${texture}`, flat = [thin, 1, Math.min(1, (long * 0.27) / r)], at = [0, 0, 0], nose = half - r * 0.4 * flat[2]
    const vane = (from, to, r0, r1, line = 1, bone = 'mid') => blob(bone, from.map(v => v * long), to.map(v => v * long), r0 * long, r1 * long, { flat: [0.2, 1, 1], line, soft: long * 0.03 })
    // Body and fins are one skin, which bends from a third of the way back
    const { skin: whole, parts } = eyed({
      shape: 'flesh', at, afloat: true, texture: own, cell: long * 0.026, soft: long * 0.09, fine: { x: [-long * 0.02, long * 0.02, 0.3] }, blobs: [
        blob('front', [0, r * 0.04, nose], [0, 0, long * 0.06], r * 0.4, r * 0.96, { flat }), blob('mid', [0, 0, long * 0.06], [0, 0, -long * 0.12], r * 0.96, r * 0.8, { flat }), blob('tail', [0, 0, -long * 0.12], [0, 0, -long * 0.37], r * 0.8, Math.min(r * 0.3, long * 0.045), { flat }),
        blob('jaw', [0, -r * 0.34, nose - r * 0.35], [0, -r * 0.14, nose + r * 0.12], r * 0.3, r * 0.2, { flat, soft: long * 0.03 }),
        each([-1, 1], s => vane([0, 0, -0.36], [0, s * tail * 0.62, -0.38 - tail * 0.62], 0.036, 0.03, 2, 'tail')), vane([0, 0, -0.36], [0, 0, -0.4 - tail * 0.3], 0.04, 0.05, 2, 'tail'),
        vane([0, tall * 0.85, 0.07], [0, tall * 1.12, -0.07], 0.05, 0.065), vane([0, tall * 1.12, -0.07], [0, tall * 0.75, -0.2], 0.065, 0.025), vane([0, -tall * 0.7, -0.08], [0, -tall * 1.02, -0.17], 0.045, 0.04),
      ].flat(9), lines: [{ path: [[0, 0, half], [0, 0, -half]], tile: half * 2, round: 1, wrap: 'side' }, { path: [at, [0, 0, -long]], plane: [2, 1], tile: long * 0.4, texture: fin }, { path: [at, [0, 0, -long]], plane: [1, 2], tile: long * 0.4, texture: fin }],
    }, { texture: 'eye_fish', bare: true, r: long * 0.028, side: [r * 0.2, half - long * 0.115], yaw: 68, deep: 0.15 + thin * 0.4, dig: 0.4, bone: 'front' })
    return [whole, parts, each([['r', -1], ['l', 1]], ([n, s]) => {
      const root = onSkin(whole, [s * long, -r * 0.22, long * 0.1], [-s, 0, 0]).at, p = (x, y, z) => [root[0] + s * x * long, root[1] + y * long, root[2] + z * long]
      return { shape: 'flesh', at, afloat: true, texture: fin, cell: long * 0.018, soft: long * 0.02, bone: `fin_${n}`, blobs: [blob(null, p(-0.02, 0, 0), p(0.035, -0.05, -0.1), 0.022 * long, 0.045 * long, { flat: [0.25, 1, 1] })], lines: [{ path: [at, [0, 0, -long]], plane: [1, 2], tile: long * 0.4 }] }
    })].flat(9)
  }
  const shoal = (name, long, opts, extra = []) => rigged(`fish_${name}`, { kind: 'fish', long }, [...fish(name, long, opts), ...extra.flat(9)])
  for (const [name, long, opts] of [['clown', 0.12, { tall: 0.22 }], ['tang', 0.24, { tall: 0.29, thin: 0.3 }], ['angel', 0.2, { tall: 0.36, thin: 0.25 }], ['gold', 0.12, { tall: 0.24, thin: 0.7, tail: 0.4 }], ['koi', 0.5, { tall: 0.15, thin: 0.75 }], ['tuna', 1.6, { tall: 0.16, thin: 0.7, fin: 'shark_skin' }], ['salmon', 0.7, { tall: 0.15, thin: 0.6, fin: 'shark_skin' }], ['trout', 0.45, { tall: 0.16, thin: 0.6 }], ['mackerel', 0.35, { tall: 0.13, thin: 0.7, fin: 'shark_skin' }], ['parrot', 0.45, { tall: 0.22, thin: 0.5 }], ['piranha', 0.25, { tall: 0.27, thin: 0.45, fin: 'shark_skin' }], ['rainbow', 0.25, { tall: 0.22 }]]) shoal(name, long, opts)
  rigged('shark', { kind: 'fish', long: 2.6 }, [...fish('shark', 2.6, { tall: 0.11, thin: 0.95, fin: 'shark_skin', tail: 0.2 }), ...boned('mid', box('shark_skin', [0.035, 0.42, 0.44], [0, 0.22, 0.02], { turn: [-30, 0, 0], taper: [0.6, 0.25], tile: 0.6 })), ...boned('front', each([-1, 1], s => box('shark_skin', [0.17, 0.62, 0.035], [s * 0.2, -0.12, 0.34], { turn: [0, s * 30, s * -112], taper: [0.35, 0.6], tile: 0.6 })))])
  shoal('puffer', 0.24, { tall: 0.32, thin: 1, tail: 0.18 }, boned('front', each(range(0, 26), i => {
    const y = 1 - (i + 0.5) / 13, a = i * 2.4, w = Math.sqrt(Math.max(0, 1 - y * y))
    const d = [w * Math.cos(a), y, w * Math.sin(a)]
    return [limb('bone', [d[0] * 0.07, d[1] * 0.07, d[2] * 0.085], [d[0] * 0.092, d[1] * 0.092, d[2] * 0.11], 0.003, 0.0005, { sides: 4 })]
  })))
  const branch = (texture, from, way, long, r, depth, seed) => {
    const to = from.map((v, i) => v + way[i] * long), out = [limb(texture, from, to, r, r * 0.75, { sides: 6, tile: 0.2 }), ball(texture, r * 0.78, to, { sides: 6, rings: 4, tile: 0.2, at: [to[0], to[1] - r * 0.78, to[2]] })]
    if (!depth) return out
    return [...out, ...range(0, 2 + (seed % 2)).flatMap(i => {
      const a = seed * 1.7 + i * 2.3, next = [way[0] * 0.5 + Math.sin(a) * 0.7, way[1] * 0.8 + 0.25, way[2] * 0.5 + Math.cos(a) * 0.7], size = Math.hypot(...next)
      return branch(texture, to, next.map(v => v / size), long * 0.75, r * 0.72, depth - 1, seed * 3 + i * 7 + 1)
    })]
  }
  const base = (texture, r) => lathe(texture, [[r, 0], [r * 0.9, r * 0.35], [r * 0.45, r * 0.6], [0, r * 0.66]], [0, 0, 0], { sides: 9, tile: 0.4 })
  for (const [name, seed] of [['red', 1], ['orange', 2], ['violet', 5], ['bleached', 4]]) prop(`coral_${name}`, base('reef_rock', 0.16), range(0, 4).flatMap(i => branch(`coral_${name}`, [Math.sin(i * 1.6) * 0.05, 0.08, Math.cos(i * 1.6) * 0.05], [Math.sin(i * 1.6) * 0.5, 0.85, Math.cos(i * 1.6) * 0.5], 0.15, 0.026, 2, seed + i)))
  prop('coral_brain', base('reef_rock', 0.3), ball('coral_brain', 0.26, [0, 0.08, 0], { squash: 0.8, tile: 0.4, sides: 14 }), ball('coral_brain_green', 0.13, [0.27, 0.0, 0.14], { squash: 0.85, tile: 0.3 }))
  prop('coral_fan', base('reef_rock', 0.14), each([0, 24], a => lathe('coral_fan', [[0.004, 0], [0.34, 0.004]], [Math.sin(a) * 0.04, 0.06, a * -0.003], { arc: 170, sides: 12, open: 'both', double: true, turn: [-90, a * 2, 0], tile: 0.4, at: [a * 0.004, 0.06, a * -0.004] })), limb('coral_pink', [0, 0.05, 0], [0, 0.2, 0], 0.02, 0.008))
  prop('coral_tube', base('reef_rock', 0.2), each([[0, 0, 0.5], [0.11, 0.03, 0.36], [-0.1, 0.04, 0.42], [0.03, -0.1, 0.3], [-0.04, 0.12, 0.24]], ([x, z, h], i) => lathe(i % 2 ? 'sea_sponge' : 'coral_tube', [[0.035, 0], [0.055, h * 0.8], [0.062, h], [0.04, h], [0.034, h * 0.7]], [x, 0.06, z], { open: 'both', tile: 0.25, sides: 9, turn: [z * 80, 0, -x * 90] })))
  prop('anemone', base('reef_rock', 0.14), tube('coral_orange', 0.08, 0.08, [0, 0.06, 0], { top: 0.1, tile: 0.2 }), each(range(0, 26), i => {
    const a = i * 2.4, r = Math.sqrt(i / 26) * 0.1, x = Math.sin(a) * r, z = Math.cos(a) * r
    return [limb('anemone', [x, 0.13, z], [x * 1.9, 0.26 - r * 0.4, z * 1.9], 0.013, 0.01, { sides: 5, tile: 0.15 }), ball('coral_pink', 0.014, [x * 1.9, 0.25 - r * 0.4, z * 1.9], { sides: 5, rings: 3, tile: 0.1 })]
  }))
  prop('kelp', each([[0, 0, 0], [0.12, 0.06, 60], [-0.1, 0.08, 130], [0.02, -0.12, 200]], ([x, z, a], i) => range(0, 5).map(j => panel('kelp', [0.22, 0.42], [x + Math.sin(j * 1.3 + i) * 0.05, j * 0.36 + 0.02, z], { along: 'y', turn: [Math.sin(j + i) * 10, a + j * 14, Math.cos(j * 1.3 + i) * 8], double: true, repeat: [1, 1] }))))
  prop('starfish', ball('starfish', 0.05, [0, 0, 0], { squash: 0.5, tile: 0.15 }), ring(5, 0.03, ([x, z]) => limb('starfish', [x, 0.02, z], [x * 4.6, 0.012, z * 4.6], 0.03, 0.007, { tile: 0.15 })))
  prop('urchin', ball('urchin', 0.06, [0, 0.02, 0], { tile: 0.2 }), each(range(0, 40), i => {
    const y = 1 - (i + 0.5) / 22, a = i * 2.4, w = Math.sqrt(Math.max(0, 1 - y * y)), d = [w * Math.cos(a), y, w * Math.sin(a)]
    return y < -0.3 ? [] : [limb('urchin', [d[0] * 0.05, 0.08 + d[1] * 0.05, d[2] * 0.05], [d[0] * 0.13, 0.08 + d[1] * 0.13, d[2] * 0.13], 0.004, 0.0008, { sides: 4, tile: 0.1 })]
  }))
  prop('crab', ball('crab_shell', 0.075, [0, 0.04, 0], { squash: 0.5, stretch: [1.35, 1, 1], tile: 0.2 }), each([-1, 1], s => [range(0, 3).map(i => [limb('crab_shell', [s * 0.08, 0.07, -0.04 + i * 0.03], [s * 0.15, 0.1, -0.07 + i * 0.05], 0.011, 0.009, { sides: 5, tile: 0.15 }), limb('crab_shell', [s * 0.15, 0.1, -0.07 + i * 0.05], [s * 0.19, 0, -0.09 + i * 0.06], 0.009, 0.003, { sides: 5, tile: 0.15 })]), limb('crab_shell', [s * 0.07, 0.07, 0.05], [s * 0.13, 0.08, 0.12], 0.015, 0.015, { tile: 0.15 }), ball('crab_shell', 0.034, [s * 0.12, 0.05, 0.14], { stretch: [0.8, 0.7, 1.3], tile: 0.15 }), limb('crab_shell', [s * 0.135, 0.075, 0.17], [s * 0.115, 0.08, 0.23], 0.014, 0.002, { sides: 5, tile: 0.1 }), limb('crab_shell', [s * 0.105, 0.075, 0.17], [s * 0.1, 0.08, 0.215], 0.01, 0.002, { sides: 5, tile: 0.1 }), limb('crab_shell', [s * 0.03, 0.1, 0.06], [s * 0.032, 0.135, 0.07], 0.005, 0.005, { sides: 5 }), ball('leather_black', 0.011, [s * 0.032, 0.13, 0.07], { sides: 6, rings: 4 })]))
  prop('jellyfish', lathe('jellyfish', [[0.19, 0], [0.2, 0.05], [0.17, 0.13], [0.1, 0.19], [0, 0.21]], [0, 0.6, 0], { open: 'bottom', double: true, sides: 14, tile: 0.4 }), ring(9, 0.14, ([x, z], a, i) => [limb('jellyfish', [x, 0.62, z], [x * 0.8 + Math.sin(i) * 0.03, 0.3, z * 0.8], 0.008, 0.006, { sides: 4, tile: 0.2 }), limb('jellyfish', [x * 0.8 + Math.sin(i) * 0.03, 0.3, z * 0.8], [x * 0.9, 0.02 + (i % 3) * 0.06, z * 0.9 + 0.03], 0.006, 0.002, { sides: 4, tile: 0.2 })]))
  prop('turtle', ball('turtle_shell', 0.26, [0, 0.06, 0], { squash: 0.45, stretch: [0.9, 1, 1.15], tile: 0.4, sides: 14 }), ball('scales', 0.24, [0, 0.02, 0], { squash: 0.3, stretch: [0.9, 1, 1.15], tile: 0.4 }), ball('hide_crocodile', 0.075, [0, 0.07, 0.36], { stretch: [0.85, 0.85, 1.2], tile: 0.2 }), each([-1, 1], s => [ball('eye_bird', 0.013, [s * 0.052, 0.12, 0.4], { sides: 6, rings: 4 }), ball('hide_crocodile', 0.11, [s * 0.33, 0.06, 0.2], { stretch: [1.5, 0.25, 0.65], turn: [0, s * 25, 0], tile: 0.2 }), ball('hide_crocodile', 0.07, [s * 0.2, 0.04, -0.28], { stretch: [0.9, 0.3, 1.2], tile: 0.2 })]))
  prop('octopus', ball('octopus_skin', 0.15, [0, 0.14, -0.03], { squash: 1.2, tile: 0.4 }), each([-1, 1], s => eye('eye_goat', 0.036, [s * 0.065, 0.19, 0.085], { turn: [0, s * 20, 0] })), ring(8, 0.07, ([x, z], a, i) => {
    const t = (a + 14) / 57.3
    const spots = [[x, 0.16, z], [Math.sin(t) * 0.22, 0.06, Math.cos(t) * 0.22], [Math.sin(t + 0.25) * 0.36, 0.025, Math.cos(t + 0.25) * 0.36], [Math.sin(t + 0.62) * 0.42, 0.04, Math.cos(t + 0.62) * 0.42]]
    return [0, 1, 2].map(k => limb(k % 2 ? 'octopus_suckers' : 'octopus_skin', spots[k], spots[k + 1], 0.05 - k * 0.015, 0.035 - k * 0.014, { tile: 0.15 }))
  }, 0.5))
  prop('shell_scallop', range(-4, 5).map(i => limb('shell_scallop', [0, 0.012, -0.05], [Math.sin(i * 0.28) * 0.1, 0.02, -0.05 + Math.cos(i * 0.28) * 0.1], 0.005, 0.016, { tile: 0.1 })), box('coral_pink', [0.05, 0.012, 0.02], [0, 0.005, -0.055], { tile: 0.2 }))
  prop('shell_conch', lathe('shell_spiral', [[0.006, 0], [0.03, 0.03], [0.065, 0.09], [0.05, 0.12], [0.034, 0.135], [0.036, 0.15], [0.02, 0.165], [0.02, 0.175], [0, 0.2]], [0, 0.055, 0.1], { turn: [-82, 20, 0], sides: 10, tile: 0.12 }))

  kind('larder')
  const board = [box('wood_maple', [0.42, 0.022, 0.28], [0, 0, 0]), tube('wood_maple', 0.03, 0.022, [0.24, 0, 0], { sides: 10 })]
  const bonePart = (texture, from, to, r) => [limb(texture, from, to, r, r, { tile: 0.2 }), each([from, to], (v, i) => each([-1, 1], s => {
    const d = to.map((q, k) => q - from[k]), far = Math.hypot(...d), side = [-d[2] / far, 0, d[0] / far], knob = Math.abs(d[1]) > far * 0.9 ? [1, 0, 0] : side
    return ball(texture, r * 1.45, [v[0] + knob[0] * s * r * 1.05, v[1] - r * 1.45, v[2] + knob[2] * s * r * 1.05], { sides: 7, rings: 5, tile: 0.2 })
  }))]
  const joint0 = (texture, cap, r, thick, at, extra) => lathe(texture, [[r * 0.94, 0], [r, thick * 0.3], [r, thick * 0.7], [r * 0.94, thick]], at, { cap, sides: 14, tile: 0.2, ...extra })
  prop('steak', joint0('flesh_fat', 'cut_raw', 0.09, 0.028, [0, 0, 0], { stretch: [1.25, 1, 0.9] }), joint0('flesh_fat', 'cut_raw', 0.05, 0.027, [-0.095, 0, 0.035], { stretch: [1.3, 1, 0.9] }))
  prop('steak_grilled', joint0('flesh_roasted', 'flesh_grilled', 0.09, 0.028, [0, 0, 0], { stretch: [1.25, 1, 0.9] }), joint0('flesh_roasted', 'flesh_grilled', 0.05, 0.027, [-0.095, 0, 0.035], { stretch: [1.3, 1, 0.9] }))
  prop('chop', joint0('flesh_fat', 'cut_raw', 0.065, 0.03, [0, 0, 0], { stretch: [1.1, 1, 0.95] }), limb('bone', [0.05, 0.015, 0], [0.17, 0.015, -0.035], 0.011, 0.009, { tile: 0.2 }), ball('bone', 0.013, [0.17, 0.003, -0.035], { sides: 7 }))
  prop('drumstick', lying('flesh_roasted', [[0, 0], [0.03, 0.01], [0.045, 0.045], [0.034, 0.09], [0.014, 0.13], [0, 0.135]], [0, 0.045, 0.06], { tile: 0.2 }), bonePart('bone', [0, 0.045, -0.06], [0, 0.04, -0.12], 0.008).slice(0, 1), each([-0.009, 0.009], x => ball('bone', 0.012, [x, 0.028, -0.122], { sides: 7 })))
  prop('ham', lying('flesh_roasted', [[0.085, 0], [0.105, 0.05], [0.1, 0.13], [0.06, 0.2], [0.025, 0.25]], [0, 0.1, 0.1], { cap: 'cut_ham', sides: 14, tile: 0.3 }), limb('bone', [0, 0.1, -0.14], [0, 0.1, -0.2], 0.014, 0.014, { tile: 0.2 }), each([-0.014, 0.014], x => ball('bone', 0.018, [x, 0.083, -0.205], { sides: 7 })))
  prop('sausages', each(range(0, 5), i => {
    const a = i * 1.05 - 2.1, b = a + 0.86, at = t => [Math.sin(t) * 0.13, -0.16 + Math.cos(t) * -0.13 + 0.14, 0]
    return [limb('flesh_sausage', at(a), at(b), 0.02, 0.02), ball('flesh_sausage', 0.02, [at(a)[0], at(a)[1] - 0.02, 0], { sides: 8 }), ball('flesh_sausage', 0.02, [at(b)[0], at(b)[1] - 0.02, 0], { sides: 8 })]
  }))
  prop('bacon', each([-0.03, 0.03], z => range(0, 5).map(i => box('flesh_bacon', [0.045, 0.004, 0.045], [-0.08 + i * 0.04, 0.006 + (i % 2) * 0.004, z], { turn: [0, 0, i % 2 ? 14 : -14], tile: 0.06 }))))
  prop('salmon_steak', joint0('scales_fish', 'flesh_fish', 0.06, 0.03, [0, 0, 0], { stretch: [0.9, 1, 1.2] }), tube('bone', 0.008, 0.032, [0, 0, 0.0], { sides: 6 }))
  prop('egg_fried', ball('porcelain', 0.06, [0, 0, 0], { squash: 0.12, stretch: [1.1, 1, 0.9], tile: 0.4 }), ball('plastic_yellow', 0.022, [0.008, 0.006, 0], { squash: 0.6, tile: 0.4 }))
  prop('eggs', props.basket.parts, range(0, 7).map(i => ball(i % 3 ? 'plastic_beige' : 'porcelain', 0.034, [Math.sin(i * 0.9) * (i ? 0.1 : 0), 0.12 + (i ? 0 : 0.03), Math.cos(i * 0.9) * (i ? 0.1 : 0)], { squash: 1.25, sides: 8, tile: 0.4 })))
  prop('plate_dinner', lathe('porcelain', [[0.08, 0], [0.14, 0.018], [0.142, 0.022], [0.08, 0.008]], [0, 0, 0], { sides: 16, open: 'both', tile: 0.4 }), tube('porcelain', 0.082, 0.009, [0, 0, 0], { tile: 0.4 }), shift([0.01, 0.01, -0.015], props.steak_grilled.parts).map(p => ({ ...p, profile: p.profile.map(([r, y]) => [r * 0.72, y]), at: [p.at[0] * 0.72, p.at[1], p.at[2] * 0.72] })), range(0, 7).map(i => ball(i % 2 ? 'apple_green' : 'orange', 0.011, [-0.05 + i * 0.016, 0.012, 0.072 + (i % 2) * 0.014], { sides: 6, rings: 4 })), each([[-0.19, 'f'], [0.19, 'k']], ([x, k]) => box('silver_engraved', [0.012, 0.004, 0.17], [x, 0, 0], { tile: 0.2 })))
  prop('chopping_board', board, shift([-0.04, 0.022, 0], props.steak.parts), box('sword_blade', [0.2, 0.003, 0.035], [0.02, 0.03, 0.1], { turn: [0, 12, 0] }), limb('wood_walnut', [0.12, 0.034, 0.08], [0.22, 0.034, 0.058], 0.012, 0.011, { tile: 0.2 }))

  kind('remains')
  prop('bone', bonePart('bone', [-0.16, 0.035, 0], [0.16, 0.035, 0], 0.016))
  const BROW = [[0, 0], [0.046, 0.002], [0.056, 0.035], [0.066, 0.065], [0.084, 0.11], [0.089, 0.155], [0.074, 0.2], [0.042, 0.225], [0, 0.232]]
  const skullAt = (texture, s = 1) => {
    const profile = BROW.map(([r, y]) => [r * s, y * s]), all = { arc: 180, sides: 8, stretch: [1, 1, 1.15] }
    return [lathe('face_skull', profile, [0, 0, 0], { ...all, ...round }), lathe(texture, profile.slice(2), [0, 0, 0], { ...all, turn: [0, 180, 0], tile: 0.3 })]
  }
  prop('skull', skullAt('bone'))
  prop('skull_candle', skullAt('bone_aged'), tube('wax', 0.02, 0.07, [0, 0.225, 0], { top: 0.017, sides: 8, tile: 0.2 }), ball('wax', 0.034, [0, 0.216, 0], { squash: 0.4, tile: 0.2 }), ball('light_bulb', 0.008, [0, 0.294, 0], { squash: 1.8, sides: 6, rings: 4 }))
  prop('skull_horned', ball('bone_aged', 0.12, [0, 0.12, -0.04], { stretch: [0.95, 0.75, 1], tile: 0.3 }), box('bone_aged', [0.13, 0.09, 0.28], [0, 0.07, 0.17], { taper: [0.8, 0.95], tile: 0.3 }), each([-1, 1], s => [ball('leather_black', 0.03, [s * 0.085, 0.15, 0.04], { stretch: [0.6, 1, 1.1], sides: 8 }), ball('leather_black', 0.018, [s * 0.026, 0.1, 0.3], { stretch: [0.8, 1, 0.6], sides: 6 }), limb('horn', [s * 0.09, 0.22, -0.05], [s * 0.28, 0.25, -0.05], 0.036, 0.028, { tile: 0.15 }), limb('horn', [s * 0.28, 0.25, -0.05], [s * 0.36, 0.42, -0.01], 0.028, 0.004, { tile: 0.15 })]))
  const ribs = (y0, z) => [range(0, 6).map(i => each([-1, 1], s => lathe('bone', [[0.115 - Math.abs(i - 2.5) * 0.012, 0], [0.118 - Math.abs(i - 2.5) * 0.012, 0.014]], [0, y0 + i * 0.045, z], { arc: 148, turn: [12, s * 96, 0], open: 'both', double: true, sides: 8, stretch: [1, 1, 1.15], tile: 0.2 }))), box('bone', [0.03, 0.2, 0.015], [0, y0 + 0.06, z + 0.12], { tile: 0.2 })]
  const spine = (y0, y1, z) => range(0, Math.round((y1 - y0) / 0.035)).map(i => ball('bone', 0.02, [0, y0 + i * 0.035, z], { squash: 0.8, sides: 6, rings: 4, tile: 0.2 }))
  // On the same bones as everyone, so a skeleton walks, sits and fights too
  const skeleton = (name, pose) => {
    const rig = { kind: 'biped', pose }, b = bind(rig), m = measure(rig), c = b.chest.at[1]
    rigged(name, rig, [boned('chest', [spine(c - 0.02, b.head.at[1], -0.05), ribs(c + 0.12, 0), limb('bone', [-0.15, c + 0.36, 0], [0.15, c + 0.36, 0], 0.011)]), boned('hips', [spine(m.hip - 0.02, c, -0.05), ball('bone', 0.1, [0, m.hip - 0.08, -0.01], { stretch: [1.25, 0.8, 0.7], tile: 0.2 })]), boned('head', shift([0, b.head.at[1], 0.02], skullAt('bone'))), each(['r', 'l'], n => {
      const at = k => b[`${k}_${n}`].at, f = at('foot')
      return [boned(`upper_${n}`, bonePart('bone', at('upper'), at('fore'), 0.012)), boned(`fore_${n}`, bonePart('bone', at('fore'), at('hand'), 0.01)), boned(`hand_${n}`, each([-0.02, 0, 0.02], z => limb('bone', at('hand'), at('finger').map((v, i) => v + (i === 2 ? z : 0)), 0.006, 0.005, { sides: 5 }))), boned(`finger_${n}`, each([-0.02, 0, 0.02], z => limb('bone', at('finger').map((v, i) => v + (i === 2 ? z : 0)), at('tip').map((v, i) => v + (v - at('finger')[i]) * 0.6 + (i === 2 ? z : 0)), 0.005, 0.003, { sides: 5 }))),
        boned(`thigh_${n}`, bonePart('bone', at('thigh'), at('shin'), 0.017)), boned(`shin_${n}`, bonePart('bone', at('shin'), [f[0], f[1] - 0.02, f[2]], 0.014)), boned(`foot_${n}`, box('bone', [0.06, 0.035, 0.18], [f[0], 0, f[2] + 0.06], { taper: [0.8, 0.8], tile: 0.2 })).map(p => ({ ...p, toes: toesOf(rig, b) }))]
    })].flat(9))
  }
  skeleton('skeleton', { move: 'stand' })
  skeleton('skeleton_seated', { move: 'sit_ground' })
  prop('ribcage', shift([0, -0.02, 0], [ribs(0.02, 0), spine(0.0, 0.32, -0.07)].flat(9)))
  prop('bone_pile', range(0, 11).map(i => {
    const a = i * 2.1, x = Math.sin(a * 1.7) * 0.16, z = Math.cos(a * 1.3) * 0.16, y = 0.03 + (i % 4) * 0.035
    return bonePart(i % 3 ? 'bone' : 'bone_aged', [x - Math.sin(a) * 0.14, y, z - Math.cos(a) * 0.14], [x + Math.sin(a) * 0.14, y + 0.02, z + Math.cos(a) * 0.14], 0.014)
  }), shift([0.03, 0.14, 0.04], skullAt('bone')), facing(shift([-0.18, 0, 0.16], skullAt('bone_aged')), 0))
  prop('antlers', box('wood_walnut', [0.24, 0.3, 0.03], [0, 0, 0], { taper: [0.7, 1] }), ball('bone_aged', 0.045, [0, 0.14, 0.04], { tile: 0.2 }), each([-1, 1], s => [limb('antler', [s * 0.03, 0.2, 0.05], [s * 0.2, 0.34, 0.12], 0.018, 0.016, { tile: 0.2 }), limb('antler', [s * 0.2, 0.34, 0.12], [s * 0.28, 0.6, 0.1], 0.016, 0.006, { tile: 0.2 }), limb('antler', [s * 0.12, 0.275, 0.085], [s * 0.1, 0.42, 0.16], 0.012, 0.003, { tile: 0.2 }), limb('antler', [s * 0.2, 0.34, 0.12], [s * 0.15, 0.5, 0.2], 0.012, 0.003, { tile: 0.2 }), limb('antler', [s * 0.25, 0.48, 0.11], [s * 0.36, 0.56, 0.15], 0.01, 0.003, { tile: 0.2 })]))
  prop('brain_jar', tube('glass', 0.11, 0.28, [0, 0.03, 0], { sides: 14, open: 'both' }), tube('slime_clear', 0.1, 0.22, [0, 0.035, 0], { sides: 14 }), ball('flesh_brain', 0.072, [0, 0.07, 0], { squash: 0.85, stretch: [1, 1, 1.15], tile: 0.15, sides: 12 }), limb('flesh_brain', [0, 0.08, -0.02], [0, 0.045, -0.03], 0.018, 0.012, { tile: 0.1 }), tube('wood_walnut', 0.125, 0.03), tube('metal_copper', 0.115, 0.03, [0, 0.31, 0], { tile: 0.2 }))
  prop('eyeball', eye('eye_blue', 0.06, [0, 0, 0], { sides: 10, rings: 8 }), ball('porcelain', 0.06, [0, 0, 0], { arc: 180, turn: [0, 180, 0], tile: 0.6, rings: 8 }), limb('flesh_muscle', [0, 0.06, -0.05], [0.015, 0.035, -0.11], 0.016, 0.01, { tile: 0.1 }))

  kind('lived_in')
  prop('slippers', each([-0.07, 0.07], (x, i) => [box('fleece', [0.085, 0.015, 0.25], [x, 0, i * 0.03], { tile: 0.2 }), ball('fleece', 0.05, [x, 0.0, 0.06 + i * 0.03], { stretch: [0.9, 0.75, 1.3], tile: 0.2 })]))
  prop('boots', each([-0.08, 0.08], (x, i) => [box('leather_brown', [0.09, 0.08, 0.26], [x, 0, 0.05 + i * 0.02], { taper: [0.9, 0.85], tile: 0.2 }), tube('leather_brown', 0.05, 0.22, [x, 0.07, -0.02 + i * 0.02], { top: 0.055, open: 'top', double: true, tile: 0.2 })]))
  prop('newspaper', box('book_pages', [0.3, 0.012, 0.22], [0, 0, 0]), box('book_pages', [0.3, 0.01, 0.2], [0.01, 0.012, 0.01], { turn: [0, 4, 0] }))
  prop('book_open', each([-1, 1], s => box('book_pages', [0.16, 0.02, 0.22], [s * 0.08, 0.008, 0], { turn: [0, 0, s * 5] })), box('leather_brown', [0.34, 0.008, 0.24], [0, 0, 0], { tile: 0.2 }))
  prop('books_stacked', each(['book_spells', 'book_holy', 'leather_tan', 'leather_black'], (t, i) => box('paper', [0.2 - i * 0.012, 0.045, 0.27 - i * 0.014], [i % 2 ? 0.01 : 0, i * 0.046, 0], { turn: [0, i * 11 - 14, 0], faces: { top: t, bottom: t, left: 'leather_brown' } })))
  prop('coat_stand', tube('wood_walnut', 0.022, 1.75, [0, 0.03, 0], { sides: 8 }), ring(4, 0.16, ([x, z]) => limb('wood_walnut', [0, 0.12, 0], [x * 1.4, 0.01, z * 1.4], 0.018, 0.014)), ring(4, 0.1, ([x, z]) => limb('wood_walnut', [0, 1.62, 0], [x * 1.5, 1.72, z * 1.5], 0.012, 0.01)), lathe('puffer_nylon', [[0.17, 0], [0.16, 0.5], [0.07, 0.72]], [0.1, 0.95, 0.1], { sides: 10, stretch: [1, 1, 0.7], tile: 0.4 }), lathe('straw_woven', [[0.17, 0], [0.085, 0.015], [0.075, 0.08], [0, 0.09]], [0, 1.74, 0], { tile: 0.2 }), limb('flannel_plaid', [-0.13, 1.68, 0.05], [-0.14, 1.0, 0.07], 0.035, 0.04, { tile: 0.2 }))
  prop('laundry_line', each([-1.5, 1.5], x => [tube('wood_pine', 0.035, 1.9, [x, 0, 0], { sides: 6 }), box('wood_pine', [0.04, 0.04, 0.5], [x, 1.85, 0])]), limb('rope_coil', [-1.5, 1.82, 0], [1.5, 1.82, 0], 0.006, 0.006, { sides: 4, tile: 0.1 }), each([['duvet_white', 0.8, 0.95, -0.9], ['garment_tshirt', 0.5, 0.6, -0.1], ['towel', 0.45, 0.75, 0.48], ['polka_dot', 0.4, 0.5, 1.0]], ([t, w, h, x]) => panel(t, [w, h], [x, 1.82 - h, 0], { double: true, turn: [3, 0, 0], tile: 0.5 })))
  prop('umbrella', tube('wood_walnut', 0.012, 0.85, [0, 0, 0], { sides: 6 }), lathe('cotton_red', [[0.55, 0], [0.42, 0.14], [0.2, 0.24], [0, 0.27]], [0, 0.6, 0], { sides: 8, facet: true, open: 'bottom', double: true, tile: 0.4 }))
  prop('backpack', box('backpack', [0.3, 0.42, 0.16], [0, 0, 0], { ...round, taper: [0.85, 0.8] }))
  prop('teapot', ball('ceramic_celadon', 0.08, [0, 0, 0], { squash: 0.85, tile: 0.3 }), limb('ceramic_celadon', [0.06, 0.05, 0], [0.14, 0.12, 0], 0.02, 0.011, { tile: 0.3 }), lathe('wood_bamboo_panel', [[0.075, 0], [0.085, 0]], [0, 0.11, -0.005], { arc: 180, turn: [-90, 0, 0], open: 'both', double: true, sides: 8, tile: 0.2 }), ball('ceramic_celadon', 0.014, [0, 0.13, 0], { sides: 6 }))
  prop('pet_bowl', lathe('enamel_white', [[0.1, 0], [0.085, 0.05], [0.07, 0.05], [0.06, 0.02]], [0, 0, 0], { open: 'top', tile: 0.3 }), tube('flesh_sausage', 0.068, 0.034, [0, 0, 0], { tile: 0.15 }))
  prop('fish_bowl', lathe('glass', [[0.08, 0], [0.14, 0.07], [0.15, 0.14], [0.12, 0.23], [0.1, 0.25]], [0, 0, 0], { open: 'top', sides: 14, double: true }), tube('gravel', 0.1, 0.03, [0, 0.005, 0], { tile: 0.2 }), tube('water_clear', 0.135, 0.15, [0, 0.035, 0], { tile: 0.4, sides: 14 }), shift([0.02, 0.12, 0], fish('gold', 0.12, { tall: 0.24, thin: 0.7, tail: 0.4 }).map(({ bone, ...p }) => ({ ...p, ...(p.blobs && { blobs: p.blobs.map(({ bone: _, ...b }) => b) }) }))), panel('kelp', [0.06, 0.13], [-0.06, 0.02, -0.03], { along: 'y', double: true, repeat: [1, 1] }))
  prop('flowers_vase', lathe('ceramic_blue', [[0.05, 0], [0.075, 0.08], [0.05, 0.17], [0.035, 0.2], [0.045, 0.22]], [0, 0, 0], { open: 'top', tile: 0.3 }), each(range(0, 7), i => {
    const a = i * 2.4, r = 0.03 + i * 0.012, top = [Math.sin(a) * r * 1.5, 0.42 - i * 0.015, Math.cos(a) * r * 1.5]
    return [limb('plastic_green', [0, 0.2, 0], top, 0.004, 0.004, { sides: 4 }), ring(5, 0.018, ([x, z]) => ball(['plastic_red', 'plastic_yellow', 'plastic_white'][i % 3], 0.016, [top[0] + x, top[1], top[2] + z], { squash: 0.5, sides: 6, rings: 4 })), ball('plastic_yellow', 0.011, [top[0], top[1] + 0.004, top[2]], { sides: 5, rings: 3 })]
  }))
}
