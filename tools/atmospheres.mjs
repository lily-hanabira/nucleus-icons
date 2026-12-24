// Regional atmospheres: which textures and sprites belong together, and how the light and air look through the day.
// Written to src/atmospheres.json. Colours come from the palette, distances are in metres
import { writeFileSync } from 'node:fs'
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr4, a1, a2, a3, a4, r1, r2, r3, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from './lib.mjs'

const [t1, t2, t3, t4] = ramps.teal

// hour is when the look is at its purest, altitude and bearing place the sun or moon in degrees.
// ambient and sun are the strengths of the two lights
const times = {
  dawn: { hour: 6.5, altitude: 8, bearing: -20, ambient: 0.6, sun: 0.5 },
  day: { hour: 12, altitude: 17, bearing: -24, ambient: 0.45, sun: 0.65 },
  dusk: { hour: 19, altitude: 6, bearing: 14, ambient: 0.55, sun: 0.55 },
  night: { hour: 0, altitude: 16, bearing: 18, ambient: 0.55, sun: 0.25 },
}

// tiles are drawn over the view, layer is the cloud plane, reach scales how far one can see and dim scales the light
const weather = {
  clear: { tiles: [], reach: 1, dim: 1 },
  cloudy: { tiles: [], layer: 'cloud_layer', reach: 0.9, dim: 0.92 },
  mist: { tiles: ['fog'], layer: 'cloud_layer', reach: 0.4, dim: 0.95 },
  rain: { tiles: ['rain'], layer: 'cloud_layer_storm', reach: 0.6, dim: 0.75 },
  storm: { tiles: ['rain_heavy'], layer: 'cloud_layer_storm', reach: 0.45, dim: 0.6, lightning: true },
  monsoon: { tiles: ['rain_warm', 'rain_heavy'], layer: 'cloud_layer_storm', reach: 0.4, dim: 0.75 },
  snow: { tiles: ['snow_fall'], layer: 'cloud_layer', reach: 0.6, dim: 0.95 },
  blizzard: { tiles: ['snow_blizzard', 'fog'], layer: 'cloud_layer', reach: 0.25, dim: 0.9 },
  sandstorm: { tiles: ['sand_blown'], reach: 0.25, dim: 0.85, fog: n3 },
  ashfall: { tiles: ['ash_fall'], layer: 'cloud_layer_storm', reach: 0.55, dim: 0.8 },
}

const look = (zenith, horizon, fog, sun, ambient) => ({ zenith, horizon, fog, sun, ambient })
const usual = {
  dawn: look(b4, k3, k3, a4, p4),
  day: look(b3, b6, b6, white, b6),
  dusk: look(p1, a2, r3, a2, p3),
  night: look(ink, b1, b1, b5, b3),
}
const region = ({ sky = {}, sun = 'sun', clouds = 'cloud_cumulus', reach = [18, 60], air = null, ...rest }) =>
  ({ ...rest, sun, clouds, air, reach, sky: { ...usual, ...sky } })

