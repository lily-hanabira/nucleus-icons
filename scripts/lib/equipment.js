// Dresses anyone from person.js in what they have in their slots. Runs in any JS host.
// A loadout is { slot: item }, with items from armoury.js and, for main and off, weapons from gear.js and arms.js. equip keeps one
// to the rules of hands, and dress makes the skin and a rig that posed, moodAt and player in rig.js take like any other
import { armourKilos, ARMOUR, PINS, SETS, SLOTS } from './armoury.js'
import { ARMS } from './arms.js'
import { gear } from './gear.js'
import { boxOf } from './things.js'
import { build } from './mesh.js'
import { person } from './person.js'
import { moodAt } from './rig.js'
import { bind } from './humanoid.js'
import { back, on } from './bones.js'
import { tailor } from './tailor.js'

export { ARMOUR, ARMS, SETS, SLOTS }

// ---- Hands. A weapon takes one hand or two, and what it is says how someone stands with it
const OFFHAND = /^(shield|buckler|book|torch|lantern)/, RANGED = /^(longbow|bow(_\w+)?)$/
export function weaponOf(name) {
  const made = gear(name)[0], kind = made.aim ?? (RANGED.test(name) ? 'bow' : OFFHAND.test(name) ? 'shield' : 'melee')
  return { ...made, name, kind, hands: made.hands ?? (kind === 'bow' || made.two ? 2 : 1), slots: kind === 'shield' ? ['off'] : made.hands === 2 || made.two || kind === 'bow' ? ['main'] : ['main', 'off'] }
}
// Older saves put a tabard in the neck slot. Normalize before resolving
// conflicts so equipping a gorget cannot silently drop the existing cloth.
function slotsOf(loadout) {
  if (ARMOUR[loadout.neck]?.slot !== 'tabard') return loadout
  const {neck,...out}=loadout
  return {...out,tabard:out.tabard ?? neck}
}

// Puts an item in a slot, and says what had to make room: two hands on one thing leave none for another. Gives { loadout, freed }
export function equip(loadout, slot, name) {
  if (!SLOTS.includes(slot)) throw new Error(`no slot called ${slot}`)
  const out = { ...slotsOf(loadout) }, freed = [], free = s => {
    if (out[s]) freed.push(out[s])
    delete out[s]
  }
  free(slot)
  if (!name) return { loadout: out, freed }
  if (slot !== 'main' && slot !== 'off') {
    if (ARMOUR[name]?.slot !== slot) throw new Error(`${name} does not go on ${slot}`)
  } else {
    const weapon = weaponOf(name)
    if (!weapon.slots.includes(slot)) throw new Error(`${name} does not go in the ${slot} hand`)
    if (weapon.hands === 2) free('off')
    if (slot === 'off' && out.main && weaponOf(out.main).hands === 2) free('main')
  }
  return { loadout: { ...out, [slot]: name }, freed }
}
// How someone holds themselves with what they have: the action to stand ready with and those to strike with
export function styleOf({ main, off } = {}) {
  const a = main && weaponOf(main), b = off && weaponOf(off)
  if (a?.kind === 'bow') return { style: 'bow', ready: 'hold_left', strikes: ['shoot_bow'] }
  if (a?.aim) return { style: a.aim === 'long' ? 'long_gun' : 'pistol', ready: 'aim', strikes: ['fire'] }
  if (a?.hands === 2) return { style: 'two_hands', ready: 'guard_2h', strikes: ['swing_2h', 'slam'] }
  if (a && b?.kind === 'shield') return { style: 'shield', ready: 'guard', strikes: ['swing_1h', 'stab', 'block'] }
  // A blade in one hand and a pistol in the other
  if (a && b?.aim) return { style: 'dual', ready: 'guard_dual', strikes: ['swing_1h', 'stab', 'fire'] }
  if (a && b) return { style: 'dual', ready: 'guard_dual', strikes: ['swing_1h', 'swing_left', 'stab', 'stab_left'] }
  if (a?.mount === 'upright_r' && /^staff(_|$)/.test(main)) return { style: 'one_hand', ready: 'carry_staff', strikes: ['swing_1h', 'swing_back', 'stab'] }
  return { style: a ? 'one_hand' : 'bare', ready: a ? 'hold' : undefined, strikes: a ? ['swing_1h', 'swing_back', 'stab'] : ['punch', 'kick'] }
}

