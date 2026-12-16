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
scripts/
  build.js              compiles the atlas pages from the sources
  motion.js             compiles the animation strips from src/motion
  wallpapers.js         compiles the desktop tiles from src/wallpapers
  lib/palette.js        palette lookup and quantisation, shared with Storybook
  lib/png.js            indexed PNG encoder
  contents.js           refreshes the domain table in this readme
  showcase.js           renders the sampler images in docs/
tools/                  pixel generators that draw the SVG sources, one file per group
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
