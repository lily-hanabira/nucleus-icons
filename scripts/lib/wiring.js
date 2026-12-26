// Things and the cables between them: what is joined to what, how far it can go before something gives, and what flows.
// Runs in any JS host. Lengths are in metres, weights in kilos, pulls in newtons, and angles in degrees
import { add, angles, axes as axesOf, clamp, cross, dot, inside, sub, through, times, unit } from './bones.js'
import { CABLES, PLUGS, baysOf, fits, joins, portsOf } from './ports.js'

const G = 9.81, rad = Math.PI / 180, STEP = 0.02
// What goes straight into a port has nothing in between that could get warm
const STRAIGHT = { volts: Infinity, amps: Infinity, ohms: 0 }, specOf = link => CABLES[link.cable] ?? STRAIGHT
const size = v => Math.hypot(...v), far = (a, b) => size(sub(a, b)), key = e => `${e.item}.${e.port}`
// Around z, then x, then y, as mesh.js turns a prop
const turned = ([x, y, z], [ax = 0, ay = 0, az = 0] = []) => {
  const spin = (a, b, d) => [a * Math.cos(d * rad) - b * Math.sin(d * rad), a * Math.sin(d * rad) + b * Math.cos(d * rad)], [x1, y1] = spin(x, y, az), [y2, z1] = spin(y1, z, ax), [z2, x2] = spin(z1, x1, ay)
  return [x2, y2, z2]
}
// The first x from 0 to top at which something that only falls is down to nothing. Infinity if it never is
const settles = (top, over) => {
  if (!over(0)) return 0
  if (over(top)) return Infinity
  let [low, high] = [0, top]
  for (let i = 0; i < 26; i++) over((low + high) / 2) ? (low = (low + high) / 2) : (high = (low + high) / 2)
  return high
}

export class Wiring {
  // under gives the height of what is below a point. With it, what is dragged off a table falls as far as its cables let it
  constructor({ under } = {}) {
    this.under = under
    this.items = new Map()
    this.links = []
    this.count = 0
    this.flow = null
  }
  // ---- Things. made is a prop with ports, kilos, grips, fixed, draws and inside, and a spot can have its own kilos, grips and
  // fixed. grips is how hard it is to slide, as a share of its weight. axes take the place of turn for what is carried about
  add(id, made, { at = [0, 0, 0], turn, axes, scale = 1, kilos, grips, fixed } = {}) {
    if (this.items.has(id)) throw new Error(`there is a ${id} already`)
    const ports = Object.fromEntries(Object.entries(portsOf(made)).map(([name, port]) => [name, Object.assign(Object.create(Object.getPrototypeOf(port)), port, { heat: 0, off: false, tripped: false, burnt: false })]))
    this.items.set(id, { id, made, ports, at: [...at], turn, axes, scale, kilos: kilos ?? (made.kilos ?? 5) * scale ** 3, grips: grips ?? made.grips ?? 0.5, fixed: fixed ?? made.fixed ?? false, draws: made.draws ?? 0, off: false, dead: false })
    this.flow = null
    return this
  }
  item(id) {
    const item = this.items.get(id)
    if (!item) throw new Error(`there is no ${id}`)
    return item
  }
  // 'amp.audio_line_1' is that port, and 'amp.audio_line' any of the free ones
  ends(name) {
    const [id, want] = name.split('.'), { ports } = this.item(id), found = ports[want] ? [want] : Object.keys(ports).filter(k => ports[k].type === want && !this.linkAt(id, k))
    if (!found.length) throw new Error(`${id} has no ${Object.values(ports).some(p => p.type === want) ? 'free ' : ''}port ${want}`)
    return found.map(port => ({ item: id, port, in: true }))
  }
  port({ item, port }) { return this.item(item).ports[port] }
  // Where a plug goes in, and which way it points out
  spot({ item, port }) {
    const { turn, axes, ports } = this.item(item), p = ports[port]
    return { at: this.place(item, p.at), way: axes ? through(axes, p.way) : turned(p.way, turn) }
  }
  // A point of a thing, in the world
  place(id, v) {
    const { at, turn, axes, scale } = this.item(id), own = times(v, scale)
    return add(at, axes ? through(axes, own) : turned(own, turn))
  }

