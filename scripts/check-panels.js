// Focused checks for animated garment sheets and shared baked geometry.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dress, SETS } from './lib/equipment.js'
import { wear } from './lib/pieces.js'
import { bakeOutfit, outfitInstance } from './lib/outfit.js'
import { player, posed } from './lib/rig.js'

const surfaces = JSON.parse(readFileSync(new URL('../src/textures/surfaces.json', import.meta.url)))
const fits = Object.fromEntries(Object.entries(surfaces).map(([k,v])=>[k,v.fit]))
for (const [family, fit, loadout, kinds] of [
  ['robe', dress, {chest:SETS.mage.chest, waist:SETS.mage.waist}, ['sleeve','sleeve']],
  ['layers', wear, {tabard:'tabard_red',back:'cape_navy'}, ['tabard','cape']],
]) {
  const who = fit({build:'average',cut:'bald'},loadout,fits)
  for (const t of who.triangles) {
    if (t.piece?.startsWith('cape_navy/0') || t.piece?.startsWith('tabard_red/0') || t.piece?.startsWith('mage_vestment/1')) {
      assert.ok(t.double && !t.under)
    }
  }
  const baked = structuredClone(bakeOutfit(who))
  const {rig,nodes}=baked
  assert.deepEqual(rig.panels.map(s=>s.kind),kinds)
  assert.ok(nodes.length)
  const actor=player(rig,{move:'run'}), other=player(rig,{move:'run'})
  const instance=outfitInstance(baked)
  const first=actor.step(.016)
  const frozen=first.panels.slice()
  const twin=other.step(.016)
  assert.notEqual(twin.panels,first.panels)
  assert.deepEqual(twin.panels,frozen)
  actor.play('swing_1h')
  let pose
  for(let i=0;i<12;i++){
    pose=actor.step(.04)
    assert.ok(pose.panels.every(Number.isFinite))
  }
  assert.deepEqual(twin.panels,frozen)
  const held=pose.panels.slice()
  assert.deepEqual(actor.step(0).panels,held)
  if (family==='robe') assert.ok(pose.cloth?.every(Number.isFinite))
  const bound=new Set(nodes.filter((_,i)=>i%2===1))
  for(const sheet of rig.panels){
    assert.ok(sheet.constraints.length)
    let moved=0, pinned=0
    for(const [i,w] of sheet.free.entries()){
      const at=(sheet.start+i)*6
      const d=Math.hypot(...pose.panels.subarray(at,at+3))
      if(w===0){assert.equal(d,0);pinned++}
      else if(bound.has(sheet.start+i)) moved=Math.max(moved,d)
    }
    assert.ok(pinned>0 && moved>.001 && moved<.6)
    console.log(sheet.kind,pinned,'pins, maximum current offset',Math.round(moved*1000),'mm')
  }
  instance.deform(pose)
  const before=instance.positions.slice()
  instance.deform({...pose,panels:undefined})
  assert.ok(instance.positions.every(Number.isFinite))
  assert.ok(before.some((x,i)=>Math.abs(x-instance.positions[i])>.001))
  const legacy=posed(who.triangles,who.rig,pose)
  assert.ok(legacy.every(t=>t.p.every(p=>p.every(Number.isFinite))))
}
