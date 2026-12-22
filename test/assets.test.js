import assert from "node:assert/strict";
import {readFileSync, readdirSync} from "node:fs";
import test from "node:test";

test("Optional artwork is credited, self-contained and within the mobile transfer budget", () => {
  const dir = new URL("../src/assets/", import.meta.url);
  const manifest = readFileSync(new URL("README.md", dir), "utf8");
  const worker = readFileSync(new URL("../../sw.js", dir), "utf8");
  let total = 0, expansionScenery=0;
  for (const file of readdirSync(dir).filter(name => /\.(glb|jpg|webp)$/.test(name))) {
    assert.ok(manifest.includes(file) && worker.includes(file), file);
    const bytes = readFileSync(new URL(file, dir));
    if(file==="repeater.glb")assert.ok(bytes.length<=700*1024,"collectible budget");
    else if(file==="sporting.glb")assert.ok(bytes.length<520*1024,"on-demand shotgun budget");
    else if(/^lion(ess)?\.glb$/.test(file))assert.ok(bytes.length<1000000,"on-demand lion budget");
    else if(file==="wildebeest.glb")assert.ok(bytes.length<870000,"on-demand wildebeest budget");
    else if(file==="warthog.glb")assert.ok(bytes.length<610000,"on-demand warthog budget");
    else if(file==="cheetah.glb")assert.ok(bytes.length<860000,"on-demand cheetah budget");
    else if(file==="zebra.glb")assert.ok(bytes.length<990000,"on-demand zebra budget");
    else if(file==="hippo.glb")assert.ok(bytes.length<2900000,"on-demand regional budget");
    else if(file==="rhino.glb")assert.ok(bytes.length<2000000,"on-demand rhino budget");
    else if(file==="moose.glb")assert.ok(bytes.length<1250000,"on-demand moose budget");
    else if(file==="ostrich.glb")assert.ok(bytes.length<1250000,"on-demand ostrich budget");
    else if(file==="giraffe.glb")assert.ok(bytes.length<1350000,"on-demand giraffe budget");
    else if(file==="elk.glb")assert.ok(bytes.length<1200000,"on-demand elk budget");
    else if(file==="okapi.glb")assert.ok(bytes.length<1050000,"on-demand okapi budget");
    else if(/^(buffalo|bushpig|ostrich)-v2\.glb$/.test(file))assert.ok(bytes.length<1800000,"on-demand original wildlife budget");
    else if(file==="crocodile-v2.glb")assert.ok(bytes.length<3700000,"on-demand crocodile regional budget");
    else if(file==="leopard-v2.glb")assert.ok(bytes.length<1000000,"on-demand leopard budget");
    else if(file==="elephant.glb")assert.ok(bytes.length<850000,"on-demand elephant budget");
    else if(/^(?:pine-card-[123]|mature-pine-[12]|sabal-palm-card|red-mangrove-card|bald-cypress-card|amazon-kapok-card|cypress-bark|kapok-bark)\.webp$/.test(file))expansionScenery+=bytes.length; // expansion-only loader, not original shared scenery
    else total += bytes.length;
    if (!file.endsWith(".glb")) continue;
    assert.equal(bytes.toString("ascii",0,4), "glTF");
    assert.equal(bytes.readUInt32LE(4), 2);
    assert.equal(bytes.readUInt32LE(8), bytes.length);
    const doc = JSON.parse(bytes.toString("utf8",20,20+bytes.readUInt32LE(12)));
    assert.ok(!doc.extensionsRequired?.length);
    assert.ok(doc.buffers.every(buffer => !buffer.uri));
    assert.ok(doc.bufferViews.every(v=>Number.isInteger(v.buffer) && doc.buffers[v.buffer] && (v.byteOffset||0)+v.byteLength<=doc.buffers[v.buffer].byteLength));
    assert.ok(doc.images.length && doc.images.every(image => Number.isInteger(image.bufferView)));
    const triangles = doc.meshes.flatMap(mesh => mesh.primitives)
      .reduce((count,p) => count + doc.accessors[p.indices].count / 3, 0);
    if(file==="repeater.glb"){
      assert.ok(doc.nodes.some(n=>n.name==="Lever"));
      assert.match(doc.asset.extras.license,/CC-BY-4/);
      assert.equal(doc.materials.length,3);
    }
    if(file==="sporting.glb"){
      assert.deepEqual(doc.nodes.map(n=>n.name),["Body","Slide"]);
      assert.equal(triangles,13249);
      assert.match(doc.asset.extras.author,/Icaro Arrigoni/);
      assert.match(doc.asset.extras.license,/CC-BY-4/);
      assert.ok(manifest.includes(doc.asset.extras.source));
      assert.equal(doc.images.length,3);
      continue;
    }
    if(file==="lion.glb"||file==="lioness.glb"){
      assert.match(doc.asset.extras.license,/CC-BY-4/);
      assert.ok(manifest.includes(doc.asset.extras.source));
      assert.equal(triangles,file==="lion.glb"?13500:16400);
      assert.equal(doc.skins[0].joints.length,19);
      assert.equal(doc.images.length,1);
      assert.ok(doc.nodes.some(n=>n.name==="ForeLFoot"));
      continue;
    }
    if(file==="wildebeest.glb"||file==="warthog.glb"||file==="zebra.glb"||file==="cheetah.glb"){
      assert.match(doc.asset.extras.license,/CC-BY-4/);
      assert.ok(manifest.includes(doc.asset.extras.source));
      assert.equal(triangles,file==="zebra.glb"?12306:file==="warthog.glb"?6016:file==="wildebeest.glb"?12368:9880);
      assert.equal(doc.skins[0].joints.length,19);
      assert.equal(doc.images.length,2);
      assert.ok(doc.nodes.some(n=>n.name==="ForeLFoot"));
      continue;
    }
    if(/^(buffalo|bushpig|ostrich)-v2\.glb$/.test(file)){
      assert.equal(doc.asset.extras.license,"Original game asset");
      assert.ok(manifest.includes(doc.asset.extras.source));
      const expected={"buffalo-v2.glb":[27228,19],"bushpig-v2.glb":[31328,19],"ostrich-v2.glb":[45084,14]};
      assert.deepEqual([triangles,doc.skins[0].joints.length],expected[file]);
      const p=doc.meshes[0].primitives[0];
      assert.ok(Number.isInteger(p.attributes.COLOR_0));
      const a=doc.accessors[p.attributes.WEIGHTS_0],bv=doc.bufferViews[a.bufferView],start=28+bytes.readUInt32LE(12)+(bv.byteOffset??0)+(a.byteOffset??0);
      const joints=doc.accessors[p.attributes.JOINTS_0],jb=doc.bufferViews[joints.bufferView],js=28+bytes.readUInt32LE(12)+(jb.byteOffset??0)+(joints.byteOffset??0);
      assert.equal(joints.componentType,5121);assert.equal(joints.count,a.count);
      assert.equal(a.count,doc.accessors[p.attributes.POSITION].count);
      for(let i=0;i<a.count;i++){const w=Array.from({length:4},(_,j)=>bytes.readFloatLE(start+i*16+j*4));assert.ok(w.every(v=>Number.isFinite(v)&&v>=0&&v<=1));assert.ok(Math.abs(w.reduce((x,y)=>x+y,0)-1)<1e-5);assert.ok(Array.from({length:4},(_,j)=>bytes[js+i*4+j]).every(v=>v<doc.skins[0].joints.length));}
      continue;
    }
    if(file==="crocodile-v2.glb"){
      assert.match(doc.asset.extras.license,/CC-BY-4/);
      assert.match(doc.asset.extras.author,/renceed/);
      assert.ok(manifest.includes(doc.asset.extras.source));
      assert.equal(triangles,7752);
      assert.equal(doc.skins[0].joints.length,19);
      assert.equal(doc.images.length,9);
      for(const name of ["Spine","Head","Jaw","ForeLFoot","HindRFoot","TailMid"])assert.ok(doc.nodes.some(n=>n.name===name),name);
      continue;
    }
    if(file==="leopard-v2.glb"){
      assert.match(doc.asset.extras.license,/CC-BY-4/);
      assert.match(doc.asset.extras.author,/GremorySaiyan/);
      assert.ok(manifest.includes(doc.asset.extras.source));
      assert.equal(triangles,4892);
      assert.equal(doc.skins[0].joints.length,47);
      assert.equal(doc.images.length,2);
      assert.deepEqual(doc.animations.map(a=>a.name),["CINEMA_4D_Principal"]);
      for(const joint of ["Bip01_Head_011","Bip01_L_Hand_022","Bip01_R_Foot_040"])assert.ok(doc.nodes.some(n=>n.name===joint),joint);
      continue;
    }
    if(file==="ostrich.glb"){
      assert.equal(doc.asset.extras.license,"CC0-1.0");
      assert.ok(manifest.includes(doc.asset.extras.source));
      assert.equal(triangles,18960);
      assert.equal(doc.skins[0].joints.length,13);
      for(const bone of ["HindLFoot","HindRFoot","NeckMid","WingL","WingR"])assert.ok(doc.nodes.some(n=>n.name===bone));
      assert.equal(doc.images.length,3);
      const a=doc.accessors[doc.meshes[0].primitives[0].attributes.WEIGHTS_0],bv=doc.bufferViews[a.bufferView],start=28+bytes.readUInt32LE(12)+(bv.byteOffset??0)+(a.byteOffset??0);
      for(let i=0;i<a.count;i++){const w=Array.from({length:4},(_,j)=>bytes.readFloatLE(start+i*16+j*4));assert.ok(w.every(v=>Number.isFinite(v)&&v>=0&&v<=1));assert.ok(Math.abs(w.reduce((x,y)=>x+y,0)-1)<1e-5);}
      continue;
    }
    if(file==="okapi.glb"||file==="elk.glb"||file==="giraffe.glb"||file==="moose.glb"){
      assert.equal(doc.asset.extras.license,"CC0-1.0");
      assert.ok(manifest.includes(doc.asset.extras.source));
      assert.equal(triangles,file==="moose.glb"?18896:file==="giraffe.glb"?19522:file==="elk.glb"?19452:19672);
      assert.equal(doc.skins[0].joints.length,file==="giraffe.glb"?20:19);
      assert.equal(doc.images.length,3);
      assert.ok(doc.nodes.some(n=>n.name==="ForeLFoot"));
      const p=doc.meshes[0].primitives[0],a=doc.accessors[p.attributes.WEIGHTS_0];
      const bv=doc.bufferViews[a.bufferView],start=28+bytes.readUInt32LE(12)+(bv.byteOffset??0)+(a.byteOffset??0);
      for(let i=0;i<a.count;i++){
        const weights=Array.from({length:4},(_,j)=>bytes.readFloatLE(start+i*16+j*4));
        assert.ok(weights.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
        assert.ok(Math.abs(weights.reduce((x,y)=>x+y,0)-1)<1e-5);
      }
      continue;
    }
    if(file==="hippo.glb"){
      assert.match(doc.asset.extras.license,/CC-BY-4/);
      assert.ok(manifest.includes(doc.asset.extras.source));
      assert.equal(triangles,10608-512);
      assert.ok(doc.nodes.some(n=>n.name==="HeadJaw_019"));
      assert.deepEqual(doc.animations.map(a=>a.name.split("|").pop()),["Iddle","Iddle1","Iddle2","Walk","Walk1"]);
      continue;
    }
    if(file==="elephant.glb"){
      assert.match(doc.asset.extras.license,/CC-BY-4/);
      assert.ok(manifest.includes(doc.asset.extras.source));
      assert.ok(triangles>=9999&&triangles<=10700);
      assert.equal(doc.skins[0].joints.length,25);
      assert.equal(doc.nodes.filter(n=>n.name.startsWith("Trunk")).length,6);
      assert.ok(doc.materials[0].pbrMetallicRoughness.baseColorTexture);
      continue;
    }
    if(file==="rhino.glb"){
      assert.match(doc.asset.extras.license,/CC-BY-4/);
      assert.ok(manifest.includes(doc.asset.extras.source));
      assert.equal(triangles,14500);
      assert.ok(doc.nodes.some(n=>n.name==="Head.10_10"));
      assert.ok(doc.animations.length&&doc.skins.length);
      assert.ok(doc.materials[0].pbrMetallicRoughness.baseColorTexture);
      continue;
    }
    const limit = ["rifle.glb","repeater.glb"].includes(file) ? 12000 : file === "grass.glb" ? 24 : 1000;
    assert.ok(triangles > 0 && triangles <= limit, file);
  }
  assert.ok(total > 0 && total <= 1.5 * 1024 * 1024);
  assert.ok(expansionScenery>0&&expansionScenery<=320*1024,"staged regional scenery aggregate budget");
});

test("Scragg's optional rig keeps its license, budget, animations and saved triangle indices",()=>{
  const read=file=>readFileSync(new URL("../"+file,import.meta.url));
  const bytes=read("src/story/canis.glb");
  const doc=JSON.parse(bytes.toString("utf8",20,20+bytes.readUInt32LE(12)));
  assert.equal(bytes.length,bytes.readUInt32LE(8));
  assert.ok(bytes.length<1250000);
  assert.match(doc.asset.extras.license,/CC-BY-4/);
  assert.ok(read('src/story/README.md').toString().includes(doc.asset.extras.source));
  assert.ok(read("sw.js").toString().includes("src/story/canis.glb"));
  assert.ok(doc.images.every(i=>!i.uri)&&doc.buffers.every(i=>!i.uri));
  for(const name of ['Walk','Run','creep','Idle'])assert.ok(doc.animations.some(a=>a.name.includes(name)));
  assert.equal(doc.materials[0].name,"Wolf_Body");
  assert.equal(doc.accessors[doc.meshes[0].primitives[0].indices].count,7352*3);
});
