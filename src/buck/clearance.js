// Marching surfaces are ordered in spatial slices. Cache a tight box per
// small run of vertices. Only runs that could touch need the exact test.
// Keep the complete surface for targeting, rendering and measurement.
const bounds=new WeakMap();
const block=3*96;
function build(attribute){
  const p=attribute.array;
  const boxes=new Float64Array(6*Math.ceil(p.length/block));
  for(let i=0,j=0;i<p.length;j+=6){
    const end=Math.min(i+block,p.length);
    let x=p[i],X=x,y=p[i+1],Y=y,z=p[i+2],Z=z;
    for(i+=3;i<end;i+=3){
      x=Math.min(x,p[i]); X=Math.max(X,p[i]);
      y=Math.min(y,p[i+1]); Y=Math.max(Y,p[i+1]);
      z=Math.min(z,p[i+2]); Z=Math.max(Z,p[i+2]);
    }
    boxes[j]=x; boxes[j+1]=X;
    boxes[j+2]=y; boxes[j+3]=Y;
    boxes[j+4]=z; boxes[j+5]=Z;
  }
  const entry={boxes,version:attribute.version,array:p};
  bounds.set(attribute,entry);
  return entry;
}

export function clearsGround(attribute,e,floor){
  const p=attribute.array;
  let cache=bounds.get(attribute);
  if(!cache || cache.version!==attribute.version || cache.array!==p)cache=build(attribute);
  const b=cache.boxes,x=e[1],y=e[5],z=e[9],offset=e[13];
  const ix=x<0?1:0,iy=y<0?3:2,iz=z<0?5:4;
  for(let j=0,start=0;j<b.length;j+=6,start+=block){
    if(x*b[j+ix]+y*b[j+iy]+z*b[j+iz]+offset>=floor)continue;
    for(let i=start,end=Math.min(start+block,p.length);i<end;i+=3){
      if(x*p[i]+y*p[i+1]+z*p[i+2]+offset<floor)return false;
    }
  }
  return true;
}