  // ---- Things in things. Put one into a bay, such as 'rack.rack_unit_12', or 'rack.rack_unit' for the first with room. It stays
  // there, goes where its holder goes and weighs on it. Gives { bay }, or { why } when it does not fit
  fit(id, into) {
    const guest = this.item(id), [host, want] = into.split('.'), holder = this.item(host), bays = baysOf(holder.made), { type, takes = 1 } = guest.made.sits ?? {}
    if (guest.sits) return { why: `${id} is in ${guest.sits.item} already` }
    if (this.group(id).has(host)) return { why: `${host} is in ${id}, or goes about with it` }
    if (!type) return { why: `${id} does not go into anything` }
    const names = bays[want] ? [want] : Object.keys(bays).filter(k => bays[k].type === want)
    if (!names.length) return { why: `${host} has no bay ${want}` }
    if (bays[names[0]].type !== type) return { why: `${type} is not ${bays[names[0]].type}` }
    if (bays[names[0]].only && bays[names[0]].only !== guest.made.sits.is) return { why: `${host} is made for ${bays[names[0]].only}` }
    const taken = this.taken(host), needs = name => Array.from({ length: takes }, (_, i) => `${type}_${bays[name].number + i}`), bay = names.find(name => needs(name).every(k => bays[k] && !taken.has(k)))
    if (!bay) return { why: bays[want] && needs(want).some(k => !bays[k]) ? `${id} takes ${takes} and sticks out of ${host}` : `${into} is taken` }
    guest.sits = { item: host, bay, fills: needs(bay) }
    this.flow = null
    this.nest(host)
    return { bay }
  }
  take(id) {
    this.item(id).sits = null
    this.flow = null
  }
  // What sits in a thing, and which of its bays are full: Map of bay to id
  contents(id) { return [...this.items.values()].filter(i => i.sits?.item === id).map(i => i.id) }
  taken(id) { return new Map(this.contents(id).flatMap(k => this.item(k).sits.fills.map(bay => [bay, k]))) }
  // What sits in a thing goes to where its bay is now
  nest(id) {
    const { at, turn, axes, scale, made } = this.item(id)
    for (const k of this.contents(id)) {
      const guest = this.item(k), bay = baysOf(made)[guest.sits.bay], foot = times(guest.made.sits.at ?? [0, 0, 0], guest.scale), from = times(bay.at, scale), own = bay.turn && inside(axes ?? axesOf(...(turn ?? [0, 0, 0])), axesOf(...bay.turn))
      const put = v => (axes ? through(axes, v) : turned(v, turn))
      Object.assign(guest, { at: sub(add(at, put(from)), own ? through(own, foot) : put(foot)), turn: own ? angles(own) : turn, axes: axes && (own ?? axes) })
      this.nest(k)
    }
  }

