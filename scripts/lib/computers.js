// Computers as lists of parts. Runs in any JS host. A build is a case and what goes into which of its bays. spotsOf makes spots of
// it for a place or for wiring.js, so that every part can be taken out, and the kit has each as one whole prop too
const fans = (prop, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`fan_${i + 1}`, { prop, in: `case.fan_${i + 1}` }]))
const sticks = (prop, ...slots) => Object.fromEntries(slots.map(n => [`memory_${n}`, { prop, in: `board.memory_${n}` }]))
const on = (board, cooler, cpu = 'processor', socket = 'cpu_1') => ({ board: { prop: board, in: 'case.board_1' }, cpu: { prop: cpu, in: `board.${socket}` }, cooler: { prop: cooler, in: 'board.cooler_1' } })
const put = (prop, into) => ({ prop, in: into })

const GAMING = {
  ...on('motherboard_gaming', 'cooler_tower'), ...sticks('memory_gaming', 1, 2, 3, 4), graphics: put('graphics_gaming', 'board.card_1'), audio: put('card_audio', 'board.card_5'), stick: put('drive_nvme', 'board.drive_m2_1'),
  ssd: put('drive_ssd_25', 'case.drive_25_1'), disk: put('drive_hdd_35', 'case.drive_35_1'), psu: put('psu_750', 'case.psu_1'),
}
const OLD = { ...on('motherboard_green', 'cooler_small', 'processor_900', 'cpu_old_1'), ...sticks('memory_green', 1, 2), graphics: put('graphics_passive', 'board.card_1'), network: put('card_network', 'board.card_4'), disk: put('drive_hdd_35', 'case.drive_35_1'), dvd: put('drive_dvd_beige', 'case.drive_525_1'), dvd_2: put('drive_dvd_beige', 'case.drive_525_2'), psu: put('psu_300', 'case.psu_1') }
export const BUILDS = {
  gaming: { case: 'tower_gaming', parts: { ...GAMING, ...fans('fan_case_lit', 4) } },
  gaming_white: { case: 'tower_gaming_white', parts: { ...GAMING, ...fans('fan_case_white', 4) } },
  modded: { case: 'tower_window', parts: { ...OLD, cpu: put('processor_2300', 'board.cpu_old_1'), cooler: put('cooler_stock', 'board.cooler_1'), graphics: put('graphics_robot', 'board.card_1'), audio: put('card_audio', 'board.card_5'), dvd: put('drive_dvd', 'case.drive_525_1'), dvd_2: put('drive_dvd', 'case.drive_525_2'), psu: put('psu_750', 'case.psu_1'), ...fans('fan_case', 1) } },
  beige: { case: 'tower_beige', parts: OLD },
  beige_open: { case: 'tower_beige_open', parts: OLD },
  desktop: { case: 'desktop_beige', parts: OLD },
  desktop_open: { case: 'desktop_beige_open', parts: OLD },
  server: {
    case: 'tower_server',
    parts: {
      ...on('motherboard_gaming', 'cooler_stock'), ...sticks('memory_green', 1, 2, 3, 4), graphics: put('graphics_passive', 'board.card_1'), flash: put('card_flash', 'board.card_3'), network: put('card_network', 'board.card_5'), stick: put('drive_nvme', 'board.drive_m2_1'),
      ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(n => [`disk_${n}`, put('drive_disk', `case.drive_35_${n}`)])), psu: put('psu_server', 'case.psu_server_1'), psu_2: put('psu_server', 'case.psu_server_2'),
    },
  },
}

// The spots of a build, the case first: { prop, id, at, turn } and then { prop, id, in }. id is the case, and its parts are id_board,
// id_graphics and so on. change puts something else in a part's place, or nothing: { graphics: 'graphics_blower', audio: null }
export function spotsOf(name, id, { at = [0, 0, 0], turn, change = {}, ...spot } = {}) {
  const { case: prop, parts } = BUILDS[name], called = { case: id }
  for (const key of Object.keys(parts)) called[key] = `${id}_${key}`
  const out = [{ prop, id, at, ...(turn && { turn }), ...spot }]
  for (const [key, part] of Object.entries(parts)) {
    if (change[key] === null) continue
    const [host, bay] = part.in.split('.')
    // What was to go into something that is not there has nowhere to go
    if (change[host] !== null) out.push({ prop: change[key] ?? part.prop, id: called[key], in: `${called[host]}.${bay}` })
  }
  return out
}

// The spots of a thing in the box it is sold in: the box as id, and what it holds as id_part, or id_part_1 and id_part_2. props are
// the kit's own, change puts something else in there, or nothing with null, and open is how far its lids are
export function boxedOf(props, name, id, { at = [0, 0, 0], turn, open = 0, change, ...spot } = {}) {
  const { holds, rig } = props[name], out = [{ prop: name, id, at, ...(turn && { turn }), ...(open && { play: { open: Object.fromEntries(Object.keys(rig.hinges).map(lid => [lid, open])) } }), ...spot }]
  if (change !== null) for (const [i, [part, bay]] of holds.entries()) out.push({ prop: change ?? part, ...(props[change ?? part].rig?.hinges?.lid && { play: { open: { lid: 0 } } }), id: `${id}_part${holds.length > 1 ? `_${i + 1}` : ''}`, in: `${id}.${bay}` })
  return out
}
