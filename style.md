# Nucleus Icons style guide

This document defines how every icon in the set is drawn. The build enforces the
mechanical rules. The rest is judgement, and this guide is the reference for it.

## Philosophy

The set sits between two eras. It borrows the discipline of Windows 98: hard
pixels, one pixel outlines, flat fills and readable silhouettes at 16 pixels.
It borrows the mood of the Frutiger Aero years: sky blues, soft greens, clean
white surfaces and friendly rounded forms. It takes nothing from Windows XP
specifically and nothing from Vista's gloss. No glass, no lens flares, no soft
drop shadows, no gradients.

Call it 256 colour flat Frutiger. If a shape could not be drawn with a pencil
on graph paper in a fixed palette, it does not belong here.

## Canvas and sizes

Every icon exists in two hand drawn variants, and a few brand marks add a
third at 64. The 64 page of the atlas holds only the icons that have one.

| Variant | Canvas | Safe area | Outline | Purpose |
| ------- | ------ | --------- | ------- | ------- |
| 16 | 16 x 16 | 1 px margin, 14 x 14 usable | 1 px | Lists, trees, menus, status bars |
| 32 | 32 x 32 | 2 px margin, 28 x 28 usable | 1 px | Desktop, launchers, dialogs, headers |
| 64 | 64 x 64 | 2 px margin, 60 x 60 usable | 1 px | Brand marks and launcher tiles only, optional |

The 32 variant is never the 16 variant scaled up. Redraw it with more interior
detail and the same silhouette. The 16 variant is never the 32 variant shrunk.
Simplify it until every feature is at least one full pixel.

Icons may touch the margin when the silhouette needs it, for example a window
frame, but should not touch the canvas edge.

## Pixel rules

