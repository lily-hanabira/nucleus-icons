// What things can be plugged into, with what, and how much of it that takes. Runs in any JS host.
// A port has a type, which is what goes through it, and a plug, which is its shape. Two ports can be joined when the type is the
// same, one gives what the other takes, and there is a cable with the right plug at each end. wiring.js does the joining

// ---- Plugs. size is [wide, high, long] in metres, and holds is the pull in newtons that takes it out. Screws and latches hold best
export const PLUGS = {
  mains: { size: [0.046, 0.046, 0.03], holds: 60, texture: 'plastic_white' }, iec_c13: { size: [0.028, 0.022, 0.045], holds: 38 }, iec_c14: { size: [0.028, 0.022, 0.045], holds: 38 }, iec_c7: { size: [0.019, 0.011, 0.032], holds: 16 },
  barrel: { size: [0.011, 0.011, 0.032], holds: 11, round: true }, terminal: { size: [0.012, 0.012, 0.02], holds: 420, texture: 'metal_copper' },
  jack_6: { size: [0.014, 0.014, 0.042], holds: 26, round: true, texture: 'chrome' }, jack_3: { size: [0.009, 0.009, 0.026], holds: 12, round: true }, xlr: { size: [0.019, 0.019, 0.05], holds: 320, round: true, texture: 'chrome' }, post: { size: [0.011, 0.011, 0.034], holds: 22, round: true, texture: 'plastic_red' },
  usb_a: { size: [0.017, 0.009, 0.034], holds: 18 }, usb_b: { size: [0.013, 0.012, 0.034], holds: 20 }, usb_c: { size: [0.012, 0.007, 0.028], holds: 14 },
  rj45: { size: [0.013, 0.011, 0.03], holds: 90, texture: 'plastic_grey' }, lc: { size: [0.013, 0.01, 0.034], holds: 70, texture: 'plastic_blue' },
  vga: { size: [0.034, 0.015, 0.042], holds: 160, texture: 'plastic_blue' }, scart: { size: [0.05, 0.02, 0.045], holds: 32 }, dvi: { size: [0.038, 0.015, 0.042], holds: 160, texture: 'plastic_white' }, hdmi: { size: [0.021, 0.011, 0.036], holds: 24 }, displayport: { size: [0.021, 0.011, 0.038], holds: 62 }, db9: { size: [0.032, 0.015, 0.042], holds: 160, texture: 'plastic_beige' },
  sd: { size: [0.024, 0.0025, 0.03], holds: 6 },
}

const FACING = { front: [0, 0, 1], back: [0, 0, -1], left: [-1, 0, 0], right: [1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] }
// ---- Ports. Each family says what it takes for two of its kind to understand each other
export class Port {
  constructor({ type, role, plug = TYPES[type].plugs[0], at, facing = 'front', volts, amps, fuse, tip }, name, number) {
    Object.assign(this, { tip, type, name, number, role: role ?? this.constructor.role, plugs: [plug].flat(), at, way: Array.isArray(facing) ? facing : FACING[facing], volts, amps, fuse })
  }
  // in takes and out gives. both do either, as most data does
  static role = 'both'
  // Why these two cannot be joined, whatever the cable, or nothing if they can
  refuses(other) {
    if (this.type !== other.type) return `${this.type} is not ${other.type}`
    if (this.role === other.role && this.role !== 'both') return this.role === 'in' ? 'both take and neither gives' : 'both give and neither takes'
  }
  // Whether it goes from here to there, for what only goes one way
  gives(other) { return this.role === 'out' || (this.role === 'both' && other.role !== 'out') }
}
// tip is for a port that is itself the plug, as on a flash drive. It goes straight into another, and the whole thing with it.
// volts of what gives is a number, and of what takes the range it can stand. A wrong voltage does go in, so wiring.js deals with that
export class Power extends Port { static role = 'in' }
export class Audio extends Port { static role = 'in' }
export class Display extends Port { static role = 'in' }
export class Data extends Port {}
// Nothing in between: one goes into the other and stays there
export class Slot extends Port {
  static role = 'in'
  static direct = true
}

export const TYPES = {
  power_ac: { family: Power, plugs: ['iec_c13', 'iec_c7', 'mains', 'iec_c14'] }, power_dc: { family: Power, plugs: ['barrel', 'terminal'] },
  audio_line: { family: Audio, plugs: ['jack_6', 'jack_3', 'xlr'] }, audio_amped: { family: Audio, plugs: ['post', 'jack_6'] },
  data_usb: { family: Data, plugs: ['usb_a', 'usb_b', 'usb_c'] }, data_network: { family: Data, plugs: ['rj45', 'lc'] }, data_serial: { family: Data, plugs: ['db9'] }, data_slot_sd: { family: Slot, plugs: ['sd'] },
  // picture is for what carries one to a screen
  data_analogue_display: { family: Display, plugs: ['vga'], picture: true }, data_analogue_scart: { family: Display, plugs: ['scart'], picture: true }, data_digital_display: { family: Display, plugs: ['hdmi', 'displayport', 'dvi'], picture: true },
}

