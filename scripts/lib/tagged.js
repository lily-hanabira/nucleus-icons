// What weapons, armour and clothes are found by, in the words of concepts.js. Runs in any JS host
import { SHOES } from './shoe.js'

const given = {}, put = (tags, names) => {
  for (const name of names.split(' ')) given[name] = [...(given[name] ?? []), ...tags.split(' ')]
}
put('sword', 'sword greatsword shortsword katana rapier scimitar longsword claymore flamberge gladius falchion cutlass khopesh khanda sword_great sword_ember sword_frost sword_storm sword_earth sword_tide sword_elven')
put('dagger', 'dagger kukri dirk sai knife_throwing dagger_elven')
put('axe', 'axe battleaxe hatchet axe_bearded axe_throwing greataxe')
put('mace', 'mace morningstar flanged_mace club club_nailed mace_seed mace_stone mace_skull mace_dawn mace_elven')
put('warhammer', 'warhammer war_pick maul')
put('flail', 'flail flail_threshing')
put('polearm', 'spear halberd glaive trident poleaxe partisan javelin lance billhook war_scythe spear_stake glaive_elven')
put('staff', 'staff quarterstaff staff_gnarled staff_grove staff_antler staff_totem staff_spirits staff_bone staff_lich staff_sun staff_crozier staff_moon')
put('wand', 'wand_crystal')
put('bow', 'bow longbow bow_short bow_recurve bow_elven')
put('crossbow', 'crossbow crossbow_hand')
put('firearm', 'musket blunderbuss pistol revolver rifle')
put('shield', 'shield buckler shield_viking shield_tower shield_heater shield_pavise shield_lid shield_board shield_kite shield_elven')
put('throwing', 'knife_throwing axe_throwing javelin')
put('tool', 'pickaxe spade torch lantern pitchfork hammer machete sickle scythe sledgehammer mallet wrench wrench_pipe screwdriver crowbar saw needle net_butterfly oar paddle')
put('utensil', 'knife cleaver fork ladle frying_pan rolling_pin')
put('sport', 'bat_baseball bat_cricket racket_tennis racket_badminton hockey_stick golf_club')
put('book', 'book')
put('improvised', 'club_nailed war_scythe spear_stake shield_lid shield_board flail_threshing')
put('medieval', 'longsword claymore falchion poleaxe partisan lance billhook war_pick flail shield_heater shield_pavise shield_kite crossbow longbow halberd flanged_mace morningstar')
put('magic', 'staff_gnarled')
put('staff druid ornate', 'staff_oakwarden staff_moonbloom')
put('druid ornate', 'staff_grove staff_antler mace_seed')
put('shaman ornate', 'staff_totem staff_spirits mace_stone')
put('necromancer ornate', 'staff_bone staff_lich mace_skull')
put('holy ornate', 'staff_sun staff_crozier mace_dawn')
put('elven ornate', 'sword_elven dagger_elven glaive_elven staff_moon mace_elven bow_elven shield_elven')
put('fantasy ornate', 'sword_ember sword_frost sword_storm sword_earth sword_tide')
for (const [name, element] of Object.entries({ ember: 'fire', frost: 'frost', storm: 'storm', earth: 'earth', tide: 'water' })) put(`${element} magic`, `sword_${name}`)

const TITLES = {
  staff_oakwarden: 'Oakwarden staff', staff_moonbloom: 'Moonbloom staff',
  staff_grove: 'Living wood staff', staff_antler: 'Antler moon staff', mace_seed: 'Seed mace', staff_totem: 'Bull skull staff', staff_spirits: 'Spirit stone staff', mace_stone: 'Bound stone mace', staff_bone: 'Ram skull staff', staff_lich: 'Bone hand staff', mace_skull: 'Skull mace', staff_sun: 'Sun staff', staff_crozier: 'Crozier', mace_dawn: 'Sun mace',
  sword_ember: 'Fire sword', sword_frost: 'Frost sword', sword_storm: 'Storm sword', sword_earth: 'Earth sword', sword_tide: 'Water sabre', sword_elven: 'Elven sword', dagger_elven: 'Elven dagger', glaive_elven: 'Elven glaive', staff_moon: 'Elven moon staff', mace_elven: 'Elven mace', bow_elven: 'Elven bow', shield_elven: 'Elven leaf shield',
}
const words = name => name.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase())
export const titleOf = name => TITLES[name] ?? words(name)
const MADE = { plate: 'plate', mail: 'mail', leather: 'armour leather', cloth: 'armour cloth', fur: 'armour fur', bone: 'jewellery bone', wood: 'armour wooden', jewel: 'jewellery' }
// A heel counts as high from 4.5 cm, by what the shoe itself says
const shoe = name => {
  const kind = /mary_jane/.test(name) ? 'mary_jane' : /boot|wellington/.test(name) ? 'boot' : /sneaker/.test(name) ? 'trainer' : /sandal|flip_flop|footbed|gladiator/.test(name) ? 'sandal' : null, high = SHOES[name].heel >= 0.045
  return [...(kind ? [kind] : []), ...(high ? ['heels'] : []), ...(kind || high ? [] : ['footwear'])]
}
export const weaponTags = name => given[name] ?? [], armourTags = (name, { kind }) => (kind === 'shoes' ? shoe(name.replace('shoes_', '')) : MADE[kind].split(' '))
// Skirts, dresses, shorts and hosiery are options of person(), so they are found by the option and the name it takes
export const clothesTags = (option, name) => [option === 'socks' ? (/stocking/.test(name) ? 'stockings' : /tights/.test(name) ? 'tights' : 'socks') : option === 'feet' ? shoe(name) : option].flat()
