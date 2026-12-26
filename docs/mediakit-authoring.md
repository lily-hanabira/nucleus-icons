# MediaKit asset authoring

MediaKit Browser should find a chair someone can sit on, a lid that opens
or an instrument a character can play. A name and a picture alone cannot
answer those questions. Author the facts once so editors, games, native and
JavaScript apps and Bastion agents can all use them.

This is guidance for source assets. The planned Nucleus Library packs the
whole collection into one indexed file per build, with ranged reads and a
bounded working set. WorldKit and WorldKit Lite use the same catalogue, IDs,
metadata, dependencies and behaviours. Only compression changes. Author one
source for both. The packer owns offsets, indexes and encodings.

For a new rig, mount, garment or interactive surface, review the
[performance architecture proposal](worldkit-performance.md) before locking
the geometry. Test the approach, contact, release and interruption with
the actual rig. Its examples are design probes, not new kit fields.

## Before adding a concept

1. Find the closest working example in [the kit guide](../readme.md), the
   relevant source generator in `tools/kit/` and the shared helpers in
   `scripts/lib/`. Check [the kit exporter](../scripts/kit.js) for what
   actually reaches the manifest. Edit the source of truth for generated
   assets. Never hand-edit `dist/`.
2. Reuse the same action, unit, rig, connector, material or animation when
   the meaning matches. Use aliases for search vocabulary. A couch and a
   sofa should both match the same seating concept.
3. For a genuinely missing concept, agree on one shared definition with the
   authors working in that area. Record its stable name, meaning, units,
   defaults, constraints, compatible actor or target, owning helper and
   positive and negative examples. Add the common definition, validation,
   exporter support and fixture together before producing variants. If that
   work belongs to someone else, hand them the gap and the example.
4. Distinguish an intended use, an authored interaction point and a working
   runtime interaction. Record unsupported cases for follow-up. Only advertise
   a working capability when the required data and behaviour are present.

## What to preserve

| Area | Source facts to keep or derive |
| --- | --- |
| Discovery | Stable source key, kind, family, short distinguishing title and annotation, useful synonyms, context, variant parent, provenance and rights |
| Space and construction | Bounds, pivot, orientation, parts, edge profiles, seams, surface mappings, collision shapes, local anchors and attachment transforms |
| Physical properties | Mass, fixed state, friction, support limits, containment, material response and authored overrides |
| Motion | Rig family, bones, skin weights, limits, actions, compatible poses, timings, events, transitions and attachment points |
| Equipment | Port type and role, plug fit, bay requirements, internal links, power draw, switches, screens and state changes |
| Other media | Tile adjacency and repeat rules, companion maps, sprite pivots and frame durations, sound channels, gain, cues, authored loop boundaries and musical timing |

Use the kit's metres, Y up and +Z front for prop space. Keep existing
field-specific units and coordinate conventions. State the local frame for
each anchor. Preserve array order, precision, null, false, zero and absence.
A missing mass is unknown. A recorded zero is a value. Include source-only
behaviour dependencies in the handoff even if the manifest omits them.

### Existing meanings worth checking

- `kilos` is mass in kilograms. `grips` controls friction. Use the existing
  handling and reach helpers for hand contact and carrying.
- `sits` describes equipment fitting a bay. `holds` can describe a packaged
  component and its bay. Neither establishes that a person can sit down.
- `rig.seats` describes vehicle occupants. `rig.mounts` may describe cargo
  or instrument attachments. A saddle, a cargo mount and a seat are distinct.
  Check the rig family and supported action before deriving a capability.
- A guitar or piano rig can support a performance pose without producing
  audio. Index animated performance and sound production independently.

## Authoring interaction families

The following are design examples for shared helpers, not new accepted JSON
keys. Prefer one family definition with local anchors and overrides. Reuse
the existing rig actions where supported.

