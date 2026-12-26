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
| `nucleus-texture-<name>.png` | World textures, 64 x 64 and seamless unless the manifest says otherwise |
| `nucleus-texture-sky_<name>_<side>.png` | The six sides of each sky as px, nx, py, ny, pz and nz, and the same for each `skybox_<name>` and `starfield_<name>` |
| `nucleus-textures-64.png` | Every 64 x 64 texture on one page, 16 to a row |
| `nucleus-texture-<name>_<map>.png` | The `height`, `roughness` and `emissive` map of each texture, with `alpha` for see-through ones and `metalness` for mixed ones |
| `nucleus-textures-64_<map>.png` | The same maps in the same page layout |
| `nucleus-textures.json` | Group, files, page position and surface values of each texture |
| `nucleus-sprite-<name>.png` | Effect, sky, weather and plant sprites with alpha, frames side by side |
| `nucleus-sprites.json` | Frame size, count, speed, blend mode and anchor of each sprite |
| `nucleus-atmospheres.json` | Light, air, weather and matching art for each region |
| `nucleus-prop-<name>.obj` | A model of each world kit prop, with its textures in `nucleus-kit.mtl` |
| `nucleus-gear-<name>.obj` | A model of each weapon, shield and tool for the hands, with the same materials |
| `nucleus-props.json` | Recipe, size, bones and textures of each prop, every move and action, weapons, armour and clothes, and the words to find them by |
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
574 icons across 21 domains, each at 16 and 32 pixels.

