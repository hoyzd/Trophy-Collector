"""Sample unattended Free Hunts. Run against a local checkout on port 3092.
Keep the actual visit clock, population, terrain obstacles, activity selection,
steering and pursuit loop. Use lightweight roots and skip drawing and sound.
No save reads or writes, no test hooks in the published game."""
from playwright.sync_api import sync_playwright
import json

def instrument(route):
    source=route.fetch().text()
    def section(start,end):
        i=source.index(start)
        return source[i:source.index(end,i)]
    spawn=section('  function spawn(', '  if (!h.free) {')
    spawn=spawn.replace('shadow: shadow(scene)','shadow: null')
    visit=section('  function visit()', '  function notify(')
    behavior=section('  function chooseActivity(', '      const close=glass')
    tick=section('    if(hide)wildlife.seconds', '    trail.update(')
    # Import into a throwaway document. The production functions above run
    # inside this small headless fixture with the same closure variables.
    body=source+"""
import {randomStream} from './dna.js';
import {plan} from './free.js';
import {fresh} from './game.js';
export function sample(c,runs){
  const counts={minutes:runs*3,visits:0,cats:0,shared:0,stalkers:0,chases:0,bouts:0,close:0};
  const scene=new T.Scene();
  Math.random=randomStream('scene/'+c);
  const animate=world(scene,c,0);
  for(let seed=0;seed<runs;seed++){
    const key=(c*10000+seed).toString(16).padStart(32,"0");
    Math.random=randomStream(key);
    const state=fresh(),h=plan(state,c,[],0),wildlife=habitat(state.freeHunt,c,h.species,key);
    const cats=true,channel=null,farm=null,hide=null,active=new Set(),herd=[],ended=false;
    const sound=()=>{},save=()=>{};
    let nextVisit=waitTime(h),t=0,nextStalk=0,nextFarm=0,sheds=null;
    h.build=(_,spec,boss,g)=>{
      const root=new T.Group();
      root.scale.setScalar(g.unit);
      counts.visits++;
      return {root};
    };
    function refreshVisitor(a){
      a.genes=express(wildlife,a.spec,a.record);
      a.root.scale.setScalar(a.genes.unit);
    }
    function removeAnimal(a){
      active.delete(a.genes.seed);
      herd.splice(herd.indexOf(a),1);
    }
    """+spawn+visit+behavior+"""
      }
    }
    const dt=.05;
    for(let i=0;i<3600;i++){
      t+=dt;
    """+tick+"""
      for(const cat of herd){
        if(!["cat","mane"].includes(cat.spec.type))continue;
        if(!cat.counted){cat.counted=true;counts.cats++}
        if(!cat.shared&&herd.some(a=>a!==cat&&suitablePrey(cat,a)&&a.mode!=='flee')){
          cat.shared=true;counts.shared++;
        }
        if(!cat.stalk)continue;
        if(!cat.started){cat.started=true;counts.stalkers++}
        if(!cat.stalk.logged){cat.stalk.logged=true;counts.bouts++}
        if(cat.stalk.rush&&!cat.stalk.broke){cat.stalk.broke=true;counts.chases++}
        if(!cat.stalk.close&&cat.root.position.distanceTo(cat.stalk.prey.root.position)<1.4){
          cat.stalk.close=true;counts.close++;
        }
      }
    }
  }
  return counts;
}
"""
    route.fulfill(body=body.replace('import {stalking,openLane}', 'import {stalking,openLane,suitablePrey}'),content_type='text/javascript')

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    p=b.new_page(service_workers='block')
    p.route("**/src/hunt.js",instrument)
    p.goto("http://127.0.0.1:3092/style.css")
    for region in [0,1,3,4,5]:
        row=p.evaluate("async c=>(await import('./src/hunt.js')).sample(c,40)",region)
        print(region,json.dumps(row),flush=True)
    b.close()