| Family | Asset-specific facts | Behaviour to check |
| --- | --- | --- |
| Chair or bench | Seat anchors, facing, approach, seat height, clearance and occupied slots | Sit down, remain aligned, stand up and release the slot |
| Sofa or bed | Seat and lying anchors, usable length, orientation, entry sides and overlapping slots | A lying pose reserves the seats it spans. Reject conflicts without moving the occupant |
| Door or cupboard | Hinge axis, pivot, handle, swing limits and clearance | Open and close from valid positions. Respect obstruction and lock state |
| Drawer | Local travel axis, maximum extension, handle and interior bounds | Contents follow the drawer and remain accessible when open |
| Guitar or piano | Performer alignment, hand targets, playable range, optional stool and timing | Validate reach and synchronisation with the shared performer |
| Vehicle or animal | Driver, passenger or saddle points, entry and exit, independent cargo slots | A free cargo point must never qualify as a rider seat |

Keep the definition separate from live state. The asset describes three
seats and which ones a lying pose occupies. The scene records who is sitting
there now. Search can find a three-seat sofa. The runtime decides whether a
particular character can lie down at this instant.

### Furniture handoff

- Match the physical scale of the whole set. A 50 cm seat spans two repeats
  of a 64 px fabric tile at 256 texels/m. A 5 cm rail uses one fifth of a
  repeat across its width. Keep grain direction, weave size and seams consistent
  across legs, cushions, backs and matching pieces. Check at room distance
  and close up with a humanoid for scale. Reserve 512–1024 for small printed
  or intricate details. Preserve fitted graphics and reuse shared tiles.
- Author each intended human use with the geometry. Specify stable local
  mount IDs, contact centres on the finished cushion or mattress in metres,
  facing, usable bounds, approach and exit clearance. Place one sitting mount
  per occupant, including each sofa place. Specify lying length, head end,
  entry side and which seats a reclining occupant spans. Check feet, arms,
  backrest, head and bedding through entry, use and exit.
- For hinged doors and lids, model shut. Use `scripts/lib/opening.js`
  and a named `rig.hinges` entry with local `at`, `axis` (pitch, yaw or
  roll) and signed `turn` in degrees. Bind the moving panel and handle to
  the same bone. Verify closed, halfway, fully open and closed again.
  Give sliding drawers a travel axis and stop distance in the handoff.
- Reuse the shared family contract where available. Where a mount or
  sliding behaviour lacks a reader, record measured anchors and limits
  beside the source in a handoff, flag the missing support and avoid new
  per-model runtime keys. Keep occupancy and current open state per instance.
  Only advertise capabilities that survive export and work in the player.

## Keep storage and memory proportional to use

- Share rigs, actions, material sets, palettes, connectors, sounds and common
  part recipes by stable reference. Represent variants as a base plus small
  overrides. Preserve a discoverable identity for each usable variant.
- Prefer editable procedural parts and shared animation rules to duplicate
  baked meshes or per-character frame sets. Keep required release exports
  until equivalent reconstruction is verified. Never discard source detail
  just to save bytes.
- Keep authored facts structured. Derive search fields from the authoritative
  definition at build time. Avoid repeated prose, copies of shared tables,
  base64 media and separately maintained capability flags that can drift.
- Make the catalogue sufficient for filtering and sorting. Keep numeric
  properties numeric, tags canonical and relations typed. A query for an
  input port of a given type must match both facts on the same port.
- Keep large recipes, previews, geometry, animation tracks and media
  independently addressable. Search should read index pages and short result
  records only. Selecting a model should not decode the entire collection.
- Preserve exact interaction data in both editions, including masks or cues
  used by gameplay. Keep assets declarative. Reference shared trusted runtime
  behaviours instead of embedding scripts in asset records.

## Visual treatment and source provenance

Describe the intended look separately from how the source was made.
Keep realism and low-poly presentation available at a range of resolutions.
A nearest-filtered low-poly humanoid can use a PBR source. A painted pixel
tile can carry height and roughness. Preserve the source type, colour space,
available map roles, normal convention, scale, attribution and rights at import.
Leave unverified fields unknown. Keep these notes in the import manifest
until the common exporter has fields for them.

