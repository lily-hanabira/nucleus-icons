// The kilos of every prop. Most come from what they are made of, in scripts/lib/mass.js. Here are those that have more in them
// than shows, or less, and what says how much it is in its name
import { rounded, weighs } from '../../scripts/lib/mass.js'

const SAID = {
  // With works inside
  stove: 62, microwave: 14, washing_machine: 71, dryer_stack: 104, cash_machine: 480, coffee_machine: 38, coffee_station: 126, slush_machine: 46, freezer_chest: 92, freezer_melfood: 165, fridge_drinks: 190, fridge_dairy: 210, fridge_shop: 185, chiller_open: 198, cabinet_chilled: 176, water_cooler: 34, mixer_dough: 95, oven_baker: 240, air_conditioner: 42, parking_meter: 22, security_camera: 0.8, hydrant: 76, traffic_light: 85,
  television_match: 14, television_nature: 14, television_cartoon: 14, wall_televisions: 190, laptop: 1.9, chair_dentist: 165, chair_barber: 62, station_barber: 138, lift_car: 900, tyre_stack: 36, robot_arm: 145, reactor: 4800, cryo_pod: 380, bus_stop: 620, cabinet_filing: 44, counter_teller: 900, gas_bottles: 54,
  car_city: 1080, car_family: 1420, car_saloon: 1560, car_sports: 1380, car_taxi: 1640, truck_box: 4200, truck_chilled: 5100, truck_haulage: 14800, truck_flatbed: 7200,
  piano_upright_modern: 228, piano_upright_parlour: 246, piano_upright_saloon: 262, piano_upright_spinet: 176, guitar_dreadnought: 2.1, guitar_classical: 1.6, guitar_parlour: 1.5, guitar_jumbo: 2.4,
  // Wire, bone, fur and feathers weigh less than their outlines
  trolley: 24, trolley_full: 46, trolley_row: 132, basket_shop_red: 0.6, basket_shop_green: 0.6, basket_shop_full: 4.8, basket_stack: 4.2, skull: 0.9, skull_candle: 1, skull_horned: 2.4, skeleton: 9.5, skeleton_seated: 9.5, bone: 0.3, dog: 30, dog_black: 32, dog_dalmatian: 27, dog_collie: 22, dog_asleep: 30, husky: 25, fox: 7, cat_tabby: 4.5, cat_ginger: 5, cat_black: 4.2, cat_calico: 4, cat_siamese: 4, cat_tabby_asleep: 4.5, cat_ginger_asleep: 5, cat_black_asleep: 4.2, cow: 620, cow_brown: 590, cow_highland: 520, pig: 105, sheep: 72, sheep_white: 72, rat: 0.35, hen: 2.4, rooster: 3.3, chick: 0.05, pigeon: 0.35, crow: 0.5, gull: 0.95, toad: 0.2, horse: 480, horse_chestnut: 480, horse_black: 500, horse_palomino: 470, horse_dapple: 470, horse_pinto: 480, horse_white: 490, horse_draught: 820, owl: 1.9, box_cake: 1.4, boxes_cake: 4.2,
  // Full
  books_stacked: 2.4, slippers: 0.3, boots: 1.2, backpack: 3.5, ketchup: 0.5, mayonnaise: 0.48, mustard: 0.32, brown_sauce: 0.48, barbecue_sauce: 0.5, salad_cream: 0.46, soy_sauce: 0.3, washing_up_liquid: 0.52, bleach: 0.82, shampoo: 0.3, shower_gel: 0.28, ice_cream_vanilla: 0.5, ice_cream_chocolate: 0.5, ice_cream_strawberry: 0.5, biscuits_oat: 0.31, biscuits_chocolate: 0.31, eggs_6_pack: 0.39, eggs_6_pack_open: 0.39,
}
const RULES = [[/^meal_\w+_sleeve$/, 0.03], [/^meal_tray/, 0.03], [/^meal_\w+_(unsleeved|open)$/, 0.42], [/^meal_/, 0.45], [/^yoghurt_\w+_4_pack/, 0.53], [/^yoghurt_tub/, 0.95], [/^yoghurt_/, 0.13], [/^sauce/, 0.4], [/^tin_(tuna)$/, 0.2], [/^tin_(?!plain|open|pyramid|tray)/, 0.46], [/^laser_bolt|^shield_bubble|^explosion/, 0]]
// Things that stand for something far larger, or that nobody can pick up
const SCENERY = new Set(['world', 'star', 'deep_space'])
// Built in, bolted down or planted, so that nothing drags it along and it cannot fall over
const FIXED = /^(window_(?!stickered)|balcony_|door_|doorway_|room_|lobby_|drainpipe|air_conditioner|satellite_dish|extractor|meter_box|wall_|fire_escape|roof_|chimney|fence_|railings|shop_front_|shelf_(wall|plants|headphones|gadgets)|lamp_(pendant|track)|fan_ceiling|security_camera|board_|street_|traffic_light|bus_stop|bollard|post_box|hydrant|parking_meter|tree_|truss_tower|sign_(?!wet)|billboard_|poster_(?!stand)|pegs_|hoop_|frame_climbing|pegboard|torii|bell_temple|bunk_wall|bicycle_stand|station_barber|basket_hanging|fireplace|dartboard|lift_car|rail_wall|bench_lecture|flag_feather|speed_bump|painting)/
const UNITS = { ml: 0.001, l: 1, g: 0.001, kg: 1 }

export function weighed(props) {
  for (const name of Object.keys(SAID)) if (!props[name]) throw new Error(`no prop called ${name} to weigh`)
  for (const [name, made] of Object.entries(props)) {
    if (FIXED.test(name)) made.fixed = true
    if (made.kilos !== undefined) continue
    const [, much, unit] = name.match(/_(\d+)(ml|l|g|kg)(?=_|$)/) ?? [], rule = RULES.find(([match]) => match.test(name))
    made.kilos = SCENERY.has(made.group) ? 0 : SAID[name] ?? (much ? rounded(much * UNITS[unit] * 1.04 + 0.012) : rule ? rule[1] : rounded(weighs(made)))
  }
}