| Domain | Icons | Covers |
| ------ | ----- | ------ |
| actions | 13 | Commands: save, delete, properties, cut, copy, paste, undo, redo, next, previous, refresh, stop, go |
| agents | 2 | Agent head and task clipboard |
| apps | 17 | Bundled applications: monitors, editors, viewers, colour picker, theme, debugger, compiler, web, Nucleus tile, the Bloom suite |
| audio | 11 | Speakers and volume states, mixer, headphones, subwoofer, surround, config, asio |
| brand | 2 | The Bastion Nucleus and World Kit marks, with 64 variants |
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
| adverts | billboard_buzz_original, billboard_buzz_white, billboard_feros, billboard_melfood, billboard_vorps, sign_frozen, sticker_buzz_original, sticker_buzz_white, sticker_feros, sticker_melfood, sticker_vorps |
| alien | alien_bone, alien_chitin, alien_conduit, alien_console, alien_coral, alien_crystal_rock, alien_door, alien_eggs, alien_eye, alien_flesh, alien_fungus, alien_glyphs, alien_hive, alien_hull, alien_hull_lit, alien_iridescent, alien_membrane, alien_moss, alien_obelisk, alien_ribs, alien_sand_glass, alien_scales, alien_seal, alien_tapestry, alien_tiles, alien_veins, trim_alien |
| armour | armour_breastplate, armour_lamellar, armour_scale, armour_scale_bronze, armour_visor, brigandine, chainmail, gambeson, hilt_wrap, plate_black, plate_gilt, plate_rusted, plate_steel, shield_chevron, shield_cross, shield_quartered, shield_round, sword_blade |
| assyria | bronze_gate_band, cuneiform, cuneiform_clay, glazed_brick_blue, glazed_brick_gold, glazed_rosettes, mudbrick, paving_processional, relief_curls, relief_feathers, relief_procession, relief_rosette, relief_sacred_tree, relief_winged_disc, ruin_wall, trim_rosette |
| bathroom | basin, drain, mirror, radiator, sink_steel |
| board | board_cuts, board_formulas, board_headline, board_homes, board_laundry, board_lesson, board_menu_bakery, board_menu_cafe, board_menu_chippy, board_menu_flowers, board_notices, board_plan, board_rates |
| bone | antler, bone, bone_aged, bone_cracked, bone_marrow, bone_spongy, bone_wall, fossil, horn, ivory, teeth, teeth_sharp |
| building | aluminium, asphalt, asphalt_cracked, blind_venetian, brick_brown, brick_old, brick_red, brick_white, concrete, doorbells, letter_boxes, paving_stone, plaster, puddle, roof_felt, roof_shingles, roof_slate, roof_tiles_red, sign_deliveries, sign_fire_exit, sign_keep_clear, sign_reception, sticker_waste, stone_blocks_sand, stone_bricks, stone_bricks_mossy, stucco, tile_bathroom, tile_floor, tile_terracotta, window_clear, window_tower |
| can | can_apple_juice, can_cherry, can_cola, can_energy, can_ginger_beer, can_grape, can_iced_tea, can_lemon_lime, can_lid, can_orange, can_water |
| carrier | carrier_arcade, carrier_bakery, carrier_books, carrier_boutique, carrier_cafe, carrier_chippy, carrier_corner, carrier_electronics, carrier_flowers, carrier_pharmacy, carrier_repair |
| cereal | cereal_bran_flakes, cereal_chocolate_puffs, cereal_frosted_flakes, cereal_granola, cereal_malted_wheats, cereal_muesli, cereal_rainbow_mix, cereal_strawberry_rice_flakes, cereal_sugary_puffs, cereal_wheat_biscuits |
| chilled | cut_sirloin, dessert_custard, dessert_trifle, food_bacon_smoked, food_bacon_unsmoked, food_mince, pancake, pancake_edge, pot_custard, pot_lid_custard, pot_lid_trifle, pot_trifle, sausage_raw, sign_chilled, yoghurt_cherry, yoghurt_greek_honey, yoghurt_lid_cherry, yoghurt_lid_greek_honey, yoghurt_lid_mango, yoghurt_lid_peach, yoghurt_lid_strawberry, yoghurt_lid_vanilla, yoghurt_mango, yoghurt_peach, yoghurt_sleeve_greek_honey, yoghurt_sleeve_mixed, yoghurt_sleeve_vanilla, yoghurt_strawberry, yoghurt_tub_lid_plain, yoghurt_tub_lid_vanilla, yoghurt_tub_plain, yoghurt_tub_vanilla, yoghurt_vanilla |
| cliff | cliff_edge_granite, cliff_edge_ice, cliff_edge_limestone, cliff_edge_mossy, cliff_edge_red, cliff_edge_sandstone, cliff_edge_sheer |
| computing | card_audio_cover, card_back_white, card_backplate, card_flash_cover, card_robot, card_shroud, case_acrylic, case_black, case_glass, case_silver, case_steel, chip_plain, circuit_black, circuit_blue, circuit_green, circuit_red, connector_pins, contacts_gold, cooling_fins, cooling_fins_black, drive_front_beige, drive_front_black, drive_label_disk, drive_label_disk_4tb, drive_label_disk_80gb, drive_label_optical, drive_label_solid, drive_label_solid_4tb, drive_label_stick, drive_label_stick_1tb, fan_blades_black, fan_blades_clear, fan_blades_white, fan_frame_black, fan_frame_grey, fan_frame_white, fan_guard, fan_ring_dark, fan_ring_lit, floppy_front, keys_beige, keys_lit, light_strip_dark, light_strip_lit, memory_chips_black, memory_chips_green, motherboard_black, motherboard_green, motherboard_white, processor_2300, processor_500, processor_66, processor_900, processor_dual, processor_lid, processor_six, psu_label_1000, psu_label_550, psu_label_black, psu_label_grey, psu_label_server, steel_honeycomb |
| cosmos | cluster_globular, cluster_open, galaxies_merging, galaxy_barred, galaxy_edge, galaxy_elliptical, galaxy_flocculent, galaxy_irregular, galaxy_pinwheel, galaxy_ring, galaxy_spiral, nebula_butterfly, nebula_dark, nebula_emission, nebula_pillars, nebula_planetary, nebula_reflection, nebula_remnant, stars_cluster, stars_dense, stars_sparse |
| court | court_lines, hopscotch |
| crisps | crisps_cheese_onion, crisps_nacho_cheese, crisps_prawn_cocktail, crisps_ready_salted, crisps_salt_vinegar, crisps_seaweed, crisps_smoky_bacon, crisps_sweet_chilli |
| cutout | fence_iron, fence_wood, lace, lattice_wood, leaves_open, leaves_open_autumn, leaves_open_blossom, leaves_open_pine, mesh_chainlink, mesh_grate, mesh_perforated, net_rope, vines |
| decor | banner, clock_face, painting_landscape, painting_portrait, poster, scroll_hanging |
| dirt | clay, dirt, dirt_2, dirt_farmland, dirt_farmland_crops, dirt_farmland_wet, dirt_grassy, dirt_path, mud, mud_cracked, peat |
| display | desktop_aqua, desktop_classic, desktop_console, desktop_game, desktop_meadow, desktop_office, desktop_silk, desktop_studio, desktop_workstation, screen_no_signal, screen_off_lcd, screen_off_tube |
| door | door_bulkhead, door_fusuma, door_glazed, door_green, door_iron_bound, door_lift, door_oak, door_plank, door_red, door_roller, door_white, shutter_louvre |
| dress | crepe_black, crepe_blush, crepe_green, crepe_ivory, crepe_lilac, crepe_mustard, crepe_navy, crepe_red, ditsy_black, ditsy_cream, ditsy_navy, ditsy_pink, gingham_black, gingham_blue, gingham_pink, satin_emerald, satin_rose, tartan_green, tartan_grey, tartan_red |
| drink | drink_apple_juice, drink_cherry, drink_cola, drink_energy, drink_ginger_beer, drink_grape, drink_iced_tea, drink_label_apple_juice, drink_label_cherry, drink_label_cola, drink_label_energy, drink_label_ginger_beer, drink_label_grape, drink_label_iced_tea, drink_label_lemon_lime, drink_label_orange, drink_label_water, drink_lemon_lime, drink_orange, drink_water, sign_cold_drinks |
| drive | beam_blue, beam_green, beam_orange, beam_red, beam_violet, blast_fire, blast_plasma, engine_bell, engine_blue, engine_green, engine_grille, engine_orange, engine_red, engine_violet, flare, jump_portal, missile_body, plasma, plume_blue, plume_green, plume_orange, plume_red, plume_violet, shield_blue, shield_green, shield_orange, shield_red, shield_violet, warp_tunnel |
| everyday | barbecue_sauce, batteries, bin_bags, biscuits_chocolate, biscuits_oat, bleach, brown_sauce, bun_crossed, bun_seeded, burger_buns, butter, cheddar, cheese_cheddar, coffee, croissants, crumpet, crumpets, crust, dishwasher_tablets, egg_shell, eggs_label, hot_cross_buns, ice_cream_chocolate, ice_cream_lid_chocolate, ice_cream_lid_strawberry, ice_cream_lid_vanilla, ice_cream_strawberry, ice_cream_vanilla, icing_chocolate, icing_pink, ketchup, kibble_cat, kibble_dog, kitchen_roll, loaf_white, loaf_wholemeal, mayonnaise, milk_semi, milk_skimmed, milk_whole, mustard, nappies, oil_sunflower, pastry, salad_cream, shampoo, shower_gel, soap, soy_sauce, tea, tissue_roll, tissue_roll_end, tissues, toilet_roll, toothpaste, vinegar, washing_powder, washing_up_liquid |
| eyeball | eyeball_amber, eyeball_arcane, eyeball_blind, eyeball_blue, eyeball_brown, eyeball_cat, eyeball_dark, eyeball_green, eyeball_grey, eyeball_hazel, eyeball_red, eyeball_violet |
| eyes | eyes_almond, eyes_downturned, eyes_hooded, eyes_lashes, eyes_monolid, eyes_narrow, eyes_round, eyes_tired, eyes_upturned, eyes_wide, iris_amber, iris_arcane, iris_blind, iris_blue, iris_brown, iris_cat, iris_dark, iris_green, iris_grey, iris_hazel, iris_red, iris_violet, lids_almond, lids_closed, lids_closed_happy, lids_downturned, lids_hooded, lids_lashes, lids_monolid, lids_narrow, lids_round, lids_squeezed, lids_tired, lids_upturned, lids_wide |
| fabric | brocade_gold, burlap, canvas, carpet_red, curtain_cream, curtain_green, curtain_red, cushion_green, cushion_leather, cushion_red, cushion_velvet_blue, denim, duvet_blue, duvet_white, felt_green, fur, gingham_red, knit, leather, mattress_ticking, noren_indigo, pillow_linen, quilt_patchwork, rope_coil, scales, seigaiha, silk, tartan, towel, velcro_hook, velcro_loop, velvet_blue, velvet_green, velvet_red, wool |
| face | eye_amber, eye_bird, eye_blind, eye_blue, eye_brown, eye_cat, eye_cat_blue, eye_cat_gold, eye_cat_green, eye_dark, eye_demon, eye_fish, eye_goat, eye_gold, eye_green, eye_insect, eye_owl, eye_pale, eye_snake, face_cat_black, face_cat_ginger, face_cat_tabby, face_cow, face_cow_brown, face_dog, face_dog_black, face_fox, face_husky, face_pig, face_sheep, face_skull |
| feature | brows_angry, brows_arched, brows_raised, brows_soft, brows_straight, brows_thick, brows_thin, brows_worried, mark_blush, mark_bruise, mark_burn, mark_complexion, mark_contour, mark_dimples, mark_dirt, mark_eyeshadow, mark_freckles, mark_gills, mark_kohl, mark_mole, mark_scales, mark_scar_cheek, mark_scar_eye, mark_spots, mark_tattoo, mark_vitiligo, mark_warpaint, mark_wrinkles_brow, mark_wrinkles_eyes, mark_wrinkles_mouth, mouth_berry, mouth_fangs, mouth_frown, mouth_full, mouth_grin, mouth_laugh, mouth_pink, mouth_red, mouth_rest, mouth_say_ah, mouth_say_ee, mouth_say_m, mouth_say_oh, mouth_smile, mouth_smirk, mouth_teeth, mouth_thin, wear_eyepatch, wear_mask |
| finish | acrylic_clear, aluminium_blue, aluminium_coral, aluminium_gold, aluminium_graphite, aluminium_lilac, aluminium_sage, aluminium_silver, emblem_silver, keys_slim_black, keys_slim_white, lattice_silver, pearl_white, piano_black, shell_grape, shell_tangerine, shell_teal |
| fitting | dartboard, door_vault, dryer_front, jukebox_front, lockers_school, oven_front, pegboard_tools, screen_cartoon, screen_match, screen_nature, shelf_files, shelf_gadgets, shelf_medicine, shelf_spirits, washer_front |
| flesh | cut_ham, cut_raw, cut_roasted, flesh_bacon, flesh_brain, flesh_fat, flesh_fish, flesh_grilled, flesh_gum, flesh_guts, flesh_marbled, flesh_muscle, flesh_nostril, flesh_organ, flesh_poultry, flesh_raw, flesh_roasted, flesh_rotten, flesh_sausage, flesh_tongue |
| floor | carpet_office, carpet_ornate, lino_check, lino_speckled, marble_checker, marble_inlay, mosaic_roman, parquet_herringbone, rubber_studs, tatami, tatami_edge, terrazzo, tile_encaustic, tile_hexagon, vinyl_plank, vinyl_tile |
| foliage | forest_floor, hedge, ivy, leaves, leaves_autumn, leaves_blossom, leaves_dark, leaves_jungle, leaves_pine |
| food | apple_green, apple_red, banana, bread_crumb, bread_crust, cabbage, cake, cheese, corn, grapes, lemon, meat, melon, orange, pumpkin, strawberry, watermelon, watermelon_flesh |
| garment | backpack, belt_leather, book_holy, book_pages, book_spells, boot_leather, denim_seam, garment_apron, garment_bodice, garment_cassock, garment_dress, garment_exosuit, garment_flightsuit, garment_habit, garment_hoodie, garment_kesa, garment_kimono, garment_labcoat, garment_patched, garment_robe_crimson, garment_robe_mage, garment_robe_necromancer, garment_shirt_flannel, garment_shirt_laced, garment_spacesuit, garment_suit, garment_surcoat, garment_surcoat_blue, garment_tshirt, garment_tunic, garment_uniform, garment_vest_hi_vis, garment_vestment, phone_screen, shoe_canvas, trim_embroidered, trim_runes, trim_vestment |
| grass | grass, grass_2, grass_clover, grass_dry, grass_flowers, grass_frost, grass_savanna, grass_short, grass_tall, moss |
| hair | hair_auburn, hair_black, hair_blonde, hair_blue, hair_braided, hair_brown, hair_curly_black, hair_curly_brown, hair_grey, hair_pink, hair_strands, hair_white |
| haircut | beard_full, beard_goatee, beard_handlebar, beard_moustache, beard_short, beard_sideburns, beard_stubble, haircut_balding, haircut_bob, haircut_cropped, haircut_fringe, haircut_long, haircut_parted, haircut_receding, haircut_tonsure, haircut_undercut, haircut_widows_peak |
| hearth | anvil_iron, broom_bristles, brush_bristles, firebrick, forge_coals, iron_cast, iron_wrought, metal_hot, pot_clay, pot_copper, pot_iron, soot |
| hosiery | fishnet_black, fishnet_red, fishnet_white, fishnet_wide, lace_black, lace_white, sock_argyle, sock_bee, sock_black, sock_candy, sock_cream, sock_grey, sock_navy, sock_pink, sock_red, sock_striped, sock_white, tights_black, tights_bronze, tights_diamond, tights_dotted, tights_floral, tights_green, tights_grey, tights_hearts, tights_lilac, tights_mustard, tights_navy, tights_nude, tights_pink, tights_plum, tights_red, tights_sheer_black, tights_sheer_grey, tights_sheer_white, tights_striped, tights_tan, tights_teal, tights_white |
| relic | bark_smooth, bark_smooth_emissive, bark_smooth_height, bark_smooth_roughness, bone_polished, bone_polished_emissive, bone_polished_height, bone_polished_roughness, crystal_ember, crystal_ember_emissive, crystal_ember_height, crystal_ember_roughness, crystal_frost, crystal_frost_emissive, crystal_frost_height, crystal_frost_roughness, crystal_moon, crystal_moon_emissive, crystal_moon_height, crystal_moon_roughness, crystal_sap, crystal_sap_emissive, crystal_sap_height, crystal_sap_roughness, crystal_soul, crystal_soul_emissive, crystal_soul_height, crystal_soul_roughness, crystal_spirit, crystal_spirit_emissive, crystal_spirit_height, crystal_spirit_roughness, crystal_storm, crystal_storm_emissive, crystal_storm_height, crystal_storm_roughness, crystal_sun, crystal_sun_emissive, crystal_sun_height, crystal_sun_roughness, crystal_tide, crystal_tide_emissive, crystal_tide_height, crystal_tide_roughness, enamel_blue, enamel_blue_emissive, enamel_blue_height, enamel_blue_roughness, enamel_green, enamel_green_emissive, enamel_green_height, enamel_green_roughness, enamel_pearl, enamel_pearl_emissive, enamel_pearl_height, enamel_pearl_roughness, enamel_red, enamel_red_emissive, enamel_red_height, enamel_red_roughness, enamel_teal, enamel_teal_emissive, enamel_teal_height, enamel_teal_roughness, engraved_earth, engraved_earth_emissive, engraved_earth_height, engraved_earth_metalness, engraved_earth_roughness, engraved_ember, engraved_ember_emissive, engraved_ember_height, engraved_ember_metalness, engraved_ember_roughness, engraved_frost, engraved_frost_emissive, engraved_frost_height, engraved_frost_metalness, engraved_frost_roughness, engraved_soul, engraved_soul_emissive, engraved_soul_height, engraved_soul_metalness, engraved_soul_roughness, engraved_storm, engraved_storm_emissive, engraved_storm_height, engraved_storm_metalness, engraved_storm_roughness, engraved_tide, engraved_tide_emissive, engraved_tide_height, engraved_tide_metalness, engraved_tide_roughness, engraved_vine, engraved_vine_emissive, engraved_vine_gold, engraved_vine_gold_emissive, engraved_vine_gold_height, engraved_vine_gold_metalness, engraved_vine_gold_roughness, engraved_vine_height, engraved_vine_metalness, engraved_vine_roughness, flame_ember, flame_ember_emissive, flame_ember_height, flame_ember_roughness, flame_soul, flame_soul_emissive, flame_soul_height, flame_soul_roughness, gold_polished, gold_polished_emissive, gold_polished_height, gold_polished_roughness, horn_polished, horn_polished_emissive, horn_polished_height, horn_polished_roughness, lacquer_ash, lacquer_ash_emissive, lacquer_ash_height, lacquer_ash_roughness, lacquer_heart, lacquer_heart_emissive, lacquer_heart_height, lacquer_heart_roughness, lacquer_night, lacquer_night_emissive, lacquer_night_height, lacquer_night_roughness, lacquer_pale, lacquer_pale_emissive, lacquer_pale_height, lacquer_pale_roughness, leaf_gold, leaf_gold_emissive, leaf_gold_height, leaf_gold_roughness, leaf_silver, leaf_silver_emissive, leaf_silver_height, leaf_silver_roughness, leaf_spring, leaf_spring_emissive, leaf_spring_height, leaf_spring_roughness, leather_cream, leather_cream_emissive, leather_cream_height, leather_cream_roughness, leather_moss, leather_moss_emissive, leather_moss_height, leather_moss_roughness, leather_night, leather_night_emissive, leather_night_height, leather_night_roughness, moonsteel_polished, moonsteel_polished_emissive, moonsteel_polished_height, moonsteel_polished_roughness, nightsteel_polished, nightsteel_polished_emissive, nightsteel_polished_height, nightsteel_polished_roughness, quill_blue, quill_blue_emissive, quill_blue_height, quill_blue_roughness, quill_red, quill_red_emissive, quill_red_height, quill_red_roughness, quill_white, quill_white_emissive, quill_white_height, quill_white_roughness, rose_gold_polished, rose_gold_polished_emissive, rose_gold_polished_height, rose_gold_polished_roughness, silver_polished, silver_polished_emissive, silver_polished_height, silver_polished_roughness, steel_polished, steel_polished_emissive, steel_polished_height, steel_polished_roughness |
| hull | decal_breach, decal_chevrons, decal_scorch, hull_ancient, hull_armour, hull_armour_reactive, hull_bio, hull_blue, hull_dark, hull_decks, hull_decks_dark, hull_decks_gold, hull_gold, hull_greeble, hull_greeble_dark, hull_green, hull_grey, hull_hex, hull_hex_lit, hull_jade, hull_liquid, hull_red, hull_ribbed, hull_rust, hull_scorched, hull_slate, hull_stealth, hull_tiles_black, hull_tiles_white, hull_trench, hull_vents, hull_violet, hull_white, hull_windows, hull_windows_blue, hull_yellow, insignia_fang, insignia_orbit, insignia_star, insignia_wing, panel_lines, trim_conduit_blue, trim_conduit_green, trim_conduit_orange, trim_conduit_red, trim_conduit_violet, trim_docking_lights, trim_hull, trim_lights, trim_pipes |
| jar | jar_chocolate_spread, jar_creamy_sauce, jar_curry_sauce, jar_fill_chocolate_spread, jar_fill_creamy_sauce, jar_fill_curry_sauce, jar_fill_gherkins, jar_fill_honey, jar_fill_marmalade, jar_fill_peanut_butter, jar_fill_pesto, jar_fill_salsa, jar_fill_strawberry_jam, jar_fill_sweet_sour, jar_fill_tomato_sauce, jar_gherkins, jar_glass, jar_honey, jar_marmalade, jar_peanut_butter, jar_pesto, jar_salsa, jar_strawberry_jam, jar_sweet_sour, jar_tomato_sauce |
| jewel | coins_gold, filigree_gold, gem_amethyst, gem_diamond, gem_emerald, gem_ruby, gem_sapphire, gem_topaz, gold_hammered, jade, lapis, malachite, mother_of_pearl, opal, pearl, silver_engraved, turquoise |
| kyoto | bark_roof_hiwada, beam_vermilion, bracket_kumimono, bronze_bell, byobu_gold, fence_bamboo, gravel_raked, gravel_raked_ring, lantern_stone, roof_kawara, roof_kawara_end, shimenawa, torii_paint, wall_shikkui |
| lighting | chandelier_crystal, lamp_paper, lamp_paper_red, lamp_shade, lamp_shade_green, lantern_glass, light_bulb, light_panel, light_tube, neon_blue, neon_green, neon_pink |
| lips | lips_bare, lips_berry, lips_pink, lips_red, teeth_row |
| liquid | lava, lava_crust, slime, water, water_deep, water_river, water_shallow, water_swamp |
| livery | livery_hoppit, livery_melfood, livery_nucleus, livery_overmoor, livery_plain, livery_vorp |
| media | blister_clear, card_back, card_cat5_1m, card_cat5_3m, card_cat7_1m, card_cat7_3m, card_cat7_5m, card_flash_128mb, card_flash_16gb, card_flash_256gb, card_flash_256mb, card_flash_512mb, card_flash_64gb, disc_cdr, disc_cdr_under, disc_dvdr, disc_dvdr_under, disc_stack, insert_cdr, insert_dvdr, insert_notes, shrink_wrap, tag_flash_128mb, tag_flash_16gb, tag_flash_256gb, tag_flash_256mb, tag_flash_512mb, tag_flash_64gb, wrap_cdr, wrap_dvdr |
| melfood | bag_brown_sugar, bag_flour, bag_salt, bag_sugar, dry_brown_rice, dry_couscous, dry_fusilli, dry_penne, dry_spaghetti, dry_white_rice, food_beef_onion, food_carbonara, food_korma, food_lasagne, food_mash, food_pilau, food_tiramisu, juice_apple, juice_grapefruit, juice_orange, meal_beef_onion_mash, meal_carbonara, meal_chicken_korma, meal_film, meal_lasagne, meal_tiramisu, pizza_box_feta_pepper_mushroom, pizza_box_hawaiian, pizza_box_margherita, pizza_box_meat_feast, pizza_feta_pepper_mushroom, pizza_hawaiian, pizza_margherita, pizza_meat_feast, spice_basil, spice_black_pepper, spice_chilli_powder, spice_cinnamon, spice_cumin, spice_curry_powder, spice_fill_basil, spice_fill_black_pepper, spice_fill_chilli_powder, spice_fill_cinnamon, spice_fill_cumin, spice_fill_curry_powder, spice_fill_garlic_powder, spice_fill_ginger, spice_fill_mixed_herbs, spice_fill_nutmeg, spice_fill_paprika, spice_fill_poppy_seed, spice_fill_red_pepper, spice_fill_rosemary, spice_fill_salt, spice_fill_sea_salt, spice_garlic_powder, spice_ginger, spice_mixed_herbs, spice_nutmeg, spice_paprika, spice_poppy_seed, spice_red_pepper, spice_rosemary, spice_salt, spice_sea_salt |
| metal | metal_brushed, metal_copper, metal_corrugated, metal_gold, metal_grate, metal_plate, metal_plate_dark, metal_rust, metal_tread |
| mineral | crystal_amethyst, crystal_ice, ore_coal, ore_copper, ore_emerald, ore_gold, ore_iron, ore_ruby, ore_sapphire, salt |
| moon | moon_cratered, moon_frost, moon_grey, moon_haze, moon_ice, moon_red, moon_sulphur, moon_two_faced |
| nail | nail_bare, nail_dark, nail_red |
| orbit | air_blue, air_green, air_orange, air_red, air_teal, air_violet, air_white, aurora_polar, caps_ice, clouds_ash, clouds_cyclones, clouds_dust, clouds_heavy, clouds_scattered, clouds_toxic, clouds_violet, clouds_wisps, cracks_lava, craters, lights_colonies, lights_earth, rings_dust, rings_faint, rings_fire, rings_ice, rings_rock, rings_violet |
| packaging | box_back_card_audio, box_back_card_flash, box_back_card_modem, box_back_card_network, box_back_cooler_stock, box_back_cooler_tower, box_back_cooler_white, box_back_drive_dvd, box_back_drive_external, box_back_drive_hdd_35, box_back_drive_hdd_4tb, box_back_drive_hdd_80gb, box_back_drive_nvme, box_back_drive_nvme_1tb, box_back_drive_ssd_25, box_back_drive_ssd_4tb, box_back_gamepad_black, box_back_gamepad_grey, box_back_gamepad_red, box_back_gamepad_white, box_back_graphics_2d, box_back_graphics_accelerator, box_back_graphics_blower, box_back_graphics_flagship, box_back_graphics_gaming, box_back_graphics_passive, box_back_graphics_pink, box_back_graphics_red, box_back_graphics_robot, box_back_graphics_silver, box_back_graphics_single, box_back_graphics_white, box_back_headphones_studio, box_back_headset_gaming, box_back_joystick_classic, box_back_joystick_flight, box_back_keyboard_beige, box_back_keyboard_compact, box_back_keyboard_gaming, box_back_laptop_gaming, box_back_laptop_media, box_back_laptop_netbook_blue, box_back_laptop_netbook_pink, box_back_laptop_office, box_back_laptop_slim_coral, box_back_laptop_slim_silver, box_back_laptop_studio, box_back_memory_gaming, box_back_memory_green, box_back_memory_white, box_back_microphone_desk, box_back_monitor_gaming_27, box_back_monitor_lcd_15, box_back_motherboard_gaming, box_back_motherboard_green, box_back_motherboard_white, box_back_printer_inkjet, box_back_processor, box_back_processor_2300, box_back_processor_500, box_back_processor_66, box_back_processor_900, box_back_processor_dual, box_back_processor_six, box_back_psu_1000, box_back_psu_300, box_back_psu_550, box_back_psu_750, box_back_router_gaming, box_back_speakers_beige, box_back_speakers_black, box_back_tablet_drawing, box_back_tower_beige, box_back_tower_gaming, box_back_tower_gaming_white, box_back_tower_window, box_back_trackball, box_back_webcam_ball, box_back_wheel_racing, box_front_card_audio, box_front_card_flash, box_front_card_modem, box_front_card_network, box_front_cooler_stock, box_front_cooler_tower, box_front_cooler_white, box_front_drive_dvd, box_front_drive_external, box_front_drive_hdd_35, box_front_drive_hdd_4tb, box_front_drive_hdd_80gb, box_front_drive_nvme, box_front_drive_nvme_1tb, box_front_drive_ssd_25, box_front_drive_ssd_4tb, box_front_gamepad_black, box_front_gamepad_grey, box_front_gamepad_red, box_front_gamepad_white, box_front_graphics_2d, box_front_graphics_accelerator, box_front_graphics_blower, box_front_graphics_flagship, box_front_graphics_gaming, box_front_graphics_passive, box_front_graphics_pink, box_front_graphics_red, box_front_graphics_robot, box_front_graphics_silver, box_front_graphics_single, box_front_graphics_white, box_front_headphones_studio, box_front_headset_gaming, box_front_joystick_classic, box_front_joystick_flight, box_front_keyboard_beige, box_front_keyboard_compact, box_front_keyboard_gaming, box_front_laptop_gaming, box_front_laptop_media, box_front_laptop_netbook_blue, box_front_laptop_netbook_pink, box_front_laptop_office, box_front_laptop_slim_coral, box_front_laptop_slim_silver, box_front_laptop_studio, box_front_memory_gaming, box_front_memory_green, box_front_memory_white, box_front_microphone_desk, box_front_monitor_gaming_27, box_front_monitor_lcd_15, box_front_motherboard_gaming, box_front_motherboard_green, box_front_motherboard_white, box_front_printer_inkjet, box_front_processor, box_front_processor_2300, box_front_processor_500, box_front_processor_66, box_front_processor_900, box_front_processor_dual, box_front_processor_six, box_front_psu_1000, box_front_psu_300, box_front_psu_550, box_front_psu_750, box_front_router_gaming, box_front_speakers_beige, box_front_speakers_black, box_front_tablet_drawing, box_front_tower_beige, box_front_tower_gaming, box_front_tower_gaming_white, box_front_tower_window, box_front_trackball, box_front_webcam_ball, box_front_wheel_racing, box_inside_dark, box_inside_dark_goods, box_inside_light, box_inside_light_goods, box_side_card_audio, box_side_card_flash, box_side_card_modem, box_side_card_network, box_side_cooler_stock, box_side_cooler_tower, box_side_cooler_white, box_side_drive_dvd, box_side_drive_external, box_side_drive_hdd_35, box_side_drive_hdd_4tb, box_side_drive_hdd_80gb, box_side_drive_nvme, box_side_drive_nvme_1tb, box_side_drive_ssd_25, box_side_drive_ssd_4tb, box_side_gamepad_black, box_side_gamepad_grey, box_side_gamepad_red, box_side_gamepad_white, box_side_graphics_2d, box_side_graphics_accelerator, box_side_graphics_blower, box_side_graphics_flagship, box_side_graphics_gaming, box_side_graphics_passive, box_side_graphics_pink, box_side_graphics_red, box_side_graphics_robot, box_side_graphics_silver, box_side_graphics_single, box_side_graphics_white, box_side_headphones_studio, box_side_headset_gaming, box_side_joystick_classic, box_side_joystick_flight, box_side_keyboard_beige, box_side_keyboard_compact, box_side_keyboard_gaming, box_side_laptop_gaming, box_side_laptop_media, box_side_laptop_netbook_blue, box_side_laptop_netbook_pink, box_side_laptop_office, box_side_laptop_slim_coral, box_side_laptop_slim_silver, box_side_laptop_studio, box_side_memory_gaming, box_side_memory_green, box_side_memory_white, box_side_microphone_desk, box_side_monitor_gaming_27, box_side_monitor_lcd_15, box_side_motherboard_gaming, box_side_motherboard_green, box_side_motherboard_white, box_side_printer_inkjet, box_side_processor, box_side_processor_2300, box_side_processor_500, box_side_processor_66, box_side_processor_900, box_side_processor_dual, box_side_processor_six, box_side_psu_1000, box_side_psu_300, box_side_psu_550, box_side_psu_750, box_side_router_gaming, box_side_speakers_beige, box_side_speakers_black, box_side_tablet_drawing, box_side_tower_beige, box_side_tower_gaming, box_side_tower_gaming_white, box_side_tower_window, box_side_trackball, box_side_webcam_ball, box_side_wheel_racing, game_front_deep, game_front_harvest, game_front_kesh, game_front_kingdoms, game_front_orbital, game_front_patrol, game_front_rally, game_front_starfall, game_side_deep, game_side_harvest, game_side_kesh, game_side_kingdoms, game_side_orbital, game_side_patrol, game_side_rally, game_side_starfall, mat_bench, poster_accelerator, poster_flagship, sign_aisle_desk, sign_aisle_gaming, sign_aisle_graphics, sign_aisle_laptops, sign_aisle_parts, sign_aisle_screens, sign_bargains, sign_build_a_pc, sign_play_now, sign_repairs, ticket_149, ticket_1899, ticket_19, ticket_329, ticket_39, ticket_499, ticket_799, ticket_89, ticket_9, ticket_999, ticket_sale, ticket_sold_out, ticket_written |
| palace | column_base, column_capital, column_fluted, fresco_figures, fresco_sky, gilded_panel, gold_leaf, marble_gold, marble_green, marble_red, marble_rose, mosaic_gold, organ_pipes, tracery_gothic, trim_acanthus, trim_dentil, trim_egg_dart, trim_gilded, trim_greek_key, vault_stars |
| pelt | claw_scutes, comb_red, down, feathers_barred, feathers_black, feathers_brown, feathers_flamingo, feathers_green, feathers_hen, feathers_owl, feathers_peacock, feathers_pigeon, feathers_rooster, feathers_white, patch_cloth, patch_high, patch_low, patch_round, patch_stripe, pelt_bear, pelt_black, pelt_brindle, pelt_brown, pelt_calico, pelt_cow, pelt_cow_brown, pelt_dalmatian, pelt_deer, pelt_fox, pelt_ginger, pelt_golden, pelt_grey, pelt_highland, pelt_horse_bay, pelt_horse_black, pelt_horse_buckskin, pelt_horse_chestnut, pelt_horse_dapple, pelt_horse_palomino, pelt_horse_pinto, pelt_horse_white, pelt_husky, pelt_leopard, pelt_rabbit, pelt_sheep, pelt_siamese, pelt_tabby, pelt_tabby_grey, pelt_tiger, pelt_tortoiseshell, pelt_white, pelt_wolf, pelt_yak, pelt_zebra, scales_fish |
| planet | giant_crimson, giant_green, giant_hot, giant_jupiter, giant_neptune, giant_saturn, giant_uranus, giant_violet, planet_alien, planet_city, planet_crystal, planet_desert, planet_earth, planet_ice, planet_jungle, planet_lava, planet_mars, planet_mercury, planet_ocean, planet_pluto, planet_savanna, planet_shattered, planet_toxic, planet_tundra, planet_venus |
| poster | poster_abstract, poster_alphabet, poster_beans, poster_bouquet, poster_cake, poster_car, poster_certificate, poster_coffee, poster_cracked, poster_croissant, poster_elements, poster_eye_chart, poster_fashion_coat, poster_fashion_dress, poster_fashion_portrait, poster_fashion_wide, poster_fern, poster_film, poster_fish, poster_haircuts, poster_jab, poster_lollies, poster_lucky, poster_map, poster_moving, poster_paintings, poster_phone, poster_planets, poster_poets, poster_race_game, poster_read, poster_rose, poster_savings, poster_skyline, poster_space_game, poster_story, poster_sun_care, poster_teeth, poster_top_up, poster_travel, poster_tulip, poster_wheat |
| produce | apple_gala, apple_golden, banana_skin, cabbage_head, cabbage_leaf, carrot, carrot_top, honeydew, lemon_waxed, lime, net_green, net_orange, net_red, net_white, net_yellow, onion_red, onion_white, potato, sign_fresh |
| reef | anemone, barnacles, bubbles, caustics, coral_bleached, coral_brain, coral_brain_green, coral_fan, coral_orange, coral_pink, coral_red, coral_star, coral_tube, coral_violet, foam_dense, foam_shore, kelp, reef_garden, reef_rock, sea_sponge, seabed, seaweed, wave_foam |
| regolith | asteroid_carbon, asteroid_ice, asteroid_ore_copper, asteroid_ore_crystal, asteroid_ore_gold, asteroid_ore_uranium, asteroid_rock, meteorite_iron, nitrogen_ice, regolith, regolith_dark, regolith_pale, regolith_red, sulphur_crust |
| sand | sand_beach, sand_black, sand_desert, sand_red, sand_wet, shells_beach, stones_beach |
| sealife | crab_shell, fin, fish_angel, fish_clown, fish_gold, fish_koi, fish_mackerel, fish_parrot, fish_piranha, fish_puffer, fish_rainbow, fish_salmon, fish_shark, fish_tang, fish_trout, fish_tuna, jellyfish, lobster_shell, octopus_skin, octopus_suckers, shark_skin, shell_scallop, shell_spiral, starfish, turtle_shell, urchin, whale_skin, whale_throat |
| shoe | calf_black, calf_brown, calf_cream, calf_navy, calf_pink, calf_red, calf_tan, canvas_black, canvas_navy, canvas_red, canvas_white, gum_black, gum_cream, gum_diamond, gum_white, patch_moon, patent_black, patent_red, patent_white, petal_pink |
| shopfront | barber_stripes, decal_bakery, decal_barber, decal_books, decal_boutique, decal_cafe, decal_chippy, decal_computers, decal_dentist, decal_door, decal_flowers, decal_laundry, decal_pharmacy, decal_repair, decal_sale, decal_superstore, fascia_arcade, fascia_bakery, fascia_bank, fascia_barber, fascia_books, fascia_boutique, fascia_cafe, fascia_chippy, fascia_computers, fascia_corner, fascia_dentist, fascia_electronics, fascia_flowers, fascia_garage, fascia_launderette, fascia_lettings, fascia_melfood, fascia_motors, fascia_offices, fascia_pharmacy, fascia_pub, fascia_repair, fascia_school, fascia_superstore, fascia_university, sign_fitting, sign_offices, sign_pharmacy, sign_pub, sign_school, sign_staff, sign_surgery, sign_teller, sign_toilets, sign_university, street_name |
| skin | hide_crocodile, hide_elephant, hide_pig, hide_snake, hide_toad, skin_blue, skin_brown, skin_deep, skin_fair, skin_freckled, skin_golden, skin_green, skin_grey, skin_olive, skin_porcelain, skin_red, skin_rose, skin_stitched, skin_tan, skin_tattooed, skin_umber, skin_undead, skin_veined, skin_violet, skin_wrinkled |
| sky | sky_azure, sky_crimson, sky_ember, sky_emerald, sky_galactic_core, sky_gold, sky_lagoon, sky_milky_way, sky_pale, sky_rose, sky_storm, sky_teal, sky_twilight, sky_violet, sky_void, starfield_band, starfield_clusters, starfield_dense, starfield_faint, starfield_sparse |
| skybox | skybox_alien, skybox_ash, skybox_aurora, skybox_city_night, skybox_cloudy, skybox_dawn, skybox_desert, skybox_dusk, skybox_fair, skybox_moonlit, skybox_night, skybox_night_cloudy, skybox_overcast, skybox_summer, skybox_sunset, skybox_thunder, skybox_toxic, skybox_tropical, skybox_winter |
| snow | ice, ice_cracked, permafrost, snow, snow_drift, snow_rocky, snow_trodden |
| star | corona_blue, corona_orange, corona_red, corona_violet, corona_white, corona_yellow, pulsar_beam, star_blue, star_brown_dwarf, star_carbon, star_neutron, star_orange, star_red_dwarf, star_red_giant, star_white, star_white_dwarf, star_yellow, void_black |
| station | airlock_green, airlock_red, blast_door, bunks, canopy_dark, canopy_glass, canopy_gold, cargo_grey, cargo_orange, cargo_teal, ceiling_ship, console_ship, coolant_tank, corridor_amber, corridor_dark, corridor_white, deck_grating, deck_hex, deck_lit, deck_plate, dish_mesh, docking_port, hangar_door, hydroponics, module_hull, module_quilted, radiator_hot, radiator_panel, reactor_core, screen_scanner, screen_ship_status, screen_starmap, screen_targeting, solar_array_blue, solar_array_gold, solar_array_violet, wall_machinery, wall_padded |
| stone | basalt, cobblestone, cobblestone_mossy, granite, gravel, marble, marble_dark, mossy_stone, natural_stone, natural_stone_2, obsidian, rubble, sandstone, slate |
| storage | barrel_lid, barrel_oil, barrel_side, basket_wicker, bucket_side, chest_side, crate_metal, crate_wood, cupboard, drawers, locker, sack, shelf_books, shelf_empty, shelf_jars |
| store | basket_green, basket_red, card_reader, carrier_bag, cash_machine_screen, coffee_machine, conveyor_belt, floor_shop, magazine_covers, poster_half_price, poster_sale, poster_two_for_one, price_strip, receipt, scanner_glass, self_checkout_screen, sign_bakery, sign_cash, sign_cereal, sign_checkout, sign_coffee, sign_dairy, sign_drinks, sign_frozen_aisle, sign_hot_food, sign_household, sign_meat, sign_open, sign_pets, sign_produce, sign_snacks, sign_sweets, sign_tins, sign_wet_floor, slush_blue, slush_red, till_keys, till_number, till_screen, till_total, trolley_wire, wall_shop |
| street | awning, graffiti, gutter_grate, hazard_stripes, kerb, manhole, road_arrow, road_crossing, road_edge, road_line, road_line_double, road_patched, sign_shop |
| structure | breeze_block, cable_bundle, catwalk, girder_green, girder_red, girder_steel, insulation_foil, pipes_copper, pipes_painted, pipes_steel, rebar_concrete, stair_tread, steel_riveted, truss_steel, truss_steel_red, truss_wood |
| sundry | card_driver_ph2, card_driver_slot_6, card_driver_torx_t8, card_drivers_small, card_headset, card_hub, card_ink_black, card_ink_colour, card_mouse, card_mouse_beige, card_paste, card_strap, card_ties, card_tweezers, card_webcam, floppy_card, floppy_label, keys_note_black, keys_note_grey, keys_note_lit, keys_note_white, label_duster, label_ink, label_spray, label_toolkit, label_wipes, mat_dragon, print_test, sticker_core, sticker_ready, touchpad, touchpad_dark |
| sweets | bar_bisko, bar_bublo, bar_cocova, bar_hazlo, bar_kronk, bar_luno, bar_mintor, bar_zigga, choc_dark, choc_hazelnut, choc_milk, choc_white, chocolate, gum_berry, gum_lemon, gum_mint, lolly_green, lolly_red, lolly_violet, mints_lid |
| synthetic | bakelite, bubble_wrap, carbon_fibre, cardboard, ceramic_blue, ceramic_celadon, enamel_chipped, enamel_white, foam_sponge, paper, plastic_beige, plastic_black, plastic_blue, plastic_clear, plastic_green, plastic_grey, plastic_red, plastic_ribbed, plastic_white, plastic_yellow, polystyrene, porcelain, rubber, sticky_notes, tarpaulin, wax |
| tag | tag_apples_gala, tag_apples_golden, tag_bacon_smoked, tag_bacon_unsmoked, tag_cabbages, tag_carrots, tag_lemons, tag_limes, tag_mince, tag_onions_red, tag_onions_white, tag_pancakes, tag_potatoes, tag_sausages, tag_sirloin |
| tech | circuit_board, control_panel, copper_coil, fan_housing, floor_raised, heatsink, keyboard, keypad, label_hazard, label_voltage, led_matrix, screen_chart, screen_error, screen_radar, screen_static, screen_terminal, server_rack, socket_plate, solar_panel, speaker_grille, switch_panel, vent_grille, wall_outlet_data |
| textile | aran_cable, camouflage, camouflage_desert, chiffon, corduroy, cotton_black, cotton_blue, cotton_green, cotton_red, cotton_teal, cotton_white, cotton_yellow, fishnet, flannel_plaid, fleece, floral_print, herringbone, hi_vis, homespun_brown, homespun_green, homespun_rust, houndstooth, jersey_rib, leather_black, leather_brown, leather_studded, leather_tan, linen_natural, pinstripe, polka_dot, puffer_nylon, ripstop, satin_gold, satin_violet, sequins, straw_woven, suede, tweed, webbing, wool_grey, wool_navy |
| timber | chipboard, cork, laminate_oak, laminate_walnut, plywood, plywood_edge, wood_bamboo_panel, wood_beam, wood_beam_banded, wood_beam_dark, wood_cherry, wood_driftwood, wood_ebony, wood_hinoki, wood_lacquer_black, wood_lacquer_red, wood_maple, wood_oak, wood_pine, wood_vermilion, wood_walnut |
| tin | tin_baked_beans, tin_chicken_soup, tin_chickpeas, tin_chilli, tin_coconut_milk, tin_condensed_milk, tin_fruit_cocktail, tin_hot_dogs, tin_kidney_beans, tin_lentils, tin_lid, tin_lid_pull, tin_lid_tuna, tin_mushroom_soup, tin_peaches, tin_rice_pudding, tin_side, tin_sweetcorn, tin_tomato_soup, tin_tomatoes, tin_tuna |
| translucent | bubble_film, crystal_clear, crystal_clear_citrine, crystal_clear_emerald, crystal_clear_rose, crystal_clear_ruby, crystal_clear_violet, force_field, glass, glass_amber, glass_blocks, glass_blue, glass_cracked, glass_dirty, glass_frosted, glass_green, glass_red, glass_smoked, glass_stained, glass_wired, hologram, ice_clear, ice_clear_cracked, ice_frosted, resin_amber, slime_clear, slime_clear_blue, slime_clear_pink, slime_clear_toxic, water_clear, window_leaded, window_pane |
| vehicle | aircraft_skin, beam_head, beam_horn, bus_side, car_carpet, car_console, car_dash, car_door, car_glass, car_lining, car_paint_black, car_paint_blue, car_paint_bronze, car_paint_cream, car_paint_green, car_paint_gunmetal, car_paint_navy, car_paint_orange, car_paint_pink, car_paint_plum, car_paint_purple, car_paint_racing, car_paint_red, car_paint_silver, car_paint_sky, car_paint_teal, car_paint_white, car_paint_yellow, car_seat, car_seat_sport, car_seat_tan, chrome, container_side, dashboard, grille_chrome, headlight, indicator, lamp_head, lamp_head_on, lamp_reverse, lamp_reverse_on, lamp_tail, lamp_tail_on, lamp_turn, lamp_turn_on, number_plate_front, number_plate_rear, plume_exhaust, reflective_tape, sign_taxi, taillight, truck_doors, truck_grille, truck_wall, tyre_tread, wheel_alloy, wheel_sport, wheel_steel, wheel_truck |
| vorp | can_buzz_original, can_buzz_white, crisps_feros, crisps_vorps, drink_buzz_original, drink_buzz_white, drink_label_buzz_original, drink_label_buzz_white, jar_vorps, vorps_flavours, vorps_heap |
| wall | acoustic_panel, ceiling_coffered, ceiling_tile, concrete_board, paint_blush, paint_brick, paint_cream, paint_duck, paint_mustard, paint_navy, paint_peeling, paint_plum, paint_sage, paint_two_tone, paint_white, panel_beadboard, panel_oak, panel_walnut, panel_white, paper_kraft, plaster_cracked, shoji, tile_check_red, tile_metro, tile_metro_blue, tile_metro_sage, timber_frame, wallpaper_botanical, wallpaper_damask_gold, wallpaper_damask_green, wallpaper_damask_red, wallpaper_floral, wallpaper_retro, wallpaper_space, wallpaper_stripe, wallpaper_wheat |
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
  fits once over a whole side, such as a door, a screen or a barrel lid. `globe`
  wraps once round a ball, with more room given to the poles, and `cube` is a sky.
