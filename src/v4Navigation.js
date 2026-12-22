// Bounded deterministic two-dimensional wildlife navigation.
// The planner takes terrain data, not renderer or camera state. Callers
// retain the returned route and sample it using their absolute game clock.
import {habitats,clearing,isCreek,creekCenter,creekWidth} from "./landscape.js";
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

export function ohioNavigationSpace(site,extra=[]){
 const h=habitats[site],half=clearing[site];
 if(!h)return null;
 // Actual groves and alternating flank islands in ohioWorld. These
 // conservative envelopes also account for their branches and undergrowth.
 const obstacles=h.groves.flatMap(([x,d])=>[
  {x,z:-d,r:6},
  {x:-Math.sign(x)*h.half*.64,z:-d,r:7}
 ]);
 return {bounds:{minX:-half,maxX:half,minZ:-h.far,maxZ:-h.near},
  obstacles:[...obstacles,...extra],
  water:(x,z)=>isCreek(site)&&Math.abs(z+creekCenter(x))<=creekWidth(x)+.3};
}
function allowed(p,space,pad){
 const {bounds:b,obstacles=[],water=()=>false}=space;
 return point(p)&&p.x>=b.minX+pad&&p.x<=b.maxX-pad&&p.z>=b.minZ+pad&&p.z<=b.maxZ-pad&&
 !water(p.x,p.z)&&obstacles.every(o=>distance(p,o)>=o.r+pad);
}
export function navigationSegmentClear(a,b,space,pad=.6){
 if(!allowed(a,space,pad)||!allowed(b,space,pad))return false;
 const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz;
 for(const o of space.obstacles??[]){
  const t=d2?clamp(((o.x-a.x)*dx+(o.z-a.z)*dz)/d2,0,1):0;
  if(Math.hypot(a.x+dx*t-o.x,a.z+dz*t-o.z)<o.r+pad)return false;
 }
 const steps=Math.ceil(Math.sqrt(d2)/.5);
 for(let i=1;i<steps;i++)if(space.water?.(a.x+dx*i/steps,a.z+dz*i/steps))return false;
 return true;
}
// A* with exact start/goal connectors, eight neighbors and a fixed work
// limit. Each segment checks the whole physical footprint, including
// diagonal corners. No partial or obstructed path is returned on failure.
export function planNavigation(start,goal,space,{cell=3,padding=.6,budget=12000}={}){
 if(!space?.bounds||!Number.isFinite(cell)||cell<1||!Number.isInteger(budget)||budget<1||
 !Number.isFinite(padding)||padding<0||!allowed(start,space,padding)||!allowed(goal,space,padding))return null;
 if(navigationSegmentClear(start,goal,space,padding))return [{...start},{...goal}];
 const b=space.bounds,cols=Math.floor((b.maxX-b.minX)/cell)+1,rows=Math.floor((b.maxZ-b.minZ)/cell)+1;
 if(cols*rows>150000)return null;
 const at=id=>({x:b.minX+(id%cols)*cell,z:b.minZ+Math.floor(id/cols)*cell});
 const costs=new Map(),parents=new Map(),open=[],closed=new Set();
 const push=(id,g,parent)=>{
  if(g>=(costs.get(id)??Infinity))return;
  costs.set(id,g);parents.set(id,parent);
  const entry={id,g,f:g+distance(at(id),goal)};
  open.push(entry);
  for(let i=open.length-1;i>0;){
   const p=(i-1)>>1;if(open[p].f<=open[i].f)break;
   [open[p],open[i]]=[open[i],open[p]];i=p;
  }
 };
 const pop=()=>{
  const v=open[0],last=open.pop();if(!open.length)return v;
  open[0]=last;
  for(let i=0;;){
   let n=i,l=i*2+1,r=l+1;
   if(l<open.length&&open[l].f<open[n].f)n=l;
   if(r<open.length&&open[r].f<open[n].f)n=r;
   if(n===i)break;[open[n],open[i]]=[open[i],open[n]];i=n;
  }
  return v;
 };
 const sx=Math.floor((start.x-b.minX)/cell),sz=Math.floor((start.z-b.minZ)/cell);
 for(let z=Math.max(0,sz-2);z<Math.min(rows,sz+3);z++)for(let x=Math.max(0,sx-2);x<Math.min(cols,sx+3);x++){
  const id=z*cols+x,p=at(id);
  if(navigationSegmentClear(start,p,space,padding))push(id,distance(start,p),null);
 }
 let work=0;
 while(open.length&&work<budget){
  const node=pop(),{id,g}=node;
  if(closed.has(id)||g!==costs.get(id))continue;
  closed.add(id);work++;
  const p=at(id);
  if(distance(p,goal)<=cell*2.5&&navigationSegmentClear(p,goal,space,padding)){
   const route=[{...goal}];
   for(let n=id;n!==null;n=parents.get(n))route.push(at(n));
   route.push({...start});route.reverse();
   // Remove unnecessary grid zigzags without crossing an obstruction.
   const result=[route[0]];
   for(let i=0;i<route.length-1;){
    let next=route.length-1;
    while(next>i+1&&!navigationSegmentClear(route[i],route[next],space,padding))next--;
    result.push(route[next]);i=next;
   }
   return result;
  }
  const x=id%cols,z=Math.floor(id/cols);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const nx=x+dx,nz=z+dz;
   if(nx<0||nx>=cols||nz<0||nz>=rows)continue;
   const n=nz*cols+nx,q=at(n);
   if(!closed.has(n)&&navigationSegmentClear(p,q,space,padding))push(n,g+distance(p,q),id);
  }
 }
 return null;
}
// Sampling by distance is independent of camera visits and frame rate.
export function navigationLength(path){return path.slice(1).reduce((n,p,i)=>n+distance(path[i],p),0);}
export function navigationPosition(path,travel){
 if(!Array.isArray(path)||path.length<2||!Number.isFinite(travel))return null;
 let left=Math.max(0,travel);
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],len=distance(a,b);
  if(!len)continue;
  if(left<=len||i===path.length-1){
   const t=clamp(left/len,0,1);
   return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,yaw:Math.atan2(a.z-b.z,b.x-a.x),done:i===path.length-1&&left>=len};
  }
  left-=len;
 }
 return {...path[path.length-1],yaw:0,done:true};
}

