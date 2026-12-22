/** Offline structural audit for imported wildlife GLBs. Passing does not establish visual approval, license, animation quality or save compatibility. */
export function auditWildlifeGlb(bytes, {maxBytes=3000000,maxTriangles=25000,maxJoints=128}={}) {
  const require=(ok,msg)=>{if(!ok)throw new Error(msg)};
  const nat=n=>Number.isSafeInteger(n)&&n>=0;
  const index=(a,n,msg)=>{require(Array.isArray(a)&&nat(n)&&n<a.length,msg);return a[n]};
  require(bytes instanceof Uint8Array&&bytes.length>=28&&bytes.length<=maxBytes,"GLB size");
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  require(v.getUint32(0,true)===0x46546c67&&v.getUint32(4,true)===2&&v.getUint32(8,true)===bytes.length,"GLB header");
  const jsonLen=v.getUint32(12,true),end=20+jsonLen;
  require(jsonLen>0&&jsonLen%4===0&&end+8<=bytes.length&&v.getUint32(16,true)===0x4e4f534a,"JSON chunk");
  let str="";for(let i=20;i<end;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,Math.min(i+8192,end)));
  const d=JSON.parse(str);
  const binLen=v.getUint32(end,true),bin=end+8;
  require(v.getUint32(end+4,true)===0x004e4942&&binLen%4===0&&bin+binLen===bytes.length,"BIN chunk");
  require(d.asset?.version==="2.0"&&!d.extensionsRequired?.length,"unsupported asset");
  require(d.buffers?.length===1&&!d.buffers[0].uri&&nat(d.buffers[0].byteLength)&&d.buffers[0].byteLength<=binLen&&binLen-d.buffers[0].byteLength<=3,"embedded buffer");
  const limit=d.buffers[0].byteLength;
  for(const b of d.bufferViews??[]){const o=b.byteOffset??0;require(b.buffer===0&&nat(o)&&nat(b.byteLength)&&b.byteLength>0&&o+b.byteLength<=limit,"buffer view range")}
  require(d.images?.length>0&&d.images.every(im=>!im.uri&&nat(im.bufferView)&&im.bufferView<(d.bufferViews?.length??0)&&/^image\/(png|jpeg|webp)$/.test(im.mimeType??"")),"embedded textures");
  const sizes={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4};
  const dims={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
  function accessor(i,type,allowed){
    const a=index(d.accessors,i,"accessor reference"),b=index(d.bufferViews,a.bufferView,"accessor view");
    require(a.type===type&&allowed.includes(a.componentType)&&!a.sparse&&nat(a.count)&&a.count>0,"accessor format");
    const width=sizes[a.componentType],n=dims[type],stride=b.byteStride??width*n,o=a.byteOffset??0,bo=b.byteOffset??0;
    require(nat(o)&&nat(stride)&&stride>=width*n&&stride%width===0&&(bo+o)%width===0&&o+(a.count-1)*stride+width*n<=b.byteLength,"accessor range");
    function read(row,col){const p=bin+bo+o+row*stride+col*width;switch(a.componentType){case 5121:return v.getUint8(p);case 5123:return v.getUint16(p,true);case 5125:return v.getUint32(p,true);case 5126:return v.getFloat32(p,true);default:throw new Error("unsupported component")}}
    return {a,n,read};
  }
  require(Array.isArray(d.nodes)&&d.nodes.length&&Array.isArray(d.skins)&&d.skins.length,"rig missing");
  const parents=new Map();
  for(let i=0;i<d.nodes.length;i++)for(const child of d.nodes[i].children??[]){index(d.nodes,child,"child reference");require(child!==i&&!parents.has(child),"duplicate node parent");parents.set(child,i)}
  for(let i=0;i<d.nodes.length;i++){const seen=new Set();let n=i;while(parents.has(n)){require(!seen.has(n),"node cycle");seen.add(n);n=parents.get(n)}}
  const activeScene=index(d.scenes,d.scene??0,"scene reference"),reachable=new Set();
  function visit(i){index(d.nodes,i,"scene node");if(reachable.has(i))return;reachable.add(i);for(const c of d.nodes[i].children??[])visit(c)}
  require(activeScene.nodes?.length>0,"scene roots");for(const i of activeScene.nodes)visit(i);
  for(const skin of d.skins){
    require(skin.joints?.length>0&&skin.joints.length<=maxJoints&&new Set(skin.joints).size===skin.joints.length,"joint count");
    for(const j of skin.joints){index(d.nodes,j,"joint node");require(reachable.has(j),"unreachable joint")}
    if(skin.inverseBindMatrices!==undefined){const m=accessor(skin.inverseBindMatrices,"MAT4",[5126]);require(m.a.count===skin.joints.length,"inverse bind count");for(let i=0;i<m.a.count;i++)for(let c=0;c<16;c++)require(Number.isFinite(m.read(i,c)),"nonfinite inverse bind")}
  }
  let vertices=0,triangles=0,primitives=0;
  const usedJoints=new Set();
  for(const ni of reachable){const node=d.nodes[ni];if(node.mesh===undefined||node.skin===undefined)continue;
    const skin=index(d.skins,node.skin,"skin reference"),mesh=index(d.meshes,node.mesh,"mesh reference");
    for(const p of mesh.primitives??[]){
      require((p.mode??4)===4,"nontriangle primitive");
      const a=p.attributes??{},pos=accessor(a.POSITION,"VEC3",[5126]),j=accessor(a.JOINTS_0,"VEC4",[5121,5123]),w=accessor(a.WEIGHTS_0,"VEC4",[5121,5123,5126]),ix=accessor(p.indices,"SCALAR",[5121,5123,5125]);
      require(j.a.count===pos.a.count&&w.a.count===pos.a.count,"skin vertex count");
      require(!j.a.normalized&&!ix.a.normalized&&(w.a.componentType===5126||w.a.normalized===true),"weight encoding");
      require(ix.a.count%3===0,"index triangle count");
      for(let i=0;i<ix.a.count;i++)require(ix.read(i,0)<pos.a.count,"index outside vertex range");
      const div=w.a.componentType===5121?255:w.a.componentType===5123?65535:1;
      const tol=w.a.componentType===5121?2/255:w.a.componentType===5123?2/65535:1e-4;
      for(let i=0;i<pos.a.count;i++){
        for(let c=0;c<3;c++)require(Number.isFinite(pos.read(i,c)),"nonfinite position");
        let sum=0;for(let c=0;c<4;c++){const joint=j.read(i,c),weight=w.read(i,c)/div;require(joint<skin.joints.length,"joint outside skin");require(Number.isFinite(weight)&&weight>=0&&weight<=1,"invalid weight");sum+=weight;if(weight>0)usedJoints.add(skin.joints[joint])}require(Math.abs(sum-1)<=tol,"unnormalized weights");
      }
      vertices+=pos.a.count;triangles+=ix.a.count/3;primitives++;
      require(triangles<=maxTriangles,"triangle budget");
    }
  }
  require(primitives>0&&usedJoints.size>=2,"no deforming skinned mesh");
  const animationStats=auditAuthoredAnimations(d,accessor,reachable);
  return {bytes:bytes.length,vertices,triangles,primitives,skins:d.skins.length,weightedJoints:usedJoints.size,...animationStats};
}

