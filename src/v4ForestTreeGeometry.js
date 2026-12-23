// Original adult forest root shapes. Shared scale and instancing, distinct
// anatomy for swamp cypress knees and tropical buttress plate roots.
export function cypressKnees(T,variant=0){
 const points=[],colors=[];
 const tri=(a,b,c,v)=>{points.push(...a,...b,...c);for(let j=0;j<3;j++)colors.push(v,v*.96,v*.86);};
 for(let i=0;i<9;i++){
  const angle=i*2.399963+variant*.71,dist=.10+.065*Math.sin(i*2.7+variant)**2,x=Math.cos(angle)*dist,z=Math.sin(angle)*dist,h=.023+.048*Math.sin(i*1.9+variant)**2;
  const radius=.012+.005*Math.sin(i*2.1)**2,lean=.006*Math.sin(i*5);
  const rings=[0,.4,.78,1].map(t=>Array.from({length:6},(_,k)=>[x+lean*t+radius*(1-.82*t)*Math.cos(k*Math.PI/3),h*t,z+radius*(1-.82*t)*Math.sin(k*Math.PI/3)]));
  for(let j=0;j<3;j++)for(let k=0;k<6;k++){const a=rings[j][k],b=rings[j][(k+1)%6],c=rings[j+1][k],d=rings[j+1][(k+1)%6],v=.72+.12*Math.sin(i+k);tri(a,b,c,v);tri(b,d,c,v);}
  for(let k=0;k<6;k++)tri(rings[3][k],rings[3][(k+1)%6],[x+lean,h,z],.83);
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(points,3));g.setAttribute("color",new T.Float32BufferAttribute(colors,3));const uv=[];for(let i=0;i<points.length;i+=3)uv.push(.5+(points[i]+points[i+2])*2,points[i+1]*4+points[i+2]*.6);g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export function kapokButtressRoots(T,variant=0){
 const points=[],colors=[];
 const tri=(a,b,c,v)=>{points.push(...a,...b,...c);for(let j=0;j<3;j++)colors.push(v,v*.95,v*.84);};
 for(let i=0;i<6;i++){
  const angle=i*2.399963+variant*.83,span=.17+.055*Math.sin(i*2.7+variant),rise=.15+.07*Math.sin(i*1.4+variant),dir=[Math.cos(angle),0,Math.sin(angle)],side=[-dir[2],0,dir[0]];
  const center=t=>[dir[0]*(.035+(span-.035)*t)+side[0]*Math.sin(Math.PI*t)*.012,rise*(1-t)**1.8,dir[2]*(.035+(span-.035)*t)+side[2]*Math.sin(Math.PI*t)*.012];
  for(let j=0;j<12;j++){
   const t=j/12,u=(j+1)/12,a=center(t),b=center(u),w=.021*(1-t)+.006,v=.021*(1-u)+.006;
   const floor=(p,s,k)=>[p[0]+side[0]*s*k,.001,p[2]+side[2]*s*k];
   for(const s of [-1,1]){const al=floor(a,s,w),bl=floor(b,s,v),tint=.74+.11*Math.sin(i+j*.8+s);tri(a,al,b,tint);tri(al,bl,b,tint);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(points,3));g.setAttribute("color",new T.Float32BufferAttribute(colors,3));const uv=[];for(let i=0;i<points.length;i+=3)uv.push(.5+(points[i]+points[i+2])*2,points[i+1]*4+points[i+2]*.6);g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