  // ---- Cables. A link is whole, or broken in two. Either way each end is in its port or out of it
  linkAt(item, port) { return this.links.find(l => l.ends.some(e => e.item === item && e.port === port && e.in)) }
  linksOf(id) { return this.links.filter(l => l.ends.some(e => e.item === id && e.in)) }
  link(id) { return this.links.find(l => l.id === id) }
  joined(link) { return link.whole && link.ends.every(e => e.in) }
  // Put a cable between two ports. Gives { link }, or { why } when that cannot be done. through is a list of points it goes by,
  // such as hooks and holes, and one of those can be on a thing as { item, at }, and long is the next length it is sold in unless given
  plug(from, to, { cable, long, through = [], id } = {}) {
    const pairs = this.ends(from).flatMap(a => this.ends(to).map(b => [a, b])), ends = pairs.find(pair => key(pair[0]) !== key(pair[1]) && !joins(...pair.map(e => this.port(e))).why) ?? pairs[0], [a, b] = ends.map(e => this.port(e)), { cables, direct, why } = joins(a, b)
    for (const e of ends) if (this.linkAt(e.item, e.port)) return { why: `${key(e)} is taken` }
    if (key(ends[0]) === key(ends[1])) return { why: 'a port does not go into itself' }
    if (why) return { why }
    if (cable && !CABLES[cable]) return { why: `there is no cable called ${cable}` }
    if (cable && !fits(cable, a, b)) return { why: `${cable} does not fit, but ${cables.join(' or ')} would` }
    const name = direct ? null : cable ?? cables[0], link = { id: id ?? `cable_${++this.count}`, cable: name, plugs: name && fits(name, a, b), long: 0, through, ends, whole: true, why: null, cut: 0.5, heat: 0, pull: 0 }, needed = direct ? 0 : this.span(link)
    if (this.link(link.id)) return { why: `there is a ${link.id} already` }
    if (!direct) link.long = long ?? CABLES[name].longs.find(l => l > needed * 1.15) ?? Math.ceil(needed * 1.15)
    if (!direct && link.long < needed) return { why: `${link.long} m does not reach over ${needed.toFixed(2)} m` }
    this.links.push(link)
    this.flow = null
    for (const [i, e] of ends.entries()) if (this.port(e).tip) this.dock(e, ends[1 - i])
    return { link }
  }
  // Something that is its own plug goes to where the socket is. Its plug faces back, and up stays up unless the socket does too
  dock(tip, socket) {
    const guest = this.item(tip.item), { at, way } = this.spot(socket), up = this.place(socket.item, [0, 1, 0]).map((v, k) => v - this.place(socket.item, [0, 0, 0])[k]), flat = Math.abs(up[0] * way[0] + up[1] * way[1] + up[2] * way[2]) > 0.9 ? [1, 0, 0] : up
    const x = unit(cross(flat, way)), own = [x, cross(way, x), way]
    Object.assign(guest, { turn: angles(own), axes: undefined })
    guest.at = sub(at, through(own, times(this.port(tip).at, guest.scale)))
  }
  // Out at one end, 0 or 1, or at both, which takes it away
  unplug(id, end) {
    const link = this.link(id)
    if (end === undefined || !link.cable) this.links = this.links.filter(l => l !== link)
    else this.let(link, end, 'unplugged')
    this.flow = null
  }
  let(link, i, why) {
    if (!link.ends[i].in) return
    // It falls where it was
    Object.assign(link.ends[i], { in: false, lies: this.spot(link.ends[i]).at })
    link.why ??= why
    this.flow = null
  }
  // Through it, at a share of its length
  cut(id, at = 0.5, why = 'cut') {
    const link = this.link(id)
    Object.assign(link, { whole: false, why, cut: clamp(at, 0.04, 0.96), gap: this.path(link) })
    this.flow = null
  }
  // What the link bears before any of it gives, and which end that is, or -1 for the cable itself
  weakest(link) {
    const bears = link.plugs.map(p => PLUGS[p].holds), most = Math.min(CABLES[link.cable].strength, ...bears)
    return { most, where: bears.indexOf(most) }
  }

  // ---- How two things stand. connected: something whole joins them. disconnected: what joined them broke or came out.
  // compatible: something could join them. incompatible: nothing can. ways lists all that could, and full says no port is free for
  // it. inside is the one that holds the other, and sits says whether one could go into the other
  between(a, b) {
    const shared = a === b ? [] : this.links.filter(l => [a, b].every(id => l.ends.some(e => e.item === id))), ways = [], reasons = []
    for (const [from, p] of Object.entries(this.item(a).ports)) for (const [to, q] of Object.entries(this.item(b).ports)) {
      const { cables, direct, why } = joins(p, q)
      if (!why) ways.push({ from: `${a}.${from}`, to: `${b}.${to}`, cables, direct, free: !this.linkAt(a, from) && !this.linkAt(b, to) })
      else if (p.type === q.type) reasons.push(why)
    }
    const state = shared.some(l => this.joined(l)) ? 'connected' : shared.length ? 'disconnected' : ways.length ? 'compatible' : 'incompatible'
    const why = state === 'disconnected' ? shared.at(-1).why : state === 'incompatible' ? reasons[0] ?? 'they have no type of port in common' : null
    const [one, two] = [a, b].map(id => this.item(id)), held = one.sits?.item === b || two.sits?.item === a, goes = [[one, two], [two, one]].find(([x, y]) => x.made.sits && Object.values(baysOf(y.made)).some(bay => bay.type === x.made.sits.type && (!bay.only || bay.only === x.made.sits.is)))
    if (goes) ways.push({ from: goes[0].id, to: `${goes[1].id}.${goes[0].made.sits.type}`, cables: [], sits: true, free: !goes[0].sits })
    return { state: held ? 'connected' : state === 'incompatible' && goes ? 'compatible' : state, why: held || goes ? null : why, ...(held && { inside: one.sits?.item === b ? b : a }), links: shared.map(l => l.id), ways, full: ways.length > 0 && !ways.some(w => w.free) }
  }