// ---- The skin. What lies lowest goes on first, and the rest is fitted over it
export const ORDER = ['legs', 'feet', 'chest', 'wrists', 'hands', 'tabard', 'waist', 'neck', 'shoulders', 'head', 'back']
const SIDED = /^(arm|shoulder|hand|leg|foot|index_.|middle_.|ring_.|little_.)$/
// What of a person is skin or clothes to fit to. Hair only makes way, and what is held or hangs on a strap stays out of it
const sorted = (part, t) => {
  if (/^hair_/.test(t.texture)) return { zone: 'head', hair: true }
  if (part.shape === 'ear') return { zone: 'head', hair: true }
  if (part.shape === 'visage' || part.bone === 'jaw') return { zone: 'head' }
  return part.shape === 'flesh' || part.follow?.split || /^foot_/.test(part.bone ?? '') ? (part.follow?.split ? { draped: true } : {}) : { loose: true }
}
const held = (slot, name) => {
  const { mount: at, kind } = weaponOf(name), side = slot === 'off' ? 'l' : 'r'
  // Either hand can have a one handed weapon, and a bow goes in the left
  return { item: name, mount: kind === 'bow' ? at : `${at.slice(0, -1)}${side}` }
}
// Give the front panel and edging the same particle IDs as the underlying cloth.
// Separate rigid trim would float off the moving hem.
function fittedDrape(part, fits, { name, drape }) {
  const { cols, rows } = part.cut
  return build([part], fits).map(t => {
    const row = Math.min(...t.ids.map(i => Math.floor(i / cols)))
    const front = Math.max(...t.ids.map(i => Math.min(i % cols, cols - i % cols)))
    const panel = front <= cols / 24 && row < rows * 0.65
    const texture = row === rows - 1 && drape.border ? drape.border : panel && drape.panel ? drape.panel : t.texture
    return { ...t, texture, piece: name + '/drape' }
  })
}

// Fit skirt contacts once against the finished legs. The sewn thigh
// blends into the pelvis and extends beyond the analytic leg radius.
function fitThighs(rig,skin) {
  const rest=bind(rig)
  for(const side of ['r','l']){
    const bone=rest['thigh_'+side], line=rig.cloth.legs[side][0]
    const centres=line.map(q=>on(bone,q.slice(0,3)))
    const extra=line.map(()=>0)
    for(const t of skin){
      if(!t.weights?.some(list=>list.some(([b])=>b==='thigh_'+side)))continue
      for(const [x,y,z] of t.p){
        if(x*bone.at[0]<=0 || Math.abs(x)<.035*rig.cloth.size)continue
        const u=(centres[0][1]-y)/(centres[0][1]-centres[3][1])*3
        if(u<0||u>=3)continue
        const i=Math.floor(u),f=u-i
        const cx=centres[i][0]*(1-f)+centres[i+1][0]*f
        const cz=centres[i][2]*(1-f)+centres[i+1][2]*f
        const outside=Math.hypot(x-cx,z-cz)-line[i][3]*(1-f)-line[i+1][3]*f
        for(const j of [i,i+1])extra[j]=Math.max(extra[j],outside)
      }
    }
    // The pinned row already follows the pelvis. Extra space there
    // would wedge fabric between the hip and the swinging hand.
    const allowance=[0,.019,.014,.006]
    for(let i=0;i<4;i++)line[i][3]+=Math.min(allowance[i]*rig.cloth.size,extra[i])
  }
}

