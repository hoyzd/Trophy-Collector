// Staged candidate adapter. Uses canonical inherited DNA; no live species ID,
// population migration, harvest rarity, or fictional permit is introduced.
import {decode,validDNA,randomStream} from "../../../src/dna.js";
import {inheritedAxes,personality} from "../../../src/v4WildlifeFoundation.js";
const fixed=(x)=>Object.freeze(x);
const form=(refLength,male,female,matureMonths,hatch,massMale,massFemale,maximumMonths,marking,variants)=>fixed({refLength,male,female,matureMonths,hatch,massMale,massFemale,maximumMonths,marking,variants:fixed(variants)});
export const candidateSpecies=fixed({
 "american-alligator":form(3.25,3.3,2.4,120,.24,220,85,600,"crocBands",["Albino","Leucistic","Melanistic","Piebald"]),
 "black-caiman":form(3.50,3.7,2.5,108,.24,260,90,600,"crocBands",["Albino","Leucistic","Melanistic"]),
 "green-iguana":form(1.50,1.6,1.30,36,.18,4.2,2.7,180,"iguanaYoung",["Albino","Leucistic","Melanistic"]),
 "mallard-duck":form(.59,.59,.56,12,.11,1.1,.92,144,"drake",["Albino","Leucistic","Piebald"]),
 "canada-goose":form(.97,1.0,.92,24,.17,4.3,3.5,240,"goose",["Albino","Leucistic","Piebald"]),
 "rock-ptarmigan":form(.35,.36,.33,12,.075,.56,.48,144,"ptarmigan",["Albino","Leucistic"]),
 "dusky-grouse":form(.50,.51,.45,12,.075,1.30,.96,120,"grouse",["Albino","Leucistic"]),
 "eastern-wild-turkey":form(.90,.98,.78,12,.13,10.5,4.5,144,"tom",["Albino","Leucistic","Piebald"]),
 "wild-turkey":form(.90,.95,.78,12,.13,8.0,4.0,144,"tom",["Albino","Leucistic","Piebald"]),
 "burmese-python":form(3.80,2.8,4.0,42,.52,22,45,300,"python",["Albino","Leucistic","Piebald","Melanistic"]),
 "green-anaconda":form(4.60,2.9,4.8,48,.70,17,75,300,"anaconda",["Albino","Leucistic","Melanistic"])
});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const unit=v=>clamp(v,0,1);
const smooth=(v,a,b)=>{const t=unit((v-a)/(b-a));return t*t*(3-2*t);};
const goodID=s=>typeof s==="string"&&/^[0-9a-f]{32}$/.test(s);
const finitePoints=points=>Array.isArray(points)&&points.length>3&&points.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite));

// Derive phenotypic parameters first. Numeric reference anchors are proposed
// fictional-game tuning values informed by ecology, not measured harvests.
// Renderer must instantiate the exact individual and measure actual geometry.
export function candidatePhenotype(id,identity){
 const c=candidateSpecies[id];
 if(!c||!identity||!goodID(identity.seed)||!validDNA(identity.dna)||!["Female","Male"].includes(identity.sex)||!Number.isSafeInteger(identity.months)||identity.months<0||identity.months>c.maximumMonths)return null;
 const male=identity.sex==="Male",d=decode(identity.dna),axes=inheritedAxes(identity.dna);
 const condition=clamp(Number.isFinite(identity.condition)?identity.condition:1,.5,1.5);
 const adult=male?c.male:c.female;
 const growth=Math.pow(unit(identity.months/c.matureMonths),.70);
 // Older reptiles grow incrementally beyond typical maturity; birds do not.
 const reptile=!["drake","goose","tom","ptarmigan","grouse"].includes(c.marking);
 const post=reptile?1+.10*unit((identity.months-c.matureMonths)/(c.maximumMonths-c.matureMonths)):1;
 const maturityLength=(c.hatch+(adult-c.hatch)*growth)*post;
 const length=maturityLength*(.90+.24*axes.body);
 const lengthScale=length/c.refLength,juvenile=1-smooth(identity.months,c.matureMonths*.15,c.matureMonths*.70);
 const bodyCondition=(.88+.22*d.chest)*Math.sqrt(condition);
 const widthScale=lengthScale*bodyCondition*(1-.10*juvenile);
 const heightScale=lengthScale*(.90+.18*d.frame)*(1-.06*juvenile);
 const pigment=["Albino","Leucistic","Melanistic","Piebald"].find(p=>d[p]&&c.variants.includes(p))??(d.tone>.92?"Pale":"Natural");
 const r=randomStream(identity.seed+"/"+identity.dna+"/candidate-nonmammal-pattern");
 const blockers=[];
 // Do not silently use a drake or tom mesh as a female/juvenile stand-in.
 if((c.marking==="drake"||c.marking==="tom")&&(!male||juvenile>.01))blockers.push("distinct female/juvenile plumage and model required");
 if(c.marking==="grouse")blockers.push("original adult sex meshes remain review-only; juvenile and pigment detail pending");
 if(c.marking==="ptarmigan")blockers.push("winter adult male model only; distinct female, juvenile and seasonal plumage pending");
 if(c.marking==="goose"&&juvenile>.01)blockers.push("juvenile feather/down structure required");
 if(c.marking==="iguanaYoung")blockers.push("sex-specific dewlap, crest and head anatomy not yet validated");
 if(c.marking==="crocBands")blockers.push("sex/age head proportions and real longitudinal surface detail pending");
 if(c.marking==="drake"||c.marking==="goose"||c.marking==="tom")blockers.push("foldable wing and species-specific flight animation required");
 return {reviewOnly:true,identity:identity.seed,dna:identity.dna,species:id,sex:identity.sex,months:identity.months,
  scale:[lengthScale,heightScale,widthScale],marking:c.marking,juvenile,pigment,shade:d.tone,phase:r()*Math.PI*2,contrast:.86+.28*r(),
  temperament:personality(identity.seed,identity.dna),blockers,referenceMassKg:male?c.massMale:c.massFemale,
  referenceLengthM:c.refLength,referenceAdultScale:adult/c.refLength};
}