Derive both humanoid treatments from the same rig and identity. For low-poly,
reduce the triangles aggressively by region and bake small nearest-filtered
textures. Protect expression loops, bent joints, garment seams, silhouettes
and contact anchors, then check them in motion. Keep the high-detail authoring
mesh intact. WorldKit and WorldKit Lite must expose the same choices.

## Physical texture scale

Aim for 256 texels per metre on repeating materials, including decorative
trim. A 64 px tile covers 25 cm. Use 512 to 1024 texels per metre for
small artwork, miniature components and electronics where detail matters.
A 64 px tile then covers 12.5 or 6.25 cm. Register repeatable families in
`scripts/lib/surface-policy.js`. Reuse the same source tile across sizes.

Keep purpose-designed faces, labels, cutouts, strips and atlas crops in
their authored layout. A fitted CPU lid can exceed 1024 texels per metre.
Check the assembled model in its rest pose. For a curved section, estimate
density with the square root of total texture area in pixels divided by
total surface area in square metres. Inspect stretching on each axis too.

## Motion while equipped

Use one `player` per actor. Start with `styleOf(loadout).ready` and select
actions from its strikes. While running, call `actor.play('swing_1h')` with
a sword, then `actor.jump()` for an overlapping leap. A shield can hold
`actor.play('block')` until `actor.stop()`. A greatsword uses `swing_2h`.
Calling `actor.look([1, 1.7, -4])` turns over the shoulder in actor-local
metres. Clear the target with `actor.look(null)`.

Advance with `actor.step(dt)` in seconds. The host integrates forward speed
and owns collision. The visual jump takes 0.84 seconds and keeps gait time.
For sampled poses supply `jumpSeconds` to `moodAt` independently of the gait
clock. See `scripts/worldkit-motion.js` for the live sequence and run
`node scripts/check-worldkit-scale.js` for focused checks.

### Terrain and carried weight

For a biped in a walking or running gait, `player` uses level ground by
default. Supply `terrain(x, z)` returning a finite height in world metres.
Pass the current root to `step` when the host already integrates motion.

```js
const actor = player(rig, {
  move: 'run', ready: 'guard_2h', terrain: heightAt,
  load: { mainKg: 2.6, offKg: 0, lever: 0.52 },
})
actor.play('swing_2h')
const pose = actor.step(1 / 60, { x, y, z, yaw })
```

Yaw is in degrees from +Z. Supply the same root used to place the rendered
actor. Set `reset: true` on teleport to release contacts. Without a root the
player integrates nominal speed along +Z from the origin. Use short steps
such as 1/60 s for contact and cloth. Each `stance.ground` entry contains a
local height offset, pitch, roll and a planted flag for the right then left
foot. `dynamics: false` gives the original gait for comparison. Stateless
`moodAt` does not track anchors or momentum.

The optional load replaces the dressed rig estimates. Give both masses in
kilograms and the main grip to centre of mass distance in metres. Prefer
authored `kilos` and `lever` values. Without these, the preview assumes 1.15 kg
at 0.32 m for one hand, 2.6 kg at 0.52 m for two hands and 2.2 kg for a
shield. These tune a damped pose response. Collision, traversal decisions
and abrupt drops remain the host's responsibility.

Run `node scripts/worldkit-terrain.js output.gif` with FFmpeg on PATH to
compare centre-height tracking on the left with terrain and load response
on the right. The optional second argument is the FFmpeg executable path.

### Independent anatomy

Pass `anatomy` on a look for `dress`, `person` or `skeleton`. Each field is
a signed offset from the selected build and frame. Zero preserves the
baseline. Values must be finite and between -1 and 1. Unknown names fail.

| Region | Controls |
| --- | --- |
| Frame | `shoulderBreadth`, `ribDepth`, `pelvisWidth` |
| Torso | `bustVolume`, `bustHeight`, `bustSpacing`, `waist`, `abdomen` |
| Hips | `seatProjection`, `lowerBody` for hip and upper thigh fullness |
| Arms | `shoulderCap`, `upperArm`, `elbow`, `forearm`, `wrist`, `handSize` |
| Legs | `thigh`, `knee`, `calf`, `ankle`, `footSize` |
| Distribution | `armFullness` and `legFullness` spread soft tissue over each pair of limbs |
| Head and stance | `neckThickness`, `faceFullness`, `spineCurve`, `posture` for forward lean |