- `size` is there for those that are not 64 x 64. Worlds are 256 x 128, and so stay sharp
  close up, tin labels are 96 x 32, and the lids of tins are 32 x 32.
  Cans and crisp packets are 96 x 64. Posters with people on them are 128 x 192.
- `glow` scales the emissive map. Where it is 0 the map is all black and need not
  be loaded. Lava, crystals, force fields and holograms are the main ones lit.
- `alpha` is null for solid textures, `blend` for glass and the like, or `cutout`
  for clean holes.

Load height and roughness as linear data, not sRGB. The colour textures have soft
light from the top left painted in, so a main light from that side suits them
best. The Lit story in Storybook shows any of them under a moving lamp.

Two values in the manifest ask for a little more from a renderer. `soft` is how far light
spreads under a surface, so that skin does not look like plastic, and `strand` is a
shine that runs across the hair instead of round it. `rim` makes a shell of air clearer
in the middle, or a halo clearer at its edge when it is below zero, and `night` lights a
city only where the sun is not. `unlit` is for what is only light, such as stars, skies
and flames, so no lamp may fall on it. All of these can be left out.

### Skies

![Each kind of weather and hour](docs/skyboxes.png)

![Each sky of space with stars laid over it](docs/skies.png)

Skies are cube maps, so they have no seam or pole and never look like a ball round the
scene. Those seen from the ground are 256 a side and come as `skybox_<name>`, from summer
and overcast to sunset, aurora and alien worlds. Gas for space is also 256 a side and comes as `sky_<name>`, stars are 512 a side and
come as `starfield_<name>`. A sheet holds right, left and up, and below them down, front
and back, and the release has every side as a file of its own too.

Add a sky and a starfield together, each with a strength of its own, so that what is
near stays brighter than what is far:

```json
"sky": { "cubes": [["sky_twilight", 0.5], ["starfield_dense", 1]], "turn": 165 }
```

- About 0.3 to 0.6 suits a busy scene, and 1 a view with little else in it.
- Every sky has thick and dark parts. `turn` swings it round to put them where they help.
- The sun or moon of a skybox stands toward +x, so `turn` can bring it round to the main
  light. Lay a starfield over a clear night, and give fog the colour of the horizon.
- Filter the gas and the weather, which turns its dither into soft shades, and leave the stars unfiltered.
- The `stars` tiles in the cosmos group are for flat games and pages.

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

![Places built from the kit](docs/places.png)

The Nucleus World Kit puts the textures to use. Props are lists of simple shapes
wearing textures, and places are rooms, streets and landscapes furnished with
props and the people and animals who live there. They are meant to be taken
apart, copied and changed.

![Every prop](docs/props.png)