- Every coordinate is an integer. Every shape is a union of whole pixels.
- The root element carries `shape-rendering="crispEdges"`.
- Outlines are exactly one pixel wide and use `ink` (#1e2430), never pure black.
  Drawn icons use coloured outlines, see below.
- Curves are stepped by hand. Circles use symmetric row spans. Diagonals step
  one pixel per row or per column, never fractional.
- Hollow shapes such as rings carry `fill-rule="evenodd"` with the hole as a second subpath.
- No strokes. Draw outlines as filled shapes so they rasterise identically
  everywhere.
- No gradients, filters, opacity, masks, text or embedded images.
- Fills use only colours from `src/palette.json`, written as six digit lowercase
  hex. The build rejects anything else.
- Anti aliasing is not part of the design. The build thresholds alpha at 50
  percent and snaps colours to the palette, so any soft edge becomes a hard one.
  Draw hard edges on purpose rather than leaving it to the rasteriser.

## Light and shading

Light comes from the top left. Every filled surface carries a bevel just inside
its outline, which is what gives the set its depth. Drawn icons are the exception:

1. Base fill for the surface.
2. Highlight along the top and left edges, one step lighter on the same ramp.
3. Shade along the bottom and right edges, one step darker on the same ramp.

The bevel is exactly one pixel wide at both sizes, so a 32 icon reads as a
more detailed drawing rather than a scaled up 16. The bevel follows curves: on a circle the
highlight hugs the upper left arc and the shade the lower right arc. Where the
two meet, the top row stays light and the bottom row stays dark, exactly as a
Windows 98 button does.

Details drawn on top of a surface, such as eyes, text lines or a check mark,
sit flat and do not get their own bevel. A freestanding ink glyph with no
surface of its own, such as a toolbar letter or arrow, carries a one pixel
gray-6 halo so it stays readable on dark backgrounds. The ui domain is the one exception: its glyphs are pure ink stencils with no
outline, bevel or halo, because the host draws them onto its own control
faces. That is the full shading vocabulary.
No bevels wider than this, no inner glows, no specular dots except a single
white pixel on glass or eyes.

## Drawn icons

Icons in `tools/drawn.txt` are placed pixel by pixel and follow a lighter version
of these rules. New icons and redraws should prefer it.

- The outline is the darkest useful step of the surface's own ramp, for example
  dark green around green. `ink` is kept for black objects and stencils.
- There is no automatic bevel. Shading follows the form: a ball gets a crescent,
  a page stays flat.
- The 16 variant is drawn first and shows one idea.

## Palette

The palette lives in `src/palette.json` and is the single source of truth.
It is organised as ramps. Pick a ramp for a surface and stay inside it.

| Ramp | Use |
| ---- | --- |
| ink, gray 1 to 6, white | Outlines, metal, paper, neutral surfaces |
| blue 1 to 6 | Primary brand surfaces, water, sky, information |
| teal 1 to 4 | Secondary accents, networking, data flow |
| green 1 to 4 | Success, online, nature, terminal text |
| amber 1 to 4 | Warnings, pending, lights |
| red 1 to 4 | Errors, danger, stop, recording |
| purple 1 to 4 | Storage, databases, memory |
| tan 1 to 5 | Folders, paper stock, wood, cardboard |
| pink 1 to 3 | Cherry blossom, the Bloom apps, soft accents |

New colours are added to the palette only when a ramp genuinely cannot express
a surface. Atlas index 0 is reserved for transparency, so the palette holds at
most 255 colours.

## Motion

Animations live in `src/motion/<name>/` as numbered frame SVGs of one size
with a `meta.json` giving the frame rate. Frames follow every pixel rule above
and loop seamlessly. Motion is reserved for a few boot and loading pieces,
and only what moves changes between frames: outlines, facets and bevels stay
fixed so the dither reads as shading rather than noise.

## Wallpapers

Desktop tiles live in `src/wallpapers/<name>.svg` at 64 x 64 or 128 x 128. They
follow the pixel and palette rules above with these differences:

- A tile repeats on both axes with no seam, so anything crossing one edge
  continues on the opposite one. Every pixel is opaque.
- Icons come first. Keep a surface to neighbouring steps of one ramp and save
  white and accents for small details.
- Ordered dither on a 4 x 4 cell may blend neighbouring steps. It stands in for
  the gradients that the palette does not have.
- Judge a tile repeated across a desktop, not alone. A lone bright or empty spot
  turns into a grid of them.

## Scenes

Scenes live in `src/scenes/<name>/` as indexed PNG layer sheets with a
`scene.json`. They are PNG rather than SVG because a dithered 512 x 512 layer
has no useful vector form.

- The middle 427 x 240 is on screen at every common size. The subject, the
  horizon and the paths of the sun and moon stay inside it. The rest is bleed.
- One drawing serves every phase. Only the colour ramps change between dawn,
  day, dusk and night, so nothing moves while the light fades.
- Motion is slight: a drift of a pixel a second, a glint, a flag.

## Textures

Textures live in `src/textures/<group>/<name>.png` at 64 x 64, named in lowercase
snake case with `_2` and so on for a second take on the same material.

- They repeat on both axes, apart from those with a `fit` in `surfaces.json`. A
  `strip` repeats sideways and a `face` is one whole side of a thing.
- A `globe` is 256 x 128 and wraps once round a ball. Work it out from directions on the
  ball rather than from x and y, so that it has no seam and nothing pinches at the poles.
- Every pixel is opaque, and those that can be seen through have an `_alpha` map.
- No outlines in `ink` unless the material has real gaps, such as mortar.
- Keep features small and even. One bold mark becomes a grid when repeated.

Each texture has a `_height`, `_roughness` and `_emissive` map of the same size,
and an entry in `src/textures/surfaces.json`.

- Height follows the shape of the material, not its brightness. Use the full
  range from black to white, and set how deep that is with `depth`.
- Height and roughness are smooth greys without dithering.
- Emissive is black or a palette colour, and only for things that give off light.
- Alpha has 16 steps. Frames, leading and grime are more solid than the glass.

- A part made of metal and something else has a `_metalness` map. Iron, steel and
  gold stay rough enough to catch a lamp.

## Packaging

- A tin label is 96 x 32 and goes right round: the name and picture in the middle 48, the
  small print at both ends where it meets. Keep names to the middle 40, as the rest curves away.
- A carton is one 64 x 64 sheet with the front on the left 48 and the side on the right 16.
- Jars and bottles wear the same 96 x 32 strip as tins. One strip fits every size of bottle,
  as the height of a label follows from the way round: a third of it. For the square bottle
  keep the name within the middle 26.
- A can is 96 x 64 all round. The 330 ml shows rows 7 to 55 only, so keep the name and
  picture inside those.
- A crisp packet is 96 x 64, front on the left and back on the right, with 4 rows at the top
  and bottom for the seams.
- Imports are labelled in their own language. Draw other scripts as stamps, and look the word up.
- The name comes first, then one picture of what is inside. Plain names, no real brands.
- Pixels stay square on the shelf, so size the box to fit its label.

## Brands

Two makers exist only here. Use them where a label wants a maker, and never a real one.

- **Vorp** makes sweets and snacks: Buzz Original, Buzz White (zero sugar, same great taste),
  Feros, and Vorps in 32 flavours. Loud, outlined, slanted lettering, and a purple tab with
  the name in pale amber. Each flavour of Vorps is one 8 x 8 cell of `vorps_flavours`.
- **MelFood** makes dinner: pizzas, ready meals, dry goods, spices and juice. A green tab with
  the name in white, plain names, and a picture of the food itself.
- Window stickers are 96 x 96 and cut to shape. Billboards are 128 x 256: the name in the
  top quarter, the product in the middle, and one line at the foot.

## Skies

- A sky is a cube map, 256 a side and 512 for stars. Never a picture on a ball.
- Weather is lit from its sun or moon, which stands toward +x. Clouds are brighter on that
  side and darker where they are thick, and everything fades into haze at the horizon.
- Gas and stars are separate, so each can be as strong as the scene needs.
- Most of a sky in space is dark. Gather the gas in places, cut it with dust, and let it change colour.
- Dither the whole way from each colour to the next, as the renderer smooths it into shades.
- A star is one pixel. Only a handful in a sky are larger.

## Props and places

Props live in `src/props.json` and places in `src/places.json`, written by
`tools/props.mjs` and `tools/places.mjs`.

- Real sizes in metres. A chair seat is at 0.45 and a door is 2.1 tall.
- Let the texture carry the detail. A dozen shapes is enough for most things.
- A prop stands on the ground at its origin and faces +z.
- What has a screen lists it in `screens`. Its texture is only the demo, and others must be able to put
  a picture in its place, so nothing else is painted on that face.
- Expensive things are plain: one colour, round corners, and no grain or wear.
- Grain follows the length of a timber, and folds hang down.
- Places light themselves with lamps where one can see a lamp.
- Ships and stations are hulls with greebles, lights and wear on them. Give them a clear
  outline first, and windows small enough to show how large they are.
- Worlds are layers: surface, ice, lights, clouds, air and rings. Never paint clouds on land.
- Vehicles share their axles. Draw a new body over them, hang doors and boots on hinges, and
  give it seats, mounts and lamps by the names the others use.
- A driver can reach the wheel and a head clears the roof. Try every seat with a person in it.
- A panel of a car has a back and an edge, and shares its corners with the ones beside it.
  Open every door and look in before it is done.
- A building is never a box with a picture of windows on it, unless it is far down the street.
  Cut holes, set frames back in them, and put a room behind the glass.
- Buildings have a back as well: a yard, bins, pipes, a fire escape and a door nobody looks at.
- Never paint light or shadow into a texture. Windows are dark glass that glows when somebody
  is in, and every lamp says what hours it keeps. Look at a new place at noon and at midnight.
- No two shops are alike. Change the width, the front, the kind of door and what the floor and
  walls are made of, before changing what is sold.
- No wall inside is left bare. Give it a dado, a colour for the back wall, pictures, prices and
  the shop's own posters. Show a door to the staff room with something behind it.
- A shop has what it needs to sell things: a till, a card reader, baskets by the door, bags with
  its name on them, and somebody carrying one.
- Large rooms need rugs, plants and people near the windows as well, or they feel deserted.
- A poster of a person is a photograph of one of ours, with light from the side, a backdrop and
  the lettering partly behind them. Never a flat shape in one colour.
- Shops are stocked from the same packs a person can pick up, never from a painted shelf.
- Every place shows signs of life: someone busy, an animal, something half finished.

## People and faces

- A head is one skin with its neck. Nothing is pushed into a skull from below.
- Eyes are balls in sockets, lids close over them, lashes and brows are hairs, nostrils go in,
  and a mouth opens on teeth and a tongue. Never paint what has to move.
- Look at a face from the front, the side, behind and below, with a hat on, in the middle of
  a blink and in the middle of a word.
- Lips and chin stand nearly under the brow. The mouth is a third of the way from the chin to
  the eyes, and the jaw is about four fifths as wide as the cheekbones.
- A neck leans forward and widens into the shoulders. A neckline goes round it, low in front.
- Hair grows out of the skin. A lock starts on the scalp and only then lifts off.
- Another species has another skull, not a human one in another colour.
- Marks are layers in the `feature` and `haircut` groups, never one picture of a face.
  The middle is at x 32, the eyes at y 24, the end of the nose at y 40 and the mouth
  at y 50. Beards and masks reach from ear to ear, with the mouth at y 46.
- Bones belong to the shape. Noses, cheeks, jaws and brows are bumps, and the layers
  only colour them.
- A layer holds one feature and leaves the rest clear, so any two can be combined.
- Skin has no features of its own. New tones go in `skin` and need no other change.
- Beards, brows and haircuts give a shape only. Their colour comes from `hair`.
- Hair is combed in locks that start at a parting, a hairline or a tie, and taper.
- Clothes are sewn as one skin. A sleeve is never a tube pushed into a shirt.
- Garments wrap the whole body with the front at x 32 and the side seams at 16 and 48.
- Every move and action works for every species and build. Say where hands and feet
  go in lengths of the limb, never in metres.
- Movement eases in and out. Nothing may jump from one frame to the next.
- A hand is one skin that bends at its joints. Never build fingers out of separate pieces.
- Nothing floats. What is worn touches the body or hangs from a strap, and what is held has fingers round it
  and the thumb on the other side.
- Armour is cut to whoever wears it. A belt, a plate or a strap has an inside, an edge and a thickness, and is never a texture on
  the skin. Put a new piece on somebody thin, somebody obese, a gnome and a giant, and run `node scripts/fit.js`.
- Metal does not bend. A plate is held by one bone, and joints are covered by more plates or by mail.
- A foot is one skin with the leg, toes and all. Where two skins must meet, they do so under cloth or at the same slope, never where
  one sticks into the other.
- A shoe is one moulded skin on a sole, with a left and a right. Never a box with a shape on it.
- Skirts hang. Nothing that swings free is painted on or tied to a leg, and no knee comes through.
- A shoe or patch never carries the mark of a real maker.
- What is solid stops what hits it, and the arm behind it. No tool, basket or hand goes through anything.
- Joints keep to what joints can do. Move the body before bending a wrist further.
- Offer a range of faces, builds, skin tones, ages and hair textures wherever people appear.
- Meat, bone and skulls are fine. Keep them storybook, without wounds or cruelty.
- A book shows what it is from its spine. Titles, authors and publishers are made up, and no cover copies a real one.
- A shelf is filled with real books by `shelve`. Never paint spines on a board.
- Furniture belongs to a range and comes in each of its finishes. Add a piece to all ranges, and name no real maker.
- A bed is a frame and a mattress. Covers and pillows are bedding in its slots, each in a state, never part of the bed.
- Worked wood has `bevel` on its boxes, and what can be lived in or left comes sound, worn and broken from one
  recipe: mark what can come loose and let `aged` in `tools/kit/village.mjs` do the rest.

## Animals

- An animal is one skin. Nothing that bends may be a separate piece pushed into the body.
- Look at photographs, skeletons and Muybridge's plates before choosing proportions.
- Elbows point back and knees forward. The wrist folds as a forefoot leaves the ground,
  and the hock points back.
- Forelegs stand under the shoulder, and the chest reaches only a little past them.
- A walk puts the feet down one at a time, hind then fore on one side and then the
  other. A trot moves opposite corners together.
- Eyes sit in sockets, behind an upper and a lower lid. Never set an eye on the surface.
- Coats and markings are separate, so one animal comes in many colours.

## Sprites

Sprites live in `src/sprites/<group>/<name>.png`, 64 x 64 a frame, with an entry in
the `sprites.json` of their group.

- Palette colours with alpha in 16 steps. Softness comes from alpha, never from
  colours outside the palette.
- Anything that gives light is drawn to be added, so dark pixels do nothing.
- Nothing touches the side of its frame unless it repeats or is a hard cutout.
- Loops close without a jump, and one shots have no empty frames.
- Solid things are lit from the top left, like the textures and icons.

## Domains

Icons are grouped by domain. A domain is a folder under `src/icons`. Current
domains:

| Domain | Covers |
| ------ | ------ |
| system | Shell objects: folders, pages, archives, scripts, executable, terminal, briefcase, the Bastion tower |
| agents | Agent head and task clipboard |
| network | Globe, link, connected and disconnected |
| storage | Drive, database, network mount, symlink, read only, usb |
| status | State glyphs: ok, warning, error, info, unknown, loading, page error, speech bubbles, light bulbs |
| devices | Hardware: cpu, display, disk, ports, cards, mouse, power, optical, laptops and desktops with OS badges, a range of computers, consoles and headsets |
| control | Control panel applets: globe, security, graphics, agent, playback and find, plus system settings such as language, regional, sound, themes, fonts, displays, associations, performance, profiler and memory |
| actions | Commands: save, delete, properties, cut, copy, paste, undo, redo, next, previous, refresh, stop, go |
| components | Building blocks for storage, services, 3D, scripting, display, security, input and legacy compatibility |
| mail | Envelopes: closed, open, send, reply, delete, attachment, urgent |
| apps | Bundled applications: monitors, editors, viewers, colour picker, theme, debugger, compiler, web, Nucleus tile, the Bloom suite |
| labels | Numbered and lettered boxes for ordering and keyed lists |
| audio | Speakers and volume states, mixer, headphones, subwoofer, surround, config, asio |
| editor | Toolbar glyphs: text formatting, alignment, lists, charts, tables, document actions, drawing tools |
| traffic | Round indicator lights in six colours |
| emoji | Faces, hearts, hands, people, animals, food, places, symbols and objects on a yellow basis |
| science | Lab glassware, instruments, maths glyphs, signal views, data and beaker actions |
| filemanager | Explorer view modes and sort orders |
| profile | Avatar portraits to pick from: people, bots, pets, sun, moon, system, help |
| ui | Black stencil glyphs for window chrome and controls |
| brand | The Bastion Nucleus and World Kit marks, with 64 variants |

Add a domain by creating the folder and a matching `stories/<domain>.stories.js`
file so it appears in Storybook.

## Naming

- File names are `<name>.<size>.svg`, lowercase kebab case, for example
  `folder-open.16.svg` and `folder-open.32.svg`.
- Names describe the object, not the action. Prefer `document` over `open-file`.
- Variants of an object append a qualifier: `folder`, `folder-open`,
  `folder-shared`.
- The atlas id is `<domain>/<name>`.

## Source format

Hand written SVG, one `<path>` per colour layer in draw order from back to
front. Build paths from pixel rectangles using `M x y h w v h h -w z`. A
`<title>` holds the icon name. No editor metadata, no ids, no groups.

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges">
  <title>info</title>
  <path fill="#1e2430" d="..."/>
  <path fill="#1f5fb8" d="..."/>
  <path fill="#ffffff" d="M7 4h2v2h-2zM7 7h2v5h-2z"/>
</svg>
```

## Review checklist

Before an icon is merged, check it at 4x in Storybook on the light, dark and
checker backgrounds.

- Silhouette reads at 1x without the label.
- Outline is continuous and one pixel wide.
- No colours outside the palette, no stray single pixels.
- Light falls from the top left, as a one pixel bevel or as drawn shading.
- 16 and 32 variants read as the same object.
- `npm run check` passes.