```js
const look = {
  face: 'feminine', heightCm: 178, bodyKg: 75,
  anatomy: { shoulderBreadth: 0.5, calf: 0.25, posture: -0.3 },
}
```

Set `bodyKg` to hold body mass constant in the rig and force model.
The underlying build weight is a shape parameter. Individual controls
do not solve for tissue density or redistribute mass automatically.
Rebuild fitted gear after changing a look. Use
`node scripts/anatomy-study.js figures.png` for a matched front, side and
rear comparison. The five example presets adjust the underlying build
to keep the clothed envelopes close in volume. This approximate check
integrates the front and back depths on a 3 mm grid.

### Skull profiles and clay studies

The shared head builder interpolates cross sections through the chin,
mandible, dental arch, maxilla, eye sockets, cheek arches and forehead.
Muscle and fat contours, cartilage, lips and eyelids shape that surface
before skinning. The landmarks are authored in local millimetres. They
are stylised and add no separate anatomy meshes to a character.

Use `portraitHead({ species: 'elf', face: 'feminine' })` for a standalone
head with species defaults. In a face object, `facialWidth` and
`facialLength` are signed offsets, `boneMass` controls bony prominence
and `jawAdvance` is a local millimetre parameter. Start around zero and
check the eye and lip seams at full and coarse detail. The orc uses 26
and the ogre 36 for jaw advance before the profile blends into the cheeks.
These are shape parameters, not measured tooth offsets.

Use signed offsets around zero for `vault` (upper skull breadth),
`occiput` (rear projection), `forehead` (forward slope), `cheekHeight`,
`jawHeight` (angle below the ear) and `chinWidth`. Start within ±1.
Keep the identity fixed and blend the channels in `features()` for expression.
A smile lifts the cheek and lower lid. A positive `skew` lifts the left
mouth corner and the opposite brow. Use small values for dialogue.

Run `node scripts/clay-study.js heads.png` for six adult heads.
Append `--kin` for elf, orc and ogre. Append `--expressions` to see
rest, smile, laugh, concern, anger, surprise and smirk on either group.
The neutral study removes hair, pigment, tusks and other accessories.
Use `node scripts/face-study.js fitted.png --kin` for textured bodies.

#### Expression controls and low resolution skin

Build the neutral mesh once and use `posed` to animate it. Rebuilding
individual expressions can change the triangle count when collapsed
triangles at a closed seam become visible. Do not pair those triangle
lists by index. The head rig exposes the following additional channels.

- `puff` runs from −1 for hollow cheeks to +1 for inflated cheeks.
  The two buccal controls sit below the cheek controls used for smiles.
- `jawSide` runs from −1 to +1. It moves the jaw toward the character's
  right or left as the mouth opens. The lip corners follow partially.
- `snarl` lifts the upper lip and both nasal wings from 0 to 1.
- `purse` brings the corners inward and lips forward from 0 to 1.
  Combine it with negative `wide` for rounded speech.

Use `node scripts/face-study.js motion.png --movement` for the neutral,
puffed, hollow, rounded, lateral, snarling and smiling examples.
Use `--skin` for one head under the same light in three skin tones.
The existing 64×64 complexion and contour layers carry broad pigment
variation, uneven marks and regional roughness. Keep pores below the
texel scale out of the colour map. Check for repeating palette patterns
and overly vivid lip colours on darker skin.

#### Human eye and mouth loops

The human skin uses six nested contours around each eye and the mouth.
Full detail uses 32 vertices per eye contour and 40 per lip contour.
Coarse detail uses four contours with 16 and 20 vertices respectively.
The first contour supplies the eyelid or lip margin. The third outer
lip level carries the labret. Keep corner points shared, the seam
aligned and mark layers on the same sampling scheme. The outer border
connects to the facial grid in angular order. Check winding in both
the neutral and smiling poses with `node scripts/check-face-loops.js`.
These checks cover the three portrait presets. Review custom proportions
visually, especially wide lips, large eyes and strong facial motion.

