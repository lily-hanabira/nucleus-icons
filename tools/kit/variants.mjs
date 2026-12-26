// The same parts again in other colours and sizes, so that a shelf is not one thing eight times over. The shape is that of the
// first, with other textures on it, and a label says what is in there
const DRESSED = {
  graphics_red: ['graphics_gaming', { plastic_black: 'plastic_red', case_silver: 'case_black' }], graphics_pink: ['graphics_white', { plastic_white: 'aluminium_coral', card_back_white: 'aluminium_coral' }], graphics_silver: ['graphics_single', { case_black: 'aluminium_silver', plastic_black: 'plastic_grey' }],
  memory_white: ['memory_gaming', { case_black: 'plastic_white', plastic_red: 'plastic_grey' }], motherboard_white: ['motherboard_gaming', { motherboard_black: 'motherboard_white', case_black: 'plastic_white', cooling_fins_black: 'cooling_fins', case_silver: 'plastic_white' }], cooler_white: ['cooler_tower', { cooling_fins_black: 'cooling_fins', case_black: 'plastic_white', fan_frame_black: 'fan_frame_white' }],
  drive_ssd_4tb: ['drive_ssd_25', { drive_label_solid: 'drive_label_solid_4tb' }], drive_nvme_1tb: ['drive_nvme', { drive_label_stick: 'drive_label_stick_1tb' }], drive_hdd_80gb: ['drive_hdd_35', { drive_label_disk: 'drive_label_disk_80gb' }], drive_hdd_4tb: ['drive_hdd_35', { drive_label_disk: 'drive_label_disk_4tb' }],
  psu_550: ['psu_750', { psu_label_black: 'psu_label_550' }], psu_1000: ['psu_750', { psu_label_black: 'psu_label_1000' }],
}
export function variants(props) {
  for (const [name, [from, swap]] of Object.entries(DRESSED)) {
    const to = t => swap[t] ?? t
    props[name] = { ...props[from], parts: props[from].parts.map(p => ({ ...p, texture: to(p.texture), ...(p.faces && { faces: Object.fromEntries(Object.entries(p.faces).map(([side, t]) => [side, t && to(t)])) }) })) }
  }
  // A modem is a card with two sockets for the telephone line
  props.card_modem = { ...props.card_network, parts: props.card_network.parts.map(p => ({ ...p, texture: p.texture === 'cooling_fins' ? 'chip_plain' : p.texture })) }
}
