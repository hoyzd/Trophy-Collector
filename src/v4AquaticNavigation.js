// Shared depth-aware navigation for aquatic/amphibious wildlife. Reuses
// the exact existing obstruction/segment/A* planner and absolute sampler.
// Generic footprint predicate originated in the private waterfowl review.
import {navigationSegmentClear,planNavigation,navigationPosition,navigationLength} from "./v4Navigation.js";
const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
const offsets=pad=>[[0,0],[pad,0],[-pad,0],[0,pad],[0,-pad],[pad*.707,pad*.707],[-pad*.707,pad*.707],[pad*.707,-pad*.707]];
function valid(space,surface,depth,pad,minimum){
 return !!space?.bounds&&typeof space.water==="function"&&typeof surface==="function"&&typeof depth==="function"&&Number.isFinite(pad)&&pad>=0&&Number.isFinite(minimum)&&minimum>0;
}
function occupancy(x,z,space,surface,depth,pad,minimum){
 let wet=0,deep=0;const all=offsets(pad);
 for(const [dx,dz] of all){
  const px=x+dx,pz=z+dz;
  if(!space.water(px,pz))continue;
  const surfaceY=surface(px,pz),d=depth(px,pz);
  if(!Number.isFinite(surfaceY)||!Number.isFinite(d)||d<0)return null;
  wet++;if(d>=minimum)deep++;
 }
 return {wet,deep,total:all.length};
}
// Navigation's historic water predicate is a blocked-occupancy callback.
// Invert it only for swimming species: all footprint samples must be wet
// and physically deep, with actual finite surface heights.
export function createWetNavigationSpace(space,waterSurfaceAt,waterDepthAt,padding=.26,minimumDepth=.14){
 if(!valid(space,waterSurfaceAt,waterDepthAt,padding,minimumDepth))return null;
 return {...space,water:(x,z)=>{const q=occupancy(x,z,space,waterSurfaceAt,waterDepthAt,padding,minimumDepth);return !q||q.deep!==q.total;}};
}
export function aquaticMediumAt(p,space,waterSurfaceAt,waterDepthAt,padding=.26,minimumDepth=.14){
 if(!point(p)||!valid(space,waterSurfaceAt,waterDepthAt,padding,minimumDepth))return null;
 const q=occupancy(p.x,p.z,space,waterSurfaceAt,waterDepthAt,padding,minimumDepth);
 if(!q)return null;
 return q.wet===0?"land":q.deep===q.total?"swim":"shore";
}
// The physical shore is traversable for amphibians, not for a swimmer-only
// route. The actual actor selects grounded or submerged motion from depth.
export function createAmphibiousNavigationSpace(space,waterSurfaceAt,waterDepthAt,padding=.5,minimumDepth=.35){
 if(!valid(space,waterSurfaceAt,waterDepthAt,padding,minimumDepth))return null;
 return {...space,water:(x,z)=>aquaticMediumAt({x,z},space,waterSurfaceAt,waterDepthAt,padding,minimumDepth)===null};
}
export function planAquaticNavigation(start,goal,space,waterSurfaceAt,waterDepthAt,{padding=.5,minimumDepth=.35,amphibious=false,cell=2,budget=12000}={}){
 const domain=amphibious?createAmphibiousNavigationSpace(space,waterSurfaceAt,waterDepthAt,padding,minimumDepth):createWetNavigationSpace(space,waterSurfaceAt,waterDepthAt,padding,minimumDepth);
 if(!domain)return null;
 const path=planNavigation(start,goal,domain,{cell,padding,budget});if(!path)return null;
 return {path,length:navigationLength(path),padding,minimumDepth,amphibious};
}
export function validAquaticNavigation(route,space,waterSurfaceAt,waterDepthAt){
 if(!route||!Array.isArray(route.path)||route.path.length<2||route.path.length>128||!route.path.every(point)||!Number.isFinite(route.length)||route.length<=0||Math.abs(navigationLength(route.path)-route.length)>1e-8||typeof route.amphibious!=="boolean")return false;
 const wrap=route.amphibious?createAmphibiousNavigationSpace:createWetNavigationSpace;
 const domain=wrap(space,waterSurfaceAt,waterDepthAt,route.padding,route.minimumDepth);
 return !!domain&&route.path.every((p,i)=>!i||navigationSegmentClear(route.path[i-1],p,domain,route.padding));
}
export function sampleAquaticNavigation(route,travel,space,waterSurfaceAt,waterDepthAt){
 if(!validAquaticNavigation(route,space,waterSurfaceAt,waterDepthAt))return null;
 const p=navigationPosition(route.path,travel);if(!p)return null;
 const medium=aquaticMediumAt(p,space,waterSurfaceAt,waterDepthAt,route.padding,route.minimumDepth);
 if(!medium||(!route.amphibious&&medium!=="swim"))return null;
 return {...p,medium,waterSurfaceY:medium==="land"?null:waterSurfaceAt(p.x,p.z),depthM:medium==="land"?0:waterDepthAt(p.x,p.z)};
}