| Group | Props |
| ----- | ----- |
| seating | chair_wood, chair_cushioned, armchair, sofa, stool, bench, bench_park, pew, throne, chair_office |
| furniture | table_dining, table_trestle, table_low, desk, bed, futon, wardrobe, drawers, bookcase, shelf_wall, window_ledge, mirror_standing, folding_screen |
| book | book_grimoire_bone, book_grimoire_stitched, book_tome_ember, book_tome_frost, book_tome_arcane, book_tome_grove, book_witch_herbal, book_potions, book_rune_boards, book_star_almanac, book_bestiary, book_chronicle_kings, book_scripture_sun, book_ironbound, book_leaf_verse, book_bard_songs, book_tavern_ledger, book_traveller_journal, book_encyclopaedia_1, book_encyclopaedia_2, book_encyclopaedia_3, book_encyclopaedia_4, book_dictionary_great, book_law_reports, book_anatomy, book_botany, book_atlas_world, book_gothic_novel, book_sea_adventure, book_garden_romance, book_hymnal, book_household_cookery, book_fairy_tales, book_account_ledger, book_poems_slim, book_school_arithmetic, book_wireless_handbook, book_detective_1934, book_bird_guide, book_pocket_mystery, book_thriller, book_romance_beach, book_space_opera, book_horror, book_dragon_saga, book_literary_shapes, book_crime_house, book_classic_pocket, book_manga, book_maths_textbook, book_biology_textbook, book_chemistry_revision, book_software_systems, book_clinical_medicine, book_contract_law, book_think_bigger, book_kitchen_table, book_city_guide, book_photograph_album, book_bear_picture_book, book_modern_art, book_lab_notebook |
| bookcase | bookcase_magic, bookcase_victorian, bookcase_modern, bookcase_office, bookcase_mixed, bookcase_small |
| fence, village | what stands about a village, in three states of repair, see [Village](#village): `fence_picket_worn`, `gate_field_sound`, `notice_board_sound`, `well_broken`, `wheelbarrow_worn` |
| tableware, dining | what goes on a table and the table with its chairs, see [Dining](#dining): `plate_dinner_white`, `table_fork_brass`, `glass_wine`, `candelabra_brass_lit`, `tablecloth_check_red_six`, `place_setting_formal_blue`, `dining_set_six_pine_waxed_laid` |
| seating, table, storage, bed, furnishing | every piece of [Furniture](#furniture) as `piece_range_finish`: `sofa_3_comfy_teal`, `table_dining_pine_waxed`, `wardrobe_scandi_birch`, `bed_king_scandi_ash`, `lamp_floor_pine_white`, and `cushion_`, `throw_`, `rug_`, `vase_` and `basket_` for any range |
| bedding | `duvet_`, `quilt_` and `blanket_` as `cover_bed_cloth_state`, and `pillow_cloth_state` |
| lighting | lamp_table, lamp_floor, lamp_desk, lantern, lantern_paper_red, andon, lantern_stone, chandelier, street_lamp, brazier |
| workshop | anvil, forge, hammer, tongs, grindstone, broom, bucket, barrel, keg, barrel_oil, crate, crate_metal, chest, sack, basket, ladder |
| kitchen | cauldron, pot_clay, pan_copper, sink, basin_pedestal, stove, fridge, bowl, mug, bottle |
| food | apple_red, apple_green, orange, lemon, strawberry, pumpkin, melon, watermelon_cut, banana, grapes, bread, cheese, roast, cake, fruit_bowl |
| grocery | tin_baked_beans, tin_tomatoes, tin_chilli, tin_hot_dogs, tin_tomato_soup, tin_chicken_soup, tin_mushroom_soup, tin_chickpeas, tin_lentils, tin_kidney_beans, tin_sweetcorn, tin_peaches, tin_coconut_milk, tin_condensed_milk, tin_rice_pudding, tin_fruit_cocktail, tin_tuna, tin_plain, tin_open, tin_pyramid, tin_tray, cereal_malted_wheats, cereal_malted_wheats_family, cereal_malted_wheats_mini, cereal_sugary_puffs, cereal_sugary_puffs_family, cereal_sugary_puffs_mini, cereal_wheat_biscuits, cereal_wheat_biscuits_family, cereal_wheat_biscuits_mini, cereal_frosted_flakes, cereal_frosted_flakes_family, cereal_frosted_flakes_mini, cereal_rainbow_mix, cereal_rainbow_mix_family, cereal_rainbow_mix_mini, cereal_bran_flakes, cereal_bran_flakes_family, cereal_bran_flakes_mini, cereal_strawberry_rice_flakes, cereal_strawberry_rice_flakes_family, cereal_strawberry_rice_flakes_mini, cereal_chocolate_puffs, cereal_chocolate_puffs_family, cereal_chocolate_puffs_mini, cereal_muesli, cereal_muesli_family, cereal_muesli_mini, cereal_granola, cereal_granola_family, cereal_granola_mini, cereal_variety_pack, cereal_bowl, shelf_tins, shelf_cereal, shelf_tins_imported |
| crisps | crisps_ready_salted, crisps_ready_salted_sharing, crisps_salt_vinegar, crisps_salt_vinegar_sharing, crisps_cheese_onion, crisps_cheese_onion_sharing, crisps_prawn_cocktail, crisps_prawn_cocktail_sharing, crisps_sweet_chilli, crisps_sweet_chilli_sharing, crisps_smoky_bacon, crisps_smoky_bacon_sharing, crisps_nacho_cheese, crisps_nacho_cheese_sharing, crisps_seaweed, crisps_seaweed_sharing, shelf_crisps |
| jars | jar_strawberry_jam, jar_marmalade, jar_honey, jar_peanut_butter, jar_chocolate_spread, jar_pesto, jar_tomato_sauce, jar_creamy_sauce, jar_curry_sauce, jar_sweet_sour, jar_salsa, jar_gherkins, shelf_jars |
| cans | can_cola_250ml, can_cola_330ml, can_cola_500ml, can_orange_250ml, can_orange_330ml, can_orange_500ml, can_lemon_lime_250ml, can_lemon_lime_330ml, can_lemon_lime_500ml, can_cherry_250ml, can_cherry_330ml, can_cherry_500ml, can_ginger_beer_250ml, can_ginger_beer_330ml, can_ginger_beer_500ml, can_grape_250ml, can_grape_330ml, can_grape_500ml, can_energy_250ml, can_energy_330ml, can_energy_500ml, can_iced_tea_250ml, can_iced_tea_330ml, can_iced_tea_500ml, can_water_250ml, can_water_330ml, can_water_500ml, can_apple_juice_250ml, can_apple_juice_330ml, can_apple_juice_500ml, can_six_pack |
| bottles | bottle_cola_500ml, bottle_cola_1l, bottle_cola_2l, bottle_orange_500ml, bottle_orange_1l, bottle_orange_2l, bottle_lemon_lime_500ml, bottle_lemon_lime_1l, bottle_lemon_lime_2l, bottle_cherry_500ml, bottle_cherry_1l, bottle_cherry_2l, bottle_ginger_beer_500ml, bottle_ginger_beer_1l, bottle_ginger_beer_2l, bottle_grape_500ml, bottle_grape_1l, bottle_grape_2l, bottle_energy_500ml, bottle_energy_750ml, bottle_iced_tea_500ml, bottle_iced_tea_750ml, bottle_iced_tea_1l, bottle_iced_tea_1500ml, bottle_water_500ml, bottle_water_750ml, bottle_water_1l, bottle_water_1500ml, bottle_apple_juice_500ml, bottle_apple_juice_750ml, bottle_apple_juice_1l, bottle_apple_juice_1500ml, shelf_drinks, fridge_drinks |
| vorp | can_buzz_original_250ml, can_buzz_original_330ml, can_buzz_original_500ml, bottle_buzz_original_500ml, bottle_buzz_original_750ml, can_buzz_white_250ml, can_buzz_white_330ml, can_buzz_white_500ml, bottle_buzz_white_500ml, bottle_buzz_white_750ml, crisps_feros, crisps_feros_sharing, crisps_vorps, crisps_vorps_sharing, vorps_cherry, vorps_strawberry, vorps_raspberry, vorps_watermelon, vorps_orange, vorps_peach, vorps_mango, vorps_lemon, vorps_banana, vorps_pineapple, vorps_pear, vorps_lime, vorps_apple, vorps_kiwi, vorps_mint, vorps_bubblegum, vorps_blueberry, vorps_blue_raspberry, vorps_grape, vorps_blackcurrant, vorps_plum, vorps_violet, vorps_coconut, vorps_marshmallow, vorps_vanilla, vorps_toffee, vorps_coffee, vorps_chocolate, vorps_cola, vorps_liquorice, vorps_cinnamon, vorps_popcorn, vorps_pile, vorps_flavours_all, vorps_jar, vorps_bowl, shelf_vorp |
| melfood | pizza_box_hawaiian, pizza_hawaiian, pizza_box_margherita, pizza_margherita, pizza_box_meat_feast, pizza_meat_feast, pizza_box_feta_pepper_mushroom, pizza_feta_pepper_mushroom, meal_tray_single, meal_tray_double, meal_lasagne, meal_lasagne_unsleeved, meal_lasagne_open, meal_lasagne_sleeve, meal_carbonara, meal_carbonara_unsleeved, meal_carbonara_open, meal_carbonara_sleeve, meal_chicken_korma, meal_chicken_korma_unsleeved, meal_chicken_korma_open, meal_chicken_korma_sleeve, meal_beef_onion_mash, meal_beef_onion_mash_unsleeved, meal_beef_onion_mash_open, meal_beef_onion_mash_sleeve, meal_tiramisu, meal_tiramisu_unsleeved, meal_tiramisu_open, meal_tiramisu_sleeve, juice_orange_1l, juice_apple_1l, juice_grapefruit_1l, fusilli_500g, fusilli_1kg, penne_500g, penne_1kg, white_rice_500g, white_rice_1kg, brown_rice_500g, brown_rice_1kg, couscous_500g, couscous_1kg, spaghetti_500g, spaghetti_1kg, sugar_500g, sugar_1kg, sugar_2kg, brown_sugar_500g, brown_sugar_1kg, salt_250g, salt_500g, salt_1kg, flour_500g, flour_1500g, spice_salt, spice_sea_salt, spice_black_pepper, spice_paprika, spice_cinnamon, spice_cumin, spice_basil, spice_garlic_powder, spice_chilli_powder, spice_red_pepper, spice_ginger, spice_poppy_seed, spice_nutmeg, spice_rosemary, spice_mixed_herbs, spice_curry_powder, spice_rack, shelf_melfood, freezer_melfood |
| adverts | sticker_buzz_original, sticker_buzz_white, sticker_feros, sticker_vorps, sticker_melfood, billboard_buzz_original, billboard_buzz_white, billboard_feros, billboard_vorps, billboard_melfood, window_stickered |
| chilled | yoghurt_vanilla, yoghurt_greek_honey, yoghurt_cherry, yoghurt_mango, yoghurt_strawberry, yoghurt_peach, yoghurt_vanilla_4_pack, yoghurt_vanilla_4_pack_unsleeved, yoghurt_greek_honey_4_pack, yoghurt_greek_honey_4_pack_unsleeved, yoghurt_mixed_4_pack, yoghurt_mixed_4_pack_unsleeved, yoghurt_tub_plain_900ml, yoghurt_tub_vanilla_900ml, custard_pudding_snack, custard_pudding_snack_open, custard_pudding_share, custard_pudding_share_open, strawberry_trifle_snack, strawberry_trifle_snack_open, strawberry_trifle_share, strawberry_trifle_share_open, pancake, pancakes_6_pack, pancakes_6_pack_open, bacon_smoked_pack, bacon_smoked_pack_open, bacon_unsmoked_pack, bacon_unsmoked_pack_open, beef_mince_400g, beef_mince_400g_open, pork_sausages_6_pack, pork_sausages_6_pack_open, sirloin_steak_200g, sirloin_steak_200g_open, sirloin_steak, pork_sausage, bacon_rasher_smoked, bacon_rasher_unsmoked, cabinet_chilled |
| produce | apple_golden, apples_golden_6_pack, crate_apples_golden, apple_gala, apples_gala_6_pack, crate_apples_gala, lemon_waxed, lemons_6_pack, crate_lemons, lime, limes_6_pack, crate_limes, onion_red, onions_red_6_pack, crate_onions_red, onion_white, onions_white_6_pack, crate_onions_white, bananas, honeydew, watermelon, crate_honeydews, crate_watermelons, crate_potatoes, crate_carrots, crate_cabbages, potato, carrot, cabbage, potatoes_bag, carrots_bag, cabbages_bag, stand_produce |
| sweets | chocolate_bar_kronk, chocolate_bar_luno, chocolate_bar_hazlo, chocolate_bar_cocova, chocolate_bar_mintor, chocolate_bar_zigga, chocolate_bar_bublo, chocolate_bar_bisko, chocolate_tray_kronk, chocolate_tray_luno, chocolate_tray_hazlo, chocolate_tray_cocova, chocolate_tray_mintor, chocolate_tray_zigga, chocolate_tray_bublo, chocolate_tray_bisko, chocolate_slab_milk, chocolate_slab_dark, chocolate_slab_white, chocolate_slab_hazelnut, chocolate_slab_open, gum_mint, gum_berry, gum_lemon, mints_tin, lollipop_red, lollipop_green, lollipop_violet, lollipop_stand, rack_sweets, shelf_chocolate |
| bakery | loaf_white, loaf_wholemeal, croissant, baguette, bread_roll, crumpet, bun_seeded, hot_cross_bun, doughnut_pink, doughnut_chocolate, crumpets_6_pack, burger_buns_4_pack, hot_cross_buns_4_pack, croissants_4_pack, stand_bakery |
| everyday | milk_whole_1l, milk_whole_2l, milk_semi_1l, milk_semi_2l, milk_skimmed_1l, milk_skimmed_2l, butter, cheddar, cheddar_unwrapped, eggs_6_pack, eggs_6_pack_open, toilet_roll, toilet_rolls_4_pack, kitchen_rolls_2_pack, washing_powder, tea, tissues, dishwasher_tablets, nappies, toothpaste, soap, batteries, bin_bags, ketchup, mayonnaise, mustard, brown_sauce, barbecue_sauce, salad_cream, soy_sauce, vinegar, oil_sunflower, coffee, washing_up_liquid, bleach, shampoo, shower_gel, biscuits_oat, biscuits_chocolate, ice_cream_vanilla, ice_cream_chocolate, ice_cream_strawberry, kibble_dog, kibble_cat, shelf_household, shelf_toiletries, shelf_pantry, shelf_condiments, shelf_pets, fridge_dairy |
| store | till, card_reader, receipt, carrier_bag, checkout, checkout_busy, checkout_self, counter_shop, basket_shop_red, basket_shop_green, basket_shop_full, basket_stack, trolley, trolley_full, trolley_row, shelf_shop, shelf_shop_double, fridge_shop, shelf_end, shelf_end_offer, shelf_end_sweets, magazine, rack_magazines, freezer_chest, cash_machine, coffee_cup, coffee_machine, coffee_station, microwave, cabinet_hot_food, slush_machine, counter_deli, sign_dairy, sign_bakery, sign_snacks, sign_drinks, sign_tins, sign_cereal, sign_household, sign_pets, sign_frozen_aisle, sign_meat, sign_produce, sign_sweets, sign_checkout, sign_open, poster_sale, poster_two_for_one, poster_half_price, poster_stand, sign_wet_floor, mop_bucket, security_gate, door_automatic, security_camera, queue_barrier, pallet, pallet_stocked, roll_cage, crate_stack |
| treasure | gem_ruby, gem_sapphire, gem_emerald, gem_diamond, gem_topaz, gem_amethyst, coin_pile, goblet, crown, jewel_box |
| city | bus_stop, hydrant, bin, traffic_cone, barrier, container, traffic_light, truss_tower, girder, tree_street, tree_blossom, tree_autumn, hedge, planter, cafe_table, cafe_chair, cafe_parasol, bollard, post_box, parking_meter, street_sign, speed_bump, news_stand, shop_front_melfood |
| technical | monitor, computer, console, server_rack, generator, speaker, solar_array, robot_arm |
| monument | column, altar_table, organ, torii, bell_temple, obelisk, tablet, guardian |
| alien | alien_pod, alien_obelisk, alien_console, alien_arch, alien_pylon, alien_fungus |
| animal | dog, dog_black, dog_dalmatian, dog_collie, husky, fox, cat_tabby, cat_ginger, cat_black, cat_calico, cat_siamese, cat_tabby_asleep, cat_ginger_asleep, cat_black_asleep, dog_asleep, cow, cow_brown, cow_highland, horse, horse_chestnut, horse_black, horse_palomino, horse_dapple, horse_pinto, horse_white, horse_draught, pig, sheep, sheep_white, rat, hen, rooster, chick, pigeon, crow, gull, owl, toad |
| building | window_sash, window_sash_open, window_boxed, window_shutters, window_casement, window_office, window_tall, window_bathroom, window_barred, window_bay, balcony_iron, balcony_glass, balcony_washing, door_front, door_back, door_fire, door_loading, door_lobby, room_living, room_bedroom, room_kitchen, room_study, room_drawn, room_office, room_meeting, room_stairs, lobby_office, lobby_flats, drainpipe, drainpipe_foot, air_conditioner, satellite_dish, extractor, meter_box, wall_lamp, fire_escape, fire_escape_ladder, roof_tank, roof_plant, roof_stairs, chimney, bin_commercial_green, bin_commercial_blue, bin_commercial_open, bin_wheelie_black, bin_wheelie_blue, bin_wheelie_green, dustbin, rubbish_bags, cardboard_stack, skip, fence_boards, fence_broken, fence_wire, fence_wire_gate, wall_yard, railings, puddle, bicycle_stand, gas_bottles |
| vehicle | car_city, car_family, car_saloon, car_sports, car_taxi, truck_box, truck_chilled, truck_haulage, truck_flatbed, axles_car, axles_truck |
| people | knight, knight_captain, guard, mage, witch, elf, priest, bishop, monk, monk_temple, farmer, innkeeper, villager, beggar, monarch, peasant, ranger, person_casual, person_tshirt, person_suit, person_flannel, person_dress, person_puffer, person_jogger, scientist, operator, worker, shopkeeper, reader, drinker, diner, baker, florist, barber, model, mechanic, teacher, publican, shopper, shopper_tweed, shopper_basket, pupil, pupil_curly, pupil_pigtails, astronaut, pilot, ship_captain, trooper, gnome, goblin, orc, ogre, troll, undead, merfolk, explorer, visitor, acolyte, bust |
| reef | fish_clown, fish_tang, fish_angel, fish_gold, fish_koi, fish_tuna, fish_salmon, fish_trout, fish_mackerel, fish_parrot, fish_piranha, fish_rainbow, shark, fish_puffer, coral_red, coral_orange, coral_violet, coral_bleached, coral_brain, coral_fan, coral_tube, anemone, kelp, starfish, urchin, crab, jellyfish, turtle, octopus, shell_scallop, shell_conch |
| larder | steak, steak_grilled, chop, drumstick, ham, sausages, bacon, salmon_steak, egg_fried, eggs, plate_dinner, chopping_board |
| remains | bone, skull, skull_candle, skull_horned, skeleton, skeleton_seated, ribcage, bone_pile, antlers, brain_jar, eyeball |
| lived_in | slippers, boots, newspaper, book_open, books_stacked, coat_stand, laundry_line, umbrella, backpack, teapot, pet_bowl, fish_bowl, flowers_vase |
| world | world_earth, world_ocean, world_jungle, world_savanna, world_tundra, world_alien, world_toxic, world_city, world_mars, world_venus, world_mercury, world_pluto, world_desert, world_lava, world_ice, world_crystal, world_shattered, world_jupiter, world_saturn, world_neptune, world_uranus, world_hot_giant, world_violet_giant, world_green_giant, world_crimson_giant, moon_grey, moon_cratered, moon_red, moon_ice, moon_sulphur, moon_frost, moon_two_faced, moon_haze, moon_waking |
| star | star_yellow, star_orange, star_red_dwarf, star_red_giant, star_white, star_blue_giant, star_white_dwarf, star_brown_dwarf, star_carbon, star_pulsar, star_newborn, star_binary, black_hole |
| deep_space | galaxy_spiral, galaxy_barred, galaxy_pinwheel, galaxy_flocculent, galaxy_edge, galaxy_elliptical, galaxy_ring, galaxy_irregular, galaxies_merging, nebula_emission, nebula_reflection, nebula_pillars, nebula_planetary, nebula_remnant, nebula_dark, nebula_butterfly, cluster_globular, cluster_open, galaxy_model |
| space_rock | asteroid_rocky, asteroid_potato, asteroid_carbon, asteroid_iron, asteroid_frozen, asteroid_gold, asteroid_copper, asteroid_crystal, asteroid_uranium, asteroid_pair, asteroid_field, comet, meteor |
| ship | ship_fighter, ship_interceptor, ship_shuttle, ship_dropship, ship_miner, ship_freighter, ship_frigate_slate, ship_cruiser_gold, ship_cruiser_jade, ship_destroyer_rust, ship_dreadnought, ship_carrier, ship_bio, ship_saucer, ship_yacht, ship_rocket, ship_lander, escape_pod, ship_wreck |
| drone | drone_scout, drone_combat, drone_mining, drone_repair, drone_sentinel, satellite, satellite_old, space_telescope, probe |
| warfare | missile, laser_bolt_blue, laser_bolt_green, laser_bolt_red, shield_bubble_blue, shield_bubble_green, shield_bubble_orange, shield_bubble_violet, shield_bubble_red, explosion, explosion_plasma, turret, turret_missile |
| station_module | module_lab, module_hub, module_cupola, module_truss, module_solar_wing, module_radiator, module_dock, module_habitat, module_wheel, habitat_dome, landing_pad |
| station | station_wheel, station_outpost, station_trade_hub, station_citadel, station_shipyard, station_refinery, station_alien, station_asteroid, jump_gate, beacon, antenna_dish |
| ship_interior | captains_chair, pilot_seat, helm_console, console_bank, holo_table, cryo_pod, reactor, airlock_frame, cargo_crate_orange, cargo_crate_teal, cargo_crate_grey, bunk_wall, hydroponic_rack, rover, flag_planted |
| shopfront | door_shop_wood, door_shop_ajar, door_shop_glass, door_shop_plastic, door_shop_plastic_open, door_shop_double, door_shop_metal, door_shop_metal_open, door_shop_stable, door_shop_sliding, door_shop_revolving, door_shop_folding, door_shop_shutter, shop_front_cafe, shop_front_bakery, shop_front_books, shop_front_arcade, shop_front_flowers, shop_front_pharmacy, shop_front_electronics, shop_front_superstore, shop_front_computers, shop_front_boutique, shop_front_repair, shop_front_lettings, shop_front_dentist, shop_front_barber, shop_front_launderette, shop_front_chippy, shop_front_corner, shop_front_corner_side, shop_front_corner_door |
| shopfitting | doorway_beads, doorway_strips, door_staff, lamp_pendant, lamp_pendant_glass, lamp_track, fan_ceiling, rack_cards, plant_monstera, basket_hanging, basket_hanging_bracket, cabinet_cakes, cabinet_sandwiches, chiller_open, rack_bread, oven_baker, rack_trays, mixer_dough, range_frying, counter_hot, bag_bakery, bags_bakery, bag_cafe, bags_cafe, bag_books, bags_books, bag_flowers, bags_flowers, bag_boutique, bags_boutique, bag_pharmacy, bags_pharmacy, bag_electronics, bags_electronics, bag_corner, bags_corner, bag_chippy, bags_chippy, bag_repair, bags_repair, bag_arcade, bags_arcade, basket_wicker, basket_stack_wicker, basket_bread, carrier_cups, cups_takeaway, box_cake, boxes_cake, roll_wrapping, boxes_shoes, bag_laundry, bucket_roses, bucket_tulips, bucket_sunflowers, bucket_lilies, bucket_irises, stand_flowers, bench_florist, shelf_plants, table_books, ladder_library, shelves_tall, globe_desk, shelf_medicine, counter_pharmacy, scales_weighing, television_match, television_nature, television_cartoon, wall_televisions, table_phones, laptop, table_laptops, shelf_gadgets, shelf_headphones, mannequin_dress, mannequin_summer, mannequin_coat, mannequin_casual, rail_clothes, rail_wall, table_folded, cubicle_fitting, shelf_shoes, counter_teller, vault, rack_leaflets, bench_repair, pegboard_tools, board_keys, tool_chest, tyre_stack, rack_tyres, lift_car, engine_hoist, chair_dentist, chair_barber, station_barber, washing_machine, dryer_stack, basket_laundry, table_laundry |
| office | photocopier, water_cooler, cabinet_filing, shelf_files, desk_office, desk_solicitor, table_drawing, table_waiting, seats_waiting |
| school | desk_school, chair_school, board_classroom, board_seminar, lockers, pegs_coats, hoop_basketball, frame_climbing, hopscotch, court_markings, sign_school, sign_university, benches_lecture, lectern, statue_founder |
| pub | table_pub, stool_bar, bar_pub, shelf_bar, fireplace, dartboard, jukebox, sign_post_pub, table_picnic |
| forecourt | flag_feather_red, flag_feather_blue, sign_totem, plinth_car, stand_car |
| instrument | piano_electric, piano_electric_standing, piano_electric_tines, piano_grand_digital, piano_grand_digital_white, piano_upright_modern, piano_upright_parlour, piano_upright_saloon, piano_upright_spinet, guitar_dreadnought, guitar_classical, guitar_parlour, guitar_jumbo, guitar_electric_double, guitar_electric_single, guitar_electric_carved, guitar_electric_hollow, guitar_electric_vee, piano_stool, piano_bench, guitar_stand, guitar_amplifier |
| wiring | socket_wall, socket_network, extension_lead, power_adaptor, power_inverter, network_switch, network_router, memory_card, rack_cabinet, rack_cabinet_low, rack_server, rack_storage, drive_disk, drive_solid, rack_patch_panel, rack_power, rack_shelf, rack_blank |
| component | motherboard_gaming, motherboard_green, processor, processor_66, processor_500, processor_900, processor_2300, processor_dual, processor_six, cooler_tower, cooler_stock, cooler_small, cooler_round, memory_green, memory_gaming, drive_nvme, drive_ssd_25, drive_hdd_35, drive_dvd, drive_dvd_beige, psu_300, psu_750, psu_server, fan_case, fan_case_lit, fan_case_white, graphics_passive, graphics_blower, graphics_gaming, graphics_2d, graphics_accelerator, graphics_robot, graphics_single, graphics_white, graphics_flagship, card_flash, card_audio, card_network, graphics_red, graphics_pink, graphics_silver, memory_white, motherboard_white, cooler_white, drive_ssd_4tb, drive_nvme_1tb, drive_hdd_80gb, drive_hdd_4tb, psu_550, psu_1000, card_modem |
| computer | tower_beige, tower_beige_open, tower_window, tower_gaming, tower_gaming_white, tower_server, desktop_beige, desktop_beige_open, tower_office, desktop_slim, computer_mini, keyboard_beige, keyboard_gaming, mouse_beige, mouse_gaming, computer_gaming, computer_gaming_white, computer_modded, computer_beige, computer_beige_open, computer_desktop, computer_desktop_open, computer_server |
| display | monitor_crt_17, monitor_crt_20, monitor_lcd_15, monitor_lcd_19, monitor_ips_22, monitor_gaming_27 |
| atelier | aio_slim_silver, aio_slim_blue, aio_slim_coral, aio_slim_sage, aio_slim_lilac, aio_studio, aio_arm, aio_bubble_teal, aio_bubble_tangerine, aio_bubble_grape, mini_silver, mini_graphite, mini_studio, mini_cube, tower_lattice, keyboard_slim_white, mouse_slim_white, keyboard_slim_black, mouse_slim_black |
| media | flash_drive_128mb, flash_drive_256mb, flash_drive_512mb, flash_drive_16gb, flash_drive_64gb, flash_drive_256gb, blister_flash_128mb, blister_flash_256mb, blister_flash_512mb, blister_flash_16gb, blister_flash_64gb, blister_flash_256gb, cable_cat5_beige_1m, bag_cat5_beige_1m, cable_cat5_beige_3m, bag_cat5_beige_3m, cable_cat5_grey_1m, bag_cat5_grey_1m, cable_cat5_grey_3m, bag_cat5_grey_3m, cable_cat7_1m, blister_cat7_1m, cable_cat7_3m, blister_cat7_3m, cable_cat7_5m, blister_cat7_5m, disc_cdr, cdr_case, cdr_single, cdr_pack_10, cdr_tub_50, disc_dvdr, dvdr_case, dvdr_single, dvdr_pack_5, dvdr_tub_25, board_flash_cables, shelf_discs |
| laptop | laptop_brick, laptop_clam_teal, laptop_clam_tangerine, laptop_office, laptop_media, laptop_netbook_white, laptop_netbook_pink, laptop_netbook_blue, laptop_slim_silver, laptop_slim_graphite, laptop_slim_coral, laptop_slim_sage, laptop_studio, laptop_gaming, laptop_rugged, laptop_fold |
| peripheral | joystick_classic, joystick_flight, gamepad_grey, gamepad_black, gamepad_white, gamepad_red, wheel_racing, pedals_racing, headset_gaming, headset_office, headphones_studio, speakers_beige, speakers_black, microphone_desk, webcam_ball, webcam_bar, keyboard_compact, trackball, mat_gaming, mat_plain, tablet_drawing, hub_usb, drive_external, floppy_disk, floppy_pack_10, printer_inkjet, ink_black, ink_colour, router_gaming |
| bench | screwdriver_ph1, screwdriver_ph2, screwdriver_slot_3, screwdriver_slot_6, screwdriver_torx_t8, screwdriver_hex_4, screwdriver_small, screwdriver_set, duster_air, spray_screen, wipes_screen, paste_thermal, strap_antistatic, tweezers, ties_cable, blister_screwdriver_ph2, blister_screwdriver_slot_6, blister_screwdriver_torx_t8, blister_screwdrivers_small, blister_paste_thermal, blister_strap, blister_tweezers, bag_ties, blister_ink_black, blister_ink_colour, blister_hub, blister_webcam, blister_mouse, blister_mouse_beige, blister_headset, board_tools, board_accessories |
| retail | box_graphics_2d, box_graphics_accelerator, box_graphics_passive, box_graphics_robot, box_graphics_blower, box_graphics_single, box_graphics_white, box_graphics_gaming, box_graphics_flagship, box_graphics_red, box_graphics_pink, box_graphics_silver, box_card_modem, box_card_audio, box_card_network, box_card_flash, box_motherboard_white, box_cooler_white, box_memory_white, box_motherboard_gaming, box_motherboard_green, box_processor, box_processor_66, box_processor_500, box_processor_900, box_processor_2300, box_processor_dual, box_processor_six, box_cooler_tower, box_cooler_stock, box_memory_green, box_memory_gaming, box_drive_nvme_1tb, box_drive_ssd_4tb, box_drive_hdd_4tb, box_drive_hdd_80gb, box_drive_external, box_drive_nvme, box_drive_ssd_25, box_drive_hdd_35, box_drive_dvd, box_psu_300, box_psu_750, box_psu_550, box_psu_1000, box_joystick_classic, box_joystick_flight, box_gamepad_grey, box_gamepad_black, box_gamepad_white, box_gamepad_red, box_wheel_racing, box_headset_gaming, box_headphones_studio, box_microphone_desk, box_speakers_beige, box_speakers_black, box_webcam_ball, box_keyboard_gaming, box_keyboard_compact, box_keyboard_beige, box_trackball, box_tablet_drawing, box_router_gaming, box_printer_inkjet, box_laptop_office, box_laptop_media, box_laptop_netbook_blue, box_laptop_netbook_pink, box_laptop_slim_silver, box_laptop_slim_coral, box_laptop_studio, box_laptop_gaming, box_monitor_gaming_27, box_monitor_lcd_15, box_tower_beige, box_tower_window, box_tower_gaming, box_tower_gaming_white, game_starfall, game_kesh, game_rally, game_deep, game_patrol, game_harvest, game_orbital, game_kingdoms, ticket_stand_9, ticket_stand_19, ticket_stand_39, ticket_stand_89, ticket_stand_499, ticket_stand_999, ticket_stand_149, ticket_stand_329, ticket_stand_799, ticket_stand_1899, ticket_stand_sold_out, ticket_stand_sale, ticket_stand_written, shelf_graphics, shelf_parts, shelf_storage, shelf_gaming, shelf_desk, shelf_laptops, shelf_cases, shelf_parts_old, shelf_graphics_old, shelf_desk_old, shelf_games, cabinet_graphics, cabinet_rare, tray_processors, video_wall, counter_build, desk_demo, table_show, bench_computers, bin_bargain, sign_hanging_graphics, sign_hanging_parts, sign_hanging_screens, sign_hanging_gaming, sign_hanging_laptops, sign_hanging_desk, stack_boxes, stack_boxes_old |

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
- `pillow` is a sealed bag full of air. Its `size` is width, height and how far it puffs out,
  and `crop` says which parts of the sheet are the `front` and `back`.
- A third number on a `profile` point squares the outline off there, from 0 for round to 1
  for square, and the label still goes round without stretching.
- `piece` names a part that comes off, such as the `sleeve`, `film`, `food` and `tray` of a
  ready meal. Leave out the parts with that name to hide it, or move them to slide it away.
  Each piece is a group of its own in the OBJ. `meal_lasagne` is whole, `_unsleeved` has the
  film showing, `_open` has only the food in its tray, and `_sleeve` is the card by itself.
- `sheet` is a skin drawn through `rows` of points, each row as long as the others, for car
  bodies and anything else that curves both ways.
- `wall` has a `size` and `holes`, each as x, y, width and height from the middle of its
  foot. `thick` is how deep the sides of a hole are, and `reveal` what they are made of.
- `room` says which room a part is in, and `when` what hours it burns. See Buildings.
- `lamp` names the lamp a part belongs to. While it is lit the part wears the texture of
  its own name with `_on`, and a beam is only there at all while its lamp is lit.
- `crop` on a `lathe` is one area for the whole way round. On a box it gives a side one area of a texture as `[left, top, right, bottom]` from 0 to 1, so
  one sheet can wrap a whole carton. Each cereal box has its front in the left 48 pixels
  and its side in the right 16.
- `lock` is a strip along a `path` of points, each with a width, for hair and grass.
- `stretch` scales each axis before turning, which makes a ball into a head or a fish.
- `flesh` is one skin grown over many `blobs`, round limbs that melt into each other, so
  legs, necks and tails come out of a body without a seam. Each blob names the bone that
  holds it, and the skin between two bones bends with both. A `hollow` blob is cut out
  instead, for an eye socket. `cell` is how fine the mesh is and `fine` makes it finer
  in places. `lines` are paths for the texture to run along, and `patches` lay markings
  over the coat.
- `visage` is a head and neck in one skin, with slits for the eyes and the mouth, and behind
  them eyeballs, teeth and a tongue. `clay` is its bumps, `tones` the texture of each piece,
  and it brings the bones that move it. `ear` is one ear, with a `side` and its own form.
- `cling` holds a part the way the skin under it is held, for manes and collars.
- `layers` lists more textures to lay over the same shape, lowest first. Draw each
  one a little further out than the last. One with a `view` covers only so many
  degrees round the front, between two heights.
- `bumps` push the surface about, each with a middle, a reach and a push.
- `bone` ties a part to a bone of the prop's `rig`. Skin that bends has `follow`
  instead, with the bones along one axis, and `pulls` for bones that take hold of
  a region, such as the jaw.
- A name such as `hair_blonde@beard_full` is the first texture cut to the shape of
  the second, so one set of hair colours fits every haircut, brow and beard.

`nucleus-places.json` adds `props` set down at a point, `lamps`, sprites such as
flames, the `key` light that casts shadows, and an `eye` and `look` point. Props
with bones can also have a `play`, a `path` of points to walk round, and something
they are `riding`. `scene` in `scripts/lib/mesh.js` gives the place at any moment.
`humps` raise the road for whatever drives over them, and a `detail` under 1 draws far
things with fewer triangles, which a place as full as `city` or `supermarket` needs.

### Space

![Worlds, stars, ships, drones and stations](docs/space.png)

A world is a ball with more balls laid over it, so a new one takes a minute to make. From
the inside out: a `planet` or `moon` surface, `ice` and `lights` as layers, `clouds` a
little further out, a shell of `air`, and `rings`. Ice, clouds and lights fit any surface.

Ships and stations are made of hulls:

```json
{ "shape": "hull", "texture": "hull_white", "outline": "belly", "smooth": 2, "tile": 2.6, "cap": "hull_dark",
  "ribs": [[-6.5, 3.3, 3.1], [4, 3.3, 3.3], [7.6, 1.7, 1.4, 0, -0.8], [8.4, 0.3, 0.3, 0, -1.1]],
  "bands": [{ "texture": "hull_tiles_black", "sides": [7, 8, 9] }] }
```

- `ribs` run from back to front, each as z, width and height, then how far it is to the
  side and up if it is not in the middle.
- `outline` is block, hex, round, wedge, keel, belly, blade or diamond, or your own points.
  A blade makes wings and fins.
- `smooth` puts more ribs between them for a hull that swells. Without it there are corners.
- `bands` give some sides another texture, for tiles, windows and stripes.
- The hull group has plating in many colours with trims, decals and insignia, station has
  windows, docks, solar arrays and decks, and drive has engines, flames, beams and shields.
- The station_module props fit end to end, and the ship_interior ones furnish the inside.
- A rig of the kind `machine` turns and swings its bones for ever, for antennas, radar and
  whole worlds. `still` stops it and puts its engines out, for a ship that is parked.

### Buildings

![Shops and buildings by day and after dark](docs/buildings.png)

A building is walls with real holes in them, and everything that fills a hole is a prop: a
window with its frame and sill, a balcony with the door that leads to it, or a back door
with a lamp over it. Behind each window stands a room with furniture and a lamp of its own.

| Pieces | Props |
| ------ | ----- |
| windows | window_sash, window_sash_open, window_boxed, window_shutters, window_casement, window_office, window_tall, window_bay, window_bathroom, window_barred |
| balconies | balcony_iron, balcony_glass, balcony_washing |
| doors | door_front, door_back, door_fire, door_loading, door_lobby |
| rooms | room_living, room_bedroom, room_kitchen, room_study, room_drawn, room_office, room_meeting, room_stairs, lobby_office, lobby_flats |
| on a wall | drainpipe, drainpipe_foot, fire_escape, fire_escape_ladder, air_conditioner, extractor, satellite_dish, meter_box, wall_lamp |
| on a roof | roof_tank, roof_plant, roof_stairs, chimney |
| round the back | bins for shops and homes, dustbin, rubbish_bags, skip, cardboard_stack, gas_bottles, puddle, bicycle_stand |
| fences | fence_boards, fence_broken, fence_wire, fence_wire_gate, wall_yard, railings |

`HOLES` in `tools/kit/structures.mjs` gives the width and height of the hole each one wants.
The front of a wall is at z 0, a piece stands on the middle of the foot of its hole, and a
storey is 3.2 metres.

Shops come in four sizes, and no two have the same front or the same door:

| Width | Shops |
| ----- | ----- |
| 4.8 | shop_books, shop_flowers, shop_chippy, shop_barber, shop_repair, shop_lettings |
| 6 | shop_bakery, shop_boutique, shop_dentist |
| 7.2 | shop_cafe, shop_arcade, shop_pharmacy, shop_launderette, shop_electronics |
| on a corner | shop_corner, with a window on each street and the door between them |

Each has a `shop_front_` of its own with one of the `door_shop_` doors in it: wood, glass,
metal or plastic, with one leaf or two, sliding, folding, revolving or behind a shutter.
Behind the shop is a staff room or a kitchen that can be seen through its door. What people buy
goes home in a `bag_` with the name of the shop on it, and `bags_` is a stand of them for
beside the till.

| Buildings | What is inside |
| --------- | -------------- |
| building_bank | tellers behind glass, a vault and a desk for loans |
| building_school | two classrooms with a corridor between them, and a playground |
| building_university | a lecture hall, a library and a great stair, around a tower and a lawn |
| building_dealership | a glass showroom, with more cars outside |
| building_garage | two bays, a lift with a car on it and a mechanic under that |
| building_studios | a lobby, then law, tax and design on a floor each |
| building_pub | a bar, a fire, darts and tables out in front |
| building_cornershop, building_parade | flats over the corner shop, and flats over a row of three |
| building_superstore | a computer superstore under two floors of offices |

Whole buildings and shops are places, named `building_` and `shop_`, and a place can be set
down in another place. `whole(place, places)` takes them apart into one before `scene`:

```json
{ "place": "building_corner", "at": [14.7, 0.14, -6.5], "turn": [0, 90, 0], "wear": { "brick_red": "brick_white" } }
```

- `wear` swaps textures, so one building does for a whole street. Props take it as well.
- `swap` puts another shop where one was, if it is as `wide`:
  `"swap": { "shop_cafe": "shop_pharmacy" }`. With `wear`, a street never shows the same building twice.
- `room` on the spot makes one room of all of it, and `bright` turns its lamps up.
- Parts with `alone` are the ground a building shows itself on, and stay behind.

The `city` is made this way, with alleys between the buildings and a yard behind them. So is the
`highstreet`, which has the pub, the bank, the school and the rest along one long road.

![The city block: the main street, the crossing, an alley and the yard](docs/city.png)

### Day and night

![One street corner from before sunrise until the night](docs/daylight.png)

Textures hold no light and no shadow, so anything can be seen at any time of day. A place
with an `hour` from 0 to 24 gets its sun or moon, its sky and its haze from
`scripts/lib/daylight.js`, and `scene(...)(seconds, eye, hour)` gives it at any other hour.

- Lamps belong to the prop they are in, such as `street_lamp`, and `when` says what hours
  they and the parts that glow keep: `dark`, `home`, `office`, `shop`, `late` or `always`.
- Every home has hours of its own, so windows light up and go out one at a time.
- What is in a `room` is lit by the lamps of that room, and by the sun through its windows.
- Whoever drives after dark has the headlamps on.

The Places story in Storybook has an hour to set and a cycle that goes through a whole day.

### Vehicles

Every vehicle is a body on the same axles, so a new one only needs a body. `axles_car` and
`axles_truck` are those axles by themselves.

| Body | Props | Seats | Room for |
| ---- | ----- | ----- | -------- |
| cars | car_city, car_family, car_saloon, car_taxi | 4 | one thing in the `boot`, one on the `roof` where there is a rack |
| sports | car_sports | 2 | one thing in the `boot` |
| dry goods | truck_box | 2 | `cargo_1` to `cargo_8`, two abreast from the front |
| chilled goods | truck_chilled | 2 | the same, behind a wall of insulation and a cooler |
| haulage | truck_haulage, whose trailer turns on its hitch | 2 | `cargo_1` to `cargo_18` |
| containers | truck_flatbed | 2 | `container_1` and `container_2` |

In a place, a vehicle takes people by seat and cargo by mount:

```json
{ "prop": "car_family", "at": [0, 0, 0], "paint": "teal", "path": [[0, 0], [30, 0], [30, 30], [0, 30]], "pace": 5.5,
  "seats": { "driver": "person_dress", "front": { "prop": "person_flannel", "play": { "mood": "happy" } } },
  "cargo": { "boot": "crate_stack" }, "play": { "move": "drive", "lights": ["tail", "left"] } }
```

- `paint` is any `car_paint_` texture by the end of its name, 18 in all, and `livery` does
  the same for the sides of a truck. A livery is one 256 x 128 sheet.
- Moves are park, idle, drive, crawl, cruise, reverse, turn_left, turn_right, rough, brake
  and set_off. The body leans and dips on its springs, and an engine that runs smokes.
- Actions open and close the boot and doors, steer, indicate, flash and honk. `open` holds
  hinges part of the way, such as `{ "boot": 1 }`, and `lights` holds lamps on.
- The driver keeps both hands on the wheel and turns it with the front wheels. The people
  have the actions steer_left, steer_right and honk, and the moves get_in and get_out, which
  open and shut the door of their own seat as they go.
- `damage` crumples a body, as in `{ "front": 1, "left": 0.4 }`. Panels fold together so no gap
  opens between them, and lamps that are hit break.
- Weight counts. The body sinks toward whoever and whatever is aboard. Give cargo `kilos`,
  as in `{ "prop": "container", "kilos": 4000 }`.
- Each axle follows the ground under it and the body follows its axles. `groundUnder` works
  that out from any height map, and `player(rig).tell({ ground, load, steer, open, lights })`
  passes it on in a game.

The Vehicles story in Storybook has a button for everything they do.

### People

![Heads of different bones, features and hair](docs/people.png)

`scripts/lib/person.js` builds people from a look and runs in any JS host. It
returns `parts` to turn into triangles and the `rig` they hang on:

```js
import { person } from './scripts/lib/person.js'

const { parts, rig } = person({
  species: 'human', build: 'athletic', face: 'feminine_sharp',
  skin: 'umber', eyes: 'lashes', iris: 'green', brows: 'soft', marks: ['freckles'], nose: 'button',
  hair: 'black', cut: 'braid', top: 'garment_hoodie', sleeve: 'wool_grey', legs: 'denim', feet: 'shoe_canvas',
  gear: ['backpack', 'scarf:wool_navy', { item: 'sword', mount: 'hip_l' }],
})
```

- `feet` is a kind of shoe, as `pump`, `oxford` or `boot_laced:leather_black`, a texture for a plain one, or a skin for bare feet.
  There are 47 in `scripts/lib/shoe.js`, and a heel makes its wearer taller. `nails` is `nail_bare`, `nail_red` or `nail_dark`.
- `socks` go with any shoe: footie, ankle, crew, knee, over_knee, frilly, folded, slouch, stocking or tights, with a texture of
  the `hosiery` group after a colon, as `tights:fishnet_black`. Sheer ones and nets show the skin. `none` takes off those a shoe comes with.
- `face` is the bone structure: a name, or your own `{ masculine, weight, age, jaw,
  chin, cheek, brow, lips, long, top }` from -1 to 1. Add `like` to start from a name.
  `brute` is the low skull and heavy jaw of orcs and ogres, and `dome` a high one.
- Head and neck are one skin. Eyes are balls in sockets behind two lids with lashes, the nose
  has nostrils, brows are rows of hairs, and lips open on teeth and a tongue.
- `eyes`, `brows`, `lips`, `ears` and `mouth` name a shape, `iris` the eyeball. Marks, beards and masks are
  layers that share one layout, so anything goes with anything.
- For a face far off or on a flat screen, the `eyes` and `feature` groups have the same
  eyes, lids, brows and mouths as see-through pictures.
- Hair is made of locks. Long hair, tails and braids hang down whatever the head does.
- Clothes are one skin from sleeve to sleeve and from hip to foot, with seams but no gaps,
  so a shirt creases at the shoulder the way cloth does.
- `robe` takes the place of `top` and `legs`. `sleeves` can be long, short or none, and `shorts` that or hot, mid, flared,
  bermuda, culottes, capri or a share of the leg.
- `dress: 'tea:ditsy_navy'` and `skirt: 'pleated:tartan_red'` are a cut and its cloth, from `scripts/lib/skirt.js`. `hem` is
  how far down it comes, as a share of the leg.
- Skirts are cloth. `scripts/lib/cloth.js` hangs them from the waist and keeps them off legs, hands, seat and floor. A `player` goes
  on from frame to frame, and `posed(skin, rig, me.step(dt))` draws it. A moment from `moodAt` lets the cloth come to rest, which takes
  up to a second, so use a player for what moves. `me.wind` blows on it.

![Dresses, skirts and shorts, standing and on the move](docs/dresses.png)

![Socks, stockings and tights with different shoes](docs/hosiery.png)

- `gear` is worn on mounts: head, neck, chest, spine, back, cape, belt, waist_front, waist_back,
  and hand, upright, wrist, forearm, shoulder, strap, hip, thigh and foot on each side. A mount moves
  out with the body under it, and `strap` is where a strap lies on top of a shoulder.
- What is held can be carried on the back as well: `{ item: 'greatsword', mount: 'back' }` lies against
  the body, however round that is, on a strap over the shoulder. Backpacks, quivers, scabbards and
  capes have straps of their own.
- A hand is one skin from the wrist to the fingertips, over fifteen joints. Every item says how it
  is held, so fingers close round a handle as far as it is thick.
- The `people` entry of `nucleus-props.json` lists every choice.

![Ten kinds of people and six builds](docs/bodies.png)

Species are human, elf, dwarf, gnome, goblin, orc, ogre, troll, giant, child and alien.
Builds are thin, slim, average, athletic, muscular, stocky, overweight and obese.
Each has a skull, nose, eyes and ears of its own, not a human face on another body.
They all have the same bones, so every movement and garment works for everyone.

### Movement

![Every move and action](docs/moves.png)

`scripts/lib/rig.js` plays the bones. What someone does is made of layers that change
without stopping each other, and it goes smoothly from anything to anything:

```js
import { player, posed } from './scripts/lib/rig.js'

const me = player(rig)
me.move('walk')            // the whole body, until the next move
me.play('wave')            // an action on top, for as long as it lasts
me.feel('happy')           // the face
me.look([1, 1.6, 3])       // head and eyes follow a point, or null
me.wind([10, 25])          // blows hair and capes back and to the left
const now = me.step(1 / 60)
const triangles = posed(skin, rig, now)   // skin is build(parts, fits)
```

- Moves for people: stand, relax, walk, jog, run, sneak, back, crouch, jump, fall, sit,
  sit_down, get_up, sit_ground, kneel, ride, ride_run, drive, swim, swim_under,
  undulate, tread, hover, climb, crawl, lie, prone, collapse and dance.
- Vehicles have moves and actions of their own, listed under Vehicles.
- Actions move only some of the body, so one can wave while walking or cast while
  riding. They cover holding things, gestures, eating, reading, work, fighting and
  magic. `ACTIONS` has them all, and `hit` says when a blow lands, as a share of the time.
- Animals have rigs too. Beasts idle, walk, trot, run, swim, rear, eat, speak, sit, lie
  down, sleep curled up and get up again. Birds walk, peck and fly, and fish swim and dart.
- `now.speed` is how fast to carry someone forward so that the feet do not slide.
- A face has bones for the jaw, the lips and their corners, both lids, the eyes and the brows.
  `jaw`, `brow`, `frown`, `smile`, `skew`, `wide`, `bare`, `lid` and `squint` in a stance move
  them, and a mood or a spoken sound is a set of those.
- Blinking, speech and breathing happen by themselves. `moodAt` gives any one moment
  without a player, and `seatOn` puts a rider in a saddle.

In the People story in Storybook the head follows the pointer and buttons play moves
over one another.

### Instruments

![Pianos and guitars, and people who play them](docs/instruments.png)

`scripts/lib/performer.js` puts a person to an instrument. Guitars and pianos are both an
`Instrument`, so picking up, holding, playing and putting down are the same words for all:

```js
import { performer, together } from './scripts/lib/performer.js'

const me = performer(person.rig, guitar.rig, { way: 'strap', act: 'away' })
me.take()                              // out of its stand, or down onto the stool
me.play('strum', { tune: 'folk' })     // until the next act
me.have('back')                        // another way to have it
me.body.move('walk')                   // everything a player can do is under body
me.putDown()
const now = me.step(1 / 60)
const triangles = together(personSkin, person.rig, guitarSkin, guitar.rig, now)
```

| Family | Ways to have it | Acts |
| ------ | --------------- | ---- |
| guitar | strap, lap, back, carry | hold, play, strum, pick, solo, slide, tune, take, put |
| piano | sit, stand | hold, play, chords, scale, glide, take, put |

- The left hand goes to the frets of the chord, and the right hand to the strings that are
  struck. Strings swing, pegs turn, and keys and pedals go down under the hand or foot on them.
- `tune` is ballad, folk, waltz, blues or ode, or your own `{ tempo, meter, chords, melody }`,
  and `tempo` overrides its beats a minute. `scripts/lib/music.js` knows the chords. Nothing here makes a sound.
- Arms are solved for the body at hand, so every species and build can play. A guitar is made
  smaller for short arms and larger for giants, unless `size` says otherwise. A gnome or
  a giant should sit at a piano, as the keys are out of reach from where they stand.
- `perform(person.rig, guitar.rig, { way, act, tune, seconds })` gives one moment without a performer.
- By themselves, instruments have the moves rest and play. Guitars have the actions strum and
  dive, and pianos open and close their `lid` and `top` where they have them.
- Mounts are `neck`, `head` and `front` on a guitar, and `music` and `top` on a piano, for `mountOf`.

In a place, a person says what they are `playing`, or an instrument who its `player` is, and
`stool` goes under them, wound to their height:

```json
{ "prop": "piano_grand_digital", "at": [0, 0, 0], "player": { "prop": "person_dress", "tune": "waltz" }, "stool": "piano_bench" }
{ "prop": "person_tshirt", "at": [2, 0, 0], "playing": { "prop": "guitar_electric_double", "act": "strum", "tune": "blues" } }
```

A new kind of instrument extends `Instrument` in `scripts/lib/instrument.js` with its `ways`,
`place` and `acts`, and goes into `FAMILIES`. The `music_room` place has some of each, and the
Instruments story in Storybook has a button for everything they do.

### Ports, cables and bays

![A rack from the front and the back, the same after its switch is torn out, and a guitar on its lead](docs/wiring.png)

`scripts/lib/ports.js` knows what fits what, `wiring.js` what happens when it is pulled, and
`cable.js` how it hangs. A prop has `ports` of a type, as many as it needs, and they are numbered:

```json
"ports": [{ "type": "data_network", "count": 24, "rows": 2, "at": [-0.1, 0.03, 0.1], "step": [0.018, 0, 0], "row": [0, -0.017, 0] }, { "type": "power_ac", "role": "in", "plug": "iec_c13", "volts": [100, 240], "at": [-0.16, 0.024, -0.1], "facing": "back" }]
```

That gives `data_network_1` to `data_network_24` and `power_ac_1`. The types are power_ac,
power_dc, audio_line, audio_amped, data_usb, data_network, data_serial, data_slot_sd,
data_analogue_display, data_analogue_scart and data_digital_display.

```js
import { Wiring } from './scripts/lib/wiring.js'

const w = new Wiring()
w.add('amp', props.guitar_amplifier, { at: [0, 0, 0] }).add('socket', props.socket_wall, { at: [0.6, 0.3, -0.4] })
w.plug('socket.power_ac', 'amp.power_ac', { long: 1 })   // { link }, or { why } it cannot be done
w.between('amp', 'socket').state                         // connected
w.move('amp', [0, 0, 3], { force: 400 })                 // { at, arrived, events, held, pull }
w.between('amp', 'socket').state                         // disconnected, as the plug came out
```

| State | Two things are |
| ----- | -------------- |
| connected | joined by a whole cable, or one sits in the other |
| disconnected | at the ends of a cable that broke or came out |
| compatible | not joined, but some cable or bay would do it. `ways` lists them |
| incompatible | never to be joined, and `why` says so |

- Nothing goes further than its cables. A taut one drags what is at the other end once the pull
  is more than its weight holds it with. If that is too heavy or fixed, the weakest of plug and
  cable gives first, so most come out and screwed ones snap. Several cables share a pull.
- `force` is what the mover has in it. When that is not enough they are held, and `held` says by what.
- `route(a, b)` is the shortest way over whole cables, and `reach(a)` all there is. Both take
  `type`, `flow` for the way things are given, and `live` for only what has power.
- `load()` has the volts and amps in every lead and port, and lists what is over its rating, has the wrong
  voltage or lies bare. `step(seconds)` lets it get hot: fuses trip, and without one a lead melts.
- Props have `bays` and say what they go into with `sits`. `w.fit('server', 'rack.rack_unit_12')`
  puts one in, `take` takes it out. Bays are rack_unit, drive_35, drive_25, drive_525, drive_m2,
  board, cpu, cpu_old, cooler, memory, card, psu, psu_server, fan, disc, case and goods, and nest, so a drive in a server in a
  rack goes where the rack goes and weighs on it. A bay can have a `turn`, as cards lie on their side in a tower.

In a place, spots with an `id` can have `cables`, and go `in` a bay. `npm run check` turns down
those that do not fit or do not reach. `scene(...).wiring` is the same thing, live:

```json
"props": [{ "prop": "rack_cabinet", "id": "rack", "at": [0, 0, 0] }, { "prop": "network_switch", "id": "switch", "in": "rack.rack_unit_22" }],
"cables": [{ "from": "router.data_network_2", "to": "switch.data_network_24", "long": 5 }]
```

Cables lie on the floor but do not go round furniture. Give them `through` points for that. The
Wiring story in Storybook has things to pull, cut and switch off in `network_room`, `music_room` and `computer_room`.

### Computers and screens

![Screens with their demo, with something drawn on them, without a signal and without power, and computers one can see into](docs/computers.png)

Cases, boards, processors, coolers, memory, drives, cards, fans and power supplies are props of
their own, each with the bay it fits into. `scripts/lib/computers.js` has `BUILDS`, which are lists
of what goes where, and `spotsOf` makes spots of one for a place. Every part can be taken out again:

```js
import { spotsOf } from './scripts/lib/computers.js'

place.props.push(...spotsOf('gaming', 'mine', { at: [0, 0.76, 0], change: { graphics: 'graphics_blower', audio: null } }))
place.cables.push({ from: 'mine_graphics.data_digital_display', to: 'screen.data_digital_display' })
```

The case is then called `mine` and its parts `mine_board`, `mine_psu` and so on. Where none of that
matters, `computer_gaming` and the others are the same ones as a single prop. Parts in a case get
their power from the supplies in it, as long as those are plugged in, and `load().rails` says how hard
they work. Too many cards trip a small supply.

A screen is never only a picture. Every prop with one says where it is and how many pixels it has:

```json
"screens": [{ "name": "screen", "texture": "desktop_classic", "size": [1024, 768], "off": "screen_off_tube" }]
```

| State | It shows |
| ----- | -------- |
| off | dark glass. So does a screen in any state without power |
| demo | the texture it comes with, such as a desktop |
| on | its target, which is whatever you draw on it. Without anything plugged in that is on, it says there is no signal |

In a place, `"screen": "on"` on a spot says how it starts, and `scene` gives all of them by the id of
their spot:

```js
const at = scene(place, props, fits, textures), { screen } = at.screens.crt

screen.turn('on').draw(ctx.getImageData(0, 0, 320, 240))  // any picture with { width, height, data }, made to fit
screen.draw((x, y) => [x % 256, y % 256, 0], [0, 0, 64, 64]) // or a function, and only on part of it
screen.target.data.set(bytes)                              // or the pixels themselves, four bytes each
screen.update()                                            // and say so
stage(at(seconds), art, view)                              // it is on the glass from now on
```

For one thing on its own there are `screensOf(prop, { state, detail })` and
`showing(triangles, screens, { power, signal })` in `scripts/lib/screens.js`. `detail` makes the target
smaller, as few views need all the pixels of a large monitor. In another engine, use `size` for a render
target and put it where `texture` is. The Screens story in Storybook draws on any of them, and the
`computer_room` place has the lot plugged in.

A flash drive has a port with a `tip`, which means that it is the plug. `plug` then needs no cable and
puts the drive into the socket. Cases for discs have a rig of the kind `hinged` with `open` and `close`
as actions, and `"play": { "open": { "lid": 1 } }` leaves one open. Their bay takes a `disc`.

There are processors for each time, and their `runs` says how many cores they have and how fast they go. Those
from before 2007 go into `cpu_old`, so an old chip is turned down by a new board and the other way round.

| Processor | Cores | Speed | From | Comes with |
| --------- | ----- | ----- | ---- | ---------- |
| `processor_66` | 1 | 66 MHz | early 90s, in ceramic with a gold lid | nothing, as it needs no fan |
| `processor_500` | 1 | 500 MHz | late 90s | `cooler_small` |
| `processor_900` | 1 | 900 MHz | 2000 | `cooler_small` |
| `processor_2300` | 1 | 2.3 GHz | mid 2000s | `cooler_stock` |
| `processor_dual` | 2 | 2.4 GHz | late 2000s | `cooler_stock` |
| `processor_six` | 6 | 4.4 GHz | now | `cooler_round` |
| `processor` | 16 | 5.4 GHz | now | nothing. People buy a `cooler_tower` |

### Boxes and computer shops

![A superstore and a small computer shop, a wall of screens, and parts in the boxes they are sold in](docs/techstore.png)

Every part has a box of its own, called `box_` and its name, with a picture of it on the front and what it can do on the back.
They are printed in the manner of their year: rays and a star in the 90s, swooshes after that, and black
with a slash of colour now. Their lids are a `hinged` rig like those of disc cases, and the part lies in a bay. The prop has
in `holds` what belongs there, and `boxedOf` gives the spots for both:

```js
import { boxedOf } from './scripts/lib/computers.js'

place.props.push(...boxedOf(props, 'box_graphics_robot', 'gift', { at: [0, 0.9, 0], open: 1 }))
// later, out of the box and into the computer
wiring.take('gift_part')
wiring.fit('gift_part', 'mine_board.card_1')
```

The box is then `gift` and the card `gift_part`. With a processor and its cooler they are `gift_part_1` and
`gift_part_2`. A whole tower sits in its box too, in a `case` bay.

A part may come in other colours and sizes, as `graphics_red` and `drive_ssd_4tb` do. They have the shape
of the first one with other textures on it. What is no part, like a laptop, a gamepad or a printer, lies in a bay of type `goods` that takes
nothing else.

For the shop itself there are shelves with stock and prices, `cabinet_graphics` with a lock, a counter where computers are built,
desks to play at, a repair bench, a bargain bin, and tickets and signs. `video_wall` is nine panels with one `screen` of 1920 by 1080
across them, to draw on like any other. Two places have all of it: `shop_superstore`, and `shop_computers`, which
has beige towers in its window. The first has a building of its own, `building_superstore`, and both are on the `highstreet`.

### Laptops, peripherals and tools

There are sixteen laptops, from `laptop_brick` of 1993, with a ball to roll, to `laptop_fold`, whose lid goes all the way
round. Each has a `lid` on a hinge, a `screen` to draw on and a battery, so it runs without a lead and powers what is plugged into it:

```js
place.props.push({ prop: 'laptop_gaming', id: 'mine', at: [0, 0.75, 0], screen: 'demo', play: { open: { lid: 1 } } })
```

| Kind | What there is |
| ---- | ------------- |
| `laptop` | brick, clam in two colours, office, media, netbook and slim in several, studio, gaming, rugged, fold |
| `peripheral` | joysticks, gamepads, a racing wheel and pedals, headsets, speakers, a microphone, webcams, keyboards, a trackball, mats, a drawing tablet, a hub, floppies, a printer, ink and a router |
| `bench` | six screwdrivers and a small one, a set in a case that opens, air in a can, screen spray and wipes, thermal paste, a wrist strap, tweezers and cable ties |

Those that take a lead have ports like everything else. The small ones also hang on a card under a blister, as
`blister_screwdriver_ph2` and `blister_webcam`, and `board_tools` and `board_accessories` are walls of them.

### Armour and weapons

![Eight sets of armour on many bodies](docs/armour.png)

`scripts/lib/equipment.js` dresses anyone from `person.js` for a game with slots: head, neck, shoulders,
chest, wrists, hands, waist, legs, feet, back, main and off. Every piece is fitted to the body that wears it:

```js
import { SETS, dress, equip, styleOf } from './scripts/lib/equipment.js'

const { loadout, freed } = equip({ ...SETS.steel, off: 'shield_kite' }, 'main', 'greataxe') // freed is ['shield_kite']
const { rig, triangles } = dress({ species: 'dwarf', build: 'stocky' }, loadout, fits)
const { ready, strikes } = styleOf(loadout)    // guard_2h, and swing_2h or slam
const me = player(rig, { ready })
me.play(strikes[0])
const skin = posed(triangles, rig, me.step(1 / 60))
```

![The same belt on six waists](docs/belts.png)

![Bare feet and 47 kinds of shoe](docs/shoes.png)

- There are nine pieces in each of the sets steel, black, ranger, mage, horde, levy, scrap and rust, two capes and every shoe. The
  last three sets are what peasants have: quilting and patches, pots and barrel staves, and rusty finds. Pieces go together, as what is put on later is fitted over what is there.
- Cloth, leather and mail bend with the skin below them. A plate is a bone of its own in `rig.plates`, so it moves and never bends.
- `equip` keeps to the rules of hands and gives back what had to make room. `ready` is what someone does between blows, for a
  player and for `moodAt`.
- `scripts/lib/arms.js` has 44 weapons and shields, from a flamberge to a nailed club and a barrel lid, next to those in `wield.js`
  and `gear.js`. `scripts/lib/relics.js` has 24 ornate ones: staves and maces of druids, shamans, necromancers and priests, swords of
  fire, frost, storm, earth and water, and seven elven pieces. These have 4 to 19 thousand triangles each.
- `equipment.weapons` in `nucleus-props.json` gives each its model, size, weight, textures, grip and the points that hit. See [finding things](#finding-things).
- With `aim` a gun lies at the shoulder with both hands on it, or a pistol goes out in either hand or both. It follows up and down
  what `look` is at, and `fire` kicks.
- Dressing takes a second or more, so do it when the gear changes, best in a worker. After that it is as fast as any other skin of
  its size, which is 45 to 70 thousand triangles.
- `node scripts/fit.js` measures how much of the armour has skin coming out through it, on 26 bodies in 16 poses.

The Armour story in Storybook mixes pieces, and [docs/armour.md](docs/armour.md) says how it all works.

![Staves, maces, elemental swords and elven weapons, whole and close up](docs/relics.png)

### Books

![Every book in the kit, standing](docs/books.png)

There are 62 books from three times: fantasy, 1850 to 1949, and now. One can tell from the spine what each is: cords and gilt on
old leather, signs that glow on a grimoire, loud letters on a thriller and a band of colour on what people read for work.

![Shut, held, open, a page going over, and many at once](docs/reading.png)

- Every one is a `Book` from `scripts/lib/book.js`, so all of them stand, lie, open and turn pages in the same way. Its rig has
  the kind `book`, with the moves `stand`, `lie`, `read` and `hold`, and the actions `open`, `close`, `turn`, `turn_back`, `riffle`
  and `riffle_back`. A book stays at the page it was turned to.
- `scripts/lib/bindings.js` has what they are bound in: `hardback`, `jacketed`, `padded`, `paperback`, `tome`, `stitched` and
  `wirebound`. A binding says how thick the boards are, how round the spine is and what metal is on it. The rest is the same.
- A book is one part, `{ shape: 'book', binding, size: [wide, high, thick], texture, faces: { pages, edge, lining } }`, which is
  about 350 bytes. `build` makes its covers, spine and eight leaves from that. `shut: true` leaves out what is inside, for shelves.
- The cover is one texture of 256 by 128 with the back, the spine and the front side by side, and `layout` in `book.js` says where.
  Pages are eight to a sheet and come round again every four leaves. Nobody can read them. Any book can have any of the 24 kinds of
  page, 8 edges and 4 linings in `tools/kit/pages.mjs`.
- `tools/kit/volumes.mjs` lists the books, one line each. Add a line there and a cover in `tools/kit/library.mjs`.

```js
import { player, posed } from './scripts/lib/rig.js'

const { parts, rig } = props.book_tome_ember, skin = build(parts, fits), me = player(rig, { move: 'read' })
me.play('turn')                             // one leaf goes over, and it stays there
me.tell({ open: { cover: 0.5, page: 40 } }) // or say how far open and where
const triangles = posed(skin, rig, me.step(1 / 60))
```

![Six bookcases, each filled in its own way](docs/bookcases.png)

`shelve(stock, wide, { high, seed, tidy, full })` in `book.js` fills a shelf: books stand, lean and lie in piles, a set stays together,
and no title comes twice before the others have had their turn. The six `bookcase_` props are filled like this from real books, at 2
to 19 thousand triangles each. To find them, books are tagged by time (`fantasy`, `victorian`, `vintage`, `modern`), by binding and by
kind (`novel`, `grimoire`, `encyclopedia`, `textbook`, `professional`, `reference`, `notebook`, `childrens`).

Nobody holds one of these in their hands yet. The `read` action of a person still uses the plain book in `gear.js`.

### Furniture

![Furniture by the range](docs/furniture.png)

Furniture comes by the range, as in a shop where a whole room can be bought to match. `tools/kit/furniture.mjs` makes
each piece once and every range builds it in its own way, in each of its finishes:

| Range | How it is built | Finishes |
| --- | --- | --- |
| `scandi` | pale wood, tapered legs that lean in, flush tops, peg pulls, plain linen | birch, ash, sage, smoked |
| `pine` | solid knotty pine, square posts, slats, tops that overhang, turned knobs, checks and ticking | waxed, natural, white |
| `comfy` | deep upholstery, oak tops on dark metal, board on a plinth, bar pulls, wool and velvet | oatmeal, teal, blush, charcoal, moss |
| `salon` | turned legs, tight buttoned backs, rolled arms, ring pulls and brass, damask, velvet and chenille | walnut, mahogany, ebony, limed |
| `atelier` | low seats on thin brass legs, slab arms, loose cushions, honed marble tops, boucle, herringbone and leather | ivory, stone, camel, dusk, cognac |

![The salon and atelier ranges](docs/furniture-refined.png)

There are 44 pieces, from a three seat sofa to a wall shelf, with a tub chair, a chaise longue, a pouffe and an
upholstered bench among them, which with twenty one finishes makes 931 props, and another 71 cushions, throws, rugs,
vases and baskets that go with any of them.

The last two ranges wear quieter stuff. The palette has no muted colours, so a satin wood, a velvet or a chenille sits
part way between a colour and the grey that is as light as it, which the dither mixes, and drifts a little to either
side. Its sheen changes across the tile as well, and that is most of what shows on a plain cloth. A new finish is one line of
textures, and a new range is one entry that says how its legs, boards and pulls are made.

- Woods and cloth are in `tools/kit/furnish.mjs`. Each is a tile of 64 that covers 25 cm, and is in
  `scripts/lib/surface-policy.js`, so the grain of a stool is the size of the grain of the wardrobe beside it.
- Doors and lids open. They are made shut and turn on hinges of their own, as `scripts/lib/opening.js` has it: play
  `open` or `close`, or set `open` by the name of a hinge. Such a prop has the tag `openable`.
- Seats, places to lie, drawers and the slots of a bed are measured as the piece is made and kept in
  `tools/kit/furniture.handoff.json`, by the name of the prop. A seat has the middle of where one sits on the finished
  cushion, which way it faces, how much room there is and where to stand before sitting down. A drawer has the way it
  slides and how far. Nothing reads these yet, so they are not on the props and no prop says that it can be sat on.

#### Beds and bedding

![Beds in various states](docs/beds.png)

A bed is a frame and a mattress with slots: one `cover`, a `pillow` for each sleeper, and a place to lie for each.
What goes in them is `bedding`, and each piece has a state of its own, so no two beds need to look alike.

- A cover is a `duvet`, a `quilt` or a `blanket`, and is `made`, `turned`, `thrown`, `slept` or `heaped`. A pillow is
  `plump`, `flat`, `dented` or `propped`. A part of shape `cover` holds only that, and `scripts/lib/bedding.js` lays it
  when the mesh is built.
- A cover is cloth and lies on whoever is under it. `under(bones, at)` makes round limbs of somebody's bones, and the
  cover settles over them, on the mattress and against the boards of the bed, which the `cover` slot gives as boxes.
  A state is where it begins. Its edge is rolled under by its depth: 12 mm for a blanket, 18 for a quilt, 60 for a duvet.
- `bedclothes(cover, size, how)` is a cover that is lived in. `step(dt, bodies)` gives its rows as the sleepers are
  now, and it goes along with a limb that moves under it. `grab(spot)` takes hold of it, to pull it up, aside or right
  off the bed and on to the floor, and `still` says when it has come to rest and needs no more steps.

#### Cloth

![A duvet pulled off a bed](docs/cloth.png)

`scripts/lib/drape.js` is cloth for anything that lies, hangs or is pulled about: `cloth({ cols, rows, wide, long,
thick, bend, grip, start })` is a net of points with threads that hold their length when pulled and give way when
pushed together, so it buckles into folds. `step(dt, { limbs, boxes, floor, wind })` lets it fall, rub on what it
touches and keep off itself by its own depth, `grab(spot, reach)` takes hold of it, and `sunk` measures how far it is
inside anything, to check it by. A cover of 25 by 35 points settles in about 150 ms and steps in well under a
millisecond a frame. `scripts/lib/cloth.js` remains what is cut round a body and worn.

- It keeps off itself point by point, so two thin layers can still slip through each other between their points.
- Nobody takes hold of a cover on their own yet: a host calls `grab`, and the moves to pull one up are still to come.

#### Fantasy

![The tavern, keep and wildwood ranges](docs/furniture-fantasy.png)

Three ranges are for a world with magic in it, and have nothing in them that a joiner and a smith could not make:

| Range | How it is built | Finishes |
| --- | --- | --- |
| `tavern` | hewn oak on stout posts, thick tops, doors and chests bound in black iron, hides and homespun | oak, bog, weathered |
| `keep` | dark wood on heavy turned legs, carved finials, brass rings, velvet and furs | cedar, bog, walnut |
| `wildwood` | pale wood on slender legs that lean in, pegs for pulls, green cloth | silver, birch |

They leave out what such a house would not have, a television bench or a lamp with a flex, and have pieces of their
own: `throne`, `settle`, `stool_three`, `bench_long`, `table_trestle`, `table_cask`, `cask_rack`, `bar`,
`chest_bound`, which opens, `dresser`, `lectern`, which has a slot for a book, `bed_four_poster`, `candle_stand`,
`chandelier`, `torch` and `wall_hanging`. `dining_set_feast_tavern_oak` is a trestle table for eight with a long bench
down each side, and `_laid` puts trenchers, bowls, tankards or goblets, jugs and candles on it. `tankard_wood`,
`goblet_pewter`, `jug_clay`, the `_wood` plates and bowls, `place_setting_feast_wood` and `rug_pelt_bear` go with any
of them.

#### Village

![Village pieces sound, worn and broken](docs/village.png)

`tools/kit/village.mjs` makes what stands about a village, 41 pieces, each `_sound`, `_worn` and `_broken`:

| Group | Pieces |
| --- | --- |
| seating | `chair_ladderback`, `chair_carver`, `chair_rocking`, `chair_stick`, `chair_plank`, `bench_porch` |
| fence | `fence_post`, `fence_post_tall`, `fence_rails`, `fence_picket`, `fence_paling`, `fence_wattle`, `wall_drystone`, `gate_field`, `gate_garden`, `stile` |
| village | `notice_board`, `notice_board_wall`, `signpost`, `lantern_post`, `wheelbarrow`, `handcart`, `churn_butter`, `churn_milk`, `trough`, `well`, `bucket_wood`, `rain_barrel`, `haystack`, `woodpile`, `chopping_block`, `ladder_wood`, `washing_line`, `beehive_skep`, `hen_coop`, `hitching_post`, `market_stall`, `crate_slatted`, `sack_grain`, `scarecrow`, `grave_cross` |

- `tools/kit/joinery.mjs` goes over the fantasy ranges and the village after they are made (`roughened`, by a seed):
  every timber is bevelled and a little off the size of its neighbour, a wide panel becomes the uneven boards it would
  be made of, doors get ledges, boards are nailed at their ends, posts are pegged, and some timbers have split from an
  end. Tavern and wildwood doors shut with a wooden latch. The hewn woods have checks and grit painted in.
- The seed is the name of the prop, so each finish of a piece is its own build: doors ledged, braced, hung on iron
  straps or studded, rails through their posts as tenons or not, wildwood posts lashed with rope, cleats under a
  top, and boards that each have their own width, thickness, length, taper, lean and gap. A set and its `_laid` twin are the same build.
- A wall is its stones. `wall_drystone` and the ring of the `well` are courses of separate bevelled stones
  (`stone_field`, `stone_field_mossy`) laid to break joint, and a broken wall has its fallen stones beside it.
- A post or a plank is a box with `bevel`, which cuts its edges back by that many metres: a strip along each edge and
  a triangle at each corner, 44 triangles for 12. Any box in the kit can have it.
- Worn is grey, patched with newer boards and a little out of true. Broken has rotted: a member that was marked
  `loose` as it was made is gone, snapped, askew or lying on the ground, by a seed, so it is broken the same way each
  time. A chair loses one leg at most, so it still stands.
- A length of fence is its left post at the origin and two metres toward +x, so lengths go end to end and the last is
  closed with a `fence_post`. Gates swing on their left post: play `open`. A broken gate lies where it fell.
- What is broken has no seat and no hinge in the handoff, since nobody can use it.

#### Dining

![Dining sets and tableware](docs/dining.png)

A dining table is laid as a bed is made: it has slots. `cloth_1` takes a tablecloth or a runner, `centre_1` what stands
in the middle, and there is a `setting_n` for each place, which says where the plate goes, which way it faces and where
its chair is pushed in. `dining_set_four_salon_walnut` is the table with its chairs round it, and the same name with
`_laid` has the cloth, the places and the candles of its range on it. Each chair keeps its seat, with `tucked` for how
far it is drawn back to be sat on.

`tools/kit/tableware.mjs` makes each thing once: plates, bowls, cups and a teapot in four glazes, four glasses, cutlery
in steel and brass, napkins, placemats, candles that are lit or not, bowls of fruit, and `place_setting_casual`,
`_formal` and `_breakfast`, which are those put together for one person. A tablecloth is cloth, so it is a `cover`
part that `draped` in `scripts/lib/bedding.js` lets fall over the top, and it hangs in folds at the corners.

### Finding things

Assets have `tags`, and `scripts/lib/concepts.js` says what each tag means, once for all of them. The same table is `concepts` in
`nucleus-props.json`, so a search needs no models and no code from here:

```js
const { concepts, equipment } = JSON.parse(await readFile('nucleus-props.json'))
const widened = tags => [...new Set(tags.flatMap(t => [t, ...widened(concepts[t].is ?? [])]))]
const find = word => Object.keys(equipment.weapons).filter(name => widened(equipment.weapons[name].tags).some(t => t === word || concepts[t].also?.includes(word)))
find('necromancy') // staff_bone, staff_lich and mace_skull, which are only tagged necromancer
```

- `is` names the wider concepts and `also` other words for the same. Tag an asset with the narrowest that fit, and leave the rest to the table.
- Weapons, armour, books, bookcases and the `clothes` that `person` takes all have tags. Most other props have none yet.
- Tags say what a thing is. What can be done with it follows from its data, such as `hits`, `two` or `hold`.
- `npm run check` fails on a tag that is not in the table, or that follows from another one the asset has.

### Handling things

![Shopping, plugging in, and blows with a sledgehammer, a sword and a bat](docs/handling.png)

`scripts/lib/handling.js` lets someone take things, carry them, put them somewhere, press, plug in
and strike. Jobs are done in the order they are given:

```js
import { handler } from './scripts/lib/handling.js'
import { plugOf, thingOf, toolOf } from './scripts/lib/things.js'
import { propSolid } from './scripts/lib/solids.js'

const me = handler(person.rig, { where: { at: [0, 0, 0], turn: 0 } })
me.add('basket', thingOf('basket_shop_red', props.basket_shop_red)).give('basket', 'l')
me.add('tin', thingOf('tin_tuna', props.tin_tuna), { at: [-0.2, 0.9, 0.6] })
me.pick('tin').stow('tin', 'basket')                    // off the shelf and into the basket

me.add('plug', plugOf('mains')).give('plug', 'r')
me.plug('plug', wiring.spot({ item: 'socket', port: 'power_ac_1' }))

me.add('hammer', toolOf('hammer')).give('hammer', 'r')
me.solid(propSolid('anvil', props.anvil, { at: [0, 0, 0.5] }))
me.strike([0, 0.78, 0.46])                              // stops on the anvil, and bounces
const { stance, things, events, ground } = me.step(1 / 60)
```

| Job | What it does |
| --- | ------------ |
| `pick(id)`, `place(id, spot)`, `drop(id)` | takes a thing, puts it down, lets it fall. Large things take both hands |
| `stow(id, into)` | puts it in the first free room of a basket, or says `full` and keeps hold of it |
| `press(at, { way })` | puts a fingertip on a key or a button |
| `plug(id, { at, way })`, `unplug(id)` | lines a plug up with a port and goes straight in |
| `strike(at, { way, power })` | swings `over`, from the `side`, or as a `thrust` |
| `move(name)`, `wait(seconds)`, `shove(impulse)` | walks on, waits, or takes a push from outside |

- What is picked up keeps its place in the hand from that moment, and what is let go falls from where it is,
  so nothing jumps. A basket hangs from its handle and swings, stays clear of the leg, and is held in front
  while something goes in.
- Wrists, elbows and forearms stay within what a joint can do, in `LIMITS` of `reach.js`. When an arm is too short
  the body leans, turns and bends its knees. When that is not enough there is a `too_far`, and nobody stretches.
- A swing is followed in steps of a few milliseconds. At the first solid in its way the tool stops,
  and the arm with it. Only what is sharp goes in, and no deeper than the blow can cut.
- `events` says what happened in a frame. `hit` has the part, the energy, the force and the result.
- Solids are made by `boxSolid`, `ballSolid`, `rodSolid`, `floorSolid`, `propSolid` and `bodySolid`,
  or are anything with `far(point)`, the distance to its surface.
- `WIELDED` in `scripts/lib/wield.js` has about fifty things to hold, from ladles and wrenches to rackets, shields and
  halberds, next to those in `gear.js`. A new one says where its handle is, how thick, and what part of it hits.

The Handling story in Storybook plays all of this and writes down the force of every blow.

### Weight and stress

Every prop has `kilos`. `scripts/lib/mass.js` works them out from the shape and material of each
part, and for people from their build and what they wear, so `weighs(person({ species: 'ogre' }))` works
too. `tools/kit/weights.mjs` has those that are known better. Stars and planets weigh nothing.

`loadsOf(place, props, { wiring })` in `scripts/lib/load.js` passes all of that down to the ground:

```js
const [table] = loadsOf({ props: [{ prop: 'table_dining', at: [0, 0, 0] }, { prop: 'ogre', at: [0, 0.77, 0] }] }, props)
table.carries   // 947 kg
table.worst     // { texture: 'wood_oak', stress: 3.2, bears: 40, share: 0.08, limit: 11959 }
```

`share` is how near it is to breaking, where 1 is there, and `limit` the kilos that would do it. `rests`
is what it stands on, `pressure` the kilopascals on that, and `tips` that it would fall over. The
last in the list is the place itself, so a stage made of its parts is in there too. A top is
taken as a beam between what holds it up, which is good for tables, shelves and planks, and not
an engineer's answer. Legs do not buckle, and things that break are for the host to take apart.

### Force and breaking points

Whoever stands somewhere presses on the ground, and more so when they land. `scripts/lib/force.js` has that:

```js
const { newtons, g, feet } = footing(rig, { kilos: 75 }).step(1 / 60, stance)   // 736 N when still, more with every step
const leap = leapOf({ kilos: 75, height: 0.4 })             // leap.at(t) has the push down, the spike of landing, and how it settles
const body = shaken({ kilos: 75 })                          // push(impulse), then step(dt): momentum that dies away
blowOf({ kilos: 1.2, speed: 9, onto: 4.9, stiff: 6e5 })     // { joules, newtons, impulse, seconds, pulse(t) }
```

`scripts/lib/strength.js` has what materials and bodies can take, and what a blow does to them:

```js
import { beamOf, bodyOf, effectOf, psi, strengthOf } from './scripts/lib/strength.js'

strengthOf('wood_oak')      // pulls, crushes, shears, bends and marks in MPa, stiff in GPa, tough in kJ/m2, and brittle
psi(strengthOf('wood_oak').pulls)
beamOf('wood_oak', { wide: 0.2, deep: 0.04, long: 1.2 }).stands    // about 680 kg in the middle, and pull, push and shear in newtons

const ogre = bodyOf(person({ species: 'ogre' }).rig)
ogre.head.newtons.blunt     // about 33 kN, where a person's head takes 5.2
effectOf({ kilos: 1.2, speed: 9, area: 600 }, ogre.head)                                // { result: 'bruised', share: 0.4 }
effectOf({ way: 'edge', kilos: 1.4, speed: 13, area: 20 }, man.chest, [{ texture: 'chainmail', thick: 2 }])
```

- `bodyOf` has fifteen parts, from head, jaw and neck to hand, knee and foot. Each has limits for a blunt blow, a pull
  and a push in newtons, the same as pressures in `mpa`, the weight it `stands` for good, and how thick
  its skin, flesh and bone are.
- All of it follows from species and build. A bone bears by its thickness, ogres have denser bone and
  hide for skin, and fat and muscle take some of a blow.
- `share` is how much of what it can take a blow was, so 1 breaks it. `result` is a word for it, and what
  that means for health or armour is for the host.
- Mail keeps a blade out, but the ribs under it still feel the blow.

Those are round figures for games and simulations, near the average for such a material or body. They are
not for building anything, and not medical advice.

`scripts/lib/mesh.js` turns recipes into triangles and runs in any JS host.
`scripts/lib/stage.js` is a small software renderer for them, meant as a worked
example and not for shipping. The World Kit stories in Storybook show both.

Add props in `tools/props.mjs` and places in `tools/places.mjs`, then run
`npm run draw -- props places`.

The pictures on boxes are taken the same way, by `node tools/photographs.mjs products`. The pictures on posters are photographs of the same people and props, taken in a small studio
by `tools/photographs.mjs`. Run `node tools/photographs.mjs` when one of them should change, or
with a name to take only that one, and then draw the textures.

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
  props.json            furniture, food, people, animals and more as lists of shapes
  places.json           places furnished with props
scripts/
  build.js              compiles the atlas pages from the sources
  motion.js             compiles the animation strips from src/motion
  wallpapers.js         compiles the desktop tiles from src/wallpapers
  scenes.js             compiles the layered scenes from src/scenes
  textures.js           compiles the world textures from src/textures
  sprites.js            compiles the sprites and atmospheres
  kit.js                checks the props and places and compiles the models
  acts.js               lets people handle things and checks every frame of it
  fit.js                puts armour on many bodies and checks that nothing comes through
  lib/mesh.js           turns props and places into triangles, usable in any JS host
  lib/person.js         builds people from a look, usable in any JS host
  lib/flesh.js          grows one skin over the blobs of an animal
  lib/ear.js            ears, from square to pointed
  lib/visage.js         a head and neck in one skin, with eyes, lips and teeth that move
  lib/hair.js           haircuts made of locks
  lib/hull.js           hulls, wings and fins drawn through ribs
  lib/gear.js           things to wear and hold
  lib/rig.js            plays moves, actions, moods and looks on bones
  lib/humanoid.js       the one skeleton of all people, and all it can do
  lib/vehicle.js        how cars and trucks roll, lean, open and carry
  lib/instrument.js     what all instruments share, and guitars and pianos
  lib/performer.js      puts a person to an instrument, hands and all
  lib/hand.js           one skin for a hand, over all the joints of its fingers
  lib/grip.js           how fingers close round what is held
  lib/torso.js          the skin of a trunk, and straps that lie on it
  lib/wield.js          tools, weapons and utensils, with where they are held and what hits
  lib/arms.js           guns, bows and more to swing
  lib/relics.js         ornate staves, maces, swords and elven weapons
  lib/book.js           books that open, pages that turn, and filling a shelf
  lib/bindings.js       what a book is bound in, from paperback to tome
  lib/bedding.js        covers and pillows that lie on a bed and on whoever is in it
  lib/drape.js          cloth that lies, hangs and is pulled about
  lib/ornament.js       scrolls, leaves, jewels, skulls and blades to build those from
  lib/concepts.js       the words that assets are found by, with their meaning
  lib/tagged.js         which of those words weapons, armour and clothes have
  lib/aim.js            brings up what shoots, in the hands of anyone
  lib/armoury.js        every piece of armour as a pattern, and the sets
  lib/tailor.js         cuts those patterns to a body and holds them on it
  lib/equipment.js      slots, the rules of hands, and getting dressed
  lib/shoe.js           shoes of 47 kinds, each moulded on a last
  lib/trimming.js       buckles, bows, flowers, pearls, eyelets and laces
  lib/hosiery.js        socks, stockings and tights
  lib/skirt.js          how skirts, dresses and shorts are cut
  lib/cloth.js          lets skirts hang, and keeps legs inside them
  lib/foot.js           bare feet, of one skin with the leg, and nails
  lib/last.js           how a foot and its shoe bend over a heel
  lib/reach.js          brings hands to where they should be, within what joints can do
  lib/handling.js       takes, carries, puts, presses, plugs in and strikes
  lib/things.js         what can be handled, and how a basket fills up
  lib/solids.js         what a swing can meet
  lib/force.js          push on the ground, leaps, blows and momentum
  lib/strength.js       what materials and bodies can take
  lib/demos.js          short scenes of people who handle things
  lib/music.js          chords and tunes for them to play
  lib/ports.js          types of port, plug, cable and bay, and what fits what
  lib/wiring.js         pulls, breaks, follows and loads the cables between things
  lib/cable.js          how a cable hangs and looks
  lib/screens.js        screens that are off, show a demo or show what is drawn on them
  lib/computers.js      which parts a computer is built of
  lib/opening.js        lids on hinges
  lib/mass.js           materials, and what everything weighs
  lib/load.js           what stands on what, and how hard that is on it
  lib/creatures.js      the skeletons of beasts, birds and fish, and how machines turn
  lib/bones.js          the sums behind them
  lib/stage.js          software renderer for props and places
  lib/scene.js          reference compositor for the scenes, usable in any JS host
  lib/sheet.js          reads PNG sheets as palette indices
  lib/palette.js        palette lookup and quantisation, shared with Storybook
  lib/png.js            indexed PNG encoder
  contents.js           refreshes the domain table in this readme
  showcase.js           renders the sampler images in docs/
tools/                  pixel generators that draw the SVG sources, one file per group
  kit/                  textures for home, fixtures, city, places, alien,
                        life, face, sea, dress, cosmos, weather, hulls, grocery, brands, shops,
                        vehicles, facades, signage, posters, computing,
                        desktops, finishes, media, sundries and packaging.
                        Props: living, beasts, worlds, ships, stations,
                        shop, vehicles, streets, structures, fronts, fittings
                        and instruments. music is a room to play them in.
                        wiring gives everything its ports, racks what goes in
                        a cabinet, weights its kilos. network is a room of them.
                        computers has parts, cases and monitors, atelier the
                        pretty ones, laptops those that fold, peripherals what is
                        plugged in, bench tools and cans, and variants the same
                        parts in other colours. blisters has cards to hang, products
                        lists what comes in a box, retail has the boxes and
                        what a computer shop needs to sell them, and
                        workshop a room where they all stand.
                        premises has the shops, buildings and civic what stands over and
                        beside them, and downtown and highstreet the streets
  photographs/          pictures for posters, taken by photographs.mjs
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
