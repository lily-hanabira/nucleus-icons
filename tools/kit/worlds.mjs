// Worlds, stars, rocks and far off things as props. A world is a ball with more balls laid over it: ice, lights, clouds
// and air, then rings. Its middle is the origin, it is a metre in radius, and it turns on its own axis
import { range, random } from '../pixels.mjs'
import { lathe, panel, each } from '../prop-lib.mjs'

const O = [0, 0, 0], bare = { shadow: false }
export const globe = (texture, r, { sides = 40, rings = 22, ...extra } = {}) => lathe(texture, range(0, rings + 1).map(i => {
  const a = (Math.PI * i) / rings
  return [i % rings ? Math.sin(a) * r : 0, -Math.cos(a) * r]
}), O, { sides, ...extra })
export const disc = (texture, r0, r1, extra) => lathe(texture, [[r0, 0], [r1, 0.002]], O, { sides: 48, open: 'both', double: true, ...bare, ...extra })
// The far half of a shell shows round the edge of what is in it, and never over its face
export const glowing = (colour, r, extra) => globe(`corona_${colour}`, r, { sides: 32, rings: 16, inside: true, tile: 1, ...bare, ...extra })

// turns is how often something goes round in the minute that a rig of the kind machine takes
const world = (surface, { on = [], clouds, air, rings = [], tilt = [0, 0, 12], turns = 2 } = {}) => {
  const lean = { turn: tilt }, bones = { body: { at: O, tilt, turns }, sky: { at: O, tilt, turns: turns * 1.5 } }
  return [{ kind: 'machine', bones, pose: { move: 'run' } }, [
    globe(surface, 1, { ...lean, bone: 'body', ...(on.length && { layers: on.map(texture => ({ texture, lift: 0.002 })) }) }),
    each([clouds ?? []].flat(), (c, i) => globe(c, 1.012 + i * 0.008, { ...lean, ...bare, bone: 'sky' })),
    air && globe(`air_${air}`, 1.035, { tile: 1, ...bare }),
    each(rings, ([name, r0, r1]) => disc(`rings_${name}`, r0, r1, { ...lean, bone: 'body' })),
  ].flat(9).filter(Boolean)]
}