export function measuredCandidateSpan(points,referencePoints,phenotype){
 if(!finitePoints(points)||!finitePoints(referencePoints)||!phenotype?.reviewOnly)return null;
 const extents=p=>[0,1,2].map(i=>Math.max(...p.map(q=>q[i]))-Math.min(...p.map(q=>q[i])));
 const actual=extents(points),reference=extents(referencePoints);
 if(!actual.every(v=>Number.isFinite(v)&&v>0)||!reference.every(v=>Number.isFinite(v)&&v>0))return null;
 const ratios=actual.map((n,i)=>n/reference[i]);
 const target=phenotype.scale;
 if(ratios.some((r,i)=>Math.abs(r-target[i])>Math.max(.015,target[i]*.06)))return null;
 // Visible span is not total curled centerline length; mass is a review-only
 // volume-proportional estimate from measured actual extents, not a scale
 // weighing or trophy score. Do not claim an archived harvest measurement.
 return {identity:phenotype.identity,modelSpanM:actual.map(v=>Math.round(v*10000)/10000),
   volumeScale:ratios.reduce((a,b)=>a*b,1),estimatedModelMassKg:Math.round(phenotype.referenceMassKg*ratios.reduce((a,b)=>a*b,1)/(phenotype.referenceAdultScale**3)*10)/10,
   trophyScore:null,rarity:null,reviewOnly:true};
}

// Distinct material copy; shared immutable texture bytes stay untouched.
// Geometry-based juvenile band shader is review-only: curved-tail same
// surface mapping and sex-specific mesh details still require acceptance.
export function stagedCandidateMaterial(material,p,box){
 if(!p?.reviewOnly||!box||!Array.isArray(box.min)||!Array.isArray(box.size))throw Error("Missing candidate phenotype/bounds");
 const mat=material.clone(),kind=["Natural","Pale","Leucistic","Albino","Melanistic","Piebald"].indexOf(p.pigment);
 const marking=p.marking==="crocBands"?1:p.marking==="iguanaYoung"?2:0;
 mat.onBeforeCompile=shader=>{
  shader.uniforms.nmKind={value:Math.max(0,kind)};shader.uniforms.nmMark={value:marking};shader.uniforms.nmYoung={value:p.juvenile};
  shader.uniforms.nmPhase={value:p.phase};shader.uniforms.nmShade={value:p.shade};shader.uniforms.nmContrast={value:p.contrast};
  shader.uniforms.nmMin={value:box.min};shader.uniforms.nmSize={value:box.size};
  shader.vertexShader="varying vec3 nmRest;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nnmRest=position;");
  shader.fragmentShader="varying vec3 nmRest; uniform float nmKind; uniform float nmMark; uniform float nmYoung; uniform float nmPhase; uniform float nmShade; uniform float nmContrast; uniform vec3 nmMin; uniform vec3 nmSize;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
    #include <map_fragment>
    vec3 r=(nmRest-nmMin)/max(nmSize,vec3(.0001));
    float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    float protectedHead=1.-smoothstep(.77,.95,r.x);
    float back=smoothstep(.25,.68,r.y);
    float band=smoothstep(.32,.78,sin(r.x*44.+nmPhase+sin(r.z*11.)*.8));
    float juv=nmYoung*back*protectedHead;
    if(nmMark==1.)diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.38,vec3(.71,.55,.18)*(.64+.36*l),band),juv*.80);
    if(nmMark==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.58,.10)*(.62+.38*l),juv*.40);
    diffuseColor.rgb*=.94+.12*nmShade+.035*(nmContrast-1.)*sin(r.x*27.+nmPhase);
    float q=.72+.28*l;
    if(nmKind==1.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.57,.43)*q,.42);
    if(nmKind==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.79,.71)*q,.86*protectedHead);
    if(nmKind==3.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.83,.63)*q,.85*protectedHead);
    if(nmKind==4.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l*.19),.86*protectedHead);
    if(nmKind==5.){float patchMask=smoothstep(.19,.47,sin(r.x*31.+nmPhase)*cos(r.z*15.+nmPhase*.7)+sin(r.y*13.+nmPhase));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.81,.70)*q,patchMask*protectedHead);}
  `);
 };
 // The review clones share texture bytes but must not share stale custom
 // uniforms after another candidate material is disposed. Keys are bounded
 // here to the four explicit review forms, not a live population shader cache.
 mat.customProgramCacheKey=()=>`nonmammal-review-${p.species}-${kind}-${marking}-${p.juvenile}-${p.phase}`;
 mat.needsUpdate=true;return mat;
}