// Enclose the actual forward extent of knee plates and studs. Shift and
// grow the existing tapered capsules equally so their backs stay put.
// Sample in bind space once. No additional colliders enter the solver.
function fitKnees(rig, worn, legs) {
  const rest = bind(rig)
  for (const side of ['r','l']) {
    const [thigh, shin] = rig.cloth.legs[side]
    const joint = rest['shin_'+side].at
    let front = joint[2]
    for (const t of worn) {
      if (!t.piece?.startsWith(legs+'/') || t.under) continue
      for (const p of t.p) {
        if (p[0]*joint[0] > 0 && Math.abs(p[1]-joint[1]) < .075*rig.cloth.size) front = Math.max(front,p[2])
      }
    }
    for (const [bone,point,next] of [[rest['thigh_'+side],thigh.at(-1),thigh.at(-2)],[rest['shin_'+side],shin[0],shin[1]]]) {
      const centre = on(bone,point.slice(0,3))
      const extra = Math.min(.022*rig.cloth.size,Math.max(0,front-centre[2]-point[3])*.5)
      const delta = back(bone.axes,[0,0,extra])
      for (const [sample,w] of [[point,1],[next,.35]]) {
        for (let k=0;k<3;k++) sample[k]+=delta[k]*w
        sample[3]+=extra*w
      }
    }
  }
}

