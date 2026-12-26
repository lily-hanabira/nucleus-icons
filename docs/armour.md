# Armour and weapons for anyone

How pieces come to fit, what there is, and what it cannot do yet. Run `node scripts/fit.js` for the check, and try the Armour story in Storybook.

![Eight sets on many bodies](armour.png)

## Reusing a fitted character

Use `scripts/lib/outfit.js` for repeated poses. Run the fitter once at build time or when an uncached body or outfit changes. Bake the direct result of `dress` before cloning it, since the fitter keeps temporary point-to-surface associations in a WeakMap. The resulting typed arrays and rig support structured cloning, including storage in IndexedDB. Cache by the complete look, loadout, geometry detail, material fits and asset/code revision. Rebuild when any change. Textures remain shared and separate.

```js
import { dress } from './scripts/lib/equipment.js'
import { bakeOutfit, outfitInstance } from './scripts/lib/outfit.js'
import { player } from './scripts/lib/rig.js'

const baked = bakeOutfit(dress(look, loadout, fits)) // build
const body = outfitInstance(baked)                  // one per actor
const motion = player(body.rig, { move: 'run' })
body.deform(motion.step(dt))                       // dt in seconds
```

Share the immutable bake between actors. Each instance overwrites its own positions and directions. The index addresses these buffers. UVs are per corner to preserve atlas splits. Each face selects a material via `baked.faces`. For the triangle renderer use `body.update(pose)` instead of deform. It creates the triangle views lazily and returns the same live array each time. Copy the list before appending scenery.

For a trusted local Node cache run `node scripts/bake-outfit.js recipe.json actor.v8` with e.g. `{"look":{"build":"athletic"},"set":"oakwarden","loadout":{"main":"staff_oakwarden"}}`. Choose a fresh target. Pass the result of `deserialize(readFileSync('actor.v8'))` from node:v8 and node:fs to outfitInstance. Use only locally generated files. This is a disposable Node cache. It includes a whole actor per fit and is too large to serve as a shipping WorldKit bank entry.

Skin-bound panels sample the hit triangle on the body or underlying layer. The bake combines its barycentric weights and panel clearance into bone-local contributions. Filled holes use the fitter's blended fallback. Explicit plates, rows, capes, skirts and weapons retain their own bindings. Hidden supporting faces can be discarded. Cloth gathers when local edges compress and flattens under stretch. Leather has lower, broader folds. Raised welts share the panel displacement. Set `seams: false` on a pattern to omit them. Articulated plates remain rigid and mail can follow the rig without textile folds. Loose drapes still use the skirt solver. Folds approximate fabric response without solving self-contact or layer collisions.

Run `node scripts/check-outfit.js` for steel, ranger and mage samples. The motion, terrain and druid studies use the new path. Legacy posed meshes and separately exported pieces retain their existing animation behaviour.

### Clearance in motion

Rebake older fits to include the shoulder contacts. Each shoulder plate stores up to ten samples of the surface underneath. As the arm rises, the plate translates to clear the moving sleeve or preceding plate, limited to 16 mm per plate. A stack can travel further. These samples approximate contact and cannot guarantee clearance across the entire mesh.

A fitted outer drape uses a second endpoint projection after edge contacts. The fitter measures forward knee ornament depth in the bind pose and adjusts the existing thigh and shin capsules. This applies to outfits with a free drape. The mage vestment has a free lower robe. Older single-piece robes still follow their authored rigs. The head-lab study filters high-contrast wool, felt and velvet dye separately from the height map. Source tiles are unchanged.

### Independent cloth panels

For moving garments use `player(baked.rig)`, call `step(dt)` with elapsed seconds and pass the full pose to the outfit instance. The pose contains reusable cloth and panel buffers. Copy them when recording snapshots. Separate players share the fitted pattern and thread constraints, each keeping its own current and previous particle positions. Rebuild existing cached outfits after changing a pattern. A static pose without panel data falls back to skeletal placement.

