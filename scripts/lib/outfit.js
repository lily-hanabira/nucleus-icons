// Bake once per fitted body and loadout. Hosts can store the result with
// structured clone. It contains no scene objects, callbacks or per-frame state.
import { restOf, bonesAt, resting } from './rig.js'
import { carriers, plateRest, platesAt, surfaceAnchor } from './tailor.js'
import { faceDrivers, faceOffset } from './visage.js'
import { displace, panelLinks } from './panels.js'
import { fabricOf } from './fabric.js'
import { gridOf } from './skirt.js'

const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const held = (t,i) => t.weights?.[i] ?? [[t.bone || '',1]]

// Collapse the three supporting corners into per-bone first moments.
// Applying a bone to this sum reproduces the barycentric point after
// skinning, including when the corners have different skin weights.
// The stand-off rotates with the same weights. Holes, rigid helpers and
// authored non-skin bindings retain the tailor's explicit weights.
function moments(t,i,p,hit) {
  const sums = new Map()
  function add(name,w,x,y,z) {
    if (!w) return
    if (!sums.has(name)) sums.set(name,[0,0,0,0])
    const m=sums.get(name)
    m[0]+=w; m[1]+=x*w; m[2]+=y*w; m[3]+=z*w
  }
  if (hit?.triangle) {
    const {triangle,bary}=hit, offset=p.slice()
    for (let j=0;j<3;j++) for(let k=0;k<3;k++) offset[k]-=triangle.p[j][k]*bary[j]
    for (let j=0;j<3;j++) {
      const q=triangle.p[j]
      for(const [name,w] of held(triangle,j)) add(name,w*bary[j],q[0]+offset[0],q[1]+offset[1],q[2]+offset[2])
    }
  } else for(const [name,w] of held(t,i)) add(name,w,...p)
  return sums
}

