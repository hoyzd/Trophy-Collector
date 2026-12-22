// Original reproducible wildlife geometry. No external source model or dependencies.
export function generate(name){
 const shapes=[],bones=[],blades=[],rigidEyes=[],verts=[],colors=[],joints=[],weights=[],tri=[];
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>Math.sqrt(dot(a,a)),unit=a=>mul(a,1/Math.max(1e-10,norm(a))),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const rgb=hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255);
 const bone=(key,p,parent=null)=>{if(bones.some(b=>b.key===key))throw Error("duplicate bone");bones.push({key,p,parent});return key};
 const ell=(c,r,key,hex,angle=0,k=.04)=>{
  const cs=Math.cos(angle),sn=Math.sin(angle),bound=[Math.abs(cs)*r[0]+Math.abs(sn)*r[1],Math.abs(sn)*r[0]+Math.abs(cs)*r[1],r[2]];
  shapes.push({key,color:rgb(hex),c,r,cs,sn,k,lo:sub(c,bound),hi:add(c,bound),kind:0});
 };
 const seg=(a,b,r0,r1,key,hex,k=.035)=>{
  const ab=sub(b,a),rr=Math.max(r0,r1);
  shapes.push({key,color:rgb(hex),a,b,ab,len:dot(ab,ab),r0,r1,k,kind:1,lo:a.map((v,i)=>Math.min(v,b[i])-rr),hi:a.map((v,i)=>Math.max(v,b[i])+rr)});
 };
 function chain(ps,rs,keys,hex,k){for(let i=0;i<ps.length-1;i++)seg(ps[i],ps[i+1],rs[i],rs[i+1],keys[Math.min(i,keys.length-1)],hex,k)}
 const blade=(a,b,c,w,key,hex,bend=.016)=>blades.push({a,b,c,w,key,color:rgb(hex),bend});
 const rng=(()=>{let s=316263;return()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)})();
 const mammal=name!=="Ostrich",buff=name==="Buffalo";
 if(name==="Snowshoe hare"){
  // Original North American snowshoe hare in horizontal locomotion pose.
  // Distinct short tail, high rounded haunch, long furry hind feet, tall
  // ears with black tips. No seated donor mesh or other hare substitution.
  const spine=bone("Spine",[-.035,.165,0]),neck=bone("Neck",[.122,.186,0],spine),head=bone("Head",[.186,.219,0],neck),tail=bone("Tail",[-.197,.145,0],spine),brush=bone("Brush",[-.226,.13,0],tail);
  ell([-.061,.166,0],[.157,.096,.079],spine,"967653",-.11,.010);
  ell([-.151,.181,0],[.090,.103,.081],spine,"876e52",.20,.009);
  ell([.064,.154,0],[.101,.075,.065],spine,"a18158",-.18,.007);
  ell([-.013,.111,0],[.138,.047,.061],spine,"d5c5a5",.03,.007);
  ell([.129,.184,0],[.053,.058,.048],neck,"9e805b",-.21,.006);
  ell([.184,.218,0],[.053,.052,.044],head,"927552",-.10,.005);
  ell([.214,.199,0],[.035,.029,.030],head,"b39b78",-.24,.0035);
  ell([.248,.200,0],[.010,.009,.014],head,"302a29",-.18,.002);
  ell([.217,.179,0],[.027,.015,.026],head,"e5d9bf",-.10,.003);
  seg([-.190,.147,0],[-.222,.133,.003],.023,.019,tail,"8b7052",.006);
  ell([-.226,.133,0],[.022,.019,.019],brush,"c4b69b",.04,.003);
  for(let i=0;i<112;i++){
   const x=-.18+.30*rng(),z=(rng()-.5)*.127;
   const y=.166+.096*Math.sqrt(Math.max(.04,1-((x+.061)/.159)**2-(z/.080)**2));
   const q=.0015+.0035*rng();blade([x,y-.001,z],[x-.003,y+q*.43,z],[x-.006,y+q*.69,z+(rng()-.5)*.003],.00043,spine,["a48560","8e7859","b29a72"][i%3],.0005);
  }
  for(const sign of [-1,1]){
   const side=sign>0?"L":"R",ear=bone("Ear"+side,[.151,.247,sign*.030],head);
   // Tall, soft-edged pinna with black dorsal rim/tip, warm inner fur.
   seg([.153,.247,sign*.031],[.139,.282,sign*.040],.015,.014,ear,"9d805d",.004);
   ell([.137,.287,sign*.043],[.015,.043,.011],ear,"a48866",.19,.003);
   ell([.140,.289,sign*.052],[.009,.035,.004],ear,"bc9b88",.19,.0018);
   seg([.134,.314,sign*.043],[.122,.340,sign*.039],.014,.004,ear,"383129",.002);
   ell([.204,.226,sign*.041],[.013,.010,.008],head,"6d533e",-.03,.0015);
   ell([.206,.226,sign*.047],[.009,.008,.005],head,"211b13",0,.001);
   ell([.205,.229,sign*.051],[.0018,.0016,.0011],head,"ded3b9",0,.00045);
   rigidEyes.push({center:[.205,.226,sign*.047],normal:unit([.36,.08,sign*.93]),key:head});
   for(let i=0;i<3;i++)blade([.232,.192+i*.004,sign*.029],[.243,.194+i*.004,sign*.048],[.257,.190+i*.004,sign*(.065+i*.005)],.00055,head,"d8ccb5",.0004);
   const hind="Hind"+side,fore="Fore"+side;
   // Powerful folded hindquarters, large fur-covered feet with natural
   // long forward extension; distinct slim forefeet.
   const hip=[-.123,.164,sign*.065],hk=[-.080,.084,sign*.075],hf=[-.141,.025,sign*.078];
   bone(hind,hip,spine);bone(hind+"Knee",hk,hind);bone(hind+"Foot",hf,hind+"Knee");
   ell([-.126,.135,sign*.065],[.084,.081,.054],hind,"967755",-.54,.010);
   seg(hip,hk,.048,.030,hind,"947756",.006);seg(hk,hf,.029,.023,hind+"Knee","a78d6a",.0055);
   ell([-.092,.025,sign*.077],[.061,.022,.032],hind+"Foot","c7b797",.03,.0048);
   for(let toe=-1;toe<=1;toe++)ell([-.041,.022,sign*.077+toe*.014],[.019,.012,.010],hind+"Foot","b8a88e",0,.002);
   const sh=[.076,.143,sign*.052],fk=[.095,.080,sign*.055],ff=[.116,.020,sign*.056];
   bone(fore,sh,spine);bone(fore+"Knee",fk,fore);bone(fore+"Foot",ff,fore+"Knee");
   ell([.083,.126,sign*.051],[.030,.056,.033],fore,"a58760",-.20,.006);
   seg(sh,fk,.027,.017,fore,"a88a66",.004);seg(fk,ff,.017,.014,fore+"Knee","bbab8b",.004);
   ell([.131,.018,sign*.056],[.027,.015,.022],fore+"Foot","c6b89d",-.05,.0035);
  }
 }else if(name==="Marmot"){
  // Original yellow-bellied marmot in a genuine horizontal locomotion
  // pose. Keep the distinct previously reviewed upright donor only for
  // alert-reference comparison, never move its welded seated limbs.
  const spine=bone("Spine",[-.035,.155,0]),neck=bone("Neck",[.122,.169,0],spine),
    head=bone("Head",[.18,.199,0],neck),tail=bone("Tail",[-.208,.151,0],spine),brush=bone("Brush",[-.292,.112,0],tail);
  ell([-.045,.154,0],[.185,.113,.106],spine,"8d7050",-.025,.014);
  ell([-.155,.154,0],[.104,.108,.099],spine,"877354",.10,.013);
  ell([.075,.160,0],[.122,.115,.096],spine,"987751",-.12,.012);
  ell([.025,.111,0],[.136,.066,.078],spine,"bea05a",.03,.010);
  ell([.123,.176,0],[.071,.076,.070],neck,"9a7c52",-.18,.011);
  ell([.179,.195,0],[.075,.069,.066],head,"917759",-.05,.010);
  ell([.237,.174,0],[.055,.039,.045],head,"a58c72",-.25,.006);
  ell([.287,.176,0],[.018,.016,.031],head,"352d27",-.09,.0025);
  ell([.235,.151,0],[.054,.024,.044],head,"b49a7c",-.04,.006);
  chain([[-.205,.153,0],[-.258,.133,.006],[-.308,.106,.011],[-.354,.105,.005]],[.040,.035,.028,.011],[tail,tail,brush],"786049",.007);
  ell([-.306,.113,.005],[.051,.031,.033],brush,"755d43",.04,.006);
  // Shaggy short guard strands integrated with the original base surface.
  for(let i=0;i<94;i++){
    const x=-.17+.28*rng(),z=(rng()-.5)*.145;
    const y=.154+.113*Math.sqrt(Math.max(.06,1-((x+.045)/.19)**2-(z/.108)**2));
    const q=.003+.006*rng();blade([x,y-.003,z],[x-.004,y+q*.4,z],[x-.009,y+q*.65,z+(rng()-.5)*.003],.0008,spine,["9e835a","775d43","a58a65"][i%3],.0009);
  }
  for(const sign of [-1,1]){
    const side=sign>0?"L":"R",ear=bone("Ear"+side,[.147,.239,sign*.048],head);
    ell([.145,.242,sign*.062],[.017,.023,.015],ear,"796047",-.07,.0045);
    ell([.149,.246,sign*.075],[.010,.014,.005],ear,"62513e",0,.0015);
    ell([.204,.215,sign*.057],[.015,.013,.012],head,"514539",-.1,.003);
    ell([.205,.216,sign*.069],[.012,.011,.009],head,"1a1816",0,.002);
    ell([.203,.219,sign*.077],[.0024,.0024,.0013],head,"e7d9c4",0,.0008);
    ell([.292,.17,sign*.015],[.005,.004,.006],head,"292622",0,.001);
    seg([.281,.151,sign*.011],[.251,.148,sign*.031],.0016,.0012,head,"594c3e",.001);
    for(let w=0;w<4;w++){const x=.266+w*.005,y=.165+w*.005;
      blade([x,y,sign*.043],[x+.012,y-.002,sign*.070],[x+.023,y-.007-w*.003,sign*(.092+w*.005)],.00075,head,"b9a484",.0004);
    }
    for(const fore of [true,false]){
      const id=(fore?"Fore":"Hind")+side;
      const hip=fore?[.080,.139,sign*.069]:[-.156,.142,sign*.070];
      const knee=fore?[.095,.071,sign*.066]:[-.143,.075,sign*.072];
      const foot=fore?[.131,.021,sign*.066]:[-.110,.021,sign*.073];
      bone(id,hip,spine);bone(id+"Knee",knee,id);bone(id+"Foot",foot,id+"Knee");
      ell([hip[0],hip[1]-.022,hip[2]],[fore?.035:.055,.066,.040],id,"937753",-.12,.009);
      seg(hip,knee,fore?.028:.039,.020,id,"967b54",.006);
      seg(knee,foot,.020,.016,id+"Knee","918069",.005);
      ell([foot[0]+.013,.018,foot[2]],[.032,.014,.024],id+"Foot","8c7863",-.04,.004);
      for(let toe=-1;toe<=1;toe++)seg([foot[0]+.024,.015,foot[2]+toe*.010],[foot[0]+.038,.012,foot[2]+toe*.010],.005,.0015,id+"Foot","50463b",.0013);
    }
  }
 }else if(name==="Pronghorn"){
  // Original species-specific body, not an African antelope reskin.
  // Male neutral donor, permanent sockets only; pronged annual sheaths
  // are deliberately absent until the staged genetics integration.
  const spine=bone("Spine",[0,.72,0]),neck=bone("Neck",[.31,.87,0],spine),head=bone("Head",[.53,1.08,0],neck),
    tail=bone("Tail",[-.50,.78,0],spine),brush=bone("Brush",[-.59,.73,0],tail);
  ell([-.09,.72,0],[.45,.194,.173],spine,"be8e52",-.045,.033);
  ell([-.38,.75,0],[.225,.205,.176],spine,"c19355",.14,.031);
  ell([.23,.76,0],[.26,.235,.169],spine,"bf8f52",-.13,.033);
  ell([.23,.65,0],[.20,.113,.139],spine,"e7ded0",-.30,.023);
  ell([.10,.625,0],[.30,.095,.125],spine,"e9e1d2",.025,.019);
  ell([.34,.85,0],[.166,.218,.125],neck,"c1965c",-.37,.032);
  chain([[.34,.85,0],[.40,.98,0],[.50,1.075,0]],[.113,.092,.078],[neck,neck],"c49c67",.027);
  ell([.53,1.08,0],[.108,.097,.089],head,"b98f5c",-.13,.020);
  ell([.62,1.048,0],[.118,.072,.066],head,"b28c62",-.35,.018);
  ell([.706,1.005,0],[.071,.051,.055],head,"e1d5bc",-.26,.012);
  ell([.744,1.008,0],[.036,.025,.054],head,"332b26",-.15,.009);
  ell([.651,.982,0],[.094,.034,.060],head,"e0d3bd",-.19,.008);
  seg([-.50,.782,0],[-.588,.731,0],.026,.019,tail,"dcd1b9",.010);
  ell([-.601,.722,0],[.031,.028,.025],brush,"40372b",-.22,.005);
  for(const sign of [-1,1]){
   const side=sign>0?"L":"R",ear=bone("Ear"+side,[.455,1.126,sign*.068],head);
   seg([.466,1.116,sign*.057],[.426,1.163,sign*.118],.033,.028,ear,"b99c72",.016);
   ell([.423,1.164,sign*.118],[.041,.091,.028],ear,"c4aa83",.51,.010);
   seg([.431,1.174,sign*.119],[.389,1.242,sign*.164],.035,.007,ear,"b89b6e",.007);
   ell([.423,1.178,sign*.141],[.024,.065,.010],ear,"e1c4ae",.53,.003);
   ell([.555,1.093,sign*.079],[.037,.027,.015],head,"4e3626",.12,.008);
   ell([.559,1.093,sign*.098],[.029,.024,.016],head,"191713",.08,.004);
   ell([.557,1.100,sign*.111],[.006,.005,.003],head,"b8a58c",0,.0015);
   ell([.751,1.012,sign*.033],[.009,.007,.014],head,"161612",0,.002);
   seg([.736,.982,sign*.025],[.662,.972,sign*.049],.0035,.002,head,"564639",.002);
   for(const fore of [true,false]){
    const id=(fore?"Fore":"Hind")+side;
    const hip=fore?[.253,.74,sign*.113]:[-.385,.74,sign*.120];
    const knee=fore?[.247,.405,sign*.105]:[-.48,.408,sign*.107];
    const foot=fore?[.277,.052,sign*.106]:[-.401,.052,sign*.108];
    bone(id,hip,spine);bone(id+"Knee",knee,id);bone(id+"Foot",foot,id+"Knee");
    ell([hip[0],hip[1]-.051,hip[2]],[fore?.083:.112,.158,.083],id,"b58b53",fore?-.10:.20,.023);
    seg(hip,knee,fore?.066:.075,.033,id,"c7a16b",.016);
    ell(knee,[.035,.046,.034],id+"Knee","ad8b5a",.1,.012);
    seg(knee,foot,.030,.021,id+"Knee","c7a572",.010);
    for(const split of [-1,1])ell([foot[0]+.012,.035,foot[2]+split*.014],[.035,.029,.015],id+"Foot","332e28",-.08,.003);
   }
  }
 }else if(mammal){
  const spine=bone("Spine",[0,buff?.8:.69,0]),neck=bone("Neck",[buff?.44:.37,buff?.91:.74,0],spine),head=bone("Head",[buff?.82:.58,buff?1.04:.75,0],neck),tail=bone("Tail",[buff?-.66:-.67,buff?.94:.82,0],spine),brush=bone("Brush",[-.79,buff?.40:.57,0],tail);
  if(buff){
   ell([-.12,.79,0],[.60,.303,.301],spine,"34332e");
   ell([-.50,.80,0],[.31,.32,.305],spine,"393731",.03);
   ell([.28,.86,0],[.35,.393,.359],spine,"33312d",.09,.055);
   ell([.19,1.02,0],[.36,.175,.293],spine,"3e3b35",-.06);
   ell([.34,.69,0],[.25,.164,.258],spine,"302d2a",-.35,.043);
   ell([.55,.94,0],[.29,.252,.275],neck,"35332e",-.32,.029);
   ell([.60,.79,0],[.22,.115,.170],neck,"2b2926",-.56,.037);
   ell([.48,.69,0],[.145,.157,.128],neck,"2e2b26",-.35,.032);
   ell([.82,1.01,0],[.212,.181,.230],head,"403c34",-.24,.025);
   ell([.79,1.125,0],[.192,.139,.243],head,"484137",-.12);
   ell([.962,.913,0],[.185,.145,.195],head,"3c3832",-.29,.022);
   ell([1.077,.846,0],[.105,.077,.194],head,"282a29",-.13,.014);
   ell([1.014,.788,0],[.136,.053,.156],head,"37332d",-.05,.012);
   chain([[-.65,.94,0],[-.76,.79,.019],[-.78,.56,.035],[-.76,.31,.02]],[.043,.031,.021,.017],[tail,tail,brush],"3b352e",.018);
   ell([-.766,.29,.02],[.040,.082,.035],brush,"252420",-.10,.012);
  }else{
   ell([-.14,.68,0],[.59,.273,.237],spine,"674631",-.015);
   ell([-.47,.69,0],[.30,.257,.232],spine,"79523a",.10);
   ell([.29,.74,0],[.30,.315,.265],spine,"80583b",.04);
   ell([.13,.93,0],[.34,.151,.205],spine,"73533b",.09,.038);
   ell([.46,.74,0],[.30,.212,.194],neck,"8c6b50",-.27);
   ell([.60,.74,0],[.235,.155,.148],head,"a88e70",-.29,.030);
   ell([.73,.68,0],[.217,.103,.117],head,"a58e72",-.29,.023);
   ell([.89,.62,0],[.170,.079,.103],head,"8d7d6c",-.15,.016);
   ell([1.015,.614,0],[.039,.070,.108],head,"4e4c45",-.06,.012);
   ell([.88,.567,0],[.126,.04,.084],head,"685443");
   chain([[-.66,.83,0],[-.76,.78,.024],[-.86,.67,.05],[-.91,.61,.04]],[.025,.017,.013,.012],[tail,tail,brush],"705039",.01);
   ell([-.927,.60,.04],[.029,.032,.025],brush,"3b3026",-.35,.008);
   for(let i=0;i<160;i++){
    const x=-.49+i/159*.94+(rng()-.5)*.018,z=(rng()-.5)*.18;
    const ridge=Math.max(0,1-Math.abs(z)/.19),y=.951+.126*Math.exp(-(((x-.13)/.40)**2))-.065*(1-ridge);
    const len=(.025+.063*rng())*(.7+.3*ridge);
    blade([x,y-.035,z],[x-.033,y+len*.35,z+(rng()-.5)*.018],[x-.06-.026*rng(),y+len*.60,z+(rng()-.5)*.035],.0023+rng()*.0031,spine,["81674e","a28d72","624b39","b4a184"][i%4],.0025);
   }
   for(const s of [-1,1])for(let i=0;i<52;i++){
    const x=.59+rng()*.26,y=.63+rng()*.13,z=s*(.108+rng()*.022);
    blade([x,y,z],[x-.010,y-.018,z+s*.009],[x-.019,y-.032,z+s*.014],.0012+rng()*.0012,head,i%3?"8b765c":"b39c80",.0013);
   }
  }
  for(const s of [-1,1]){
   const side=s>0?"L":"R",ear=bone("Ear"+side,[buff?.77:.54,buff?1.115:.86,s*(buff?.14:.10)],head);
   if(buff){
    ell([.736,1.063,s*.269],[.085,.048,.153],ear,"47423a",-.22,.017);
    ell([.736,1.080,s*.328],[.054,.025,.083],ear,"6a5144",-.22,.009);
    ell([.898,1.061,s*.218],[.066,.035,.027],head,"514a40",-.26,.008);
    ell([.924,1.041,s*.241],[.026,.012,.013],head,"100e0c",-.15,.003);
    ell([1.172,.856,s*.115],[.016,.020,.038],head,"10100f",.1,.002);
    seg([1.152,.809,s*.116],[1.015,.803,s*.157],.006,.004,head,"1a1916",.002);
   }else{
    ell([.515,.915,s*.147],[.070,.124,.040],ear,"76563e",.42,.009);
    seg([.50,.962,s*.150],[.448,1.070,s*.179],.045,.008,ear,"705239",.008);
    ell([.495,.95,s*.183],[.039,.085,.014],ear,"a48670",.42,.005);
    for(let i=0;i<8;i++)blade([.494+(rng()-.5)*.03,1.00,s*.13],[.48,1.045,s*.15],[.46,1.08,s*.17],.004,ear,"3e342b",.003);
    ell([.692,.776,s*.126],[.031,.028,.020],head,"54463a",-.13,.008);
    ell([.708,.778,s*.146],[.016,.013,.010],head,"120f0d",0,.003);
    ell([1.051,.628,s*.049],[.011,.018,.027],head,"151413",0,.002);
    seg([1.038,.578,s*.058],[.863,.559,s*.086],.005,.003,head,"42352b",.003);
   }
   for(const f of [true,false]){
    const n=(f?"Fore":"Hind")+side;
    const upper=buff?(f?[.39,.77,s*.216]:[-.47,.79,s*.213]):(f?[.32,.61,s*.172]:[-.42,.64,s*.17]);
    const knee=buff?(f?[.37,.36,s*.205]:[-.55,.39,s*.207]):(f?[.31,.29,s*.16]:[-.50,.31,s*.16]);
    const foot=buff?(f?[.40,.075,s*.205]:[-.44,.075,s*.205]):(f?[.34,.060,s*.16]:[-.43,.060,s*.16]);
    bone(n,upper,spine);bone(n+"Knee",knee,n);bone(n+"Foot",foot,n+"Knee");
    const c=buff?"3b3731":"75543d",limb=buff?.100:.071;
    ell(add(upper,[f?-.01:.01,.045,0]),[limb*(f?1.43:1.65),limb*1.95,limb*1.16],n,c,f?-.10:.22,.045);
    seg(upper,knee,limb*.92,limb*.61,n,c,.032);
    ell(knee,[limb*.66,limb*.78,limb*.58],n+"Knee",buff?"39352f":"6b4e3a",0,.018);
    seg(knee,foot,limb*.58,limb*.46,n+"Knee",buff?"3f3a33":"765b43",.023);
    for(const d of [-1,1])ell([foot[0]+limb*.26,foot[1]-.028,foot[2]+d*limb*.31],[limb*.75,foot[1]-.021,limb*.278],n+"Foot",buff?"222220":"302d28",-.02,.006);
   }
  }
 }else{
  const spine=bone("Spine",[-.10,1.08,0]),neck=bone("Neck",[.31,1.15,0],spine),mid=bone("NeckMid",[.445,1.46,0],neck),upper=bone("NeckUpper",[.39,1.73,0],mid),head=bone("Head",[.48,1.94,0],upper),tail=bone("Tail",[-.50,1.15,0],spine);
  ell([-.13,1.07,0],[.55,.325,.326],spine,"292a29",-.08,.045);
  ell([-.46,1.12,0],[.29,.25,.277],spine,"333332",.08,.045);
  ell([.235,1.115,0],[.245,.28,.262],spine,"2d2d2c",-.20,.045);
  ell([.32,1.225,0],[.164,.14,.16],neck,"beb4a7",.22,.033);
  // Interpolate a continuous tapered S-curve, with finer samples and a
  // much smaller union radius to avoid visibly swollen joint seams.
  const curve=[[.33,1.18,.093],[.408,1.32,.075],[.431,1.46,.060],[.413,1.60,.053],[.405,1.73,.048],[.428,1.85,.050],[.48,1.94,.057]];
  const neckKeys=[neck,neck,mid,mid,upper,upper];
  const spline=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
  for(let i=0;i<curve.length-1;i++){
   const a=curve[Math.max(0,i-1)],b=curve[i],c=curve[i+1],d=curve[Math.min(curve.length-1,i+2)];
   const sample=t=>b.map((_,j)=>spline(a[j],b[j],c[j],d[j],t));
   for(let k=0;k<3;k++){const p=sample(k/3),q=sample((k+1)/3);seg([p[0],p[1],0],[q[0],q[1],0],p[2],q[2],neckKeys[i],"ae8b7f",.004);}
  }
  ell([.508,1.951,0],[.105,.069,.066],head,"a48f83",.06,.022);
  ell([.628,1.936,0],[.105,.035,.061],head,"a58d78",-.05,.008);
  ell([.682,1.928,0],[.066,.019,.047],head,"9b826c",-.10,.006);
  for(const s of [-1,1]){
   const side=s>0?"L":"R",wing=bone("Wing"+side,[.05,1.11,s*.235],spine);
   ell([-.16,1.08,s*.238],[.40,.223,.14],wing,"393735",.04,.028);
   ell([.555,1.973,s*.057],[.034,.032,.023],head,"736457",0,.008);
   ell([.56,1.975,s*.078],[.027,.025,.011],head,"100e0d",0,.004);
   ell([.558,1.985,s*.081],[.006,.006,.003],head,"dfd9c8",0,.001);
   ell([.657,1.950,s*.037],[.013,.006,.006],head,"4e463c",0,.003);
   seg([.714,1.925,s*.023],[.602,1.918,s*.049],.003,.002,head,"6f5849",.002);
   for(let row=0;row<3;row++)for(let i=0;i<11;i++){
    const f=i/10,x=.22-.63*f,y=1.35-row*.074-.065*f,z=s*(.13+(.10+row*.025)*Math.sin(Math.PI*f));
    const r=.080+.03*rng(),drop=.068+.02*rng();
    blade([x,y,z],[x-.045,y-.025,z+s*.045],[x-r,y-drop,z+s*.065],.030+.009*rng(),spine,["2b2b29","32312f","383632"][i%3],.012);
   }
   for(let row=0;row<4;row++)for(let i=0;i<14;i++){
    const f=(i+.22*(row%2))/13.4,x=.25-.64*f,y=1.29-row*.071-.05*f+.011*(rng()-.5),z=s*(.22+.091*Math.sin(f*Math.PI));
    const long=row>=2,c=long?["e0d8c9","c4baab","e5dacb","d4c7b4"][i%4]:["373735","292a29","44413d","302f2d"][i%4];
    const reach=(long?.23:.145)+.055*Math.sin(f*Math.PI)+.045*rng(),drop=(long?.17:.105)+.065*rng();
    blade([x,y,z],[x-.105,y-.07,z+s*.052],[x-reach,y-drop,z+s*(long?.095:.044)],(long?.050:.039)*(.82+.34*rng()),wing,c,.023);
   }
   for(let i=0;i<18;i++){const t=i/17,z=s*(.029+.23*t),len=.22+.11*Math.sin(t*Math.PI)+.03*rng();blade([-.49,1.23-.05*t,z],[-.62,1.21-.04*t,z+s*.047],[-.49-len,1.12-.15*t-.028*rng(),z+s*.067],.038+.014*rng(),tail,["d3c9b8","e0d6c6","bfb6a9"][i%3],.019)}
   const n="Hind"+side,hip=[-.06,.89,s*.133],knee=[-.155,.48,s*.126],foot=[.005,.065,s*.126];
   bone(n,hip,spine);bone(n+"Knee",knee,n);bone(n+"Foot",foot,n+"Knee");
   ell([-.075,.83,s*.139],[.10,.17,.092],n,"71655c",.15,.035);
   chain([hip,[-.017,.68,s*.132],knee],[.076,.056,.044],[n,n],"9c8176",.018);
   ell(knee,[.050,.067,.046],n+"Knee","9b8278",.18,.012);
   seg(knee,foot,.039,.031,n+"Knee","a4897c",.015);
   const toe=[.015,.034,s*.126];
   chain([foot,toe,[.111,.028,s*.134],[.210,.022,s*.134]],[.038,.034,.027,.017],[n+"Foot"],"a68d80",.013);
   chain([toe,[.085,.030,s*.184],[.139,.025,s*.20]],[.029,.021,.011],[n+"Foot"],"a28a7f",.009);
   seg([.195,.023,s*.134],[.242,.019,s*.134],.016,.004,n+"Foot","514b45",.004);
  }
 }
 const dist=(s,x,y,z)=>{
  if(!s.kind){const dx=x-s.c[0],dy=y-s.c[1],u=dx*s.cs+dy*s.sn,v=-dx*s.sn+dy*s.cs,w=z-s.c[2],a=s.r[0],b=s.r[1],c=s.r[2],k0=Math.sqrt((u/a)**2+(v/b)**2+(w/c)**2),k1=Math.sqrt((u/(a*a))**2+(v/(b*b))**2+(w/(c*c))**2);return k1>1e-8?k0*(k0-1)/k1:-Math.min(a,b,c)}
  const dx=x-s.a[0],dy=y-s.a[1],dz=z-s.a[2],t=clamp((dx*s.ab[0]+dy*s.ab[1]+dz*s.ab[2])/s.len);return Math.hypot(dx-s.ab[0]*t,dy-s.ab[1]*t,dz-s.ab[2]*t)-mix(s.r0,s.r1,t);
 };
 const step=name==="Snowshoe hare"?.006:name==="Marmot"?.0065:name==="Pronghorn"?.0145:name==="Ostrich"?.0165:.023,lo=[0,1,2].map(i=>Math.floor((Math.min(...shapes.map(s=>s.lo[i]))-.09)/step)*step),hi=[0,1,2].map(i=>Math.ceil((Math.max(...shapes.map(s=>s.hi[i]))+.09)/step)*step);
 const dims=hi.map((x,i)=>Math.round((x-lo[i])/step)+1),[nx,ny,nz]=dims,idx=(x,y,z)=>(x*ny+y)*nz+z;
 const field=new Float32Array(nx*ny*nz);field.fill(1);
 for(const s of shapes){
  const pad=.075+s.k,from=s.lo.map((x,i)=>Math.max(0,Math.floor((x-pad-lo[i])/step))),to=s.hi.map((x,i)=>Math.min(dims[i]-1,Math.ceil((x+pad-lo[i])/step)));
  for(let x=from[0];x<=to[0];x++)for(let y=from[1];y<=to[1];y++)for(let z=from[2];z<=to[2];z++){
   const i=idx(x,y,z),d=dist(s,lo[0]+x*step,lo[1]+y*step,lo[2]+z*step),old=field[i],h=Math.max(0,s.k-Math.abs(old-d))/s.k;
   field[i]=Math.min(old,d)-h*h*s.k*.25;
  }
 }
 const cells=new Int32Array((nx-1)*(ny-1)*(nz-1));cells.fill(-1);
 const ci=(x,y,z)=>(x*(ny-1)+y)*(nz-1)+z;
 const co=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 const boneIndex=new Map(bones.map((b,i)=>[b.key,i]));
 // Source-verified fore shoulder transition. Actual skinned edge
 // diagnostics locate adjacent vertices in the axilla at x=.17–.28,
 // y=.52–.57 with discontinuous effective Fore/Spine influence. A
 // single continuous shoulder envelope removes dependence on the
 // nearest overlapping implicit surface; lower limb chains stay intact.
 const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
 function reviewShoulderWeights(p,prior){
  if(name==="Snowshoe hare"){
   const [x,y,z]=p,side=z>=0?"L":"R",fore=.42*smooth(.020,.065,x)*(1-smooth(.148,.204,x))*smooth(.013,.035,Math.abs(z))*(1-smooth(.083,.174,y)),hind=0;
   const envelope=Math.max(fore,hind),chain=fore>=hind?"Fore":"Hind";
   if(envelope<.0001)return prior;
   const foot=1-smooth(.033,.059,y),knee=(1-foot)*(1-smooth(chain==="Hind"?.065:.074,chain==="Hind"?.110:.112,y)),upper=1-foot-knee;
   const total=[...prior.values()].reduce((a,b)=>a+b,0),out=new Map([...prior].map(([k,v])=>[k,v/total*(1-envelope)]));
   for(const [suffix,value] of [["",upper],["Knee",knee],["Foot",foot]]){const k=boneIndex.get(chain+side+suffix);out.set(k,(out.get(k)??0)+value*envelope);}
   return out;
  }
  if(name!=="Pronghorn")return prior;
  const [x,y,z]=p,lateral=Math.abs(z);
  const envelope=smooth(.08,.16,x)*(1-smooth(.33,.42,x))*smooth(.42,.49,y)*(1-smooth(.72,.82,y))*smooth(.015,.05,lateral);
  if(envelope<.0001)return prior;
  const weight=(1-smooth(.42,.70,y))*smooth(.02,.075,lateral),spine=boneIndex.get("Spine"),fore=boneIndex.get(z>=0?"ForeL":"ForeR");
  const total=[...prior.values()].reduce((a,b)=>a+b,0),out=new Map([...prior].map(([k,v])=>[k,v/total*(1-envelope)]));
  out.set(spine,(out.get(spine)??0)+(1-weight)*envelope);out.set(fore,(out.get(fore)??0)+weight*envelope);
  return out;
 }
 const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
 function furNoise(x,y,z){
  const hash=(i,j,k)=>((Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(k,83492791))>>>0)%104729/104729;
  const a=[Math.floor(x),Math.floor(y),Math.floor(z)],f=[x-a[0],y-a[1],z-a[2]].map(t=>t*t*(3-2*t));
  let n=0;for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)n+=hash(a[0]+i,a[1]+j,a[2]+k)*(i?f[0]:1-f[0])*(j?f[1]:1-f[1])*(k?f[2]:1-f[2]);return n;
 }
 function vertex(p,color,ws,rigidDetail=false){
  const i=verts.length;verts.push(p);const candidate=name==="Pronghorn"||name==="Marmot"||name==="Snowshoe hare";
  const n=rigidDetail?1:candidate?.89+.14*furNoise(p[0]*62,p[1]*170,p[2]*170)+.035*furNoise(p[0]*14,p[1]*20,p[2]*19):.93+.07*Math.sin(p[0]*183+p[1]*127)*Math.sin(p[2]*193-p[1]*81)+.045*Math.sin(p[0]*51-p[1]*27+p[2]*56);
  if(name==="Snowshoe hare"){
   const [x,y,z]=p,white=rgb("e2d7bb"),dark=rgb("302b25"),belly=(1-clamp((y-.105)/.041))*clamp((y-.015)/.037)*clamp((x+.20)/.08)*clamp((.15-x)/.06),ear=clamp((y-.308)/.023)*clamp((.167-x)/.02)*clamp((x-.102)/.018);
   const innerEar=clamp((y-.255)/.035)*(1-clamp((y-.307)/.014))*clamp((.163-x)/.025)*clamp((x-.117)/.025)*clamp((Math.abs(z)-.041)/.012);
   const inner=rgb("b89988");color=color.map((v,j)=>mix(mix(mix(v,white[j],.85*belly),inner[j],.8*innerEar),dark[j],ear));
  }
  if(name==="Marmot"){
   const [x,y,z]=p;
   const warm=rgb("c9a45c"),russet=rgb("99734c"),dark=rgb("554838");
   const underside=(1-clamp((y-.101)/.038))*clamp((y-.034)/.033)*clamp((x+.24)/.10)*clamp((.17-x)/.07);
   const dorsal=clamp((y-.188)/.04)*clamp((.18-x)/.06)*clamp((x+.21)/.06);
   const face=clamp((x-.22)/.025)*clamp((y-.158)/.019);
   color=color.map((v,j)=>mix(mix(mix(v,russet[j],.42*dorsal),warm[j],underside),dark[j],.16*face));
  }
  if(name==="Pronghorn"){
   const [x,y,z]=p;
   const white=rgb("eae3d1"),tan=rgb("c69a5e"),black=rgb("3e322b");
   const belly=(1-clamp((y-(.625+.025*Math.cos(x*5)))/.045))*clamp((y-.515)/.05)*clamp((.34-x)/.13)*clamp((x+.48)/.1);
   const rump=clamp((-.36-x)/.09)*clamp((y-.57)/.08)*(1-clamp((y-.89)/.05));
   const throatLine1=1-clamp(Math.abs(y-(.82+.18*(x-.36)))/.035),throatLine2=1-clamp(Math.abs(y-(.94+.17*(x-.36)))/.035);
   const front=clamp((x-.35)/.07)*clamp((.575-x)/.09)*clamp((y-.75)/.09);
   const throat=(Math.max(throatLine1,throatLine2))*front*clamp((x-.32)/.07);
   const cheek=Math.max(0,1-(((x-.51)/.065)**2+((y-1.012)/.056)**2+((Math.abs(z)-.074)/.05)**2));
   const whiteMix=Math.max(belly,rump,throat);
   if(whiteMix>0)color=color.map((v,j)=>mix(v,white[j],whiteMix));
   if(cheek>0)color=color.map((v,j)=>mix(v,black[j],clamp(cheek*1.2)));
  }
  colors.push(color.map(x=>linear(clamp(x*n))));
  const ranked=[...reviewShoulderWeights(p,ws).entries()].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=ranked.reduce((s,r)=>s+r[1],0);
  if(!(sum>0))throw Error("unweighted vertex");joints.push(Array.from({length:4},(_,j)=>ranked[j]?.[0]??0));weights.push(Array.from({length:4},(_,j)=>(ranked[j]?.[1]??0)/sum));return i;
 }
 for(let x=0;x<nx-1;x++)for(let y=0;y<ny-1;y++)for(let z=0;z<nz-1;z++){
  const f=co.map(o=>field[idx(x+o[0],y+o[1],z+o[2])]),neg=f.filter(v=>v<0).length;if(neg===0||neg===8)continue;
  let p=[0,0,0],count=0;for(const [a,b] of edges){if((f[a]<0)===(f[b]<0))continue;const t=f[a]/(f[a]-f[b]);p=add(p,co[a].map((v,j)=>mix(v,co[b][j],t)));count++}
  p=p.map((v,i)=>lo[i]+step*(v/count+[x,y,z][i]));
  let ds=shapes.map(s=>[dist(s,...p),s]).sort((a,b)=>a[0]-b[0]),closest=ds[0][0],color=[0,0,0],tot=0,colorTot=0,ws=new Map();
  for(const [d,s] of ds.slice(0,8)){
   if(d-closest>.09)break;
   const w=Math.exp(-(d-closest)/.019),j=boneIndex.get(s.key);ws.set(j,(ws.get(j)??0)+w);tot+=w;
   // Separate localized visible pigment from skin weighting. The previous
   // shared falloff diluted original tiny dark eyes, nose and hoof marks.
   const cw=name==="Snowshoe hare"?Math.exp(-(d-closest)/.0045):name==="Marmot"?Math.exp(-(d-closest)/.0045):name==="Pronghorn"?Math.exp(-(d-closest)/.009):w;
   colorTot+=cw;color=add(color,mul(s.color,cw));
  }
  cells[ci(x,y,z)]=vertex(p,mul(color,1/colorTot),ws);
 }
 const quad=(a,b,c,d,positive)=>{if(Math.min(a,b,c,d)<0)throw Error("Open body boundary");if(positive)tri.push(a,b,c,a,c,d);else tri.push(a,c,b,a,d,c)};
 for(let x=0;x<nx-1;x++)for(let y=1;y<ny-1;y++)for(let z=1;z<nz-1;z++)if((field[idx(x,y,z)]<0)!==(field[idx(x+1,y,z)]<0))quad(cells[ci(x,y-1,z-1)],cells[ci(x,y,z-1)],cells[ci(x,y,z)],cells[ci(x,y-1,z)],field[idx(x,y,z)]<0);
 for(let x=1;x<nx-1;x++)for(let y=0;y<ny-1;y++)for(let z=1;z<nz-1;z++)if((field[idx(x,y,z)]<0)!==(field[idx(x,y+1,z)]<0))quad(cells[ci(x-1,y,z-1)],cells[ci(x-1,y,z)],cells[ci(x,y,z)],cells[ci(x,y,z-1)],field[idx(x,y,z)]<0);
 for(let x=1;x<nx-1;x++)for(let y=1;y<ny-1;y++)for(let z=0;z<nz-1;z++)if((field[idx(x,y,z)]<0)!==(field[idx(x,y,z+1)]<0))quad(cells[ci(x-1,y-1,z)],cells[ci(x,y-1,z)],cells[ci(x,y,z)],cells[ci(x-1,y,z)],field[idx(x,y,z)]<0);
 for(const f of blades){
  const start=verts.length,ws=new Map([[boneIndex.get(f.key),1]]),widthAxis=unit(cross(unit(sub(f.c,f.a)),[0,0,1]));
  for(let i=0;i<=6;i++){const t=i/6,p=add(add(mul(f.a,(1-t)**2),mul(f.b,2*t*(1-t))),mul(f.c,t*t)),width=f.w*Math.max(.025,Math.sin(Math.PI*t)**.56);for(let j=0;j<5;j++){const u=j/2-1,point=add(add(p,mul(widthAxis,u*width)),[0,0,Math.sign(p[2]||1)*f.bend*(1-u*u)*Math.sin(Math.PI*t)]);vertex(point,mul(f.color,1-.14*Math.abs(u)+.07*Math.cos(i*1.7+j*2)),ws)}}
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){const a=start+i*5+j,b=a+1,c=a+6,d=a+5;tri.push(a,b,c,a,c,d)}
 }
 for(const eye of rigidEyes){
  const normal=eye.normal,center=sub(eye.center,mul(normal,.0012)),horizontal=unit(sub([1,0,0],mul(normal,normal[0]))),vertical=unit(cross(normal,horizontal)),rings=6,segments=24,base=verts.length,skin=new Map([[boneIndex.get(eye.key),1]]),faces=[];
  const dark=rgb("15110d"),amber=rgb("55402a"),rim=rgb("292117"),white=rgb("9f937c");
  const paint=(u,v)=>{const r=Math.hypot(u,v),a=Math.atan2(v,u),h=.24*Math.exp(-(((u+.25)/.16)**2+((v-.32)/.15)**2));let color=r<.47?dark:r>.82?rim:amber.map((x,i)=>x*(.74+.26*Math.sin(19*a+6*r)**2));return color.map((x,i)=>mix(x,white[i],h));};
  vertex(add(center,mul(normal,.0019)),paint(0,0),skin,true);
  for(let j=1;j<=rings;j++)for(let k=0;k<segments;k++){
   const t=j/rings,a=k/segments*2*Math.PI,u=t*Math.cos(a),v=t*Math.sin(a);let p=add(add(center,mul(horizontal,.0098*u)),mul(vertical,.0088*v));p=add(p,mul(normal,.0019*(1-t*t)-.0016*t**4));vertex(p,paint(u,v),skin,true);
  }
  const back=verts.length;vertex(add(center,mul(normal,-.003)),rim,skin,true);
  for(let k=0;k<segments;k++){const l=(k+1)%segments;faces.push([base,base+1+k,base+1+l]);for(let j=0;j<rings-1;j++){const a=base+1+j*segments+k,b=base+1+j*segments+l,c=a+segments,d=b+segments;faces.push([a,c,d],[a,d,b]);}faces.push([back,base+1+(rings-1)*segments+l,base+1+(rings-1)*segments+k]);}
  let volume=0;for(const [a,b,c] of faces)volume+=dot(verts[a],cross(verts[b],verts[c]));for(const [a,b,c] of faces)tri.push(...(volume<0?[a,c,b]:[a,b,c]));
 }
 const normals=verts.map(()=>[0,0,0]);
 for(let i=0;i<tri.length;i+=3){const [a,b,c]=tri.slice(i,i+3),n=cross(sub(verts[b],verts[a]),sub(verts[c],verts[a]));for(const j of [a,b,c])normals[j]=add(normals[j],n)}
 const normal=normals.map(unit);
 if(verts.length>65535||tri.length%3||!verts.every(p=>p.every(Number.isFinite)))throw Error("Bad geometry "+name+" "+verts.length);
 // Degenerate subpixel feather ends can have a vanishing area; use the
 // adjacent blade normal rather than emit nonfinite or zero normals.
 for(let i=0;i<normal.length;i++)if(norm(normal[i])<.5)normal[i]=[0,1,0];
 const bin=[],views=[],accessors=[],nodes=bones.map(b=>({name:b.key,translation:b.parent?sub(b.p,bones[boneIndex.get(b.parent)].p):b.p.slice()}));
 for(let i=0;i<bones.length;i++)if(bones[i].parent)(nodes[boneIndex.get(bones[i].parent)].children??=[]).push(i);
 const store=bytes=>{while(bin.length%4)bin.push(0);const vi=views.length;views.push({buffer:0,byteOffset:bin.length,byteLength:bytes.length});for(const x of bytes)bin.push(x);return vi};
 const put=(rows,kind,typ,bounds=false,normalized=false)=>{
  const n=rows[0].length,size=kind===5126?4:kind===5123?2:1,raw=new Uint8Array(rows.length*n*size),v=new DataView(raw.buffer);
  for(let i=0;i<rows.length;i++)for(let j=0;j<n;j++){const p=(i*n+j)*size,x=rows[i][j];if(kind===5126)v.setFloat32(p,x,true);else if(kind===5123)v.setUint16(p,x,true);else v.setUint8(p,x)}
  const a={bufferView:store(raw),componentType:kind,count:rows.length,type:typ};if(normalized)a.normalized=true;if(bounds){a.min=Array.from({length:n},(_,j)=>rows.reduce((l,r)=>Math.min(l,r[j]),Infinity));a.max=Array.from({length:n},(_,j)=>rows.reduce((l,r)=>Math.max(l,r[j]),-Infinity))}accessors.push(a);return accessors.length-1;
 };
 const attributes={POSITION:put(verts,5126,"VEC3",true),NORMAL:put(normal,5126,"VEC3"),COLOR_0:put(colors.map(p=>p.map(v=>Math.round(clamp(v)*65535))),5123,"VEC3",false,true),TEXCOORD_0:put(verts.map(p=>[(p[0]-lo[0])/(hi[0]-lo[0]),(p[1]-lo[1])/(hi[1]-lo[1])]),5126,"VEC2"),JOINTS_0:put(joints,5121,"VEC4"),WEIGHTS_0:put(weights,5126,"VEC4")};
 const ix=put(tri.map(i=>[i]),5123,"SCALAR"),ib=put(bones.map(b=>[1,0,0,0,0,1,0,0,0,0,1,0,-b.p[0],-b.p[1],-b.p[2],1]),5126,"MAT4");
 const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],crc=b=>{let x=-1;for(const y of b){x^=y;for(let j=0;j<8;j++)x=(x>>>1)^((x&1)?0xedb88320:0)}return(x^-1)>>>0};
 const chunk=(tag,data)=>{const b=[...tag].map(c=>c.charCodeAt(0)).concat(data);return [...u32(data.length),...b,...u32(crc(b))]};
 const pixel=[0,255,255,255],adler=pixel.reduce((a,b)=>{const s=(a[0]+b)%65521;return[s,(a[1]+s)%65521]},[1,0]),zlib=[0x78,0x01,0x01,4,0,251,255,...pixel,...u32((adler[1]<<16)|adler[0])];
 const png=[137,80,78,71,13,10,26,10,...chunk("IHDR",[...u32(1),...u32(1),8,2,0,0,0]),...chunk("IDAT",zlib),...chunk("IEND",[])],im=store(png);
 nodes.push({name:"Coat",mesh:0,skin:0});while(bin.length%4)bin.push(0);
 const doc={asset:{version:"2.0",generator:"Trophy Collector original anatomical surface-net sculptor",extras:{creator:"Trophy Collector",license:"Original game asset",source:"dev/authoredWildlife.mjs",species:name,geometry:"Continuous implicit surface, original skin, anatomy and vertex pigment; measured trophy geometry supplied at runtime"}},scene:0,scenes:[{nodes:[0,bones.length]}],nodes,meshes:[{name:name+"Original",primitives:[{attributes,indices:ix,material:0}]}],skins:[{inverseBindMatrices:ib,joints:bones.map((_,i)=>i),skeleton:0}],materials:[{name:"OriginalCoat",doubleSided:true,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:.88}}],images:[{bufferView:im,mimeType:"image/png"}],textures:[{source:0}],accessors,bufferViews:views,buffers:[{byteLength:bin.length}]};
 const header=Array.from(JSON.stringify(doc),c=>c.charCodeAt(0));while(header.length%4)header.push(32);
 const little=n=>[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255],bytes=new Uint8Array(28+header.length+bin.length);bytes.set([103,108,84,70,...little(2),...little(bytes.length),...little(header.length),74,83,79,78],0);bytes.set(header,20);bytes.set([...little(bin.length),66,73,78,0],20+header.length);bytes.set(bin,28+header.length);
 return {bytes,stats:{species:name,vertices:verts.length,triangles:tri.length/3,joints:bones.length,feathers:blades.length,bytes:bytes.length,bounds:accessors[attributes.POSITION].min.map((x,i)=>[x,accessors[attributes.POSITION].max[i]])}};
}