// The ports of a prop, one by one, as { data_network_1: Port }. A recipe says { type, count, rows, step, row }, where step leads
// from one to the next and row from one row to the next, and they are numbered along each row in turn
const opened = new WeakMap()
const numbered = (list, make) => {
  if (!list) return {}
  if (opened.has(list)) return opened.get(list)
  const met = {}, out = {}
  for (const { count = 1, rows = 1, step = [0, 0, 0], row = [0, 0, 0], ...spec } of list) for (let i = 0; i < count; i++) {
    const long = Math.ceil(count / rows), n = (met[spec.type] = (met[spec.type] ?? 0) + 1), name = `${spec.type}_${n}`
    out[name] = make({ ...spec, at: spec.at.map((v, k) => v + step[k] * (i % long) + row[k] * Math.floor(i / long)) }, name, n)
  }
  opened.set(list, out)
  return out
}
export const portsOf = ({ ports }) => numbered(ports, (spec, name, n) => new TYPES[spec.type].family(spec, name, n))

// ---- Bays. One thing goes inside another: a prop has bays, written and numbered as ports are, and what goes into one says
// sits: { type, takes, at }, where takes is how many in a row it fills, from the one it is put in, and at the point of it that
// comes to the bay. A bay with only takes the thing whose sits has the same name in is. What sits in a bay can have bays of its own. size is what one bay has room for. A bay can have a turn, for
// what goes in another way round than it stands on a table, as a card does in a tower
export const BAYS = {
  // Nineteen inches wide, and counted from the bottom up
  rack_unit: { size: [0.4826, 0.04445, 0.75] }, drive_35: { size: [0.103, 0.028, 0.15] }, drive_25: { size: [0.071, 0.016, 0.102] }, drive_525: { size: [0.149, 0.0425, 0.2] },
  // Inside a computer. What was made before 2007 has another socket for its processor, so neither goes into the other's board. A card takes as many slots as it is thick, from the top one down
  board: { size: [0.244, 0.305, 0.18] }, cpu: { size: [0.045, 0.006, 0.045] }, cpu_old: { size: [0.052, 0.006, 0.052] }, cooler: { size: [0.14, 0.165, 0.11] }, memory: { size: [0.137, 0.046, 0.009] }, drive_m2: { size: [0.08, 0.004, 0.022] }, card: { size: [0.33, 0.14, 0.0203] },
  // case is for a whole tower, in the box it comes in
  // and goods for anything else that is sold in one. Such a bay is for only one thing, which is what that says it is
  goods: { size: [0.6, 0.5, 0.5] }, disc: { size: [0.12, 0.0013, 0.12] }, case: { size: [0.24, 0.5, 0.52] }, psu: { size: [0.152, 0.088, 0.165] }, psu_server: { size: [0.087, 0.041, 0.2] }, fan: { size: [0.12, 0.12, 0.026] },
}
export const baysOf = ({ bays }) => numbered(bays, (spec, name, number) => ({ ...spec, name, number }))

