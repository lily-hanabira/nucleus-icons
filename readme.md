# Nucleus Icons

![A strip of sample icons at 4x](docs/hero.png)

This is a pixel exact icon suite for Bastion Nucleus, an agentic operating system.
The icons are drawn as SVG on a strict pixel grid in the spirit of the Win9x era,
coloured with a Frutiger leaning palette. The final artefact is a 256 colour PNG
atlas which is used by the Nucleus desktop experience, but can be used for your
own projects too.

## Building the icon pack

Running the build compiles every icon into a release in `dist/`:

| File | Contents |
| ---- | -------- |
| `nucleus-icons-16.png` | Indexed PNG atlas of every icon at 16 x 16 |
| `nucleus-icons-32.png` | Indexed PNG atlas of every icon at 32 x 32 |
| `nucleus-icons-64.png` | Indexed PNG atlas of the few icons that have a 64 x 64 variant, such as brand marks |
| `nucleus-icons.json` | Manifest including palette, page sizes and the cell positions |
| `nucleus-motion-<name>.png` | Vertical frame strips for the animated boot logo and loading bars, on the same palette |
| `nucleus-motion.json` | Frame size, count, rate and layout of each strip |
| `nucleus-wallpaper-<name>.png` | Seamless desktop tiles at 64 x 64 or 128 x 128, on the same palette |
| `nucleus-wallpapers.json` | File name and size of each wallpaper tile |
| `nucleus-scene-<scene>-<layer>.png` | Layer sheets for the 512 x 512 scenes |
| `nucleus-scenes.json` | Clock, layer order, animation and fade curves of each scene |
| `nucleus-texture-<name>.png` | Seamless 64 x 64 world textures |
| `nucleus-textures-64.png` | Every texture on one page, 16 to a row |
| `nucleus-texture-<name>_<map>.png` | The `height`, `roughness` and `emissive` map of each texture, with `alpha` for see-through ones and `metalness` for mixed ones |
| `nucleus-textures-64_<map>.png` | The same maps in the same page layout |
| `nucleus-textures.json` | Group, files, page position and surface values of each texture |
| `nucleus-sprite-<name>.png` | Effect, sky, weather and plant sprites with alpha, frames side by side |
| `nucleus-sprites.json` | Frame size, count, speed, blend mode and anchor of each sprite |
| `nucleus-atmospheres.json` | Light, air, weather and matching art for each region |
| `nucleus-prop-<name>.obj` | A model of each world kit prop, with its textures in `nucleus-kit.mtl` |
| `nucleus-props.json` | Recipe, size and textures of each prop |
| `nucleus-places.json` | Whole interiors and streets made of props, with lights and a first view |
| `LICENSE` | The licence for the artwork and tooling |

Both PNG pages use an 8 bit palette with index 0 transparent and every other
entry an opaque colour from `src/palette.json`. The icons are laid out on a grid of
16 columns in alphabetical order of `domain/name`.

The manifest looks like this:

```json
{
  "name": "nucleus-icons",
  "version": "0.1.0",
  "palette": ["transparent", "#1e2430", "..."],
  "pages": {
    "16": { "file": "nucleus-icons-16.png", "cell": 16, "columns": 16, "width": 256, "height": 16 },
    "32": { "file": "nucleus-icons-32.png", "cell": 32, "columns": 16, "width": 512, "height": 32 }
  },
  "icons": {
    "system/folder": { "domain": "system", "name": "folder", "16": { "x": 0, "y": 0 }, "32": { "x": 0, "y": 0 } }
  }
}
```

To draw an icon, you can look up its id/page, and copy the `cell` sized square
at `x, y` from that page. To play an animation, read its entry in
`nucleus-motion.json` and step down the strip one frame height at a time at
the given rate. The frame strips share the atlas palette, so a boot screen can
load one 256 colour palette for everything.

## Version 0.1

Version 0.1 is the first corpus for Bastion Nucleus. It covers the shell,
hardware, storage, mail, editor toolbars, a science set, a full emoji set on a
yellow basis, avatar portraits, and black stencil glyphs for window chrome.
Every icon has a 16 and 32 pixel variant on the shared palette with a one pixel
bevel described in [style.md](style.md). Brand marks and the Nucleus Browser launcher
add a 64 pixel variant on their own atlas page.