#### Human corrective shapes

Use `node scripts/clay-study.js profiles.png --profiles` to check the
human jaw at rest and open. Keep the eye pivots in `features` aligned
with the sculpts. Preserve `humanProfile` on the rig and skull.

The procedural human grid assigns a sparse corrective code to affected
corners. The high byte selects the driver and the other three bytes are
signed local XYZ offsets in tenths of a millimetre. Zero means no offset.
The current drivers cover left and right smile folds, jaw opening, lid
compression, nostril curl and lip pursing. Neutral has zero displacement.
Only one driver is stored per affected corner. The coarse mesh omits
the upper lid fold. The runtime rotates and scales displacements with the
head after skinning. The normals still follow the underlying bones.
Keep these codes with the geometry in future bank encoders, including
the lip tint, mark layers and stud anchors. Rebuilding the grid from the
recipe also regenerates them. No source scan or target mesh is required.
Run `node scripts/check-face-correctives.js` after changing those weights.

#### Facial accessories

Run `node scripts/clay-study.js fittings.png --fittings` to inspect
the frame without lenses, plus a nostril stud and a labret during a laugh.

- Use `marks` with an existing mark texture suffix for facial ink.
  Author the alpha mask in the shared frontal view so it follows skin
  weights. Check the lid and mouth seams. Keep ink out of the oral cavity.
- Use `worn: 'glasses_round'`, `'glasses_square'` or `'sunglasses'`.
  The rigid frame uses sampled bridge, brow and temple clearance.
  Check side views for ear contact, especially on nonhuman profiles.
- Use `studs: ['nostril_l', 'labret']` on a head. Left and right are
  anatomical. `nostril_r` selects the other side. The gold beads take
  weights from a shared mesh row at both detail levels. A missing nose
  omits nasal studs. Future rings need an oriented local attachment.
- For a future necklace, fit a curve around the actual neck radius and
  clavicles in bind pose. Weight the front to the chest and blend the
  sides toward the neck. Hang the pendant from the chain with a separate
  pivot. Check jaw opening, head turns and armour clearance before
  publishing. Necklace fitting and pendant dynamics remain proposed.

### Facial depth and expression

Use a face object such as `face: { like: 'feminine', midface: 0.3, orbitalRim: 0.25, mouthDepth: -0.15 }`.
Start within -1 to 1. These offsets adjust cheek projection beside the
nose, the bony surround of the eyes and the support beneath the lips.
The existing chin, jaw, cheek and brow controls still apply. Keep the
eyeballs registered with their lids. The smile and skew channels drive
the two cheeks and lift the lower lids without new input channels.

