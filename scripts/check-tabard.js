import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dress, equip, SETS } from './lib/equipment.js'
import { bakeOutfit, outfitInstance } from './lib/outfit.js'
import { player } from './lib/rig.js'
import { surfaceAnchor } from './lib/tailor.js'

const fits=Object.fromEntries(Object.entries(JSON.parse(readFileSync(new URL('../src/textures/surfaces.json',import.meta.url)))).map(([k,v])=>[k,v.fit]))
const legacy={neck:'tabard_red'}
const {loadout,freed}=equip(legacy,'neck',SETS.black.neck)
assert.deepEqual(legacy,{neck:'tabard_red'})
assert.deepEqual(loadout,{neck:SETS.black.neck,tabard:'tabard_red'})
assert.deepEqual(freed,[])
assert.deepEqual(equip(loadout,'tabard','tabard_navy').freed,['tabard_red'])
assert.deepEqual(equip(loadout,'tabard',null).loadout,{neck:SETS.black.neck})
const who=dress({build:'slim',frame:-.65},{...loadout,chest:SETS.black.chest,waist:SETS.black.waist},fits)
const [panel]=who.rig.panels
assert.equal(panel.kind,'tabard')
const ids=new Map()
const skin=who.triangles.filter(t=>t.piece?.startsWith('tabard_red/') && !t.seam)
for(const t of skin)for(const p of t.p){
  const node=surfaceAnchor(p).node
  if(ids.has(node))assert.equal(ids.get(node),p)
  ids.set(node,p)
}
assert.equal(ids.size,panel.free.length)
assert.equal(skin.length,2*(panel.cols-1)*(ids.size/panel.cols-1))
assert.ok(panel.free[0]>.95 && panel.free.at(-1)===0)
const baked=bakeOutfit(who), body=outfitInstance(baked)
const actor=player(baked.rig,{move:'run'})
actor.play('swing_1h')
for(let i=0;i<16;i++){
  const pose=actor.step(.06)
  body.deform(pose)
  assert.ok(body.positions.every(Number.isFinite))
  for(let j=0;j<panel.free.length;j++)if(!panel.free[j]){
    assert.equal(Math.hypot(...pose.panels.subarray(j*6,j*6+3)),0)
  }
}
console.log(ids.size,'shared grid nodes,',skin.length,'connected faces, 16 poses')
