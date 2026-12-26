// Secondary cloth on the fitted pattern grid. Per-player history is separate
// from the immutable rig. A node drives both faces, its edges and its welts.
import { contacts } from './cloth-contacts.js'
import { carriers, plateRest, platesAt } from './tailor.js'

export function panelPlayers(rig, rest) {
  const panels = rig.panels ?? []
  const sheets = panels.map(makeSheet)
  const output = new Float32Array(sheets.reduce((sum,s) => sum+s.length,0)*6)
  const plates = rig.plates ?? {}
  const needPlates = panels.some(s => s.weights.some(w => w.some(([bone]) => plates[bone])))
  const from = needPlates ? {...rest,...plateRest(plates)} : rest
  const collide=contacts(rig,sheets)
  let posed=false
  return (bones,dt,wind,net) => {
    // Re-evaluating the skeletal target at a pause must not alter the
    // stored contact offsets or recompute normals from another pose.
    if(posed && dt===0)return output
    posed=true
    const moves = carriers(from,needPlates ? {...bones,...platesAt(plates,rest,bones)} : bones)
    for (const sheet of sheets) sheet.advance(moves,bones,dt,wind)
    collide(bones,net,dt)
    for (const sheet of sheets) sheet.write(output)
    return output
  }
}

export function panelLinks({points,free,cols,closed}) {
  const length=free.length, rows=length/cols
  const edges=[]
  const at=(r,c)=>r*cols+(c+cols)%cols
  function tie(i,j,k) {
    const a=3*i,b=3*j, sum=free[i]+free[j]
    if (!sum) return
    const distance=Math.hypot(points[a]-points[b],points[a+1]-points[b+1],points[a+2]-points[b+2])
    edges.push(a,b,distance,k*free[i]/sum,k*free[j]/sum)
  }
  for(let i=0;i<length;i++){
    const c=i%cols,r=Math.floor(i/cols)
    if(closed||c+1<cols) tie(i,at(r,c+1),.92)
    if(closed||c+2<cols) tie(i,at(r,c+2),.2)
    if(r+1<rows){
      tie(i,i+cols,.98)
      if(closed||c+1<cols) tie(i,at(r+1,c+1),.36)
      if(closed||c>0) tie(i,at(r+1,c-1),.36)
    }
    if(r+2<rows) tie(i,i+2*cols,.26)
    // Keep a broad strip under tension as it passes between bent knees.
    if(!closed && cols<=20){
      if(c===0) tie(i,i+cols-1,.72)
      if(r+4<rows) tie(i,i+4*cols,.53)
      if(c+4<cols) tie(i,i+4,.56)
    }
  }
  return Float32Array.from(edges)
}

