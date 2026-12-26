import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stands } from './lib/shoe.js'
import { ankleTarget, toesOf } from './lib/humanoid.js'
import { dress } from './lib/equipment.js'
import { player, speedOf } from './lib/rig.js'
import { bakeOutfit, outfitInstance } from './lib/outfit.js'
const fits=Object.fromEntries(Object.entries(JSON.parse(readFileSync(new URL('../src/textures/surfaces.json',import.meta.url)))).map(([k,v])=>[k,v.fit]))
const who=dress({build:'stocky',face:'feminine',skin:'fair',frame:-.8,cut:'bald',socks:'tights_bronze'},
  {chest:'blouse_navy',legs:'skirt_wine',feet:'shoes_block_heel'},fits)
const baked=bakeOutfit(who), rig=baked.rig, actor=player(rig,{move:'walk'})
assert.ok(speedOf(rig,'walk') < speedOf({...rig,shoes:undefined},'walk'))
assert.ok(baked.materials.some(m=>m.texture==='tights_bronze' && m.underTexture==='skin_fair'))
assert.ok(rig.panels.some(s=>s.kind==='blouse'))
const flexAt=(name,tilt,y=0)=>ankleTarget({...rig,shoes:stands(name)},{
  feet:[[-.08,y,0],[.08,y,0]], tilt:[tilt,tilt], toes:[0,0], loose:0, plant:1
},0).give
const shoes=['turnshoe','pump','stiletto','platform','clog']
const angles=shoes.map(name=>flexAt(name,25))
for(const [i,name] of shoes.entries()){
  assert.equal(flexAt(name,-10),0)
  assert.equal(flexAt(name,25,.2),0)
  assert.ok(angles[i]>0 && angles[i]<=stands(name).flex)
  if(i) assert.ok(angles[i]<angles[i-1])
}
console.log('Toe bend at 25 degrees',shoes.map((n,i)=>[n,angles[i].toFixed(2)]))
const ball=toesOf(rig)
let blended=0
for(const t of who.triangles){
  if(!['calf_tan','gum_black','suede'].includes(t.texture)) continue
  t.weights?.forEach((weights,i)=>{
    const toe=weights.find(([b])=>b.startsWith('toe_'))?.[1]??0
    if(t.p[i][2]<ball.at-ball.over) assert.equal(toe,0)
    if(toe>0 && toe<1) blended++
  })
}
assert.ok(blended>0,'Expected shared foot and toe weights on the shoe')
const body=outfitInstance(baked)
for(let i=0;i<24;i++){
  const pose=actor.step(1.05/24)
  body.deform(pose)
  assert.ok(pose.cloth.every(Number.isFinite) && pose.panels.every(Number.isFinite))
  assert.ok(body.positions.every(Number.isFinite) && body.directions.every(Number.isFinite))
}
console.log('Full walk, heel stride, hosiery underlay, free hem and skirt passed')
