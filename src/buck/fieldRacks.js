// Only keep the current crossing group. The worker never owns game state.
// Jobs are cancelled logically on travel, calendar changes and injury.
export function fieldRacks(clock){
  const jobs=new Map();
  let worker,serial=0,disabled=false;
  function dispose(){
    worker?.terminate();
    worker=null;
    jobs.clear();
    disabled=true;
  }
  function request(record,describe){
    if(disabled||record.sex!=="Male"||record.injury||jobs.has(record))return;
    const genes=describe();
    if(!genes.development)return;
    try{
      if(!worker){
        worker=new Worker(new URL("./rackWorker.js",import.meta.url),{type:"module"});
        worker.onerror=e=>{e.preventDefault();dispose()};
        worker.onmessageerror=dispose;
        worker.onmessage=({data:{id,surfaces}})=>{
          for(const job of jobs.values())if(job.id===id)job.surfaces=surfaces;
        };
      }
      const id=++serial;
      jobs.set(record,{id,genes,deadline:clock.seconds+.55});
      worker.postMessage({id,genes});
    }catch{
      // Restricted WebViews still get the original field model.
      dispose();
    }
  }
  function ready(record){
    const job=jobs.get(record);
    if(!job)return true;
    if(record.injury || record.health!==job.genes.health || record.nutrition!==job.genes.nutrition){
      jobs.delete(record);
      return true;
    }
    if(job.surfaces)return true;
    // Count only active simulation time. Pausing or compiling the initial
    // scene can prevent the browser from delivering a completed response.
    if(clock.seconds<job.deadline)return false;
    dispose();
    return true;
  }
  function take(record){
    const job=jobs.get(record);
    jobs.delete(record);
    return job;
  }
  return {request,ready,take,clear:()=>jobs.clear(),dispose};
}