function makeSheet({kind,cols,closed,points,weights,start,free,scale,constraints,thighRadius=.122*scale}) {
  const at=(r,c)=>r*cols+(c+cols)%cols
  const length = free.length, rows = length/cols
  const buffer = () => new Float32Array(3*length)
  const now=buffer(), old=buffer(), target=buffer(), last=buffer(), goal=buffer()
  const blouse=kind==='blouse'
  const cape=kind==='cape', sleeve=kind==='sleeve'
  const links=constraints ?? panelLinks({points,free,cols,closed})
  let initial=true
  function project(){
    for(let j=0;j<links.length;j+=5){
      const a=links[j],b=links[j+1]
      const x=now[b]-now[a],y=now[b+1]-now[a+1],z=now[b+2]-now[a+2]
      const d=Math.sqrt(x*x+y*y+z*z)||1
      const error=(1-links[j+2]/d)*(d<links[j+2]?.55:1)
      const u=error*links[j+3],v=error*links[j+4]
      now[a]+=x*u;now[a+1]+=y*u;now[a+2]+=z*u
      now[b]-=x*v;now[b+1]-=y*v;now[b+2]-=z*v
    }
  }

  // Limit travel around the fitted shell. The tabard and cape stay on
  // opposite sides of the torso. Sleeve ease comes from the flared cuff.
  function constrain(forward){
    let cx=0,cy=0,cz=0
    for(let i=0;i<length;i++){
      const a=i*3,t=free[i]
      if(!t)continue
      if((sleeve||blouse) && i%cols===0){
        cx=cy=cz=0
        for(let j=a;j<a+cols*3;j+=3){cx+=goal[j];cy+=goal[j+1];cz+=goal[j+2]}
        cx/=cols;cy/=cols;cz/=cols
      }
      let x=now[a]-goal[a],y=now[a+1]-goal[a+1],z=now[a+2]-goal[a+2]
      if(sleeve||blouse){
        // Keep cuffs around the forearm and loose hems outside the waist.
        const u=goal[a]-cx,v=goal[a+1]-cy,w=goal[a+2]-cz
        const r=Math.sqrt(u*u+v*v+w*w)||1
        const push=Math.max(0,(blouse ? r-.009*scale*t : Math.min(.043*scale,r))-r-(u*x+v*y+w*z)/r)/r
        x+=push*u;y+=push*v;z+=push*w
      }else{
        const depth=x*forward[0]+y*forward[1]+z*forward[2]
        const push=cape?Math.min(0,.006-depth):Math.max(0,-.004-depth)
        x+=forward[0]*push;y+=forward[1]*push;z+=forward[2]*push
      }
      const limit=scale*t*(cape?.41:sleeve?.065:blouse?.035:.23)
      const ratio=Math.min(1,limit/(Math.sqrt(x*x+y*y+z*z)||1))
      now[a]=goal[a]+x*ratio
      now[a+1]=Math.max(.009,goal[a+1]+y*ratio)
      now[a+2]=goal[a+2]+z*ratio
    }
  }

  // Protect the front of the tabard against the actual bent leg segments.
  // Limit inward travel on the inner half of each leg so a knee cannot
  // pull the centre seam into the gap between the thighs.
  function avoid(a,b,radius,front){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
    // The front panel must stay on the forward side even after a fast
    // step leaves a node completely behind the capsule. Intersect a ray
    // along the pelvis forward vector with the swept leg sphere.
    const along=dx*front[0]+dy*front[1]+dz*front[2]
    const len=dx*dx+dy*dy+dz*dz
    const lateral=Math.max(1e-10,len-along*along)
    for(let i=0;i<length;i++){
      if(!free[i])continue
      const j=3*i,x=now[j]-a[0],y=now[j+1]-a[1],z=now[j+2]-a[2]
      const depth=x*front[0]+y*front[1]+z*front[2]
      const mid=(x*dx+y*dy+z*dz-depth*along)/lateral
      const room=radius*radius-x*x-y*y-z*z+depth*depth+mid*mid*lateral
      if(room<=0)continue
      const t=Math.max(0,Math.min(1,mid+along*Math.sqrt(room/(lateral*len||1))))
      const reach=room-(t-mid)**2*lateral
      if(reach<=0)continue
      const push=t*along+Math.sqrt(reach)-depth
      if(push<=0)continue
      for(let k=0;k<3;k++){
        now[j+k]+=front[k]*push
        old[j+k]+=front[k]*push
      }
    }
  }

  // Spread a knee's forward displacement along the weft. A strip must
  // bridge the gap between the legs instead of folding through a plate
  // where adjacent nodes fall on opposite sides of its silhouette.
  function bridge(front){
    for(let row=0;row<length;row+=cols){
      for(const dir of [1,-1]){
        let depth=-Infinity
        for(let i=0;i<cols;i++){
          const node=row+(dir===1?i:cols-1-i)
          if(!free[node])continue
          const j=3*node
          const d=now[j]*front[0]+now[j+1]*front[1]+now[j+2]*front[2]
          const push=Math.max(0,depth-d)
          for(let k=0;k<3;k++){
            now[j+k]+=front[k]*push
            old[j+k]+=front[k]*push
          }
          depth=d+push-.005*scale
        }
      }
    }
  }

  function advance(moves,bones,dt,wind){
    target.fill(0)
    for(let i=0;i<length;i++){
      const j=i*3,x=points[j],y=points[j+1],z=points[j+2]
      for(const [name,w] of weights[i]){
        const {turn:[a,b,c],at}=moves[name]
        for(let k=0;k<3;k++)target[j+k]+=w*(a[k]*x+b[k]*y+c[k]*z+at[k])
      }
    }
    if(!initial && dt===0)return
    if(initial){
      last.set(target);old.set(target);now.set(target)
      initial=false
    }
    const steps=Math.max(1,Math.ceil(dt*120)), h=dt/steps, drag=Math.exp(-h*(sleeve?9:6))
    const pull=sleeve?168:blouse?108:cape?9:20
    for(let step=1;step<=steps&&dt>0;step++){
      for(let j=0;j<now.length;j++){
        const w=free[Math.floor(j/3)],k=j%3,p=now[j]
        goal[j]=last[j]+(target[j]-last[j])*step/steps
        const accel=wind[k]*(cape?2.8:1.6)-(k===1?9.8:0)+(goal[j]-p)*pull
        now[j]=w?p+(p-old[j])*drag+accel*h*h:goal[j]
        old[j]=p
      }
      for(let r=0;r<4;r++){
        project()
        const front=bones.hips.axes[2]
        constrain(front)
        if(kind==='tabard'){
          avoid(bones.thigh_r.at,bones.shin_r.at,thighRadius,front)
          avoid(bones.thigh_l.at,bones.shin_l.at,thighRadius,front)
          avoid(bones.shin_r.at,bones.foot_r.at,.105*scale,front)
          avoid(bones.shin_l.at,bones.foot_l.at,.105*scale,front)
          if(r===3)bridge(front)
        }
      }
    }
    last.set(target)
  }
  function write(out){
    for(let i=0;i<length;i++){
      const o=(start+i)*6
      for(let k=0;k<3;k++)out[o+k]=now[3*i+k]-target[3*i+k]
      const r=Math.floor(i/cols),c=i%cols
      const a=3*at(r,!closed&&!c?c:c-1),b=3*at(r,!closed&&c===cols-1?c:c+1)
      const u=3*Math.max(c,i-cols),v=3*Math.min((rows-1)*cols+c,i+cols)
      const x=now[b]-now[a],y=now[b+1]-now[a+1],z=now[b+2]-now[a+2]
      const dx=now[v]-now[u],dy=now[v+1]-now[u+1],dz=now[v+2]-now[u+2]
      const nx=y*dz-z*dy,ny=z*dx-x*dz,nz=x*dy-y*dx
      const inv=free[i]/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
      out[o+3]=nx*inv;out[o+4]=ny*inv;out[o+5]=nz*inv
    }
  }
  return {advance,write,length,now,old,free,cols,closed}
}

export function displace(p,n,data,node) {
  const j=node*6
  const x=data[j+3],y=data[j+4],z=data[j+5]
  const sign=(n[0]*x+n[1]*y+n[2]*z<0?-1:1)*.84
  for(let k=0;k<3;k++){
    p[k]+=data[j+k]
    n[k]=n[k]*.32+sign*data[j+3+k]
  }
  const inv=1/(Math.sqrt(n[0]**2+n[1]**2+n[2]**2)||1)
  for(let k=0;k<3;k++)n[k]*=inv
}