// ground, path, wall, cliff and water are textures, everything else names sprites
const regions = {
  meadow: region({ ground: 'grass', path: 'dirt_path', wall: 'stone_bricks_mossy', horizon: 'horizon_hills', trees: ['tree_oak', 'tree_birch'], plants: ['grass_tuft', 'flowers_meadow', 'bush'], air: 'firefly', weather: ['clear', 'cloudy', 'rain'] }),
  alpine: region({ ground: 'grass_short', path: 'gravel', wall: 'natural_stone', cliff: 'cliff_edge_granite', horizon: 'horizon_alps', trees: ['tree_pine'], plants: ['rock', 'heather', 'grass_tuft'], reach: [30, 90], weather: ['clear', 'cloudy', 'snow'], sky: { day: look(b2, b5, b6, white, b5) } }),
  desert: region({ ground: 'sand_desert', path: 'sand_beach', wall: 'stone_blocks_sand', horizon: 'horizon_dunes', trees: ['tree_palm'], plants: ['bush_dry', 'rock_red', 'agave'], sun: 'sun_pale', clouds: 'cloud_wisp', reach: [25, 80], weather: ['clear', 'sandstorm'], sky: { dawn: look(p3, n4, n4, a4, k3), day: look(b3, n5, n5, n5, n5), dusk: look(p1, r3, a2, a2, k1), night: look(ink, p1, p1, b5, p2) } }),
  canyon: region({ ground: 'sand_red', path: 'dirt_2', wall: 'cliff_edge_sandstone', cliff: 'cliff_edge_red', horizon: 'horizon_mesas', trees: ['cactus', 'tree_dead'], plants: ['agave', 'rock_red', 'grass_tuft_dry'], clouds: 'cloud_wisp', reach: [25, 80], weather: ['clear', 'sandstorm', 'storm'], sky: { day: look(b2, n4, n4, n5, n5), dusk: look(p1, r3, r3, a2, k1) } }),
  savanna: region({ ground: 'grass_savanna', path: 'dirt_path', wall: 'clay', horizon: 'horizon_hills', trees: ['tree_acacia'], plants: ['grass_tuft_dry', 'bush_dry', 'rock_red'], sun: 'sun_dust', clouds: 'cloud_small', air: 'birds', weather: ['clear', 'cloudy', 'storm'], sky: { day: look(b4, n5, n5, n5, n5), dusk: look(r1, a3, a2, a2, r3) } }),
  jungle: region({ ground: 'moss', path: 'mud', wall: 'cobblestone_mossy', cliff: 'cliff_edge_mossy', water: 'water_swamp', horizon: 'horizon_jungle', trees: ['tree_jungle', 'tree_palm', 'bamboo'], plants: ['fern', 'bush', 'rock_mossy'], reach: [8, 34], air: 'firefly', weather: ['mist', 'monsoon', 'clear'], sky: { dawn: look(t3, t4, t4, a4, t4), day: look(t3, t4, t4, n5, t4), dusk: look(p1, a3, t2, a3, t3), night: look(ink, t1, t1, t4, t2) } }),
  boreal: region({ ground: 'snow', path: 'snow_trodden', wall: 'wood_log_end', horizon: 'horizon_forest', trees: ['tree_pine_snow', 'tree_dead'], plants: ['rock_snowy', 'grass_tuft_frost'], sun: 'sun_pale', aurora: true, reach: [14, 50], weather: ['snow', 'blizzard', 'clear'], sky: { dawn: look(b4, k3, p4, k3, p4), day: look(b4, g6, g6, white, b6), dusk: look(b1, p3, p3, k2, b4), night: look(ink, t1, b1, b5, b4) } }),
  glacier: region({ ground: 'snow_drift', path: 'ice', wall: 'ice_cracked', cliff: 'cliff_edge_ice', water: 'water_deep', horizon: 'horizon_ice', trees: [], plants: ['rock_snowy'], sun: 'sun_pale', clouds: 'cloud_wisp', aurora: true, reach: [25, 80], weather: ['clear', 'blizzard', 'mist'], sky: { day: look(b3, b6, b6, white, b5), night: look(ink, b1, b1, t4, b4) } }),
  marsh: region({ ground: 'peat', path: 'wood_planks_grey', wall: 'wood_planks_dark', water: 'water_swamp', horizon: 'horizon_forest', trees: ['tree_dead', 'bush'], plants: ['reeds', 'grass_tuft', 'mushroom'], sun: 'sun_pale', clouds: 'cloud_wisp', air: 'firefly', reach: [5, 26], weather: ['mist', 'rain', 'cloudy'], sky: { dawn: look(g4, n5, g5, n5, g5), day: look(g4, g5, g5, g6, g5), dusk: look(p1, n3, g2, n3, p3), night: look(ink, t1, t1, gr4, t2) } }),
  coast: region({ ground: 'sand_beach', path: 'shells_beach', wall: 'plaster', water: 'water_shallow', horizon: 'horizon_islands', trees: ['tree_palm', 'tree_cypress'], plants: ['grass_tuft_dry', 'agave', 'rock'], air: 'birds', reach: [30, 90], weather: ['clear', 'cloudy', 'storm'], sky: { day: look(b3, t4, b6, white, b6), dusk: look(p2, k2, a3, a3, k2) } }),
  volcanic: region({ ground: 'basalt', path: 'sand_black', wall: 'obsidian', cliff: 'lava_crust', water: 'lava', horizon: 'horizon_volcano', trees: ['tree_dead'], plants: ['rock', 'bush_dry'], sun: 'sun_low', clouds: 'cloud_storm', air: 'embers', reach: [10, 45], weather: ['ashfall', 'clear', 'storm'], sky: { dawn: look(g1, r3, g2, a3, k1), day: look(g2, n3, g3, a4, g5), dusk: look(ink, r2, r1, a2, p3), night: look(ink, r1, r1, r3, p2) } }),
  autumn: region({ ground: 'leaves_autumn', path: 'dirt_path', wall: 'brick_old', horizon: 'horizon_hills', trees: ['tree_autumn', 'tree_birch', 'tree_pine'], plants: ['mushroom', 'grass_tuft_dry', 'rock_mossy'], air: 'leaf_autumn', reach: [12, 48], weather: ['clear', 'mist', 'rain'], sky: { day: look(b4, n5, n5, a4, b6) } }),
  blossom: region({ ground: 'grass_2', path: 'paving_stone', wall: 'brick_white', water: 'water', horizon: 'horizon_alps', trees: ['tree_blossom', 'bamboo'], plants: ['flowers_meadow', 'grass_tuft', 'rock_mossy'], clouds: 'cloud_small', air: 'petal', weather: ['clear', 'mist', 'rain'], sky: { dawn: look(p3, k3, k3, a4, k3), day: look(b4, k3, k3, white, b6), dusk: look(p2, k2, k1, a3, p3) } }),
  city: region({ ground: 'asphalt', path: 'paving_stone', wall: 'brick_red', horizon: 'horizon_city', trees: ['tree_birch'], plants: ['bush'], clouds: 'cloud_storm', reach: [12, 45], weather: ['rain', 'cloudy', 'mist', 'clear'], sky: { day: look(g3, g5, g5, white, g5), dusk: look(p1, a1, p2, a2, p3), night: look(ink, p1, b1, a3, b3) } }),
}

// One line for each inner object, so a change reads well in a diff
const pack = (value, depth) => {
  if (depth === 0 || typeof value !== 'object' || value === null || Array.isArray(value)) return JSON.stringify(value)
  return (pad => `{\n${Object.entries(value).map(([k, v]) => `${pad}  ${JSON.stringify(k)}: ${pack(v, depth - 1).replaceAll('\n', `\n${pad}  `)}`).join(',\n')}\n${pad}}`)('')
}
writeFileSync(new URL('../src/atmospheres.json', import.meta.url), `{
  "times": ${pack(times, 1).replaceAll('\n', '\n  ')},
  "weather": ${pack(weather, 1).replaceAll('\n', '\n  ')},
  "regions": ${pack(regions, 3).replaceAll('\n', '\n  ')}
}
`)
console.log(`${Object.keys(regions).length} regions`)