// ---- Cables. ends are the plugs, the one at what gives first. cores and mm2 are its copper, jacket the newtons that the rest of
// it bears, kilos are for a metre, give is how much longer it gets before it snaps, and longs are the lengths it is sold in
const COPPER = { bears: 210, ohms: 0.0172 }
const cable = (type, ends, { cores = 2, mm2 = 0.5, jacket = 40, kilos = 0.04, r = 0.003, volts = 50, amps = 1, give = 0.06, texture = 'plastic_black', optic, longs = [0.5, 1, 2, 3, 5, 10] }) => ({
  type, ends, cores, mm2, kilos, r, give, texture, optic, longs, volts: optic ? 0 : volts, amps: optic ? 0 : amps, strength: Math.round((optic ? 0 : COPPER.bears * cores * mm2) + jacket), ohms: optic ? Infinity : (2 * COPPER.ohms) / mm2,
})
export const CABLES = {
  mains_lead: cable('power_ac', ['mains', 'iec_c13'], { cores: 3, mm2: 1, jacket: 120, kilos: 0.09, r: 0.004, volts: 250, amps: 10 }),
  mains_lead_heavy: cable('power_ac', ['mains', 'iec_c13'], { cores: 3, mm2: 1.5, jacket: 160, kilos: 0.13, r: 0.005, volts: 250, amps: 16, texture: 'plastic_yellow' }),
  rack_lead: cable('power_ac', ['iec_c14', 'iec_c13'], { cores: 3, mm2: 1, jacket: 120, kilos: 0.09, r: 0.004, volts: 250, amps: 10 }),
  mains_lead_small: cable('power_ac', ['mains', 'iec_c7'], { jacket: 60, volts: 250, amps: 3 }),
  dc_lead: cable('power_dc', ['barrel', 'barrel'], { jacket: 30, r: 0.0022, volts: 30, amps: 5 }),
  dc_heavy: cable('power_dc', ['terminal', 'terminal'], { mm2: 6, jacket: 120, kilos: 0.16, r: 0.005, volts: 120, amps: 40, texture: 'plastic_red' }),
  jack_lead: cable('audio_line', ['jack_6', 'jack_6'], { mm2: 0.22, jacket: 90, kilos: 0.05, r: 0.0033 }),
  minijack_lead: cable('audio_line', ['jack_3', 'jack_3'], { cores: 3, mm2: 0.08, jacket: 30, r: 0.0016 }),
  minijack_to_jack: cable('audio_line', ['jack_3', 'jack_6'], { cores: 3, mm2: 0.12, jacket: 50, r: 0.0024 }),
  xlr_lead: cable('audio_line', ['xlr', 'xlr'], { cores: 3, mm2: 0.22, jacket: 110, kilos: 0.06, r: 0.0032 }),
  speaker_lead: cable('audio_amped', ['post', 'post'], { mm2: 1.5, kilos: 0.05, r: 0.0028, volts: 100, amps: 15, texture: 'plastic_red' }),
  cabinet_lead: cable('audio_amped', ['jack_6', 'jack_6'], { mm2: 1.5, jacket: 110, kilos: 0.07, r: 0.0038, volts: 100, amps: 15 }),
  usb_a_to_b: cable('data_usb', ['usb_a', 'usb_b'], { cores: 4, mm2: 0.14, jacket: 60, r: 0.0022, volts: 5, amps: 1.5 }),
  usb_a_to_c: cable('data_usb', ['usb_a', 'usb_c'], { cores: 4, mm2: 0.2, jacket: 60, r: 0.0019, volts: 20, amps: 3, texture: 'plastic_white' }),
  usb_c_to_c: cable('data_usb', ['usb_c', 'usb_c'], { cores: 6, mm2: 0.25, jacket: 70, r: 0.002, volts: 48, amps: 5, texture: 'plastic_white' }),
  patch_lead: cable('data_network', ['rj45', 'rj45'], { cores: 8, mm2: 0.14, jacket: 60, r: 0.0027, volts: 57, amps: 0.6, texture: 'plastic_blue', longs: [0.25, 0.5, 1, 2, 3, 5, 10, 30, 90] }),
  fibre_lead: cable('data_network', ['lc', 'lc'], { jacket: 220, kilos: 0.01, r: 0.0015, optic: true, give: 0.01, texture: 'plastic_yellow', longs: [1, 3, 10, 30, 100] }),
  serial_lead: cable('data_serial', ['db9', 'db9'], { cores: 9, mm2: 0.1, jacket: 70, r: 0.0032, texture: 'plastic_beige' }),
  vga_lead: cable('data_analogue_display', ['vga', 'vga'], { cores: 14, mm2: 0.09, jacket: 90, kilos: 0.08, r: 0.0038 }),
  scart_lead: cable('data_analogue_scart', ['scart', 'scart'], { cores: 20, mm2: 0.08, jacket: 90, kilos: 0.09, r: 0.0042 }),
  hdmi_lead: cable('data_digital_display', ['hdmi', 'hdmi'], { cores: 19, mm2: 0.06, jacket: 80, kilos: 0.06, r: 0.0034 }),
  displayport_lead: cable('data_digital_display', ['displayport', 'displayport'], { cores: 20, mm2: 0.06, jacket: 80, kilos: 0.06, r: 0.0034 }),
  dvi_lead: cable('data_digital_display', ['dvi', 'dvi'], { cores: 24, mm2: 0.08, jacket: 90, kilos: 0.09, r: 0.0042 }),
  dvi_to_hdmi: cable('data_digital_display', ['dvi', 'hdmi'], { cores: 19, mm2: 0.06, jacket: 80, kilos: 0.07, r: 0.0036 }),
  displayport_to_hdmi: cable('data_digital_display', ['displayport', 'hdmi'], { cores: 19, mm2: 0.06, jacket: 80, kilos: 0.06, r: 0.0034 }),
}

// The plugs a cable has at two ports, as [at the first, at the second], or null when it does not go between them
export function fits(name, from, to) {
  const { type, ends: [a, b] } = CABLES[name]
  if (type !== from.type || type !== to.type) return null
  const plain = from.plugs.includes(a) && to.plugs.includes(b), turned = from.plugs.includes(b) && to.plugs.includes(a), either = from.role === 'both' && to.role === 'both'
  // What goes one way has its plugs the right way round, as no lead has live pins
  if (plain && (either || from.gives(to))) return [a, b]
  return turned && (either || to.gives(from)) ? [b, a] : null
}
// Every cable that joins two ports, or why none does: { cables, why }. direct is for what needs none
export function joins(from, to) {
  const why = from.refuses(to)
  if (why) return { cables: [], why }
  if (from.tip && to.tip) return { cables: [], why: 'both are plugs' }
  if (from.tip || to.tip || TYPES[from.type].family.direct) return from.plugs.some(p => to.plugs.includes(p)) ? { cables: [], direct: true } : { cables: [], why: 'the shapes differ' }
  const cables = Object.keys(CABLES).filter(name => fits(name, from, to))
  return cables.length ? { cables } : { cables, why: `no cable goes from ${from.plugs.join(' or ')} to ${to.plugs.join(' or ')}` }
}