- The mage's lower robe uses the existing closed skirt grid with a waistband, leg and floor contact. Its embroidery shares the robe particles. Define a skirt in the chest item's wear settings and add a drape with panel and border textures to use this on another garment.
- Add `panel: 'sleeve'` to an arm pattern for independent left and right sheets. The low edge pins near the elbow. Increase flare towards the free cuff.
- The two capes use `hold: 'cape'`. Their upper rows follow the shoulder assembly.
- Equip `tabard_red` or `tabard_navy` in the tabard slot. Older saves with a neck-slot tabard migrate when equipped or fitted. One continuous grid runs from neckline to hem over the chest, under the belt. The upper rows take the supporting surface weights and gradually transition to the shared lower guide. Set `release` in trunk coordinates (default 0.015) to move the start of free motion. The neck and back slots remain available.
- For sleeves, blouses and capes set `pinTo` to the fraction of the grid held at the attachment edge, default 0.08. Allow enough rows beyond the pinned region for the fabric to bend.

The sheet solver advances in steps no larger than 1/120 s, with at most 100 ms of elapsed time per player step. It uses drag, gravity, wind, stretch, diagonal and bending constraints. Sleeve and cape travel is bounded around the fitted surface. Tabards also use leg segments. After the constraints, the player separates nearby particles across sheets and the lower robe, skipping local neighbours on each sheet. Melee tools use a grip-aligned capsule sampled at up to eight positions between frames. Rebuild outfits to capture weapon spans. This is approximate contact. Wide guards, off-axis blades and small details can still pass between particles. The cloth cannot push the weapon or redirect an action.

During locomotion, the footing controller eases out some gait twist during a cut. Torso response varies with equipped mass and lever length. The free arm counterbalances one-handed attacks and upright weapons pivot through the wrist mount. Set the player option `dynamics: false` to skip this controller.

Run `node scripts/check-cloth-contacts.js` for particle separation, weapon clearance and the loaded stride. Run `node scripts/check-panels.js` for focused checks. The local head-lab render driver takes `--panels` for the running trio.

### Casual separates

Select `blouse_ivory`, `blouse_emerald` or `blouse_navy` for the chest and `skirt_check`, `skirt_midnight` or `skirt_wine` for the legs. A skirt uses the free waistband grid. The separate `blouse` panel follows the rib cage and lets the hem move around the waist. The two grids use the same contact pass.

```js
const look = { build: 'average', socks: 'tights:tights_diamond' }
const loadout = { chest: 'blouse_emerald', legs: 'skirt_midnight', feet: 'shoes_stiletto' }
const baked = bakeOutfit(dress(look, loadout, fits))
```

Keep the fabric alpha and `underTexture` when exporting sheer hosiery. The study shader samples the underlying colour through the fabric, increasing coverage at grazing angles. The shoe last controls ankle height, pitch and stride length. Use `speedOf` for forward travel. The local head-lab driver takes `--casual` for one walk cycle or `--knight` for the plate fit study. Rebuild cached fits for this revision.

## How a piece comes to fit

A piece of armour is a pattern, not a mesh. It says where on a body it goes, as an angle round a limb and a height along it, and how far it stands off, how thick it is, how tightly it is drawn and what border it has.

1. **Measure.** Rays from inside the limb find the finished skin of this one wearer, with clothes and any armour that is on already.
2. **Lay.** The piece is laid over that, so it has the shape of the wearer, an outside, an inside and edges. Hollows are bridged, and a belt looks for the tightest ring, which on a big belly is below it.
3. **Hold.** Cloth, leather and mail take the bone weights of the skin under them. A plate is one helper bone that rides on the skin under its middle, so it moves but never bends. Shoulder plates follow where an arm points and not how it rolls.
4. **Rehearse.** The body goes through 15 hard poses. Where skin would come out through a plate, the plate gets more room.
5. **Clear.** Skin that can never be seen is left out.

