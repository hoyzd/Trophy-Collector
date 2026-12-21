// Draft content compiler: only authored chapter cards are expanded. Nothing here
// is a playable mission or a substitute for authenticated field proof.
const slug=x=>typeof x==="string"&&/^[a-z0-9][a-z0-9-]*$/.test(x);
const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const ruleKinds=new Set(["sighting","harvest","track","evidence","shed"]);
const classNames={"rifle":"rifle","shotgun":"shotgun","bow":"compound bow","ar":"AR sporting rifle","air-rifle":"air rifle","double-rifle":"double rifle","muzzleloader":"muzzleloader","pistol":"hunting pistol","crossbow":"crossbow","revolver":"revolver","heavy-rifle":"heavy sporting rifle","straight-pull":"straight-pull rifle","spear":"traditional spear","lever-action":"lever-action rifle","falling-block":"falling-block rifle","small-game":"small-game rifle","slingshot":"slingshot","over-under":"over-under shotgun","longbow":"traditional longbow","combination-gun":"combination gun","recurve":"recurve bow","flintlock":"flintlock rifle","blowgun":"blowgun"};
export function compileDraft(region, chapterCards, runtimeIndex=null) {
  if(!region||!slug(region.id)||!Array.isArray(chapterCards)||chapterCards.length!==5||
      (runtimeIndex!==null&&!integer(runtimeIndex,0,10000)))throw Error("Invalid region draft");
  const trophyIds=region.chapters?.map(c=>c.trophy?.id);
  if(!Array.isArray(trophyIds)||trophyIds.length!==5||new Set(trophyIds).size!==5||
      trophyIds.some(id=>typeof id!=="string"||!id.startsWith(region.id+".")))throw Error("Invalid trophy identities");
  const jobs=[], gates=[], ids=new Set(trophyIds);
  for(const [i,card] of chapterCards.entries()){
    if(!card.intro||!card.after||!Array.isArray(card.jobs)||card.jobs.length!==8)throw Error("Invalid chapter "+i);
    const chapter=i+1, trophy=region.chapters[i].trophy.id;
    const chapterJobs=[];
    for(const row of card.jobs){
      // [stable key, title, evidence kind, species, site, count, class, detail, optional second species, optional factual condition]
      const [key,title,kind,species,site,count,weapon,detail="",other=null,condition=null]=row;
      if(!slug(key)||!title||!ruleKinds.has(kind)||!region.species.includes(species)||
          !integer(site,0,region.sites.length-1)||!integer(count,1,5)||
          (weapon!==null&&!Object.hasOwn(classNames,weapon))||
          (kind==="harvest")!==(weapon!==null)||
          (kind==="evidence"&&count!==1)||
          (other!==null&&(kind!=="sighting"||other===species||!region.species.includes(other))))
        throw Error("Invalid assignment "+region.id+"."+key);
      const id=region.id+"."+key;
      if(ids.has(id))throw Error("Duplicate "+id);
      ids.add(id);
      const where={species,site};
      // Optional constraints are explicit game facts; never let a draft
      // overwrite identity, location or proof type.
      const allowedFacts={sighting:["mode","sex","minAge","minDistanceM","maxDistanceM","minHour","maxHour","weather"],harvest:["sex","minAge","maxHits","minDistanceM","maxDistanceM","minHour","maxHour","weather"],track:["minHour","maxHour","weather"],shed:[],evidence:[]};
      if(condition!==null){
        if(typeof condition!=="object"||Array.isArray(condition)||Object.keys(condition).some(k=>!allowedFacts[kind].includes(k)))throw Error("Invalid condition "+id);
        for(const [k,v] of Object.entries(condition)){
          if(["mode","sex","weather"].includes(k)?typeof v!=="string"||!v:typeof v!=="number"||!Number.isFinite(v)||v<0)throw Error("Invalid fact "+id);
          if((k==="minHour"&&v>=24)||(k==="maxHour"&&v>24))throw Error("Invalid hour "+id);
          if(k==="maxHits"&&!Number.isSafeInteger(v))throw Error("Invalid hits "+id);
        }
        for(const [a,b] of [["minDistanceM","maxDistanceM"],["minHour","maxHour"]])if(condition[a]!==undefined&&condition[b]!==undefined&&condition[a]>condition[b])throw Error("Contradictory facts "+id);
        Object.assign(where,condition);
      }
      if(kind==="evidence")where.evidenceId=id+".clue";
      const requirements=[{kind,where,count,distinctBy:kind==="evidence"?"evidenceId":"animalId"}];
      if(other)requirements.push({kind:"sighting",where:{species:other,site},count:1,distinctBy:"animalId"});
      const action=kind==="harvest"?"Recover":kind==="track"?"Read fresh tracks from":kind==="evidence"?"Document the marked clue associated with":kind==="shed"?"Collect a verified shed from":"Identify";
      let task=action+" "+(kind==="evidence"?"":count+" distinct ")+species+(other?" and identify one "+other:"")+" at "+region.sites[site]+(weapon?" using the equipped "+classNames[weapon]:"")+".";
      if(condition){
        const labels={mode:v=>"behavior: "+v,sex:v=>"sex: "+v,minAge:v=>"age at least "+v,minDistanceM:v=>"range at least "+v+" m",maxDistanceM:v=>"range at most "+v+" m",maxHits:v=>"at most "+v+" recorded impacts",minHour:v=>"after hour "+v,maxHour:v=>"before hour "+v,weather:v=>"weather: "+v};
        const facts=Object.entries(condition).map(([k,v])=>labels[k](v));
        if(facts.length)task+=" Required game facts: "+facts.join("; ")+".";
      }
      const survey=kind!=="harvest";
      const deps=["actual-region-viewpoints","seeded-fair-encounters","resident:"+species,"authenticated-"+kind];
      if(other)deps.push("resident:"+other);
      if(condition)for(const k of Object.keys(condition))deps.push("authenticated-fact:"+k);
      if(weapon)deps.push("equipment:"+weapon,"trusted-equipped-and-recovery-class");
      if(kind==="evidence")deps.push("authored-clue:"+where.evidenceId);
      if(id==="brazil.river-interruption")deps.push("scripted-interruption");
      const job={id,regionId:region.id,region:runtimeIndex,chapter,site,title,series:weapon??"special",
        intro:card.intro+" "+detail,task,after:title+" recorded. "+card.after,
        reward:200+chapter*45+chapterJobs.length*15,xp:55,survey,
        ...(weapon?{requiredClass:weapon}:{}),
        objective:{protect:region.species.filter(s=>survey||s!==species),requirements},
        readiness:"draft",dependencies:deps};
      chapterJobs.push(job);
      jobs.push(job);
    }
    gates.push({contracts:chapterJobs.map(j=>j.id),trophy});
  }
  return {jobs,definition:{id:region.id,draft:true,gates}};
}
