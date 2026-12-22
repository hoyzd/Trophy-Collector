import * as T from "../vendor/three.module.min.js";
// Original normalized 3-D fan palm and red-mangrove root geometry, for
// expansion-only physical trunks/optional foliage fallback.
function surface(points,colors){
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(points,3));g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}
const add=(u,v)=>u.map((x,i)=>x+v[i]);
const mul=(v,k)=>v.map(x=>x*k);
export function sabalPalmCrown(variant=0,detail=16){
 const points=[],colors=[];
 const tri=(a,b,c,t)=>{points.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(t,t,t*.90);};
 for(let i=0;i<(detail>=12?14:10);i++){
  const a=i*2.399963+variant*.77,dir=[Math.cos(a),0,Math.sin(a)],cross=[-Math.sin(a),0,Math.cos(a)];
  const lower=i>7,elevation=lower?-.13:.08+.06*Math.sin(i*4),radius=.26+.07*Math.sin(i*7+variant),fanY=lower?.80:.95;
  const hub=add(mul(dir,radius),[0,fanY+elevation,0]);
  // Narrow actual stem, not a filled umbrella.
  const base=[0,.92+Math.sin(i)*.018,0],mid=add(mul(dir,radius*.55),[0,(base[1]+hub[1])*.5+.028,0]);
  const petiole=.006;
  tri(add(base,mul(cross,-petiole)),add(base,mul(cross,petiole)),mid,.62);
  tri(add(mid,mul(cross,-petiole)),add(mid,mul(cross,petiole)),hub,.74);
  // Sabal fan leaves have an uneven costapalmate corrugated fan with
  // visibly split tapered segments near the outer half. Individual blade
  // widths and rib orientation are not a single symmetric leaf card.
  const leafR=.16+.045*Math.sin(i*3+variant),leafWidth=.105;
  for(let j=0;j<detail;j++){
   const angle=-1.24+2.48*j/(detail-1),ray=add(mul(dir,Math.cos(angle)),mul(cross,Math.sin(angle)));
   const length=leafR*(.83+.18*Math.cos(angle)+.07*Math.sin(i+j*2.3));
   const ridge=t=>add(add(hub,mul(ray,length*t)),[0,.085*Math.sin(Math.PI*t)-(.065+(lower?.06:0))*t*t,0]);
   const side=add(mul(dir,-Math.sin(angle)),mul(cross,Math.cos(angle)));
   const v0=ridge(0),v1=ridge(.46),v2=ridge(.79),v3=ridge(1),w=leafWidth/detail*(.65+.45*Math.sin((j+1)*.8)**2);
   for(const sign of [-1,1]){
    const p1=add(v1,mul(side,w*sign)),p2=add(v2,mul(side,w*.68*sign));
    const tint=(lower?.72:.93)+.09*Math.sin(i*3+j*1.72+sign);
    tri(v0,p1,v1,tint);tri(v1,p1,p2,tint);tri(v1,p2,v2,tint);tri(v2,p2,v3,tint*.90);
   }
  }
 }
 return surface(points,colors);
}
export function mangrovePropRoots(variant=0){
 const points=[],colors=[],rootCount=9;
 const tri=(a,b,c,t)=>{points.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(t,t*.95,t*.85);};
 for(let i=0;i<rootCount;i++){
  const angle=i*2.399963+variant*.8,dist=.18+.045*Math.sin(i*2.4+variant),rise=.13+.13*((i+variant)%5)/4;
  const path=Array.from({length:11},(_,j)=>{const t=j/10,a=angle+(.13*Math.sin(i+1))*t;
    return [(.025+(dist-.025)*t)*Math.cos(a),rise*Math.pow(1-t,.86)+.025*Math.sin(Math.PI*t),(.025+(dist-.025)*t)*Math.sin(a)];
  });
  const rings=path.map((p,j)=>{
   const dir=new T.Vector3(...path[Math.min(j+1,10)]).sub(new T.Vector3(...path[Math.max(j-1,0)])).normalize();
   const a=new T.Vector3(0,0,1).cross(dir).normalize();if(a.lengthSq()<.01)a.set(1,0,0);const b=dir.clone().cross(a).normalize();
   const r=.016*(1-j/10*.65)+.003;return Array.from({length:7},(_,k)=>new T.Vector3(...p).addScaledVector(a,r*Math.cos(k*2*Math.PI/7)).addScaledVector(b,r*Math.sin(k*2*Math.PI/7)).toArray());
  });
  for(let j=0;j<10;j++)for(let k=0;k<7;k++){
   const a=rings[j][k],b=rings[j][(k+1)%7],c=rings[j+1][k],d=rings[j+1][(k+1)%7],t=.78+.12*Math.sin(i*1.3+j*.4+k);
   tri(a,b,c,t);tri(b,d,c,t);
  }
 }
 return surface(points,colors);
}