What is put on later is fitted over what is on already, so items from different sets can be mixed.

![The same belt on six waists](belts.png)

## Slots

| Slot | Samples |
| --- | --- |
| tabard | Independent red or navy outer cloth |
| head, neck, shoulders, chest, wrists, hands, waist, legs, feet | 9 items in each of 8 sets: steel, black, ranger, mage, horde, levy, scrap and rust. Feet also take any of the shoes below |
| back | 2 capes |
| main, off | 62 new weapons and 6 shields, and those the kit has already |

Three of the sets are for people without money. The **levy** sew their own: a quilted cap, jack and breeches with patches, a neckerchief and a turnip on the belt. **Scrap** comes from the kitchen and the woodpile: a pot, barrel staves on ropes, roof shingles and rags. **Rust** was left on a battlefield: a kettle hat, half a breastplate and one shoulder, one arm and one leg of plate.

![Plain weapons and shields](arms.png)

![Ornate weapons, whole and close up](relics.png)

| Kind | Weapons |
| --- | --- |
| Blades | longsword, claymore, flamberge, sword_great, gladius, falchion, cutlass, khanda, khopesh, kukri, dirk, sai, knife_throwing |
| Heads | greataxe, axe_throwing, war_pick, maul, flail |
| Poles | poleaxe, partisan, javelin, lance |
| From the barn | club_nailed, billhook, war_scythe, spear_stake, flail_threshing |
| Bows | longbow, bow_short, bow_recurve |
| Aimed | musket, blunderbuss, rifle, pistol, revolver, crossbow, crossbow_hand |
| Spells | wand_crystal, staff_gnarled |
| Druid | staff_grove, staff_antler, mace_seed |
| Shaman | staff_totem, staff_spirits, mace_stone |
| Necromancer | staff_bone, staff_lich, mace_skull |
| Holy | staff_sun, staff_crozier, mace_dawn |
| Elements | sword_ember, sword_frost, sword_storm, sword_earth, sword_tide |
| Elven | sword_elven, dagger_elven, glaive_elven, staff_moon, mace_elven, bow_elven, shield_elven |
| Shields | shield_kite, shield_heater, shield_pavise, shield_lid, shield_board |

`equip(loadout, slot, item)` keeps to the rules of hands. A weapon for two hands empties the off hand, and something for the off hand puts a two handed weapon away. It says what was taken off, so that it can go back in a bag. `styleOf(loadout)` says how to stand and strike: one hand, two hands, dual, shield, bow or aiming.

```js
import { SETS, dress, equip, readyAt } from './scripts/lib/equipment.js'
import { posed } from './scripts/lib/rig.js'

const { loadout, freed } = equip({ ...SETS.steel, off: 'shield_kite' }, 'main', 'greataxe') // freed is ['shield_kite']
const who = dress({ species: 'dwarf', build: 'stocky' }, loadout, fits)
const triangles = posed(who.triangles, who.rig, readyAt(who, { move: 'stand' }))
```

`fits` is the size of each texture, from `src/textures/surfaces.json`. The rig of someone dressed has `plates`, so `posed`, `moodAt` and `player` take it like any other.

## Standing ready

`ready` is an action that lies under whatever else someone does: `player(rig, { ready })`, `me.ready(name)` or `moodAt(rig, { ready })`. A shield stays up while the sword swings, and after a blow the guard comes back by itself.

`aim` and `fire` need something that shoots. `scripts/lib/aim.js` puts the stock to the shoulder and then works out both arms, so a musket sits in the hands of a gnome and of a giant. It tips up and down to what `look` is at. The body does not turn by itself, so turn whoever aims.

`guard_dual`, `swing_left` and `stab_left` are for a weapon in each hand.

## Feet and shoes

![Bare feet and every kind of shoe](shoes.png)

A bare foot is one skin with the leg, from under the clothes to the ends of the toes, grown in `scripts/lib/foot.js` the way hands are. Toes and fingers have nails: `nails` is `nail_bare`, `nail_red` or `nail_dark`.