/** Validate authored animation channels; procedural-only rigs may have zero clips. */
export function auditAuthoredAnimations(doc, accessor, reachable) {
  const require=(ok,msg)=>{if(!ok)throw new Error(msg)};
  const nat=n=>Number.isSafeInteger(n)&&n>=0;
  const clips=doc.animations??[];
  require(Array.isArray(clips),"animation list");
  let channels=0;
  for(const clip of clips){
    require(Array.isArray(clip.samplers)&&clip.samplers.length>0&&Array.isArray(clip.channels)&&clip.channels.length>0,"empty animation");
    const targets=new Set();
    for(const channel of clip.channels){
      const target=channel.target??{}, node=doc.nodes?.[target.node], path=target.path;
      require(nat(target.node)&&node&&reachable.has(target.node),"animation target node");
      require(["translation","rotation","scale","weights"].includes(path),"animation target path");
      require(path==="weights"||node.matrix===undefined,"animated matrix node");
      const key=target.node+":"+path;
      require(!targets.has(key),"duplicate animation target");targets.add(key);
      const sampler=clip.samplers[channel.sampler];
      require(nat(channel.sampler)&&sampler,"animation sampler reference");
      const interpolation=sampler.interpolation??"LINEAR";
      require(["LINEAR","STEP","CUBICSPLINE"].includes(interpolation),"animation interpolation");
      const input=accessor(sampler.input,"SCALAR",[5126]);
      require(!input.a.normalized,"animation time encoding");
      let previous=-Infinity;
      for(let i=0;i<input.a.count;i++){const t=input.read(i,0);require(Number.isFinite(t)&&t>=0&&t>previous,"animation times not strictly increasing");previous=t;}
      const cubic=interpolation==="CUBICSPLINE";
      require(!cubic||input.a.count>=2,"cubic animation requires two keys");
      let components=1,type=path==="rotation"?"VEC4":path==="weights"?"SCALAR":"VEC3";
      if(path==="weights"){
        const primitives=doc.meshes?.[node.mesh]?.primitives;
        components=primitives?.[0]?.targets?.length??0;
        require(components>0&&primitives.every(p=>p.targets?.length===components),"animation morph target count");
      }
      const output=accessor(sampler.output,type,[5126]);
      require(!output.a.normalized&&output.a.count===input.a.count*(cubic?3:1)*components,"animation keyframe count");
      for(let i=0;i<output.a.count;i++){
        let norm=0;
        for(let c=0;c<output.n;c++){const x=output.read(i,c);require(Number.isFinite(x),"nonfinite animation value");norm+=x*x;}
        if(path==="rotation"&&(!cubic||i%3===1))require(Math.abs(norm-1)<=0.002,"animation quaternion not normalized");
      }
      channels++;
    }
  }
  return {authoredClips:clips.length,animatedChannels:channels};
}
