// What computer parts are sold as: the name on the box, what it says there, how large the box is and which way it opens.
// packaging.mjs prints the boxes and retail.mjs folds them. Names are made up
import { ramps, ink, g1, g2, g3, g5, white, b1, b2, b3, b4, gr1, gr2, gr3, a2, a3, r1, r2, r3, p1, p2, p3, k1 } from '../lib.mjs'

const [t1, t2, t3] = ramps.teal
const blue = [b1, b2, b4], red = [r1, r2, a3], green = [gr1, gr2, gr3], violet = [p1, p2, p3], teal = [t1, t2, t3], orange = [r1, a2, a3]
// size is in metres and px what its front is printed at. A book has a cover that opens to the side, and a top has flaps. holds is
// what goes in there and into which bay, and shot the photograph, if it is not the one of what it holds
const of = (way, size, px) => (style, colours, brand, title, what, facts, more) => ({ way, size, px, style, colours, brand, title, what, facts, ...more })
const wide = (w, h, d) => of('book', [w, h, d], [192, 128]), tall = (w, h, d, px = [96, 128]) => of('book', [w, h, d], px), top = (w, h, d, px = [128, 128]) => of('top', [w, h, d], px)
const holds = (prop, ...bays) => ({ holds: bays.map(bay => [prop, bay]) }), card = (prop, slots = 1) => ({ ...holds(prop, 'card_1'), slots })

const chips = (style, colours, brand, title, what, facts, cooler, name, socket = 'cpu_old_1') => wide(0.2, 0.15, 0.085)(style, colours, brand, title, what, facts, { holds: [[`processor_${name}`, socket], [cooler, 'cooler_1']], beside: true })

// Not a part but a thing of its own. It stands in its box as it stands on a desk, or is laid with its top to the front
const goods = (prop, lay = [90, 0, 0]) => ({ holds: [[prop, 'goods_1']], lay }), stands = [0, 0, 0]
const keys = (w, h, d) => of('book', [w, h, d], [256, 96]), square = (w, h, d, px = [128, 128]) => of('book', [w, h, d], px), low = (w, h, d, px = [128, 96]) => of('book', [w, h, d], px)

