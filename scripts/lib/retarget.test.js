import assert from 'node:assert/strict'
import {person} from './person.js'
const profile = look => JSON.parse(JSON.stringify(person(look).rig)).retarget
const a = profile({heightCm:155})
const b = profile({heightCm:192,retarget:{preset:'conservative',knee:113}})
assert.equal(b.limits.knee,113)
assert.ok(a.limits.roll>b.limits.roll)
assert.ok(b.contacts.foot_l.points[3][2]>a.contacts.foot_l.points[3][2])
assert.ok(b.contacts.hand_l.radius>a.contacts.hand_l.radius)
assert.equal(b.parents.foot_l,'shin_l')
assert.equal(b.supports.full.length,15)
for (const retarget of [{preset:'missing'},{twist:-1},{footSpeed:NaN},{other:5}])
  assert.throws(()=>profile({retarget}),RangeError)
console.log('Retarget measurements, overrides, validation and JSON roundtrip passed')
import {bind,measure} from './humanoid.js'
import {rigForManifest} from './retarget.js'
import {readFileSync} from 'node:fs'
const assets = JSON.parse(readFileSync(new URL('../../src/props.json',import.meta.url)))
let checked = 0
for(const {rig} of Object.values(assets)){
 const data = rigForManifest(rig,bind,measure)
 if(rig?.kind!=='biped' || rig.humanProfile===false){assert.equal(data,rig);continue}
 const profile=JSON.parse(JSON.stringify(data)).retarget
 assert.equal(profile.version,1)
 assert.ok(profile.contacts.foot_l.points.flat().every(Number.isFinite))
 checked++
}
assert.ok(checked>0)
console.log(checked,'biped manifest records checked')

