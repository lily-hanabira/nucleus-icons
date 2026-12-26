// Fast checks without building or rendering the wardrobe.
import assert from 'node:assert/strict'
import { contacts } from './lib/cloth-contacts.js'
import { person } from './lib/person.js'
import { player, restOf } from './lib/rig.js'
import { mount } from './lib/humanoid.js'

const {rig}=person({build:'athletic'})
const rest=restOf(rig)
const point=(p,w=1)=>({cols:1,length:1,free:[w],now:Float64Array.from(p),old:Float64Array.from(p)})
const fixed=point([0,1,0],0), free=point([.005,1,0])
contacts(rig,[fixed,free])(rest,null,.016)
assert.equal(fixed.now[0],0)
assert.ok(free.now[0]>.02 && free.old[0]>.019)
const socket='upright_r'
const tool={mount:socket,low:-.85,high:.8,radius:.024}
const grip=mount(rig,socket,rest)
const shaft=point([grip.at[0]+.005,grip.at[1]-.2,grip.at[2]])
const solve=contacts({...rig,clothTools:[tool]},[shaft])
solve(rest,null,0)
assert.equal(shaft.now[0],grip.at[0]+.005)
solve(rest,null,.016)
assert.ok(shaft.now[0]-grip.at[0]>.03)

// Changing the carried inertia must change the strike and recovery.
function stride(mass) {
  const actor=player({...rig,mainMount:socket},{ready:'carry_staff',move:'run',load:{mainKg:mass,lever:.52}})
  const values=[]
  for(let i=0;i<110;i++){
    if(i===12)actor.play('swing_1h',.09)
    const {stance:s}=actor.step(1/75)
    assert.ok([s.twist,s.roll,s.lean,s.pour,...s.hands.flat(),...s.feet.flat()].every(Number.isFinite))
    values.push(s.twist)
  }
  return values
}
const light=stride(.7), heavy=stride(4)
assert.ok(heavy.some((v,i)=>Math.abs(v-light[i])>1))
assert.ok(heavy.every((v,i)=>!i||Math.abs(v-heavy[i-1])<16))
console.log('Pinned contact, moving cloth, shaft clearance and loaded stride passed')
