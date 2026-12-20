// Draft content compiler: only authored chapter cards are expanded. Nothing here
// is a playable mission or a substitute for authenticated field proof.
const slug=x=>typeof x==="string"&&/^[a-z0-9][a-z0-9-]*$/.test(x);
const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const ruleKinds=new Set(["sighting","harvest","track","evidence"]);
const classNames={"rifle":"rifle","shotgun":"shotgun","bow":"compound bow","ar":"AR sporting rifle","air-rifle":"air rifle","double-rifle":"double rifle","muzzleloader":"muzzleloader","pistol":"hunting pistol","crossbow":"crossbow","revolver":"revolver","heavy-rifle":"heavy sporting rifle"};
export function compileDraft(region, chapterCards, runtimeIndex=null) {
  if(!region||!slug(region.id)||!Array.isArray(chapterCards)||chapterCards.length!==5||
      (runtimeIndex!==null&&!integer(runtimeIndex,0,10000)))throw Error("Invalid region draft");
  const jobs=[], gates=[], ids=new Set();
  for(const [i,card] of chapterCards.entries()){
    if(!card.intro||!card.after||!Array.isArray(card.jobs)||card.jobs.length!==8)throw Error("Invalid chapter "+i);
    const chapter=i+1, trophy=region.chapters[i].trophy.id;
    const chapterJobs=[];
    for(const row of card.jobs){
      // [stable key, title, evidence kind, species, site, count, class, detail, optional second species]
      const [key,title,kind,species,site,count,weapon,detail="",other=null]=row;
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
      if(kind==="evidence")where.evidenceId=id+".clue";
      const requirements=[{kind,where,count,distinctBy:kind==="evidence"?"evidenceId":"animalId"}];
      if(other)requirements.push({kind:"sighting",where:{species:other,site},count:1,distinctBy:"animalId"});
      const action=kind==="harvest"?"Recover":kind==="track"?"Read fresh tracks from":kind==="evidence"?"Document the marked clue associated with":"Identify";
      const task=action+" "+(kind==="evidence"?"":count+" distinct ")+species+(other?" and identify one "+other:"")+" at "+region.sites[site]+(weapon?" using the equipped "+classNames[weapon]:"")+".";
      const survey=kind!=="harvest";
      const deps=["actual-region-viewpoints","seeded-fair-encounters","resident:"+species,"authenticated-"+kind];
      if(other)deps.push("resident:"+other);
      if(weapon)deps.push("equipment:"+weapon,"trusted-equipped-and-recovery-class");
      if(kind==="evidence")deps.push("authored-clue:"+where.evidenceId);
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