  // ---- Routes. Inside a thing, what comes in at one port goes out at others only where its inside says so, as [from, to]
  // pairs of types or names. A network switch has [['data_network', 'data_network']]
  across(id, name) {
    const { made, ports, dead } = this.item(id), is = (k, want) => k === want || ports[k].type === want, out = new Set()
    if (!dead) for (const [from, to] of made.inside ?? []) for (const k of Object.keys(ports)) if ((is(name, from) && is(k, to)) || (is(name, to) && is(k, from))) out.add(k)
    out.delete(name)
    return [...out]
  }
  // All that can be reached, with the way there: Map of id to [{ link, from, to }]. type keeps to one type or several, flow goes
  // only the way that things are given, and live needs all on the way to have power
  reach(start, { type, flow = false, live = false } = {}) {
    const types = type && [type].flat(), found = new Map([[start, []]]), seen = new Set(), queue = Object.keys(this.item(start).ports).map(port => ({ item: start, port, path: [] }))
    if (live && !this.live(start)) return found
    while (queue.length) {
      const here = queue.shift(), p = this.port(here), link = this.linkAt(here.item, here.port)
      if (seen.has(key(here)) || !link || !this.joined(link) || (types && !types.includes(p.type))) continue
      const to = link.ends.find(e => key(e) !== key(here)), q = this.port(to)
      if ((flow && !p.gives(q)) || (live && !this.live(to.item))) continue
      const path = [...here.path, { link: link.id, from: key(here), to: key(to) }]
      for (const e of [here, to]) seen.add(key(e))
      if (!found.has(to.item)) found.set(to.item, path)
      for (const port of this.across(to.item, to.port)) queue.push({ item: to.item, port, path })
    }
    return found
  }
  // The shortest way from one to the other, or null
  route(a, b, how) {
    this.item(b)
    return this.reach(a, how).get(b) ?? null
  }