`feet` takes the name of a shoe, and what it is made of after a colon: `feet: 'pump'` or `feet: 'pump:satin_gold'`. A texture alone is the plain shoe, and a skin is a bare foot. As armour they are `shoes_pump` and so on.

| Kind | Shoes |
| --- | --- |
| Formal | oxford, brogue, loafer, monk_strap |
| Flat | ballet_flat, ballet_ribbon, slipper |
| Mary janes | mary_jane, and with _chunky, _block, _bow, _pearl, _flower, _double, _heel or _bar after it |
| Canvas | sneaker_low, sneaker_high, sneaker_slip, sneaker_platform |
| Heels | kitten_heel, pump, stiletto, block_heel, slingback, platform, mule, heel_sandal |
| Sandals | sandal, flip_flop, footbed, gladiator, wedge_sandal, espadrille, flatform |
| Boots | boot_chelsea, boot_laced, boot_ankle, boot_cowboy, boot_knee, boot_thigh, boot_platform, boot_riding, wellington |
| Peasant | turnshoe, clog, foot_wraps |

Shoes change how tall someone is. `stands(name)` gives `rise`, how much higher the ankle is, and everything above goes up with it in every move: 5 cm more than on bare feet in a pump, 7 in a wedge sandal and 8 in a platform. The ball of the foot stays down and the heel goes up, so the foot arches as a real one does. Foot and shoe are made flat and go through one bend, from `scripts/lib/last.js`, so one always lies in the other. `npm run check` sees that every shoe stands on the floor on a human, a goblin and a giant.

## The check

`scripts/fit.js` puts 7 sets on 26 bodies in 16 poses, most of which the fitting never sees. The black set has the shape of steel and is left out. It measures how much of the armour has skin or clothes coming out through it.

| Set | On average | Worst pose |
| --- | --- | --- |
| steel | 0.08% | 0.84%, orc crouching |
| scrap | 0.00% | 0.19%, alien running |
| rust | 0.17% | 2.65%, giant sitting |
| horde | 0.18% | 1.52%, giant sitting |
| ranger | 0.18% | 1.51%, giant sitting |
| levy | 0.20% | 1.58%, orc crouching |
| mage | 0.84% | 3.73%, gnome crouching |

Over all 2912 poses it is 0.24%, and 481 of them are over 0.5%. Scrap does well partly because ropes and rags are not measured. Most of that is the mage's short cape. `npm run check` tries 6 of those bodies and fails when a set fits worse than this.

## What it does not do yet

- The check is for skin and clothes through armour. It does not measure armour through other armour, an arm through a chest plate, or a weapon through anything.
- Short capes over the shoulders and the hems of armour skirts are the weakest, on big species above all. They follow bones and are not simulated. A skirt from `person` is, until something is fitted over it on the chest, waist or legs.
- Nothing reloads, and no shot, bolt or arrow flies. `muzzle` and `string` say where one would start.
- A spot in a place cannot wear a loadout yet. Places are lists of props, and armour is made for its wearer.
- Raised heels shorten the stride. The foot and shoe share a bend zone around the ball during push-off. Sole thickness, heel height and construction set the default flex limit. Set `flex` on a shoe pattern in degrees (0 to 60) to override it. These are animation limits, not measured material properties. Run `node scripts/check-separates.js` to check the bend, hosiery and simulated hems.
- The throwing knife and axe, the javelin and the spell weapons are held and swung, but there is no throw yet. The ornate staves and elemental swords cast nothing: their glow is only in the texture.
- Armour weighs nothing in `mass.js`, and stops no blow in `strength.js`.
- Dressing takes 1 to 3 seconds. That suits a change of gear, best done in a worker, and not every frame.
- A dressed person has about 45 to 70 thousand triangles, and an ornate weapon adds 4 to 19 thousand. A game with a crowd needs a lighter version.