export const PRODUCTS = {
  // ---- Graphics cards, from the oldest on
  graphics_2d: tall(0.22, 0.28, 0.055)('nineties', teal, 'TERRAMAX', 'WIN 64', 'GRAPHICS BOARD', ['2 MB', '1024X768', 'PLUG AND GO'], card('graphics_2d')),
  graphics_accelerator: tall(0.25, 0.3, 0.06)('nineties', orange, 'VOLTARI', 'BLAZE 3D', '3D ACCELERATOR', ['12MB', 'GAMES FLY', '2 FREE GAMES'], card('graphics_accelerator')),
  graphics_passive: tall(0.22, 0.26, 0.055)('noughties', green, 'TERRAMAX', 'MX 64', 'SILENT GRAPHICS', ['64MB DDR', 'TV OUT', 'NO FAN'], card('graphics_passive')),
  graphics_robot: wide(0.32, 0.24, 0.08)('noughties', red, 'VOLTARI', 'X850', 'PLATINUM EDITION', ['256MB', 'TWIN DVI', 'HD READY'], card('graphics_robot', 2)),
  graphics_blower: wide(0.34, 0.2, 0.085)('clean', [g1, t2, t3], 'CORVEX', 'P6000', 'STUDIO GRAPHICS', ['24GB', '4 DISPLAYS', 'CERTIFIED'], card('graphics_blower', 2)),
  graphics_single: wide(0.25, 0.17, 0.08)('dark', [g1, gr2, gr3], 'VOLTARI', 'V50 LITE', 'SINGLE FAN', ['8GB', '115W', 'FITS ANY CASE'], card('graphics_single', 2)),
  graphics_white: wide(0.33, 0.2, 0.085)('clean', [g1, p2, p3], 'KESTREL', 'AERO 70', 'WHITE EDITION', ['12GB', 'DUAL FAN', 'RGB'], card('graphics_white', 2)),
  graphics_gaming: wide(0.37, 0.21, 0.09)('dark', [p1, p2, k1], 'VOLTARI', 'V80 TRIO', 'GAMING', ['16GB', 'TRIPLE FAN', 'RGB'], card('graphics_gaming', 2)),
  graphics_flagship: wide(0.42, 0.24, 0.115)('dark', [g1, a2, a3], 'VOLTARI', 'V90 TITAN', 'FLAGSHIP', ['32GB', '3 SLOTS', '450W'], card('graphics_flagship', 3)),
  graphics_red: wide(0.37, 0.21, 0.09)('dark', [r1, r2, r3], 'HELION', 'RUBY 80', 'GAMING', ['16GB', 'TRIPLE FAN', '2.6 GHZ'], card('graphics_red', 2)),
  graphics_pink: wide(0.33, 0.2, 0.085)('clean', [p1, k1, k1], 'KESTREL', 'BLOSSOM 60', 'PINK EDITION', ['8GB', 'DUAL FAN', 'RGB'], card('graphics_pink', 2)),
  graphics_silver: wide(0.25, 0.17, 0.08)('noughties', violet, 'HELION', 'HX 46', 'SINGLE FAN', ['4GB', 'QUIET', 'FOR WORK'], card('graphics_silver', 2)),
  // ---- Other cards
  card_modem: tall(0.18, 0.22, 0.05)('nineties', red, 'LINKWELL', '56K', 'FAX MODEM', ['V.90', 'GET ON LINE', 'PLUG AND GO'], card('card_modem')),
  card_audio: wide(0.24, 0.17, 0.055)('dark', [g1, a2, a3], 'SONORA', 'STUDIO X', 'SOUND CARD', ['24 BIT', '6.35MM', '120DB'], card('card_audio')),
  card_network: tall(0.18, 0.22, 0.05)('noughties', blue, 'LINKWELL', 'DUAL LAN', 'NETWORK CARD', ['2 PORTS', 'GIGABIT', 'RJ45'], card('card_network')),
  card_flash: wide(0.24, 0.16, 0.05)('clean', [g1, b2, b3], 'KESTREL', 'FLASH 4TB', 'PCIE SSD', ['7 GB PER SEC', '5 YEARS'], card('card_flash')),
  // ---- Boards, and what goes on them
  motherboard_white: of('book', [0.28, 0.35, 0.075], [128, 128])('clean', [g1, b3, b4], 'KESTREL', 'SNOW B7', 'WHITE BOARD', ['ATX', 'DDR5', 'WIFI 7'], holds('motherboard_white', 'board_1')),
  cooler_white: top(0.16, 0.2, 0.14, [96, 128])('clean', [g1, p2, p3], 'KESTREL', 'DRIFT 120', 'TOWER COOLER', ['4 HEATPIPES', 'RGB'], holds('cooler_white', 'cooler_1')),
  memory_white: of('book', [0.17, 0.12, 0.034], [128, 96])('clean', [g1, t2, t3], 'IRONVAULT', '64GB', 'DDR5 WHITE KIT', ['2 X 32GB', '5600 MHZ'], holds('memory_white', 'memory_1', 'memory_2')),
  motherboard_gaming: of('book', [0.28, 0.35, 0.075], [128, 128])('dark', [r1, r2, r3], 'VOLTARI', 'Z9 APEX', 'GAMING BOARD', ['ATX', 'DDR5', '2 X M.2'], holds('motherboard_gaming', 'board_1')),
  motherboard_green: of('book', [0.28, 0.35, 0.07], [128, 128])('noughties', green, 'TERRAMAX', 'MX440', 'MAINBOARD', ['ATX', '6 X PCI', 'USB 2.0'], holds('motherboard_green', 'board_1')),
  processor: top(0.12, 0.13, 0.075, [96, 96])('clean', [b1, b2, b4], 'CORVEX', 'C9', 'PROCESSOR', ['16 CORES', '5.4 GHZ'], holds('processor', 'cpu_1')),
  // With a cooler in the box, all but the first, which is older than the need for one
  processor_66: tall(0.12, 0.15, 0.04, [96, 96])('nineties', blue, 'CORVEX', '66MHZ', 'C4 PROCESSOR', ['1 CORE', 'FOR WORK', 'FOR GAMES'], holds('processor_66', 'cpu_old_1')),
  processor_500: chips('nineties', blue, 'CORVEX', '500MHZ', 'C6 PROCESSOR', ['1 CORE', 'FOR THE WEB', 'COOLER IN BOX'], 'cooler_small', '500'),
  processor_900: chips('nineties', orange, 'HELION', '900MHZ', 'H7 PROCESSOR', ['1 CORE', 'FASTER FOR LESS', 'COOLER IN BOX'], 'cooler_small', '900'),
  processor_2300: chips('noughties', blue, 'CORVEX', '2.3GHZ', 'C7 SINGLE CORE', ['1 CORE', '512K CACHE', 'COOLER'], 'cooler_stock', '2300'),
  processor_dual: chips('noughties', violet, 'CORVEX', 'C8 DUO', 'DUAL CORE 2.4GHZ', ['2 CORES', '64 BIT', 'COOLER'], 'cooler_stock', 'dual'),
  processor_six: chips('dark', [g1, r2, a3], 'HELION', 'H5 4.4', 'SIX CORES', ['6 CORES', '65W', 'COOLER IN BOX'], 'cooler_round', 'six', 'cpu_1'),
  cooler_tower: top(0.16, 0.2, 0.14, [96, 128])('dark', [g1, t2, t3], 'VOLTARI', 'FROST 120', 'TOWER COOLER', ['4 HEATPIPES', '120MM RGB'], holds('cooler_tower', 'cooler_1')),
  cooler_stock: top(0.12, 0.11, 0.12, [96, 96])('noughties', blue, 'POWERLINE', 'CU 7', 'CPU COOLER', ['QUIET', '70MM FAN'], holds('cooler_stock', 'cooler_1')),
  memory_green: of('book', [0.17, 0.11, 0.03], [128, 96])('noughties', violet, 'IRONVAULT', '512MB', 'PC3200 DDR', ['400 MHZ', 'LIFETIME'], holds('memory_green', 'memory_1')),
  memory_gaming: of('book', [0.17, 0.12, 0.034], [128, 96])('dark', [p1, r3, k1], 'KESTREL', '32GB', 'DDR5 RGB KIT', ['2 X 16GB', '6000 MHZ'], holds('memory_gaming', 'memory_1', 'memory_2')),
  // ---- Drives
  drive_nvme_1tb: of('book', [0.11, 0.13, 0.024], [96, 96])('dark', teal, 'KESTREL', '1TB', 'NVME M.2', ['5000 MB PER SEC', 'PRO'], holds('drive_nvme_1tb', 'drive_m2_1')),
  drive_ssd_4tb: of('book', [0.11, 0.14, 0.03], [96, 128])('clean', [g1, b2, b3], 'KESTREL', '4TB', 'SOLID STATE', ['560 MB PER SEC', '2.5 INCH'], holds('drive_ssd_4tb', 'drive_25_1')),
  drive_hdd_4tb: of('book', [0.15, 0.2, 0.05], [96, 128])('dark', red, 'IRONVAULT', '4TB', 'HARD DISK', ['5400 RPM', 'FOR ARCHIVES'], holds('drive_hdd_4tb', 'drive_35_1')),
  drive_hdd_80gb: of('book', [0.15, 0.2, 0.05], [96, 128])('nineties', teal, 'IRONVAULT', '80GB', 'HARD DISK', ['7200 RPM', 'NEVER FULL'], holds('drive_hdd_80gb', 'drive_35_1')),
  drive_external: of('book', [0.12, 0.16, 0.035], [96, 128])('clean', [g1, r2, r3], 'IRONVAULT', '2TB', 'POCKET DRIVE', ['USB C', '135 G'], goods('drive_external')),
  drive_nvme: of('book', [0.11, 0.13, 0.024], [96, 96])('dark', [p1, p2, p3], 'KESTREL', '2TB', 'NVME M.2', ['7400 MB PER SEC', 'PRO'], holds('drive_nvme', 'drive_m2_1')),
  drive_ssd_25: of('book', [0.11, 0.14, 0.03], [96, 128])('clean', [g1, r2, r3], 'KESTREL', '1TB', 'SOLID STATE', ['560 MB PER SEC', '2.5 INCH'], holds('drive_ssd_25', 'drive_25_1')),
  drive_hdd_35: of('book', [0.15, 0.2, 0.05], [96, 128])('noughties', blue, 'IRONVAULT', '500GB', 'HARD DISK', ['7200 RPM', '3.5 INCH', 'SATA'], holds('drive_hdd_35', 'drive_35_1')),
  drive_dvd: top(0.19, 0.2, 0.08, [128, 128])('noughties', violet, 'MIRADISC', '16X', 'DVD REWRITER', ['DUAL LAYER', 'BLACK'], { ...holds('drive_dvd', 'drive_525_1'), lay: [-90, 0, 0] }),
  // ---- Power
  psu_300: top(0.2, 0.13, 0.22, [128, 96])('plain', [ink, g2, r2], 'POWERLINE', 'PL300', 'POWER SUPPLY', ['300W', 'ATX', '1 FAN'], holds('psu_300', 'psu_1')),
  psu_750: top(0.21, 0.13, 0.2, [128, 96])('dark', [g1, a2, a3], 'VOLTARI', '750W', 'MODULAR SUPPLY', ['GOLD', '120MM FAN'], holds('psu_750', 'psu_1')),
  psu_550: top(0.21, 0.13, 0.2, [128, 96])('dark', blue, 'VOLTARI', '550W', 'MODULAR SUPPLY', ['BRONZE', '120MM FAN'], holds('psu_550', 'psu_1')),
  psu_1000: top(0.21, 0.13, 0.2, [128, 96])('dark', [r1, a2, a3], 'VOLTARI', '1000W', 'MODULAR SUPPLY', ['PLATINUM', '120MM FAN'], holds('psu_1000', 'psu_1')),
  // ---- To play with
  joystick_classic: top(0.18, 0.25, 0.17, [96, 128])('nineties', red, 'TAPWELL', 'ACE', 'JOYSTICK', ['2 FIRE', 'TRIM WHEELS', 'ANY GAME'], goods('joystick_classic', stands)),
  joystick_flight: top(0.27, 0.32, 0.27)('dark', [g1, a2, a3], 'TAPWELL', 'TALON X', 'FLIGHT STICK', ['16 BIT', 'THROTTLE', '12 BUTTONS'], goods('joystick_flight', stands)),
  gamepad_grey: low(0.19, 0.12, 0.045)('nineties', violet, 'TAPWELL', 'PAD 8', 'GAME PAD', ['8 WAY', 'PLUG IN'], goods('gamepad_grey')),
  gamepad_black: low(0.2, 0.16, 0.09)('dark', [gr1, gr2, gr3], 'VOLTARI', 'GRIP', 'WIRELESS PAD', ['40 HOURS', 'USB C'], goods('gamepad_black')),
  gamepad_white: low(0.2, 0.16, 0.09)('clean', [g1, b3, b4], 'VOLTARI', 'GRIP W', 'WIRELESS PAD', ['40 HOURS', 'USB C'], goods('gamepad_white')),
  gamepad_red: low(0.2, 0.16, 0.09)('dark', red, 'VOLTARI', 'GRIP R', 'WIRELESS PAD', ['40 HOURS', 'USB C'], goods('gamepad_red')),
  wheel_racing: top(0.34, 0.34, 0.34)('dark', [r1, a2, a3], 'TAPWELL', 'APEX GT', 'RACING WHEEL', ['FORCE', '900 DEGREES', 'LEATHER'], goods('wheel_racing', stands)),
  // ---- To listen, talk and look with
  headset_gaming: square(0.26, 0.25, 0.195)('dark', [p1, k1, k1], 'SONORA', 'RAID 7', 'GAMING HEADSET', ['RGB', '50MM', 'BOOM MIC'], goods('headset_gaming', stands)),
  headphones_studio: square(0.26, 0.25, 0.13)('clean', [g1, a2, a3], 'SONORA', 'REF 1', 'HEADPHONES', ['40 OHM', 'CLOSED BACK'], goods('headphones_studio', stands)),
  microphone_desk: of('book', [0.16, 0.28, 0.15], [96, 128])('clean', [g1, r2, r3], 'SONORA', 'CAST', 'DESK MIC', ['24 BIT', 'USB C'], goods('microphone_desk', stands)),
  speakers_beige: top(0.27, 0.24, 0.16, [128, 96])('nineties', green, 'SONORA', 'SB 20', 'SPEAKERS', ['240W PMPO', 'FOR WORK', 'FOR GAMES'], goods('speakers_beige', stands)),
  speakers_black: top(0.44, 0.29, 0.3, [192, 128])('noughties', red, 'SONORA', 'QUAKE 2.1', 'SPEAKERS WITH SUB', ['40W', 'DEEP BASS', '3.5MM'], goods('speakers_black', stands)),
  webcam_ball: of('book', [0.12, 0.15, 0.1], [96, 96])('noughties', blue, 'TAPWELL', 'EYE', 'WEB CAMERA', ['VGA', 'SAY HELLO'], goods('webcam_ball', stands)),
  // ---- For the desk
  keyboard_gaming: keys(0.48, 0.19, 0.065)('dark', [p1, p2, k1], 'VOLTARI', 'CLACK 104', 'GAMING KEYBOARD', ['RGB', 'RED SWITCHES'], goods('keyboard_gaming')),
  keyboard_compact: of('book', [0.34, 0.16, 0.05], [192, 96])('clean', [g1, k1, k1], 'VOLTARI', 'CLACK 75', 'COMPACT KEYBOARD', ['HOT SWAP', 'RGB'], goods('keyboard_compact')),
  keyboard_beige: keys(0.49, 0.21, 0.07)('plain', [ink, g2, b2], 'TERRAMAX', 'KB 102', 'KEYBOARD', ['102 KEYS', 'LOUD'], goods('keyboard_beige')),
  trackball: of('book', [0.14, 0.19, 0.085], [96, 128])('nineties', blue, 'TAPWELL', 'ROLLER', 'TRACKBALL', ['3 KEYS', 'NO MAT', 'NEEDED'], goods('trackball')),
  tablet_drawing: of('book', [0.38, 0.26, 0.05], [192, 128])('clean', [p1, p2, p3], 'KESTREL', 'SKETCH M', 'DRAWING TABLET', ['8192 LEVELS', 'PEN IN BOX'], goods('tablet_drawing')),
  router_gaming: top(0.37, 0.22, 0.22, [192, 128])('dark', [g1, t2, t3], 'LINKWELL', 'STORM 7', 'WIFI ROUTER', ['4 AERIALS', '9 GB PER SEC', 'RGB'], goods('router_gaming', stands)),
  printer_inkjet: top(0.5, 0.42, 0.52)('noughties', teal, 'INKWELL', 'P 310', 'PHOTO PRINTER', ['4800 DPI', 'A4', 'INK IN BOX'], goods('printer_inkjet', stands)),
  // ---- Laptops, shut and laid against the back of the box
  laptop_office: of('book', [0.37, 0.31, 0.09], [192, 128])('plain', [ink, g2, b2], 'NUCLEUS', 'T 14', 'OFFICE LAPTOP', ['14 INCH', '1.7 GHZ', 'WIFI'], goods('laptop_office')),
  laptop_media: of('book', [0.41, 0.32, 0.085], [192, 128])('noughties', blue, 'TERRAMAX', 'MEDIA 15', 'NOTEBOOK', ['15.4 INCH', 'DVD', 'HD READY'], goods('laptop_media')),
  laptop_netbook_blue: of('book', [0.31, 0.23, 0.08], [192, 128])('noughties', teal, 'TERRAMAX', 'MINI 10', 'NETBOOK', ['1 KG', '8 HOURS', 'BLUE'], goods('laptop_netbook_blue')),
  laptop_netbook_pink: of('book', [0.31, 0.23, 0.08], [192, 128])('noughties', violet, 'TERRAMAX', 'MINI 10', 'NETBOOK', ['1 KG', '8 HOURS', 'PINK'], goods('laptop_netbook_pink')),
  laptop_slim_silver: of('book', [0.35, 0.26, 0.055], [192, 128])('clean', [g1, g3, g3], 'NUCLEUS', 'AIRE 13', 'LAPTOP', ['1.1 KG', '18 HOURS'], goods('laptop_slim_silver')),
  laptop_slim_coral: of('book', [0.35, 0.26, 0.055], [192, 128])('clean', [g1, k1, r3], 'NUCLEUS', 'AIRE 13', 'LAPTOP', ['1.1 KG', '18 HOURS'], goods('laptop_slim_coral')),
  laptop_studio: of('book', [0.4, 0.3, 0.06], [192, 128])('dark', [g1, g3, g5], 'NUCLEUS', 'STUDIO 16', 'LAPTOP', ['16 INCH', '64GB', '120 HZ'], goods('laptop_studio')),
  laptop_gaming: of('book', [0.41, 0.33, 0.08], [192, 128])('dark', [p1, p2, k1], 'VOLTARI', 'BLADE 17', 'GAMING LAPTOP', ['240 HZ', 'RGB', '32GB'], goods('laptop_gaming')),
  // ---- Monitors
  monitor_gaming_27: top(0.68, 0.56, 0.32, [192, 128])('plain', [ink, g1, r2], 'VOLTARI', 'CURVE 27', 'GAMING MONITOR', ['27 INCH', '240 HZ'], goods('monitor_gaming_27', stands)),
  monitor_lcd_15: top(0.4, 0.42, 0.22)('plain', [b1, b2, b3], 'TERRAMAX', 'FLAT 15', 'LCD MONITOR', ['15 INCH', 'NO MORE TUBE'], goods('monitor_lcd_15', stands)),
  // ---- Cases
  tower_beige: top(0.56, 0.53, 0.3)('plain', [ink, g2, b2], 'TERRAMAX', 'ATX 6', 'MIDI TOWER', ['4 X 5.25', 'BEIGE'], { ...holds('tower_beige', 'case_1'), turned: 90 }),
  tower_window: top(0.6, 0.56, 0.3)('plain', [b1, b2, b3], 'VOLTARI', 'NEON', 'WINDOW TOWER', ['BLUE TUBE', 'BLACK'], { ...holds('tower_window', 'case_1'), turned: 90 }),
  tower_gaming: top(0.57, 0.59, 0.33)('plain', [ink, g1, r2], 'VOLTARI', 'PRISM', 'GLASS TOWER', ['4 FANS', 'RGB'], { ...holds('tower_gaming', 'case_1'), turned: 90, shot: 'computer_gaming' }),
  tower_gaming_white: top(0.57, 0.59, 0.33)('plain', [g2, g3, p2], 'VOLTARI', 'PRISM W', 'GLASS TOWER', ['WHITE', 'RGB'], { ...holds('tower_gaming_white', 'case_1'), turned: 90, shot: 'computer_gaming_white' }),
}
// What the sides, the top and the bottom are made of. The inside of a box is grey card
export const CARD = { nineties: p => ({ blue: 'plastic_blue', teal: 'paint_duck', orange: 'plastic_red' }[p.colours === teal ? 'teal' : p.colours === orange ? 'orange' : 'blue']), noughties: p => (p.colours === red ? 'plastic_red' : p.colours === green ? 'plastic_green' : p.colours === violet ? 'paint_plum' : 'plastic_blue'), dark: () => 'plastic_black', clean: () => 'plastic_white', plain: () => 'paper_kraft' }

// PC games, in boxes far too large for a disc: [title, what is said about it, colours, how the title sits]
export const GAMES = {
  starfall: ['STARFALL', 'FLY THEM ALL', [ink, p1, b2], a3], kesh: ['KESH', 'THE DARK BELOW', [ink, r1, a2], a3], rally: ['RALLY 99', '40 STAGES', [r1, r2, a3], white], deep: ['DEEP SIX', 'DO NOT SURFACE', [ink, b1, t2], white],
  patrol: ['PATROL', 'NIGHT SHIFT', [ink, gr1, gr2], gr3], harvest: ['HARVEST', 'A YEAR ON THE LAND', [gr2, gr3, b4], white], orbital: ['ORBITAL', 'BUILD A STATION', [ink, b1, p2], g5], kingdoms: ['KINGDOMS', 'RULE OR KNEEL', [r1, p1, a2], a3],
}
