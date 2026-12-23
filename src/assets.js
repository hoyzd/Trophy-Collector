import * as T from "../vendor/three.module.min.js";

// Share immutable templates, never scene parents. A failed file is retried on
// the next visit. Only local, self-contained assets belong in this catalog.
const cache = new Map();
export function loadAsset(file) {
  const url = new URL("./assets/" + file, import.meta.url).href;
  if (!cache.has(url)) {
    const job = file.endsWith(".glb")
      ? import("./buck/loaders/GLTFLoader.js").then(({ GLTFLoader }) =>
          new GLTFLoader().loadAsync(url))
      : new T.TextureLoader().loadAsync(url);
    cache.set(url, job.catch(error => {
      cache.delete(url);
      throw error;
    }));
  }
  return cache.get(url);
}

// Bake static transforms once into a unit box for the existing scenery
// batches. Animated and multi-part props use the full template instead.
function scenery({scene}) {
  const meshes = [];
  scene.traverse(o => { if (o.isMesh) meshes.push(o); });
  const mesh = meshes[0];
  if (meshes.length !== 1 || !mesh.material.map || mesh.isSkinnedMesh)
    throw new Error("Expected one textured static mesh");
  scene.updateMatrixWorld(true);
  const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  geometry.center();
  const size = geometry.boundingBox.getSize(new T.Vector3());
  if (!(size.x * size.y * size.z > 0)) throw new Error("Empty mesh");
  geometry.scale(1 / size.x, 1 / size.y, 1 / size.z);
  const {map, alphaTest, side} = mesh.material;
  return {geometry, material:new T.MeshLambertMaterial({map, alphaTest, side})};
}

const sceneryCache = new Map();
async function prepare(file) {
  const source = await loadAsset(file);
  if (!sceneryCache.has(file)) {
    let asset;
    if (file === "tree.webp") {
      source.colorSpace = T.SRGBColorSpace;
      // Trim the transparent lower corners around the trunk to limit overdraw.
      const geometry = new T.BufferGeometry();
      const uv = [0,1, 1,1, 0,.36, 1,.36, .35,.36, .62,.36, .35,0, .62,0];
      const positions = [];
      for (let i=0;i<uv.length;i+=2)
        positions.push(uv[i]-.45, uv[i+1]-.5, 0);
      geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
      geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      geometry.setIndex([0,2,1, 1,2,3, 4,6,5, 5,6,7]);
      asset = {
        geometry,
        material:new T.MeshBasicMaterial({map:source, alphaTest:.32})
      };
    } else if(/^(?:pine-card-[123]|mature-pine-[12]|sabal-palm-card|red-mangrove-card|bald-cypress-card|amazon-kapok-card)\.webp$/.test(file)){
      source.colorSpace=T.SRGBColorSpace;
      const width=source.image.width/source.image.height;
      asset={width,geometry:new T.PlaneGeometry(1,1),material:new T.MeshBasicMaterial({map:source,alphaTest:.21,side:T.DoubleSide})};
    } else if(file==="cypress-bark.webp"||file==="kapok-bark.webp"){
      source.colorSpace=T.SRGBColorSpace;source.wrapS=source.wrapT=T.RepeatWrapping;source.repeat.set(2,3);asset=source;
    } else if(file==="sky.webp" || file==="straw.webp") {
      source.colorSpace=T.SRGBColorSpace;
      source.wrapS=T.RepeatWrapping;
      if(file==="straw.webp")source.wrapT=T.RepeatWrapping;
      asset=source;
    } else if (file === "litter.jpg") {
      source.wrapS = source.wrapT = T.RepeatWrapping;
      source.repeat.set(22,22);
      source.channel = 0;
      asset = source;
    } else asset = scenery(source);
    sceneryCache.set(file,asset);
  }
  return sceneryCache.get(file);
}

export function loadOhio() {
  return loadScenery(["tree.webp","sky.webp","straw.webp","litter.jpg","grass.glb","shrub.glb","fern.glb",
    "stone.glb","timber.glb","stump.glb"]);
}

// Only staged expansion fields request the additional source-derived
// young/mature trees and terrain textures; legacy Ohio's loading budget is unchanged.
export function loadExpansionScenery(){
  return loadScenery(["grass.glb","shrub.glb","stone.glb","fern.glb","timber.glb","litter.jpg","sky.webp",
     "tree.webp","pine-card-1.webp","pine-card-2.webp","pine-card-3.webp","mature-pine-1.webp","mature-pine-2.webp","sabal-palm-card.webp","red-mangrove-card.webp","bald-cypress-card.webp","amazon-kapok-card.webp","cypress-bark.webp","kapok-bark.webp"]);
}
export async function loadScenery(files) {
  const assets = {};
  const jobs = files.map(async file => {
    try {
      assets[file.split(".")[0]] = await prepare(file);
    } catch (error) {
      console.warn("Scenery unavailable",file,error);
    }
  });
  // Freeze the selection for this hunt even if a late request finishes.
  let timer;
  await Promise.race([Promise.all(jobs), new Promise(resolve => {
    timer = setTimeout(resolve,2000);
  })]);
  clearTimeout(timer);
  return {...assets};
}