// Sample a monotonic route in world coordinates. The existing farm clock
// controls lateral progress until full distance-based trips are migrated.
// Store world-space points so reversing a frightened deer cannot change z.
export function navigationAtX(path,x){
 if(x<path[0].x)return {z:path[0].z,yaw:0};
 if(x>path.at(-1).x)return {z:path.at(-1).z,yaw:0};
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i];
  if(x<=b.x){
   const slope=(b.z-a.z)/(b.x-a.x);
   return {z:a.z+(x-a.x)*slope,yaw:Math.atan(-slope)};
  }
 }
 return {z:path.at(-1).z,yaw:0};
}

// Round a corner only when every replacement segment remains traversable.
// Keep exact endpoints, a bounded saved vertex count and a sharp-corner
// fallback when the obstacle is too close for a comfortable bend.
export function roundNavigation(path,space,{padding=.6,reach=2.8,maxPoints=20}={}){
 if(!Array.isArray(path)||path.length<3)return path;
 const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
 const out=[path[0]];
 for(let i=1;i<path.length-1;i++){
  const a=path[i-1],b=path[i],c=path[i+1],ab=distance(a,b),bc=distance(b,c);
  const angle=Math.atan2(c.z-b.z,c.x-b.x)-Math.atan2(b.z-a.z,b.x-a.x);
  let bend=null;
  if(ab>.1&&bc>.1&&Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))>.035&&out.length+5+path.length-i-1<=maxPoints){
   for(const scale of [1,.5,.25]){
    const r=Math.min(reach,ab*.32,bc*.32)*scale;
    if(r<.12)continue;
    const from=mix(b,a,r/ab),to=mix(b,c,r/bc);
    const samples=[from,...[.25,.5,.75].map(t=>mix(mix(from,b,t),mix(b,to,t),t)),to];
    const check=[out.at(-1),...samples,c];
    if(check.every((p,j)=>!j||navigationSegmentClear(check[j-1],p,space,padding))){
     bend=samples;break;
    }
   }
  }
  out.push(...(bend??[b]));
 }
 out.push(path.at(-1));
 return out;
}

export function sweptNavigation(path,clearance=1.8,spacing=3){
 if(!Array.isArray(path)||path.length<2||!Number.isFinite(spacing)||spacing<=0||!Number.isFinite(clearance)||clearance<0)return [];
 const result=[];
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],length=distance(a,b),steps=Math.max(1,Math.ceil(length/spacing));
  for(let j=0;j<=steps;j++){
   if(i>1&&j===0)continue;
   const t=j/steps;
   result.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,r:clearance+spacing*.5});
  }
 }
 return result;
}