export function bakeOutfit({rig,triangles}) {
  if (rig.kind!=='biped') throw Error('Expected a fitted biped')
  const bones=new Map(),vertices=new Map(),panels=new Map(),surfaces=new Map()
  const index=[],uv=[],faces=[],normals=[],offsets=[0],terms=[],corrections=[],cloth=[],folds=[]
  const anchors=[],rest=[],links=[],groups=[],nodes=[]
  let attached=0
  function vertex(t,i) {
    const p=t.p[i],n=t.n[i],code=t.corrective?.[i]||0,particle=t.ids?.[i]
    const anchor=surfaceAnchor(p)
    const weights=held(t,i)
    const key=particle!=null?'p'+particle:[t.piece||'',p,n,weights,code].join('|')
    if (vertices.has(key)) return vertices.get(key)
    const id=vertices.size
    vertices.set(key,id)
    if(anchor?.node!=null) nodes.push(id,anchor.node)
    rest.push(p)
    normals.push(...n)
    if(code) corrections.push(id,code)
    if(particle!=null) cloth.push(id,particle)
    else {
      if(anchor?.hit?.triangle) attached++
      for(const [name,m] of moments(t,i,p,anchor?.hit)) {
        if(!bones.has(name)) bones.set(name,bones.size)
        terms.push(bones.get(name),...m)
      }
    }
    offsets.push(terms.length)
    // Underlayers and raised stitching use the same deformation as
    // the outer face. Do not bend rigid trims, pins or the weapon.
    const material=anchor?.material ?? fabricOf(t.texture)
    const soft=material==='cloth'||material==='leather'
    if (soft && particle==null && !t.loose && !t.bone && (anchor || !t.piece)) {
      const group=anchor ?? p.join(',')
      if(!panels.has(group)){
        panels.set(group,groups.length)
        groups.push({id,material,anchor,members:[],neighbour:-1,best:0})
      }
      const g=panels.get(group)
      groups[g].members.push(id)
      anchors[id]=g
    }
    return id
  }
  for(const t of triangles) {
    const {texture,piece,line,double,shadow,under,seam,zone,hair}=t
    const info={texture,underTexture:t.underTexture,piece,line,double,shadow,under,seam,zone,hair}
    const key=JSON.stringify(info)
    if(!surfaces.has(key))surfaces.set(key,{id:surfaces.size,info})
    faces.push(surfaces.get(key).id)
    const ids=[0,1,2].map(i=>vertex(t,i))
    index.push(...ids)
    for(let i=0;i<3;i++) {
      uv.push(...(t.t?.[i]??[0,0]))
      const group=groups[anchors[ids[i]]]
      if(!group || t.seam || t.under)continue
      for(const j of ids){
        const peer=groups[anchors[j]]
        if(!peer || peer===group)continue
        const a=rest[group.id],b=rest[peer.id],len=distance(a,b)
        if(len<.004||len>.16)continue
        const score=group.anchor && peer.anchor ?
          Math.abs(group.anchor.v-peer.anchor.v)/len : Math.abs(a[1]-b[1])/len
        if(score>group.best){group.best=score;group.neighbour=peer.id}
      }
    }
  }
  // Fold wavelengths are in metres, independent of atlas UV density.
  // Leather takes a broader, much shallower crease than textile.
  for(const {id,material,anchor,members,neighbour} of groups) {
    if(neighbour<0)continue
    const p=rest[id],leather=material==='leather',size=anchor?.scale||1
    const along=anchor?anchor.v*anchor.span:p[1]
    const across=anchor?anchor.u*.031:p[0]*9
    const phase=along/(size*(leather?.108:.073))*Math.PI*2+1.6*Math.sin(across)+p[2]*8
    const edge=anchor?Math.min(1,anchor.v*6,(1-anchor.v)*6):1
    const amplitude=(leather?.0024:.006)*size*edge
    if(amplitude<=0)continue
    folds.push(id,neighbour,distance(p,rest[neighbour]),amplitude,Math.sin(phase),Math.cos(phase),links.length,members.length)
    links.push(...members)
  }
  const fittedRig = structuredClone(rig)
  for(const sheet of fittedRig.panels ?? []) sheet.constraints ??= panelLinks(sheet)
  return {
    version:1,nodes:Uint32Array.from(nodes),rig:fittedRig,attached,bones:[...bones.keys()],
    materials:Array.from(surfaces.values(),s=>s.info),
    index:Uint32Array.from(index),uv:Float32Array.from(uv),faces:Uint32Array.from(faces),
    normals:Float32Array.from(normals),offsets:Uint32Array.from(offsets),terms:Float32Array.from(terms),
    corrections:Uint32Array.from(corrections),cloth:Uint32Array.from(cloth),
    folds:Float32Array.from(folds),links:Uint32Array.from(links)
  }
}

function normalise(n,x,y,z){
  const inv=1/(Math.sqrt(x*x+y*y+z*z)||1)
  n[0]=x*inv;n[1]=y*inv;n[2]=z*inv
}