<!-- contents:start -->
573 icons across 21 domains, each at 16 and 32 pixels.

| Domain | Icons | Covers |
| ------ | ----- | ------ |
| actions | 13 | Commands: save, delete, properties, cut, copy, paste, undo, redo, next, previous, refresh, stop, go |
| agents | 2 | Agent head and task clipboard |
| apps | 17 | Bundled applications: monitors, editors, viewers, colour picker, theme, debugger, compiler, web, Nucleus tile, the Bloom suite |
| audio | 11 | Speakers and volume states, mixer, headphones, subwoofer, surround, config, asio |
| brand | 1 | The Bastion Nucleus mark and other brand marks, with 64 variants |
| components | 39 | Building blocks for storage, services, 3D, scripting, display, security, input and legacy compatibility |
| control | 19 | Control panel applets: globe, security, graphics, agent, playback and find, plus system settings such as language, regional, sound, themes, fonts, displays, associations, performance, profiler and memory |
| devices | 34 | Hardware: cpu, display, disk, ports, cards, mouse, power, optical, laptops and desktops with OS badges, a range of computers, consoles and headsets |
| editor | 35 | Toolbar glyphs: text formatting, alignment, lists, charts, tables, document actions, drawing tools |
| emoji | 243 | Faces, hearts, hands, people, animals, food, places, symbols and objects on a yellow basis |
| filemanager | 8 | Explorer view modes and sort orders |
| labels | 10 | Numbered and lettered boxes for ordering and keyed lists |
| mail | 7 | Envelopes: closed, open, send, reply, delete, attachment, urgent |
| network | 4 | Globe, link, connected and disconnected |
| profile | 19 | Avatar portraits to pick from: people, bots, pets, sun, moon, system, help |
| science | 37 | Lab glassware, instruments, maths glyphs, signal views, data and beaker actions |
| status | 11 | State glyphs: ok, warning, error, info, unknown, loading, page error, speech bubbles, light bulbs |
| storage | 6 | Drive, database, network mount, symlink, read only, usb |
| system | 26 | Shell objects: folders, pages, archives, scripts, executable, terminal, briefcase, the Bastion tower |
| traffic | 6 | Round indicator lights in six colours |
| ui | 25 | Black stencil glyphs for window chrome and controls |
<!-- contents:end -->

The table is generated from the sources by `npm run contents`.

![The first eight icons of every domain at 4x](docs/domains.png)

## Application component icons

Each entry is an atlas ID. Both the 16 px and 32 px artwork are available
through the standard component catalog in Storybook.

| Use | IDs |
| --- | --- |
| Scripting runtimes | `components/scripting-engine`, `components/scripting-javascript`, `components/scripting-lua` |
| Display and composition | `components/compositor`, `components/display-engine` |
| Security | `components/security-scanner`, `components/security-lock`, `components/security-encryption`, `components/security-certificate` |
| Convenience and input | `components/tool-star`, `components/tool-anchor`, `components/tool-touch`, `components/tool-pen` |
| Legacy compatibility | `components/legacy-emulator`, `components/legacy-chip`, `components/legacy-bridge` |

## Wallpapers

![Every wallpaper tile repeated at 2x](docs/wallpapers.png)

Twelve small tiles that repeat in both directions without a seam, made to sit
behind the icons on a Win9x style desktop. Draw them at native size or a whole
multiple of it.

| Tile | Size | Subject |
| ---- | ---- | ------- |
| bastion | 128 | Slate masonry with the Bastion tower carved into one block |
| blossom | 128 | Cherry blossom and loose petals, to go with the Bloom apps |
| bubbles | 128 | Soap bubbles in teal water |
| circuit | 128 | Traces and vias on a dark board |
| meadow | 128 | A bed of green leaves |
| night | 128 | Stars over a faint nebula |
| orbits | 128 | The atom embossed into brand blue |
| pool | 128 | Sunlight on the floor of a swimming pool |
| rivets | 64 | Brushed steel plates |
| sky | 128 | Fair weather clouds |
| waves | 64 | Seigaiha wave scales |
| weave | 64 | Plaited straw |

They are drawn by `tools/wallpapers.mjs`. Redraw them with
`npm run draw -- wallpapers`.

## Scenes

![Three scenes at dawn, noon, dusk and night](docs/scenes.png)