  // ---- Pulling. A cable pulls only when it is taut, and then stretches a little. What is at the other end comes along once the
  // pull is more than holds it to the floor, unless a plug or the cable gives first
  path(link) { return [link.ends[0].in ? this.spot(link.ends[0]).at : link.ends[0].lies, ...link.through.map(p => (p.item ? this.place(p.item, p.at) : p)), link.ends[1].in ? this.spot(link.ends[1]).at : link.ends[1].lies] }
  span(link) { return this.path(link).reduce((sum, v, i, all) => (i ? sum + far(v, all[i - 1]) : 0), 0) }
  // How much there is to spare, under 0 when it is stretched
  slack(id) { return this.link(id).long - this.span(this.link(id)) }
  tension(link) {
    const { strength, give } = CABLES[link.cable]
    return Math.max(0, (strength * (this.span(link) / link.long - 1)) / give)
  }
  // What sits in one another goes together, until it is taken out
  group(id, seen = new Set()) {
    if (seen.has(id)) return seen
    seen.add(id)
    for (const l of this.links) if (!l.cable && this.joined(l) && l.ends.some(e => e.item === id)) for (const e of l.ends) this.group(e.item, seen)
    const { sits } = this.item(id)
    for (const k of [...(sits ? [sits.item] : []), ...this.contents(id)]) this.group(k, seen)
    return seen
  }
  shift(ids, by) {
    for (const id of ids) {
      const item = this.item(id)
      item.at = add(item.at, by)
    }
  }
  snapshot() {
    const at = [...this.items.values()].map(item => [item, item.at]), links = this.links.map(l => [l, { ...l, ends: l.ends.map(e => ({ ...e })) }])
    return () => {
      for (const [item, v] of at) item.at = v
      for (const [l, own] of links) Object.assign(l, own)
      this.flow = null
    }
  }
  // The things in a group have just moved. What hangs on them follows or gives way, for no more than force. seen has already
  // been dealt with and stays where it is. Gives { ok, force, events, held }
  pulled(group, force, seen) {
    const events = [], settled = new Set([...seen, ...group]), no = (held, needs) => ({ ok: false, force: needs, events, held })
    const taut = () => {
      const out = new Map()
      for (const l of this.links) if (l.cable && this.joined(l) && this.span(l) > l.long + 1e-9) {
        const [here, there] = group.has(l.ends[0].item) ? l.ends : [...l.ends].reverse()
        if (group.has(here.item) && !settled.has(there.item)) out.set(there.item, [...(out.get(there.item) ?? []), l])
      }
      return [...out][0]
    }
    let spent = 0
    for (let next = taut(); next; next = taut()) {
      const [other] = next, body = this.group(other), things = [...body].map(id => this.item(id)), weight = G * things.reduce((sum, i) => sum + i.kilos, 0), left = force - spent
      const links = this.links.filter(l => l.cable && this.joined(l) && this.span(l) > l.long && l.ends.some(e => group.has(e.item)) && l.ends.some(e => body.has(e.item))), bears = links.map(l => this.weakest(l).most)
      const way = unit(links.reduce((sum, l) => {
        const p = this.path(l), [from, to] = body.has(l.ends[0].item) ? p : p.reverse()
        return add(sum, unit(sub(to, from)))
      }, [0, 0, 0]))
      // It slides along the floor, or is lifted when what pulls is right above
      const flat = Math.hypot(way[0], way[2]), lifts = flat < 0.25 && way[1] > 0, ahead = lifts ? way : unit([way[0], 0, way[2]]), grips = things.reduce((sum, i) => sum + i.grips * i.kilos * G, 0)
      const own = things.some(i => i.fixed) ? Infinity : lifts ? weight : grips / Math.max(0.05, flat + (grips / weight) * way[1])
      // How hard each of them would pull if the other thing were nearer by x
      const pulls = x => {
        this.shift(body, times(ahead, x))
        const out = links.map(l => this.tension(l))
        this.shift(body, times(ahead, -x))
        return out
      }
      const sum = x => pulls(x).reduce((a, b) => a + b, 0), worst = x => Math.max(...pulls(x).map((t, i) => t / bears[i])), top = Math.max(...links.map(l => this.span(l) - l.long)) * 3 + 0.01
      const breaks = settles(top, x => worst(x) > 1), comes = settles(top, x => sum(x) > own)
      if (!breaks && !comes) {
        // Taut, and nothing gives yet
        if (sum(0) > left) return no(other, spent + sum(0))
        for (const [i, t] of pulls(0).entries()) links[i].pull = t
        spent += sum(0)
        settled.add(other)
        continue
      }
      if (comes >= breaks && comes < Infinity && own <= left) {
        const undo = this.snapshot(), by = times(ahead, comes)
        this.shift(body, by)
        const then = this.pulled(body, Math.min(left, bears.reduce((a, b) => a + b, 0)) - own, settled)
        if (then.ok) {
          const pull = own + then.force
          spent += pull
          for (const l of links) l.pull = pull / links.length
          events.push({ what: lifts ? 'lifted' : 'dragged', item: other, by, pull }, ...then.events)
          settled.add(other)
          continue
        }
        undo()
      }
      // It stays, so the weakest of them gives, if whoever pulls is that strong. Until then it is only held
      const shares = pulls(breaks < Infinity ? breaks : 0).map((t, i) => t / bears[i]), most = Math.max(...shares), needs = shares.reduce((a, s, i) => a + (s / most) * bears[i], 0)
      if (needs > left) return no(other, spent + needs)
      const l = links[shares.indexOf(most)], { where, most: pull } = this.weakest(l)
      if (where < 0) {
        this.cut(l.id, 0.5 + (dot([3.1, 1.7, 2.3], way) % 0.35), 'snapped')
        events.push({ what: 'snapped', link: l.id, pull })
      } else {
        const from = key(l.ends[where])
        this.let(l, where, 'pulled out')
        events.push({ what: 'pulled_out', link: l.id, from, pull })
      }
    }
    return { ok: true, force: spent, events }
  }
  drop(id) {
    const item = this.item([...this.group(id)].find(k => !this.item(k).sits) ?? id), from = item.at, gap = from[1] - (this.under?.(from) ?? from[1]), own = this.linksOf(item.id).filter(l => l.cable && this.joined(l))
    if (gap < 0.001) return
    const far = settles(1, share => {
      item.at = [from[0], from[1] - gap * (1 - share), from[2]]
      return own.some(l => this.span(l) > l.long)
    })
    item.at = from
    if (far <= 1) this.shift(this.group(id), [0, -gap * (1 - far), 0])
  }
  // Take a thing somewhere with no more than force on its cables. They drag other things along, come out or snap. Gives
  // { at, arrived, events, pull, held }, where held is what would not let it go further
  move(id, to, { force = 400 } = {}) {
    const item = this.item(id), from = item.at, group = this.group(id), way = sub(to, from), n = Math.max(1, Math.ceil(size(way) / STEP)), events = []
    let held, pull = 0
    for (const l of this.links) l.pull = 0
    for (let i = 1; i <= n && !held; i++) {
      const undo = this.snapshot()
      this.shift(group, sub(add(from, times(way, i / n)), item.at))
      const now = this.pulled(group, force, new Set())
      pull = now.force
      if (!now.ok) {
        undo()
        held = now.held
      }
      else for (const e of now.events) if (e.what === 'dragged') this.drop(e.item)
      // One event for all the way that something is dragged
      if (now.ok) for (const e of now.events) {
        const same = e.by && events.find(o => o.what === e.what && o.item === e.item)
        if (same) Object.assign(same, { by: add(same.by, e.by), pull: Math.max(same.pull, e.pull) })
        else events.push(e)
      }
    }
    return { at: item.at, arrived: !held, events, pull, ...(held && { held }) }
  }

