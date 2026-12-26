// Near-field contact in actor-local metres. Only adjacent hash buckets
// are visited. Update the previous position too so separation isn't a kick.
import { mount } from './humanoid.js'

const cell=.04
const hash=(x,y,z)=>((x*73856093)^(y*19349663)^(z*83492791))&8191

export function contacts(rig,sheets){
  const tools=rig.clothTools ?? []
  const groups=sheets.slice()
  const robe=rig.cloth
  if(robe) groups.push({cols:robe.cols,closed:true,length:robe.cols*(robe.rows+1)})
  const count=groups.reduce((sum,g)=>sum+g.length,0)
  const head=new Int32Array(8192),next=new Int32Array(count)
  const owner=new Uint16Array(count),index=new Uint32Array(count)
  const weight=new Float32Array(count)
  let n=0
  for(const [id,g] of groups.entries())for(let j=0;j<g.length;j++,n++){
    owner[n]=id
    index[n]=j
    weight[n]=g.free ? g.free[j] : +(j>=g.cols)
  }
  const spans=tools.map(()=>new Float64Array(6))
  let started=false
  function move(i,x,y,z){
    if(!weight[i])return
    const {now,old}=groups[owner[i]],j=3*index[i]
    now[j]+=x; now[j+1]+=y; now[j+2]+=z
    old[j]+=x*.96; old[j+1]+=y*.96; old[j+2]+=z*.96
  }
  function separate(i,j){
    const same=owner[i]===owner[j]
    const g=groups[owner[i]],h=groups[owner[j]]
    const a=index[i],b=index[j],sum=weight[i]+weight[j]
    if(!sum)return
    if(same){
      const dc=Math.abs(a%g.cols-b%g.cols)
      if(Math.abs(Math.floor(a/g.cols)-Math.floor(b/g.cols))<=2 &&
        (dc<=2 || (g.closed && g.cols-dc<=2)))return
    }
    const x=g.now[3*a]-h.now[3*b],y=g.now[3*a+1]-h.now[3*b+1],z=g.now[3*a+2]-h.now[3*b+2]
    const d2=x*x+y*y+z*z, gap=same?.014:.029
    if(d2>=gap*gap)return
    const d=Math.sqrt(d2),k=(gap-d)*.75/sum
    const u=d?x/d:0,v=d?y/d:0,w=d?z/d:1
    move(i,u*k*weight[i],v*k*weight[i],w*k*weight[i])
    move(j,-u*k*weight[j],-v*k*weight[j],-w*k*weight[j])
  }
  function shaft(a,b,c,x,y,z,r){
    const dx=x-a,dy=y-b,dz=z-c,inv=1/(dx*dx+dy*dy+dz*dz||1)
    const lo=Math.min(a,x)-r,hi=Math.max(a,x)+r
    for(let i=0;i<count;i++){
      if(!weight[i])continue
      const p=groups[owner[i]].now,j=3*index[i]
      if(p[j]<lo||p[j]>hi)continue
      const u=p[j]-a,v=p[j+1]-b,w=p[j+2]-c
      const t=Math.max(0,Math.min(1,(u*dx+v*dy+w*dz)*inv))
      const q=u-t*dx,s=v-t*dy,l=w-t*dz,d2=q*q+s*s+l*l
      if(d2>=r*r)continue
      const d=Math.sqrt(d2)
      if(d<1e-8)move(i,r,0,0)
      else move(i,q*(r/d-1),s*(r/d-1),l*(r/d-1))
    }
  }
  return (bones,net,dt)=>{
    if(dt<=0)return
    if(robe){
      const g=groups.at(-1)
      g.now=net.points; g.old=net.previous
    }
    head.fill(-1)
    for(let i=0;i<count;i++){
      const p=groups[owner[i]].now,j=3*index[i]
      const x=Math.floor(p[j]/cell),y=Math.floor(p[j+1]/cell),z=Math.floor(p[j+2]/cell)
      for(let u=x-1;u<=x+1;u++)for(let v=y-1;v<=y+1;v++)for(let w=z-1;w<=z+1;w++){
        for(let l=head[hash(u,v,w)];l>=0;l=next[l])separate(i,l)
      }
      const bucket=hash(x,y,z)
      next[i]=head[bucket];head[bucket]=i
    }
    // Sweep along the hand's motion between animation samples. Bound the
    // cost of unusually fast cuts and resets.
    for(let i=0;i<tools.length;i++){
      const tool=tools[i],prev=spans[i],grip=mount(rig,tool.mount,bones)
      const point=t=>grip.at.map((x,k)=>x+grip.axes[1][k]*grip.size*t)
      const ends=[...point(tool.low),...point(tool.high)]
      if(!started)prev.set(ends)
      const radius=.011+tool.radius*grip.size
      const delta=ends.map((x,k)=>x-prev[k])
      const steps=Math.min(8,Math.max(1,Math.ceil(Math.hypot(...delta)/radius)))
      for(let s=1;s<=steps;s++)shaft(...ends.map((x,k)=>prev[k]+delta[k]*s/steps),radius)
      prev.set(ends)
    }
    started=true
  }
}