Three 512 x 512 desktops, `bastion`, `lighthouse` and `blossom`, built from
layers that follow the time of day. Clouds drift, stars twinkle, lamps come on
in the evening and the sun and moon cross the sky.

A scene always covers the screen at a whole number scale, centred, with the
overhang cropped:

```js
scale = ceil(max(width, height) / 512)
x = floor((width - 512 * scale) / 2)
y = floor((height - 512 * scale) / 2)
```

| Screen | Scale | Art on screen |
| ------ | ----- | ------------- |
| 1024 x 640 | 2x | 512 x 320 |
| 1280 x 720 | 3x | 427 x 240 |
| 1366 x 768 | 3x | 456 x 256 |
| 1920 x 1080 | 4x | 480 x 270 |
| 2560 x 1440 | 5x | 512 x 288 |

Each layer is one PNG sheet with a column per animation frame and, when
`phased` is true, a row per phase in the order of `phases`. The other fields in
`nucleus-scenes.json` are:

| Field | Meaning |
| ----- | ------- |
| `clock` | Phase held at each hour. Between two entries the scene fades from one to the next |
| `x`, `y`, `w`, `h` | Position and size on the 512 x 512 canvas |
| `frames`, `fps` | Animation frames and their rate |
| `drift` | Pixels moved per second, wrapping inside the layer |
| `arc` | Path across the sky between two hours |
| `opacity` | Visibility by hour |

`scripts/lib/scene.js` is a small reference compositor with no dependencies. It
works on palette indices and fades by ordered dither, so a 256 colour display
never leaves the palette. On a truecolour display, compose both phases and
blend them by `phaseMix` for a smoother change. It also takes an opacity per
layer, so any of them can be turned down or off. Storybook has a player under
Release/Scenes.

Redraw them with `npm run draw -- scenes`.

## Textures

![Every texture repeated twice each way](docs/textures.png)

Seamless 64 x 64 materials for 3D surfaces, 2D tiles and paint brushes, on the
shared palette and lit from the top left. Sample them
with nearest neighbour filtering. Use the single files where the hardware
repeats a texture, and the page where you copy cells yourself.