  // For what goes its own way, such as a guitar in someone's hands: it is there now, and its cables come along or give. Gives the
  // events
  carry(id, { at, turn, axes, scale }) {
    const item = this.item(id), by = sub(at, item.at), group = this.group(id)
    this.shift(group, by)
    Object.assign(item, { at: [...at], turn: turn ?? item.turn, axes, scale: scale ?? item.scale })
    this.nest(id)
    const { events } = this.pulled(group, Infinity, new Set())
    for (const e of events) if (e.what === 'dragged') this.drop(e.item)
    return events
  }

  // ---- The case something is in, which is the nearest thing round it, or itself, that has a bay for a power supply. All in there
  // that needs power and has no port to take it at gets it from the supplies in those bays, as the parts of a computer do
  case(id) {
    for (let item = this.item(id); item; item = item.sits && this.item(item.sits.item)) if ((item.made.bays ?? []).some(b => b.type.startsWith('psu'))) return item.id
    return null
  }
  fed(item) { return item.draws > 0 && !item.made.supplies && !Object.values(item.ports).some(p => p.role !== 'out' && Array.isArray(p.volts)) ? this.case(item.id) : null }
  // ---- Electricity. A port that gives has volts as a number, and one that takes has a range. What a thing draws, in watts, it
  // gets at any port that takes power, so also over usb. Gives { links, ports, faults, bare }, each amps with the rating it has
  load() {
    if (this.flow) return this.flow
    const housed = new Map([...this.items.values()].flatMap(i => (this.fed(i) ? [[i.id, this.fed(i)]] : []))), supplies = new Map()
    for (const item of this.items.values()) if (item.made.supplies) supplies.set(this.case(item.id), [...(supplies.get(this.case(item.id)) ?? []), item])
    const volts = new Map(), feeds = new Map(), next = new Map(), faults = [], bare = [], queue = []
    const gives = p => p.role !== 'in' && typeof p.volts === 'number', takes = p => p.role !== 'out' && Array.isArray(p.volts), shut = (item, p) => item.off || item.dead || p.off || p.tripped || p.burnt, suits = (v, p) => v >= p.volts[0] && v <= p.volts[1]
    const is = (item, k, want) => k === want || item.ports[k].type === want
    // The ports its power comes in by before it goes out at another. What draws power itself hands on some of that
    const feeders = (item, out) => Object.keys(item.ports).filter(k => takes(item.ports[k]) && (item.draws || (item.made.inside ?? []).some(([a, b]) => is(item, k, a) && is(item, out, b))))
    for (const item of this.items.values()) for (const [k, p] of Object.entries(item.ports)) if (gives(p) && !shut(item, p) && !feeders(item, k).length && !housed.has(item.id)) queue.push({ item: item.id, port: k })
    const flow = () => {
      while (queue.length) {
        const end = queue.shift(), p = this.port(end), link = this.linkAt(end.item, end.port)
        if (volts.has(key(end))) continue
        volts.set(key(end), p.volts)
        if (!link || specOf(link).optic) continue
        if (!this.joined(link)) {
          bare.push({ link: link.id, by: key(end), volts: p.volts, at: link.whole ? 'plug' : 'wire' })
          continue
        }
        const to = link.ends.find(e => key(e) !== key(end)), item = this.item(to.item), q = this.port(to)
        if (p.volts > specOf(link).volts) faults.push({ what: 'too_many_volts', link: link.id, volts: p.volts, rating: specOf(link).volts })
        if (!takes(q) || shut(item, q) || volts.has(key(to))) continue
        volts.set(key(to), p.volts)
        if (!suits(p.volts, q)) {
          faults.push({ what: 'wrong_volts', port: key(to), volts: p.volts, range: q.volts })
          continue
        }
        feeds.set(key(to), link)
        next.set(key(end), to)
        for (const [k, out] of Object.entries(item.ports)) if (gives(out) && !shut(item, out) && feeders(item, k).includes(to.port)) queue.push({ item: item.id, port: k })
      }
    }
    const ins = item => Object.keys(item.ports).filter(k => feeds.has(`${item.id}.${k}`)), live = id => {
      const item = this.item(id)
      if (item.off || item.dead) return false
      if (!housed.has(id)) return !item.draws || item.made.battery || ins(item).length > 0
      // Switched off with whatever it sits in, up to the case
      for (let on = item; on.id !== housed.get(id); ) if ((on = this.item(on.sits.item)).off || on.dead) return false
      return (supplies.get(housed.get(id)) ?? []).some(s => live(s.id))
    }
    // What has a battery gives without being given anything
    for (const [id, { made }] of this.items) if (made.battery && live(id)) for (const [k, p] of Object.entries(this.item(id).ports)) if (gives(p) && !shut(this.item(id), p)) queue.push({ item: id, port: k })
    flow()
    // What is inside a case gives nothing until its supply is on, such as the sockets on a motherboard
    for (const id of housed.keys()) if (live(id)) for (const [k, p] of Object.entries(this.item(id).ports)) if (gives(p) && !shut(this.item(id), p)) queue.push({ item: id, port: k })
    flow()
    // Watts are added up from the far ends back to where they come from
    const drawn = new Map(), amps = new Map(), links = {}, ports = {}, rails = {}
    const watts = item => {
      if (drawn.has(item.id)) return drawn.get(item.id)
      drawn.set(item.id, 0)
      let all = live(item.id) ? item.draws : 0
      for (const k of Object.keys(item.ports)) {
        const from = `${item.id}.${k}`, to = next.get(from)
        if (!to) continue
        const other = this.item(to.item), link = feeds.get(key(to)), spec = specOf(link), v = volts.get(from), w = watts(other) / ins(other).length, i = w / v, drop = i * spec.ohms * link.long
        amps.set(from, i).set(key(to), i)
        links[link.id] = { volts: v, amps: i, watts: w, rating: spec.amps, share: i / spec.amps, drop, lost: i * drop }
        if (i > spec.amps) faults.push({ what: 'overloaded', link: link.id, amps: i, rating: spec.amps })
        // To make one voltage out of another costs a tenth
        all += (w + i * drop) / (feeders(item, k).every(f => (volts.get(`${item.id}.${f}`) ?? v) === v) ? 1 : 0.9)
      }
      // A supply carries its share of what is in the case, and turns some of it into heat
      if (item.made.supplies && live(item.id)) {
        const home = this.case(item.id), both = supplies.get(home).filter(s => live(s.id)), asked = home ? [...housed].filter(([, c]) => c === home).reduce((sum, [id]) => sum + watts(this.item(id)), 0) / both.length : 0, { watts: rating, efficiency = 0.85 } = item.made.supplies
        rails[item.id] = { watts: asked, rating, share: asked / rating }
        if (asked > rating) faults.push({ what: 'overloaded', item: item.id, watts: asked, rating })
        all += asked / efficiency
      }
      drawn.set(item.id, all)
      return all
    }
    for (const item of this.items.values()) watts(item)
    for (const [name, v] of volts) {
      const p = this.port(this.ends(name)[0]), i = amps.get(name) ?? 0, rating = p.fuse ?? p.amps
      ports[name] = { volts: v, amps: i, ...(rating && { rating, share: i / rating }) }
      if (i > rating) faults.push({ what: 'overloaded', port: name, amps: i, rating })
    }
    return (this.flow = { links, ports, rails, faults, bare, live })
  }
  // Whether a thing has the power it needs
  live(id) { return this.load().live(id) }
  // A thing or one of its ports on or off, as with a switch on a wall. On also puts back its fuses
  turn(name, on) {
    const [id, port] = name.split('.'), item = this.item(id), what = port ? item.ports[port] : item
    what.off = !on
    if (on && !port) item.heat = 0
    if (on) for (const p of port ? [what] : Object.values(item.ports)) Object.assign(p, { tripped: false, heat: 0 })
    this.flow = null
  }
  // Seconds go by. What carries too much gets hot, by the square of it: a fuse goes first, and where there is none a cable melts or
  // a port burns. At its rating nothing ever does. Gives a list of what went
  step(seconds) {
    const events = []
    for (let left = seconds; left > 1e-9; left -= 1) {
      const span = Math.min(1, left), before = events.length, { links, ports, rails, faults } = this.load(), warm = (heat, share, slow) => heat + (share ** 2 - heat) * (1 - Math.exp(-span / slow))
      for (const { what, port, volts, range } of faults) if (what === 'wrong_volts' && volts > range[1] * 1.1) {
        const item = this.item(port.split('.')[0])
        if (!item.dead) events.push({ what: 'burnt_out', item: item.id, volts })
        item.dead = true
      }
      for (const item of this.items.values()) for (const [k, p] of Object.entries(item.ports)) {
        const { amps = 0, share = 0 } = ports[`${item.id}.${k}`] ?? {}, gone = p.fuse ? 'tripped' : 'burnt'
        p.heat = warm(p.heat, share, p.fuse ? 60 : 120)
        if (p[gone] || !(p.heat > (p.fuse ? 1.6 : 2.6) || (p.fuse && share > 6))) continue
        p[gone] = true
        events.push({ what: gone, port: `${item.id}.${k}`, amps })
      }
      // A supply that is asked for too much switches itself off, as a good one does
      for (const item of this.items.values()) if (item.made.supplies) {
        item.heat = warm(item.heat ?? 0, rails[item.id]?.share ?? 0, 20)
        if (item.off || item.heat <= 1.3) continue
        item.off = true
        events.push({ what: 'tripped', item: item.id, watts: rails[item.id].watts })
      }
      for (const l of this.links) {
        const now = links[l.id]
        l.heat = warm(l.heat, now?.share ?? 0, 120)
        if (!now || !l.whole || l.heat <= 2.6) continue
        this.cut(l.id, 0.12, 'melted')
        events.push({ what: 'melted', link: l.id, amps: now.amps })
      }
      if (events.length > before) this.flow = null
    }
    return events
  }
}