Compare `node scripts/face-study.js portraits.png` with
`node scripts/face-study.js expressions.png --expressions`. Inspect the
profile and three-quarter views alongside the front. Check eye closure,
speech, mouth corners and the transition from lower eyelid to cheek.
The coefficients are artistic choices informed by [3D facial shape variation](https://pmc.ncbi.nlm.nih.gov/articles/PMC13031976/)
and [smile displacement](https://pubmed.ncbi.nlm.nih.gov/36171175/).

### Life stages and reach

For a human look, use `lifeStage` with `child`, `adolescent`, `adult` or
`older`. Omit it to preserve the original build. These are artistic rig
presets for proportions, face and posture. Height is independently
selectable. The older `species: 'child'` preset remains separate.

```js
const look = {
  lifeStage: 'adult', heightCm: 178,
  anatomy: { armLength: 0.35, legLength: -0.25 },
}
```

At the limits of the signed controls, `armLength` varies the upper arm
and forearm together by 7% and `legLength` varies thigh and shin by 5%.
With a specified height the torso compensates for leg length. Without it
the change affects stature. Hand size, foot size and head size remain
independent. Check reach and ground contact after changing a preset.

Use `node scripts/anatomy-study.js stages.png --stages` for illustrative
heights or `node scripts/anatomy-study.js lengths.png --lengths` for a
fixed-height comparison. The latter shows shorter arms, shorter legs,
reference, longer legs and longer arms. These are stylised proportions
with no medical or age-specific mass calibration.

### Limb proportions

Start with independent `build.weight` and `build.muscle` values. Leave
`anatomy.fitness` at zero when controlling those inputs directly. Vary
`shoulderCap` for the deltoid contour and `shoulderBreadth` for joint spacing.
Use regional fullness for broad changes and the local muscle controls for
peaks. Wrist and ankle thickness are separate from overall hand and foot size.
Hand and foot size affect the rig, so check grip alignment and shoe contact.
A fixed height causes a small overall rescaling when foot size changes.

Run `node scripts/anatomy-study.js limbs.png --limbs` for the reference,
arms and hands, legs and feet, fuller limbs and slender limbs. These
fixtures lock mass to 75 kg to isolate the sculpt. They permit volume to
vary and check widths at the arm, forearm, knee and calf. Check side
views as well, especially exposed knees and the sweep behind the shin.

### Shoulder, knee, hand and foot detail

Use `clavicle` for the collarbone relief and `shoulderCap` for deltoid
volume. `kneeDefinition` adjusts the front and sides of the continuous knee section. Keep `knee` for joint width.

Set `palmBreadth`, `fingerLength`, `fingerThickness` and `knuckles`
independently of overall hand size. For humans, the signed body `frame`
supplies continuous defaults for palm breadth, finger thickness, knuckle
relief, `nailWidth`, `nailLength` and `handTexture`. Each explicit anatomy
value in [−1, 1] overrides its own default. Set zero for the neutral hand
value at any frame. The coefficients are artistic choices. Other species
can use the same explicit anatomy values without inheriting human defaults.

For example, `{ frame: 0.8, anatomy: { fingerThickness: 0, nailLength: 0.6,
handTexture: -0.5 } }` keeps the wider default palm with neutral finger
radii, a longer nail plate and finer bare skin grain. The shared model
uses the skin tile scale. The private Winter shader also blends two
scan charts and adjusts crease contrast and nail gloss. Gloves keep their
own material and hide the nails. Nail controls leave toe plates alone.

Pass the resolved `rig.anatomy` to grip and fingertip helpers. Changing
finger thickness alters contact angles and grip caching. Nail appearance
does not. The wider spread during skin extraction is a bind pose only.
Use `node --test scripts/lib/hand-profile.test.js` for the focused checks.

The barefoot controls are `archHeight`, `heelBreadth`, `toeLength` and
`toeTaper`. Positive taper favours the big toe and negative taper favours
the second toe. Fitted shoes and hosiery retain their existing profiles.

Run `node scripts/anatomy-study.js sculpt.png --limbs --details` to open
the hands and save close-ups from the same posed mesh. Hands show figures
1, 2 and 5, feet show 1, 3 and 5, and joints show 1, 2, 3 and 5.

### Body composition and silhouette checks

Use `build: { weight: 0.85, muscle: 0.72 }` for a fuller, muscular adult.
Weight here controls soft tissue. Muscle changes the shoulder cap, upper arm,
thigh and calf contours. For a single art control, `anatomy.fitness` adds
0.72 times its value to muscle and subtracts 0.48 times its value from weight,
clamped to the supported build ranges. Zero preserves the selected build.
Use separate controls when these traits vary independently. This blend
does not measure fitness or set physical mass. Use `bodyKg` to specify mass.

Compare `node scripts/anatomy-study.js builds.png --composition` with the
fixed mass study. Check clothed sections across the waist, hip, hem and
upper thigh as well as the profile. Keep pelvic width, seat projection and
leg thickness independent. A local jump at a garment seam can be invisible
in the aggregate volume. The checks are fixture tolerances, not population
limits. See [Size Korea lower body scans](https://kftrj.org/_PR/view/?aidx=42667&bidx=3868),
[Shape Up! regional composition](https://pubmed.ncbi.nlm.nih.gov/34915272/)
and [facial tissue depth](https://pubmed.ncbi.nlm.nih.gov/26778588/).
The sculpt is procedural and the coefficients are artist choices.

### Height, load and balance

Pass `heightCm` to `person`, `skeleton` or the look in `dress` for a target
barefoot stature. The reference mesh is upright, without hair or headgear.
Unspecified height keeps the existing proportions. The adult human width
adjustment approximates the population relationship between stature and
mass described in [Scaling of adult human bone and skeletal muscle mass to height in the US population](https://pubmed.ncbi.nlm.nih.gov/31087593/).
WorldKit build names are art presets. Their mass coefficients are estimates.
A character with known body mass can supply `bodyKg` to `dress`.

For adult proportions, `frame` optionally sets the body independently of
the face. Values from -1 to 1 interpolate from a wider pelvis and narrower
shoulders to a wider shoulder girdle. Omit it to use the face preset.
`build` also influences limb fullness, waist, back and seat. Check front
and profile with `node scripts/sculpt-study.js figures.png`. Pass build
names after the filename for the feminine series. Inspect a walking pose
with fitted gear before relying on a new contour for equipment clearance.

Armour takes `kilos` for the whole occupied slot, including both sides of
paired boots or gloves. Without a value, `armourKilos` estimates mass from
slot and material family. `massProperties(rig, stance)` in `force.js` returns
body, armour, main and off-hand mass, total `kg` and the weighted local
`centre` in metres. The off-hand estimate assumes a shield near the left
palm. Clothing underneath is included in the body estimate. Pass bare
body mass as `kilos` to `footing`. Reserve `carrying` for additional loads
beyond the equipped rig.

Run `node scripts/worldkit-balance.js height figures` with FFmpeg on PATH
for the four 178 cm presets, or replace `height` with `scale` or `push`.
The output prefix receives a 20 fps GIF and 100 Hz CSV. Height also writes
a front and profile PNG. Run `node scripts/check-worldkit-balance.js` for
the focused mesh and force checks.

`scaleTrial` prescribes the step transfer and uses `leapOf` for the vertical
trajectory and reaction. Read apparent kg as plate newtons divided by 9.81.
`pushTrial` compares a sagittal capture point with available heel placement
after a backward impulse. It selects a step or a fall and blends the pose.
Its newtons column records the applied push. The floor stripe marks the
rear limit of usable footholds. This experiment omits sideways forces,
sliding, injury and impact contacts after a fall.

## Handoff for each new family

Supply one representative ID, its shared definitions, local differences and
expected search results. Include a near miss, such as a rack component that
must not appear in a human seating search. Compare source and emitted fields,
including nested arrays and referenced tables. Check one successful action
and one blocked action where supported. Report what was actually checked,
any missing runtime or exporter support and unusually large duplicate data.
Do not claim a capability from a thumbnail, filename or tag alone.

## Custom humanoid retargeting

Use a human look with `retarget: {preset: 'standard'}` or `{preset: 'conservative', knee: 120, footSpeed: 250}`. The configurable person exposes the resolved `rig.retarget` record. Existing biped recipes receive defaults at manifest export. The source helper is [retarget.js](../scripts/lib/retarget.js). Run `node scripts/lib/retarget.test.js` for dimension, option and legacy recipe fixtures.

Version 1 uses the existing bind joint names. Parents and supported controls describe full and lower-body fits. Contact points and sphere centres are in metres relative to the named joint in the upright bind orientation (+Y up, +Z forward). Shoe and body measurements determine dimensions. Flexion and swing are positive magnitudes in degrees. Plantar and dorsal limits select the positive and negative ankle X bounds. Twist and roll bound Y and Z in the same rotation-vector ellipsoid. Foot speed is a soft angular limit in degrees per second. Stance clearance and reach use metres, and stance speed uses metres per second. These are animation defaults. Unknown presets, unknown keys and negative or nonfinite limits are invalid. For example, `{retarget:{knee:-10}}` is rejected.

Capture fits against the profile and bakes keys. Other players must explicitly consume the record to enforce limits. Exporting metadata alone does not constrain a running animation.