| Group | Textures |
| ----- | -------- |
| alien | alien_bone, alien_chitin, alien_conduit, alien_console, alien_coral, alien_crystal_rock, alien_door, alien_eggs, alien_eye, alien_flesh, alien_fungus, alien_glyphs, alien_hive, alien_hull, alien_hull_lit, alien_iridescent, alien_membrane, alien_moss, alien_obelisk, alien_ribs, alien_sand_glass, alien_scales, alien_seal, alien_tapestry, alien_tiles, alien_veins, trim_alien |
| assyria | bronze_gate_band, cuneiform, cuneiform_clay, glazed_brick_blue, glazed_brick_gold, glazed_rosettes, mudbrick, paving_processional, relief_curls, relief_feathers, relief_procession, relief_rosette, relief_sacred_tree, relief_winged_disc, ruin_wall, trim_rosette |
| bathroom | basin, drain, mirror, radiator, sink_steel |
| building | asphalt, asphalt_cracked, brick_brown, brick_old, brick_red, brick_white, concrete, paving_stone, plaster, roof_shingles, roof_slate, roof_tiles_red, stone_blocks_sand, stone_bricks, stone_bricks_mossy, stucco, tile_bathroom, tile_floor, tile_terracotta |
| cliff | cliff_edge_granite, cliff_edge_ice, cliff_edge_limestone, cliff_edge_mossy, cliff_edge_red, cliff_edge_sandstone, cliff_edge_sheer |
| cutout | fence_iron, fence_wood, lace, lattice_wood, leaves_open, leaves_open_autumn, leaves_open_blossom, leaves_open_pine, mesh_chainlink, mesh_grate, mesh_perforated, net_rope, vines |
| decor | banner, clock_face, painting_landscape, painting_portrait, poster, scroll_hanging |
| dirt | clay, dirt, dirt_2, dirt_farmland, dirt_farmland_crops, dirt_farmland_wet, dirt_grassy, dirt_path, mud, mud_cracked, peat |
| door | door_bulkhead, door_fusuma, door_glazed, door_green, door_iron_bound, door_lift, door_oak, door_plank, door_red, door_roller, door_white, shutter_louvre |
| fabric | brocade_gold, burlap, canvas, carpet_red, curtain_cream, curtain_green, curtain_red, cushion_green, cushion_leather, cushion_red, cushion_velvet_blue, denim, duvet_blue, duvet_white, felt_green, fur, gingham_red, knit, leather, mattress_ticking, noren_indigo, pillow_linen, quilt_patchwork, rope_coil, scales, seigaiha, silk, tartan, towel, velcro_hook, velcro_loop, velvet_blue, velvet_green, velvet_red, wool |
| floor | carpet_office, carpet_ornate, lino_check, lino_speckled, marble_checker, marble_inlay, mosaic_roman, parquet_herringbone, rubber_studs, tatami, tatami_edge, terrazzo, tile_encaustic, tile_hexagon, vinyl_plank, vinyl_tile |
| foliage | forest_floor, hedge, ivy, leaves, leaves_autumn, leaves_blossom, leaves_dark, leaves_jungle, leaves_pine |
| food | apple_green, apple_red, banana, bread_crumb, bread_crust, cabbage, cake, cheese, corn, grapes, lemon, meat, melon, orange, pumpkin, strawberry, watermelon, watermelon_flesh |
| grass | grass, grass_2, grass_clover, grass_dry, grass_flowers, grass_frost, grass_savanna, grass_short, grass_tall, moss |
| hearth | anvil_iron, broom_bristles, brush_bristles, firebrick, forge_coals, iron_cast, iron_wrought, metal_hot, pot_clay, pot_copper, pot_iron, soot |
| jewel | coins_gold, filigree_gold, gem_amethyst, gem_diamond, gem_emerald, gem_ruby, gem_sapphire, gem_topaz, gold_hammered, jade, lapis, malachite, mother_of_pearl, opal, pearl, silver_engraved, turquoise |
| kyoto | bark_roof_hiwada, beam_vermilion, bracket_kumimono, bronze_bell, byobu_gold, fence_bamboo, gravel_raked, gravel_raked_ring, lantern_stone, roof_kawara, roof_kawara_end, shimenawa, torii_paint, wall_shikkui |
| lighting | chandelier_crystal, lamp_paper, lamp_paper_red, lamp_shade, lamp_shade_green, lantern_glass, light_bulb, light_panel, light_tube, neon_blue, neon_green, neon_pink |
| liquid | lava, lava_crust, slime, water, water_deep, water_river, water_shallow, water_swamp |
| metal | metal_brushed, metal_copper, metal_corrugated, metal_gold, metal_grate, metal_plate, metal_plate_dark, metal_rust, metal_tread |
| mineral | crystal_amethyst, crystal_ice, ore_coal, ore_copper, ore_emerald, ore_gold, ore_iron, ore_ruby, ore_sapphire, salt |
| palace | column_base, column_capital, column_fluted, fresco_figures, fresco_sky, gilded_panel, gold_leaf, marble_gold, marble_green, marble_red, marble_rose, mosaic_gold, organ_pipes, tracery_gothic, trim_acanthus, trim_dentil, trim_egg_dart, trim_gilded, trim_greek_key, vault_stars |
| sand | sand_beach, sand_black, sand_desert, sand_red, sand_wet, shells_beach, stones_beach |
| snow | ice, ice_cracked, permafrost, snow, snow_drift, snow_rocky, snow_trodden |
| stone | basalt, cobblestone, cobblestone_mossy, granite, gravel, marble, marble_dark, mossy_stone, natural_stone, natural_stone_2, obsidian, rubble, sandstone, slate |
| storage | barrel_lid, barrel_oil, barrel_side, basket_wicker, bucket_side, chest_side, crate_metal, crate_wood, cupboard, drawers, locker, sack, shelf_books, shelf_empty, shelf_jars |
| street | awning, graffiti, gutter_grate, hazard_stripes, kerb, manhole, road_arrow, road_crossing, road_edge, road_line, road_line_double, road_patched, sign_shop |
| structure | breeze_block, cable_bundle, catwalk, girder_green, girder_red, girder_steel, insulation_foil, pipes_copper, pipes_painted, pipes_steel, rebar_concrete, stair_tread, steel_riveted, truss_steel, truss_steel_red, truss_wood |
| synthetic | bakelite, bubble_wrap, carbon_fibre, cardboard, ceramic_blue, ceramic_celadon, enamel_chipped, enamel_white, foam_sponge, paper, plastic_beige, plastic_black, plastic_blue, plastic_clear, plastic_green, plastic_grey, plastic_red, plastic_ribbed, plastic_white, plastic_yellow, polystyrene, porcelain, rubber, sticky_notes, tarpaulin, wax |
| tech | circuit_board, control_panel, copper_coil, fan_housing, floor_raised, heatsink, keyboard, keypad, label_hazard, label_voltage, led_matrix, screen_chart, screen_error, screen_radar, screen_static, screen_terminal, server_rack, socket_plate, solar_panel, speaker_grille, switch_panel, vent_grille, wall_outlet_data |
| timber | chipboard, cork, laminate_oak, laminate_walnut, plywood, plywood_edge, wood_bamboo_panel, wood_beam, wood_beam_banded, wood_beam_dark, wood_cherry, wood_driftwood, wood_ebony, wood_hinoki, wood_lacquer_black, wood_lacquer_red, wood_maple, wood_oak, wood_pine, wood_vermilion, wood_walnut |
| translucent | bubble_film, crystal_clear, crystal_clear_citrine, crystal_clear_emerald, crystal_clear_rose, crystal_clear_ruby, crystal_clear_violet, force_field, glass, glass_amber, glass_blocks, glass_blue, glass_cracked, glass_dirty, glass_frosted, glass_green, glass_red, glass_smoked, glass_stained, glass_wired, hologram, ice_clear, ice_clear_cracked, ice_frosted, resin_amber, slime_clear, slime_clear_blue, slime_clear_pink, slime_clear_toxic, water_clear, window_leaded, window_pane |
| vehicle | aircraft_skin, bus_side, car_door, car_paint_black, car_paint_blue, car_paint_green, car_paint_red, car_paint_silver, car_paint_yellow, chrome, container_side, dashboard, grille_chrome, headlight, indicator, taillight, tyre_tread, wheel_alloy |
| wall | acoustic_panel, ceiling_coffered, ceiling_tile, concrete_board, paint_peeling, paint_two_tone, paint_white, panel_beadboard, panel_oak, panel_walnut, panel_white, plaster_cracked, shoji, tile_metro, timber_frame, wallpaper_damask_gold, wallpaper_damask_green, wallpaper_damask_red, wallpaper_floral, wallpaper_retro, wallpaper_space, wallpaper_stripe |
| window | facade_brick, facade_curtain_wall, facade_office, facade_panel, lattice_kumiko, shopfront, window_arched, window_lattice_stone, window_porthole, window_sash |
| wood | bark_birch, bark_oak, bark_pine, thatch, wicker, wood_grain, wood_log_end, wood_parquet, wood_planks, wood_planks_dark, wood_planks_grey, wood_planks_painted |