// The tops of all that stands still in a place, as a function that gives the highest one under a point
export function tops({ props: spots = [], floor = 0 }, props) {
  const flat = spots.filter(s => !s.id && !s.path).flatMap(({ prop, at, turn = [0, 0, 0], scale = 1 }) => (turn[0] || turn[2] || props[prop].rig ? [] : props[prop].parts.filter(p => p.shape === 'box' && !p.turn && !p.bone).map(p => ({ at, turn: [0, -turn[1], 0], size: p.size.map(v => v * scale), mid: p.at.map(v => v * scale) }))))
  return ([x, y, z]) => flat.reduce((best, { at, turn, size: [w, h, d], mid }) => {
    const [a, , b] = turned([x - at[0], 0, z - at[2]], turn), top = at[1] + mid[1] + h
    return Math.abs(a - mid[0]) <= w / 2 && Math.abs(b - mid[2]) <= d / 2 && top <= y + 0.03 ? Math.max(best, top) : best
  }, floor)
}
// The wiring of a place: every spot with an id, and its cables as { id, from, to, cable, long, through }. What someone is playing
// can have an id as well, and held(spot) says where that is. problems lists what cannot be done
export function wiringOf(place, props, held) {
  const { props: spots = [], cables = [] } = place, wiring = new Wiring({ under: tops(place, props) }), problems = [], attempt = make => {
    try {
      return make()
    } catch (error) {
      problems.push(error.message)
    }
  }
  for (const spot of spots) {
    if (spot.id) attempt(() => wiring.add(spot.id, props[spot.prop], spot))
    if (spot.playing?.id) attempt(() => wiring.add(spot.playing.id, props[spot.playing.prop], held(spot)))
  }
  for (const { id, in: into } of spots) {
    const why = into && attempt(() => (id ? wiring.fit(id, into) : { why: 'what goes into a bay needs an id' }))?.why
    if (why) problems.push(`${id} into ${into}: ${why}`)
  }
  for (const { from, to, ...how } of cables) {
    const why = attempt(() => wiring.plug(from, to, how))?.why
    if (why) problems.push(`${from} to ${to}: ${why}`)
  }
  return { wiring, problems }
}