export function worlds({ kind, prop, rigged }) {
  const made = (name, surface, opts) => rigged(name, ...world(surface, opts))
  kind('world')
  made('world_earth', 'planet_earth', { on: ['lights_earth'], clouds: 'clouds_scattered', air: 'blue', tilt: [0, 0, 23] })
  made('world_ocean', 'planet_ocean', { clouds: 'clouds_cyclones', air: 'blue' })
  made('world_jungle', 'planet_jungle', { clouds: 'clouds_heavy', air: 'teal' })
  made('world_savanna', 'planet_savanna', { on: ['lights_colonies'], clouds: 'clouds_wisps', air: 'white' })
  made('world_tundra', 'planet_tundra', { clouds: 'clouds_wisps', air: 'white' })
  made('world_alien', 'planet_alien', { on: ['aurora_polar'], clouds: 'clouds_violet', air: 'violet' })
  made('world_toxic', 'planet_toxic', { clouds: 'clouds_toxic', air: 'green' })
  made('world_city', 'planet_city', { clouds: 'clouds_wisps', air: 'orange' })
  made('world_mars', 'planet_mars', { clouds: 'clouds_wisps', air: 'orange', tilt: [0, 0, 25] })
  made('world_venus', 'planet_venus', { air: 'orange', tilt: O, turns: -1 })
  made('world_mercury', 'planet_mercury', { tilt: O, turns: 1 })
  made('world_pluto', 'planet_pluto', { air: 'blue', tilt: [0, 0, 60], turns: 1 })
  made('world_desert', 'planet_desert', { clouds: 'clouds_dust', air: 'orange', rings: [['dust', 1.4, 1.9]] })
  made('world_lava', 'planet_lava', { clouds: 'clouds_ash', air: 'red' })
  made('world_ice', 'planet_ice', { on: ['aurora_polar'], air: 'blue', rings: [['faint', 1.5, 2]] })
  made('world_crystal', 'planet_crystal', { air: 'violet' })
  made('world_shattered', 'planet_shattered', { air: 'red', rings: [['rock', 1.3, 2.1]] })
  made('world_jupiter', 'giant_jupiter', { tilt: [0, 0, 3], turns: 5, rings: [['faint', 1.5, 1.7]] })
  made('world_saturn', 'giant_saturn', { tilt: [18, 0, 12], turns: 5, rings: [['ice', 1.3, 2.35]] })
  made('world_neptune', 'giant_neptune', { clouds: 'clouds_wisps', air: 'blue', tilt: [0, 0, 28], turns: 4 })
  made('world_uranus', 'giant_uranus', { air: 'teal', tilt: [0, 30, 82], turns: 4, rings: [['faint', 1.6, 2]] })
  made('world_hot_giant', 'giant_hot', { air: 'red', turns: 3 })
  made('world_violet_giant', 'giant_violet', { air: 'violet', tilt: [14, 0, -16], turns: 4, rings: [['violet', 1.4, 2.2]] })
  made('world_green_giant', 'giant_green', { air: 'green', turns: 4 })
  made('world_crimson_giant', 'giant_crimson', { tilt: [12, 0, 20], turns: 4, rings: [['dust', 1.35, 1.75], ['rock', 1.8, 2.3]] })
  for (const [name, texture] of [['grey', 'moon_grey'], ['cratered', 'moon_cratered'], ['red', 'moon_red'], ['ice', 'moon_ice'], ['sulphur', 'moon_sulphur'], ['frost', 'moon_frost'], ['two_faced', 'moon_two_faced']]) made(`moon_${name}`, texture, { tilt: [0, 0, 5], turns: 1 })
  made('moon_haze', 'moon_haze', { air: 'orange', turns: 1 })
  // What a layer does to a world: the same dead moon with seas of fire and a sky
  made('moon_waking', 'moon_grey', { on: ['caps_ice', 'cracks_lava'], clouds: 'clouds_ash', air: 'orange' })

  kind('star')
  const sun = (name, texture, colour, { r = 1, wide = [1.16, 1.42], turns = 1 } = {}, more = []) => rigged(`star_${name}`, { kind: 'machine', bones: { body: { at: O, turns } }, pose: { move: 'run' } }, [globe(texture, r, { bone: 'body', ...bare }), ...wide.map(k => glowing(colour, r * k)), ...more].flat(9))
  sun('yellow', 'star_yellow', 'yellow')
  sun('orange', 'star_orange', 'orange', { r: 0.8 })
  sun('red_dwarf', 'star_red_dwarf', 'red', { r: 0.45 })
  sun('red_giant', 'star_red_giant', 'red', { r: 2 })
  sun('white', 'star_white', 'white', { r: 1.2 })
  sun('blue_giant', 'star_blue', 'blue', { r: 1.8 })
  sun('white_dwarf', 'star_white_dwarf', 'white', { r: 0.22, wide: [1.3, 1.9] })
  sun('brown_dwarf', 'star_brown_dwarf', 'orange', { r: 0.4, wide: [1.08] })
  sun('carbon', 'star_carbon', 'red', { r: 1.5 })
  // Two beams that sweep round, as the poles are not where it turns
  const beam = (s, r) => lathe('pulsar_beam', [[0.03, r], [0.3, 2.4]], O, { sides: 14, open: 'both', double: true, turn: [s > 0 ? 24 : 156, 0, 0], bone: 'body', ...bare })
  rigged('star_pulsar', { kind: 'machine', bones: { body: { at: O, turns: 40 } }, pose: { move: 'run' } }, [globe('star_neutron', 0.2, { sides: 24, rings: 14, bone: 'body', ...bare }), glowing('blue', 0.28), glowing('violet', 0.45), beam(1, 0.17), beam(-1, 0.17)])
  rigged('star_newborn', { kind: 'machine', bones: { body: { at: O, turns: 2 }, disc: { at: O, tilt: [16, 0, 8], turns: 3 } }, pose: { move: 'run' } }, [globe('star_orange', 0.5, { bone: 'body', ...bare }), glowing('orange', 0.62), disc('rings_fire', 0.62, 1.1, { turn: [16, 0, 8], bone: 'disc' }), disc('rings_dust', 1.05, 2.2, { turn: [16, 0, 8], bone: 'disc' }), disc('rings_rock', 2.1, 2.8, { turn: [16, 0, 8], bone: 'disc' })])
  rigged('star_binary', { kind: 'machine', bones: { pair: { at: O, turns: 2 } }, pose: { move: 'run' } }, [
    ...[globe('star_yellow', 0.7, bare), glowing('yellow', 0.84)].map(p => ({ ...p, at: [-0.9, 0, 0], bone: 'pair' })), ...[globe('star_blue', 0.4, bare), glowing('blue', 0.52)].map(p => ({ ...p, at: [1.1, 0, 0], bone: 'pair' }))])
  // Light from behind is bent over the top of it, so the disc is seen twice
  rigged('black_hole', { kind: 'machine', bones: { disc: { at: O, tilt: [9, 0, 6], turns: 6 } }, pose: { move: 'run' } }, [
    globe('void_black', 0.5, { tile: 1 }), disc('rings_fire', 0.72, 2, { turn: [9, 0, 6], bone: 'disc' }), disc('rings_fire', 0.53, 0.82, { turn: [90, 0, 0] }), glowing('orange', 1, { tile: 1 })])

  kind('deep_space')
  for (const name of ['galaxy_spiral', 'galaxy_barred', 'galaxy_pinwheel', 'galaxy_flocculent', 'galaxy_edge', 'galaxy_elliptical', 'galaxy_ring', 'galaxy_irregular', 'galaxies_merging', 'nebula_emission', 'nebula_reflection', 'nebula_pillars', 'nebula_planetary', 'nebula_remnant', 'nebula_dark', 'nebula_butterfly', 'cluster_globular', 'cluster_open']) prop(name, panel(name, [2, 2], [0, -1, 0], { double: true, ...bare }))
  // Some of a galaxy has depth: a disc one can fly over, and a bulge
  prop('galaxy_model', panel('galaxy_pinwheel', [3, 3], [0, 0, 1.5], { turn: [-90, 0, 0], double: true, ...bare }), glowing('yellow', 0.3, { stretch: [1, 0.6, 1] }), globe('star_white', 0.07, { sides: 16, rings: 10, ...bare }))

  kind('space_rock')
  // Dents and bulges all over, always the same for one seed
  const lumpy = (seed, r, n, deep) => {
    const rnd = random(seed)
    return range(0, n).map(i => {
      const a = rnd() * 6.283, y = rnd() * 2 - 1, k = Math.sqrt(1 - y * y), d = [Math.sin(a) * k, y, Math.cos(a) * k], wide = r * (i < 4 ? 0.95 : 0.3 + rnd() * 0.4), push = r * deep * (i < 4 ? (rnd() - 0.4) * 1.3 : -0.12 - rnd() * 0.22)
      return [...d.map(v => v * r * 0.95), wide, wide, wide, ...d.map(v => v * push)]
    })
  }
  const rock = (texture, r, seed, stretch = [1.25, 0.85, 0.95], extra = {}) => globe(texture, r, { sides: 26, rings: 16, tile: r * 1.3, stretch, bumps: lumpy(seed, r, 20, 1), ...extra })
  const tumbling = (name, parts, turns = 3) => rigged(name, { kind: 'machine', bones: { body: { at: O, tilt: [20, 0, 35], turns } }, pose: { move: 'run' } }, parts.flat(9).map(p => ({ ...p, bone: 'body' })))
  tumbling('asteroid_rocky', [rock('asteroid_rock', 0.8, 301)])
  tumbling('asteroid_potato', [rock('regolith', 0.7, 317, [1.7, 0.8, 0.85])])
  tumbling('asteroid_carbon', [rock('asteroid_carbon', 0.75, 331, [1.05, 0.95, 1.1])])
  tumbling('asteroid_iron', [rock('meteorite_iron', 0.6, 347, [1.3, 0.8, 1])])
  tumbling('asteroid_frozen', [rock('asteroid_ice', 0.75, 353)])
  for (const [i, ore] of ['gold', 'copper', 'crystal', 'uranium'].entries()) tumbling(`asteroid_${ore}`, [rock(`asteroid_ore_${ore}`, 0.65, 367 + i * 13)])
  const blob = (from, to, r0, r1) => ({ from, to, r: [r0, r1] })
  // Two rocks that met gently and stayed together
  tumbling('asteroid_pair', [{ shape: 'flesh', at: O, texture: 'regolith_dark', cell: 0.07, soft: 0.22, afloat: true, blobs: [blob([-0.5, 0, 0], [-0.3, 0.05, 0], 0.48, 0.5), blob([0.42, 0.04, 0], [0.62, 0, 0.05], 0.34, 0.32)], lines: [{ path: [[-0.6, 0, 0], [0.8, 0, 0]], tile: 0.9 }] }])
  prop('asteroid_field', range(0, 15).map(i => {
    const rnd = random(900 + i * 7), r = 0.1 + rnd() ** 3 * 0.45
    return globe(['asteroid_rock', 'regolith', 'asteroid_carbon', 'asteroid_ore_copper', 'meteorite_iron'][i % 5], r, { sides: 12, rings: 8, tile: Math.max(0.3, r * 1.4), stretch: [1.2, 0.85, 1], bumps: lumpy(400 + i, r, 9, 1), at: [(rnd() - 0.5) * 4.5, (rnd() - 0.5) * 1.6, (rnd() - 0.5) * 3], turn: [rnd() * 360, rnd() * 360, 0] })
  }))
  const tail = (r0, r1, long, lean) => lathe('pulsar_beam', [[r0, 0], [(r0 + r1) / 2, long * 0.4], [r1, long]], O, { sides: 14, open: 'both', double: true, turn: [-90 + lean, 0, 0], ...bare })
  prop('comet', rock('asteroid_ice', 0.28, 431, [1.2, 0.9, 1]), glowing('white', 0.44), glowing('blue', 0.66), tail(0.3, 0.5, 4, 0), tail(0.2, 0.75, 3, 9))
  prop('meteor', rock('meteorite_iron', 0.3, 443), globe('cracks_lava', 0.31, { sides: 26, rings: 16, stretch: [1.25, 0.85, 0.95], bumps: lumpy(443, 0.3, 20, 1), ...bare }), glowing('orange', 0.5))
}