The palace, kyoto, assyria and alien groups hold the parts of one kind of place.
The rest are sorted by what they are, such as timber, tech or food.

### Maps for 3D

![Colour, height, roughness and emissive maps, then the lit result](docs/materials.png)

Every texture has three maps beside it. Left to right above: colour, height,
roughness, emissive, then all four lit.

| Map | Format | Meaning |
| --- | ------ | ------- |
| `height` | 8 bit grey, linear | Black is the lowest point, white the highest |
| `roughness` | 8 bit grey, linear | Black is a mirror, white is chalk |
| `emissive` | Palette colour, sRGB | Light given off, black for none |

`nucleus-textures.json` adds the values a map cannot hold:

- `depth` is the distance from black to white in the height map, in texels.
  Multiply it by the world size of a texel for displacement or parallax. 0 means
  flat, so the height map can be skipped.
- `metalness` runs from 0 to 1 and covers the whole texture, unless `maps` lists
  a `metalness` map. That is the case for parts made of more than one thing, such
  as a door with iron straps.
- `fit` says how to lay the texture. `tile` repeats both ways, `strip` repeats
  along its length and fits once across, for trims, beams and kerbs, and `face`
  fits once over a whole side, such as a door, a screen or a barrel lid.
- `glow` scales the emissive map. Where it is 0 the map is all black and need not
  be loaded. Lava, crystals, force fields and holograms are the main ones lit.
- `alpha` is null for solid textures, `blend` for glass and the like, or `cutout`
  for clean holes.