// A player owns its output. Never retain the triangle view as a snapshot.
// Independent players may share the same immutable bake.
export function outfitInstance(bake) {
  if(bake.version!==1)throw Error('Unknown outfit version')
  const {rig,bones,index,uv,faces,normals,offsets,terms,corrections,folds,links,cloth}=bake
  const rest=restOf(rig),from={...rest,...plateRest(rig.plates??{})}
  const vertices=offsets.length-1,positions=new Float32Array(vertices*3),directions=new Float32Array(vertices*3)
  const views=buffer=>Array.from({length:vertices},(_,i)=>buffer.subarray(i*3,i*3+3))
  const p=views(positions),n=views(directions)
  let triangles
  const triangleView=()=>triangles??=Array.from(faces,(m,i)=>{
    const a=3*i,b=index[a],c=index[a+1],d=index[a+2]
    return {...bake.materials[m],p:[p[b],p[c],p[d]],n:[n[b],n[c],n[d]],
      t:[0,1,2].map(j=>[uv[2*(a+j)],uv[2*(a+j)+1]])}
  })
  const identity={turn:[[1,0,0],[0,1,0],[0,0,1]],at:[0,0,0]}
  const grid=rig.cloth&&gridOf(rig.cloth)
  const strain=new Float32Array(folds.length/8)
  function deform({stance,cloth:live,air,panels}) {
    const to=bonesAt(rig,stance)
    const transforms=carriers(from,{...to,...platesAt(rig.plates??{},rest,to)})
    const palette=bones.map(name=>name?transforms[name]:identity)
    for(let i=0;i<vertices;i++) {
      if(offsets[i]===offsets[i+1])continue
      const j=i*3,nx=normals[j],ny=normals[j+1],nz=normals[j+2]
      let x=0,y=0,z=0,u=0,v=0,w=0
      for(let k=offsets[i];k<offsets[i+1];k+=5) {
        const {turn:[a,b,c],at}=palette[terms[k]]
        const weight=terms[k+1],dx=terms[k+2],dy=terms[k+3],dz=terms[k+4]
        x+=a[0]*dx+b[0]*dy+c[0]*dz+at[0]*weight
        y+=a[1]*dx+b[1]*dy+c[1]*dz+at[1]*weight
        z+=a[2]*dx+b[2]*dy+c[2]*dz+at[2]*weight
        u+=(a[0]*nx+b[0]*ny+c[0]*nz)*weight
        v+=(a[1]*nx+b[1]*ny+c[1]*nz)*weight
        w+=(a[2]*nx+b[2]*ny+c[2]*nz)*weight
      }
      positions[j]=x;positions[j+1]=y;positions[j+2]=z
      normalise(n[i],u,v,w)
    }
    if(corrections.length&&rest.eye_l&&rest.eye_r){
      const drivers=faceDrivers(stance),size=distance(rest.eye_l.at,rest.eye_r.at)/.0644
      for(let i=0;i<corrections.length;i+=2){
        const id=corrections[i],code=corrections[i+1]
        if(!drivers[code>>>24])continue
        const [x,y,z]=faceOffset(code,drivers),[a,b,c]=to.head.axes
        for(let k=0;k<3;k++)p[id][k]+=size*(a[k]*x+b[k]*y+c[k]*z)
      }
    }
    // Read every unwrinkled edge before applying any displacement.
    // Compression gathers fabric. Extension draws the shallow set folds flat.
    for(let k=0;k<folds.length;k+=8){
      const ratio=distance(p[folds[k]],p[folds[k+1]])/folds[k+2]
      strain[k/8]=Math.min(1,Math.max(0,.14+(1-ratio)*4.5))
    }
    for(let k=0;k<folds.length;k+=8){
      const id=folds[k],strength=strain[k/8]*folds[k+3]
      const lift=strength*(.54+.46*folds[k+4]),slope=strength*36*folds[k+5]
      const x=n[id][0],y=n[id][1],z=n[id][2]
      for(let j=folds[k+6],end=j+folds[k+7];j<end;j++){
        const a=p[links[j]],b=n[links[j]]
        a[0]+=x*lift;a[1]+=y*lift;a[2]+=z*lift
        normalise(b,b[0],b[1]-slope,b[2])
      }
    }
    if(panels && bake.nodes) for(let j=0;j<bake.nodes.length;j+=2){
      const id=bake.nodes[j]
      displace(p[id],n[id],panels,bake.nodes[j+1])
    }
    if(cloth.length){
      const points=live??resting(rig,stance,air),{cols,rows}=grid
      for(let j=0;j<cloth.length;j+=2){
        const id=cloth[j],i=cloth[j+1],col=i%cols
        const a=3*Math.max(col,i-cols),b=3*Math.min((rows-1)*cols+col,i+cols)
        const c=3*(i+(col? -1:cols-1)),d=3*(i+(col===cols-1?1-cols:1))
        const x=points[b]-points[a],y=points[b+1]-points[a+1],z=points[b+2]-points[a+2]
        const u=points[d]-points[c],v=points[d+1]-points[c+1],w=points[d+2]-points[c+2]
        for(let axis=0;axis<3;axis++)p[id][axis]=points[3*i+axis]
        normalise(n[id],y*w-z*v,z*u-x*w,x*v-y*u)
      }
    }
  }
  function update(pose){
    deform(pose)
    return triangleView()
  }
  return {update,deform,positions,directions,get triangles(){return triangleView()},strain,rig,index}
}