// With lay false nobody lays the pieces: that is for pieces.js, which puts on models made beforehand
export function dress(look, loadout = {}, fits = {}, lay = true) {
  loadout = slotsOf(loadout)
  const items = ORDER.filter(slot => loadout[slot]).map(slot => ({ name: loadout[slot], ...ARMOUR[loadout[slot]] })), wear = Object.assign({}, ...items.map(i => i.wear)), hat = items.find(i => i.hair)?.hair
  if (wear.top === 'skin') wear.top = `skin_${look.skin ?? { goblin: 'green', orc: 'green', ogre: 'olive', troll: 'blue', alien: 'grey' }[look.species] ?? 'fair'}`
  const weapons = ['main', 'off'].filter(s => loadout[s]).map(s => held(s, loadout[s]))
  const { parts, rig } = person({ ...look, ...wear, gear: [...(look.gear ?? []), ...weapons, ...(hat ? [{ mount: 'head', parts: [], ...(hat === 'hood' && { covers: 'hair' }) }] : [])] })
  rig.armourKg = Object.fromEntries(items.map(item => [item.slot, armourKilos(item)]))
  // Estimated mass in kg and distance to the centre of mass in metres.
  // Prefer authored values when available. The host can override via player().
  if (weapons.length) {
    const main = loadout.main && weaponOf(loadout.main), off = loadout.off && weaponOf(loadout.off)
    if (main) rig.mainMount = main.mount
    // Retain grip-relative spans only. Shaft endpoints are transformed by
    // the same socket as the held mesh, including left-hand equipment.
    rig.clothTools = weapons.flatMap(({mount,item}) => {
      const tool = item === loadout.main ? main : off
      if (tool.kind !== 'melee' || !/^(hand|upright)_/.test(mount)) return []
      const [lo,hi] = boxOf(tool)
      if (hi[1]-lo[1] < .24) return []
      return [{mount,low:lo[1],high:hi[1],radius:Math.max(.022,Math.min(.045,tool.hold?.r ?? .026))}]
    })
    rig.load = {
      mainKg: main?.kilos ?? (main?.hands === 2 ? 2.6 : main ? 1.15 : 0),
      offKg: off?.kilos ?? (off?.kind === 'shield' ? 2.2 : off ? 1 : 0),
      lever: main?.lever ?? (main?.hands === 2 ? 0.52 : 0.32),
    }
  }
  // Only free-hanging outer armour opts in. Keep it out of the tailoring surface
  // so the leg plates fit the legs and the belt fits the body beneath the drape.
  const owner = items.find(item => item.slot==='chest' && item.drape) ?? items.find(item => item.drape)
  const outer = owner && rig.cloth && parts.find(part => part.shape === 'skirt')
  if (outer) {
    Object.assign(rig.cloth, { lobes: owner.drape.lobes, scallop: owner.drape.scallop, layered: true })
    // Long robes need ease around the top of the trouser leg, especially
    // where it rotates up underneath the pinned waistband.
    if (rig.cloth.long > .7 * rig.cloth.size) {
      for (const [thigh] of Object.values(rig.cloth.legs)) {
        thigh[0][3]+=.012*rig.cloth.size
        thigh[1][3]+=.008*rig.cloth.size
      }
    }
    // The leg profiles from person.js describe trousers. Account for the raised
    // knee caps on both sides of the joint before building the collision net.
    const { kneeClearance = 0, thighClearance = 0 } = ARMOUR[loadout.legs] ?? {}
    for (const [thigh, shin] of Object.values(rig.cloth.legs)) {
      // Taper the extra thickness near the hip so the drape still
      // settles against the belt. The last sample belongs to the knee.
      if (thighClearance) {
        const extra = thighClearance * rig.cloth.size
        thigh[0][3] += extra * 0.65
        for (const point of thigh.slice(1, -1)) point[3] += extra
      }
      if (kneeClearance) {
        thigh.at(-1)[3] += kneeClearance * rig.cloth.size
        shin[0][3] += kneeClearance * rig.cloth.size
      }
    }
  }
  const skin = parts.flatMap(part => part === outer ? [] : build([part], fits).map(t => ({ ...t, ...sorted(part, t) }))), who = tailor(rig, skin)
  for (const { name, on: pieces } of lay ? items : []) {
    const laid = new Map()
    for (const [i, piece] of pieces.entries()) for (const n of SIDED.test(piece.at ?? '') ? ['r', 'l'].filter(n => !piece.only || piece.only === n) : ['']) {
      const base = piece.onto && laid.get(piece.onto + n), at = piece.onto ? base.name : piece.at + (n && `_${n}`), id = `${name}/${i}${n}`
      if (piece.needs === 'neck' && who.places.neck.short) continue
      // A robe hides the legs
      if (wear.robe && piece.at === 'leg') continue
      if (piece.pin) who.pin(build([PINS[piece.pin](piece.tint)].flat(9), fits), at, piece.where, id, { size: piece.size, onto: base })
      else if (piece.cord) who.cord(at, piece.cord, piece, id)
      else {
        const done = who.lay(at, { kind: ARMOUR[name].kind, ...piece, ...(piece.bone?.endsWith('_') && { bone: piece.bone + n }) }, id)
        if (piece.id) laid.set(piece.id + n, done)
      }
    }
  }
  // What is fitted over a skirt holds it, so it goes with the bones and does not hang by itself
  if (outer && owner.slot==='legs') fitThighs(rig,skin)
  if (outer && lay && ARMOUR[loadout.legs]?.on.length) fitKnees(rig,who.worn,loadout.legs)
  // A tabard can be worn without the skirt solver. Sample the front of
  // the fitted thigh plates while their bind-space geometry is available.
  const bib=rig.panels?.find(panel=>panel.kind==='tabard')
  if(bib && loadout.legs){
    const rest=bind(rig)
    let reach=.122*bib.scale
    for(const t of who.worn){
      if(t.under||!t.piece?.startsWith(loadout.legs+'/'))continue
      for(const [x,y,z] of t.p){
        const side=x>0?'l':'r'
        const a=rest['thigh_'+side].at,b=rest['shin_'+side].at
        const u=(y-a[1])/(b[1]-a[1])
        if(u>.12&&u<1)reach=Math.max(reach,z-a[2]-u*(b[2]-a[2])+.009*bib.scale)
      }
    }
    bib.thighRadius=Math.min(.158*bib.scale,reach)
  }
  const drape = outer ? fittedDrape(outer, fits, owner) : []
  const { cloth, ...stiff } = rig, loose = outer || cloth && !['chest', 'waist', 'legs'].some(slot => loadout[slot])
  return { rig: { ...(loose ? rig : stiff), plates: who.plates }, triangles: [...who.skin, ...who.worn, ...drape], who, loadout }
}
// A moment as moodAt gives it, standing ready with what is in the hands. For a player, give it ready from styleOf
export const readyAt = ({ loadout, rig }, play = {}) => moodAt(rig, { ready: styleOf(loadout).ready, ...play })