Load height and roughness as linear data, not sRGB. The colour textures have soft
light from the top left painted in, so a main light from that side suits them
best. The Lit story in Storybook shows any of them under a moving lamp.

### See-through textures

![Colour, alpha and the lit result over a checked board](docs/translucent.png)

The `translucent` and `cutout` groups, and a few parts such as trusses and
tracery, also have an `alpha` map, 8 bit linear grey in 16 steps, where black is clear. Their colour file already carries the same
alpha, so most engines need only that. The shared colour page stays opaque.

Draw `blend` textures after everything solid, from back to front and without
writing depth. Keep their highlights at full strength, as glass that is nearly
clear still shines. `cutout` textures can be alpha tested and write depth.

Redraw textures and maps with `npm run draw -- textures`. The built parts are in
`tools/kit/`, where each one states its own material. For the natural materials
in `tools/textures.mjs` it is set in `tools/materials.mjs`.

## Sprites

![One frame of every sprite](docs/sprites.png)

Colour and alpha only, 64 x 64 a frame with the frames in a row. Colours are on
the palette and alpha has 16 steps, so they convert to ARGB4444 without loss.

| Group | Sprites |
| ----- | ------- |
| decal | cobweb, crack_decal, footprints, puddle, scorch, shadow_blob, tyre_tracks |
| fire | embers, explosion, fireball, flame, flame_blue, flame_candle, flame_green, flame_torch, flame_wide |
| flora | agave, bamboo, bush, bush_dry, cactus, fern, flowers_meadow, grass_tuft, grass_tuft_dry, grass_tuft_frost, heather, mushroom, reeds, rock, rock_mossy, rock_red, rock_snowy, tree_acacia, tree_autumn, tree_birch, tree_blossom, tree_cypress, tree_dead, tree_jungle, tree_oak, tree_palm, tree_pine, tree_pine_snow |
| horizon | horizon_alps, horizon_city, horizon_dunes, horizon_forest, horizon_hills, horizon_ice, horizon_islands, horizon_jungle, horizon_mesas, horizon_volcano |
| light | electric_arc, firefly, flare_ghost, flare_star, flare_streak, glow_cool, glow_green, glow_red, glow_violet, glow_warm, glow_white, halo, light_cone, light_shafts, spark, sparkle, sparks_burst |
| magic | black_hole, energy_orb, portal, rune_circle, shield, shockwave, stardust |
| sky | aurora, birds, cloud_cumulus, cloud_dusk, cloud_layer, cloud_layer_storm, cloud_small, cloud_storm, cloud_wisp, meteor, moon, moon_harvest, nebula, planet_ringed, rainbow, star_field, sun, sun_dust, sun_low, sun_pale |
| smoke | dust, smoke_black, smoke_column, smoke_grey, smoke_magic, smoke_toxic, smoke_white, steam |
| water | bubble, droplet, foam, ripple, splash |
| weather | ash_fall, fog, fog_bank, hailstone, leaf_autumn, leaf_green, lightning_bolt, petal, pollen, rain, rain_curtain, rain_heavy, rain_warm, raindrop, sand_blown, snow_blizzard, snow_fall, snowflake, wind_streak |

`nucleus-sprites.json` says how to use each one:

- `blend` is `add` for light, with colour times alpha added to the picture,
  `alpha` for soft things and `cutout` for hard edges.
- `fps` above 0 is an animation, played once or over and over by `loop`. With
  `fps` at 0 and more than one frame, the frames are variants to pick from. The
  moon is the exception: its eight frames are the phases, from new.
- `anchor` is `center`, `bottom` for things that stand on the ground, `tile` for
  layers that repeat both ways, or `horizon` for ones that repeat sideways.
- `scroll` is a good speed for a layer, in tiles a second, right and down.

Horizons are 256 x 64 and wrap round the world behind everything else. Decals such
as `shadow_blob` lie flat on a surface. Clear pixels hold the colour of the nearest
edge, so filtering does not bring up a dark fringe.

Redraw them with `npm run draw -- particles nature`.

## Regions

![Each region by day, then other hours and weather](docs/regions.png)

`nucleus-atmospheres.json` names the textures and sprites that belong together in
each of 14 regions, with how the light and air look at dawn, day, dusk and night.

- `regions` gives ground, path, wall, cliff and water textures, horizon, trees,
  plants, clouds, drifting `air` particles and the usual `weather`, most common
  first. `reach` is where fog starts and where it hides everything, in metres.
- `sky` in each region has the `zenith` and `horizon` colours of the gradient, the
  `fog` colour, and the colours of the `sun` and `ambient` light.
- `times` has the strength of both lights and the place of the sun or moon.
- `weather` has the layers to draw, and how much it dims the light and pulls in
  the fog.

The World story in Storybook walks through all of them. It is a small software
renderer in `scripts/lib/world.js`, meant as a worked example and not for shipping.
Edit the regions in `tools/atmospheres.mjs` and run `npm run draw -- atmospheres`.

## World kit

![Eight places built from the kit](docs/places.png)

The Nucleus World Kit puts the textures to use. Props are lists of simple shapes
wearing textures, and places are rooms and streets furnished with props. They are
meant to be taken apart, copied and changed.

![Every prop](docs/props.png)

| Group | Props |
| ----- | ----- |
| seating | chair_wood, chair_cushioned, armchair, sofa, stool, bench, bench_park, pew, throne, chair_office |
| furniture | table_dining, table_trestle, table_low, desk, bed, futon, wardrobe, drawers, bookcase, shelf_wall, window_ledge, mirror_standing, folding_screen |
| lighting | lamp_table, lamp_floor, lamp_desk, lantern, lantern_paper_red, andon, lantern_stone, chandelier, street_lamp, brazier |
| workshop | anvil, forge, hammer, tongs, grindstone, broom, bucket, barrel, keg, barrel_oil, crate, crate_metal, chest, sack, basket, ladder |
| kitchen | cauldron, pot_clay, pan_copper, sink, basin_pedestal, stove, fridge, bowl, mug, bottle |
| food | apple_red, apple_green, orange, lemon, strawberry, pumpkin, melon, watermelon_cut, banana, grapes, bread, cheese, roast, cake, fruit_bowl |
| treasure | gem_ruby, gem_sapphire, gem_emerald, gem_diamond, gem_topaz, gem_amethyst, coin_pile, goblet, crown, jewel_box |
| city | car, bus_stop, hydrant, bin, traffic_cone, barrier, container, traffic_light, truss_tower, girder |
| technical | monitor, computer, console, server_rack, generator, speaker, solar_array, robot_arm |
| monument | column, altar_table, organ, torii, bell_temple, obelisk, tablet, guardian |
| alien | alien_pod, alien_obelisk, alien_console, alien_arch, alien_pylon, alien_fungus |

Every prop is a Wavefront model, so most 3D tools open it. The recipe it came from
is in `nucleus-props.json`, in metres with y up and the front toward +z:

```json
{ "shape": "box", "texture": "cushion_red", "size": [0.5, 0.09, 0.48], "at": [0, 0.45, 0.01], "taper": [0.92, 0.92], "tile": 0.5 }
```

- `box` has a `size`, `panel` is a flat sheet facing the front, and `lathe` spins
  a `profile` of radius and height points into barrels, bowls and columns.
- A part stands on its `at` point and turns around it by `turn`, in degrees.
- `taper` narrows the top of a box, so 1 and 0 make a roof. `arc` stops a lathe
  part of the way round, and `inside` shows its inner face, for vaults.
- `tile` is the size of one tile in metres. `repeat` sets the count instead, and
  `along` names the axis that the grain follows.
- `faces` gives single sides of a box their own texture, or null for none.

`nucleus-places.json` adds `props` set down at a point, `lamps`, sprites such as
flames, the `key` light that casts shadows, and an `eye` and `look` point.

`scripts/lib/mesh.js` turns recipes into triangles and runs in any JS host.
`scripts/lib/stage.js` is a small software renderer for them, meant as a worked
example and not for shipping. The World Kit stories in Storybook show both.

Add props in `tools/props.mjs` and places in `tools/places.mjs`, then run
`npm run draw -- props places`.

## Why it exists

Bastion Nucleus needs a consistent visual language across its shell, agent
tooling and status surfaces. Rendering the icons from a fixed palette atlas
keeps them crisp at native sizes, cheap to load and identical on every
platform. The SVG sources are supposed to remin easy to edit and review.

## Repository layout

```
src/
  palette.json          the colour palette, the single source of truth
  icons/<domain>/       SVG sources, one <name>.16.svg and <name>.32.svg per icon
  motion/<name>/        animation frames as numbered SVGs with a meta.json
  wallpapers/           seamless desktop tiles, one <name>.svg per tile
  scenes/<name>/        layer sheets as PNG with a scene.json
  textures/<group>/     world textures as PNG, one <name>.png per texture
                        with its _height, _roughness and _emissive maps,
                        and _alpha or _metalness for those that need them
  sprites/<group>/      effect and nature sprites as RGBA PNG with a sprites.json
  atmospheres.json      light, air, weather and art for each region
  props.json            furniture, tools, food and fittings as lists of shapes
  places.json           rooms and streets furnished with props
scripts/
  build.js              compiles the atlas pages from the sources
  motion.js             compiles the animation strips from src/motion
  wallpapers.js         compiles the desktop tiles from src/wallpapers
  scenes.js             compiles the layered scenes from src/scenes
  textures.js           compiles the world textures from src/textures
  sprites.js            compiles the sprites and atmospheres
  kit.js                checks the props and places and compiles the models
  lib/mesh.js           turns props and places into triangles, usable in any JS host
  lib/stage.js          software renderer for props and places
  lib/scene.js          reference compositor for the scenes, usable in any JS host
  lib/sheet.js          reads PNG sheets as palette indices
  lib/palette.js        palette lookup and quantisation, shared with Storybook
  lib/png.js            indexed PNG encoder
  contents.js           refreshes the domain table in this readme
  showcase.js           renders the sampler images in docs/
tools/                  pixel generators that draw the SVG sources, one file per group
  kit/                  textures for built things: home, fixtures, city, places, alien
docs/                   sampler images for this readme, made by scripts/showcase.js
stories/                Storybook, one stories file per domain
.storybook/             Storybook configuration
style.md                the design system
dist/                   build output, not committed
```

## Working on the set

Install dependencies once:

```bash
npm install
```

Build the atlas release:

```bash
npm run build
```

Validate the sources without writing anything:

```bash
npm run check
```

Open Storybook to browse every domain at 4x on light, dark and checker
backgrounds. The build runs first so the compiled atlas can be previewed under
Release:

```bash
npm run storybook
```

Icons are drawn with the generators in `tools/`. Each file describes its icons
as layers of pixel rectangles on top of the shared helpers in `tools/lib.mjs`,
which derives the bevels and writes one SVG path per colour. The hand drawn icons
are plain text pixel grids in `tools/drawn.txt`, one character per pixel, and
`tools/drawn.mjs` turns them into SVG. The SVG files in
`src/icons` remain the source the build reads.

Redraw every icon, or only the named generator files:

```bash
npm run draw
```

```bash
npm run draw -- devices emoji-food
```

Render a review sheet of chosen icons at 6x on light and dark:

```bash
npm run preview -- review.png devices/cpu emoji/cat
```

To add an icon, add it to the matching generator (or a new one) following
[style.md](style.md), run the draw script, then run the check. To add a domain,
create its folder and copy one of the three line files in `stories/`.

## Code style

The scripts and stories are plain ES modules with no build step of their own.
Comments are short and only where the code does not explain itself. Code and
prose avoid semicolons and em dashes, so loops iterate with for of and
sentences take a full stop instead.

## Releases

Every push runs the GitHub Actions workflow in `.github/workflows/build.yml`,
which validates the sources, compiles the atlas, builds Storybook and uploads
the release zip as a workflow artefact. Pushing a tag of the form
`v<major>.<minor>.<patch>` also publishes a GitHub release with
`nucleus-icons-v<version>.zip` attached, holding the atlas pages, the manifest
and the licence.

To cut a release, bump the version in `package.json` so the manifest carries
it, refresh the readme images and table, commit, then tag and push:

```bash
npm run contents && npm run showcase
```

```bash
git tag v0.1.0 && git push origin main --tags
```

## AI disclosure

This icon set and its tooling were produced with the assistance of AI tools
(Claude by Anthropic). The design direction, review and acceptance of every
icon are human decisions, but the artwork and code should be understood as AI
assisted work.

## Licence

Icon artwork is licensed under CC BY 4.0. The build tooling and Storybook code
are licensed under MIT. See [LICENSE](LICENSE) for both.

Feel free to use this in your own projects if you find this useful.
