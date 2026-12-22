// Original anatomical surface studies, authored for Trophy Collector.
// +X forward, +Y up. No borrowed geometry, fixed horns, or fixed tusks.
// [bone, centre, elliptical radii, pitch about Z, material, blend radius].
const shape=(bone,c,r,pitch=0,shade="hide",blend=.055)=>({bone,c,r,pitch,shade,blend});
function quadruped(name){
 const pig=name==="Bushpig",bones=[["Spine",null,[0,pig?.79:.89,0]],["Neck","Spine",[.38,pig?.79:.91,0]],["Head","Neck",[.65,pig?.78:.95,0]],["Tail","Spine",[-.69,pig?.79:.89,0]],["Brush","Tail",[-.78,pig?.47:.37,0]]],parts=[];
 const s=(...x)=>parts.push(shape(...x));
 if(pig){
  // High forequarters and grizzled, elongated face; lower rump than shoulder.
  s("Spine",[-.12,.72,0],[.65,.36,.275],.045);
  s("Spine",[.32,.80,0],[.39,.34,.28],-.10);
  s("Spine",[-.49,.69,0],[.31,.29,.255],.12);
  s("Neck",[.49,.78,0],[.31,.285,.245],-.15);
  s("Head",[.70,.79,0],[.27,.215,.178],-.18,"mask");
  s("Head",[.88,.69,0],[.245,.142,.122],-.26,"mask");
  s("Head",[1.045,.64,0],[.105,.093,.119],-.16,"nose",.015);
  s("Head",[.85,.61,0],[.20,.095,.123],-.1,"mask");
  s("Tail",[-.74,.65,0],[.035,.185,.038],-.18,"hide",.025);
  s("Brush",[-.79,.44,0],[.047,.09,.035],-.25,"mane",.018);
 }else{
  // Deep barrel, broad withers, muscular shoulders, low heavy head.
  s("Spine",[-.05,.83,0],[.76,.385,.330],.01);
  s("Spine",[.29,.93,0],[.43,.385,.345],-.08);
  s("Spine",[-.47,.83,0],[.34,.35,.285],.12);
  s("Neck",[.51,.90,0],[.40,.35,.294],-.16);
  s("Neck",[.57,.64,0],[.22,.20,.18],-.22,"hide");
  s("Head",[.75,.94,0],[.275,.255,.225],-.28);
  s("Head",[.94,.80,0],[.225,.157,.173],-.22,"nose");
  s("Head",[1.10,.75,0],[.105,.113,.165],0,"nose",.02);
  s("Tail",[-.76,.64,0],[.033,.245,.032],-.13,"hide",.025);
  s("Brush",[-.81,.32,0],[.06,.13,.043],-.1,"mane",.025);
 }
 for(const [side,zSign] of [["L",1],["R",-1]]){
  const z=(pig?.17:.235)*zSign;
  const ear="Ear"+side;
  bones.push([ear,"Head",[pig?.61:.70,pig?.96:1.03,zSign*(pig?.14:.205)]]);
  s(ear,[pig?.56:.65,pig?1.075:1.07,zSign*(pig?.19:.31)],[pig?.078:.078,pig?.168:.083,pig?.065:.145],pig?.23:.37,"ear",.024);
  for(const [label,x,hipY,kneeX,kneeY,footX] of [["Fore",pig?.34:.40,pig?.67:.78,pig?.30:.37,pig?.31:.38,pig?.34:.40],["Hind",pig?-.48:-.49,pig?.67:.77,pig?-.55:-.58,pig?.31:.38,pig?-.48:-.49]]){
   const n=label+side,upperR=pig?.103:.145;
   bones.push([n,"Spine",[x,hipY,z]],[n+"Knee",n,[kneeX,kneeY,z]],[n+"Foot",n+"Knee",[footX,.085,z]]);
   s(n,[x,hipY-.045,z],[upperR*1.30,pig?.23:.30,upperR],label==="Hind"?.18:-.04);
   s(n,[(x+kneeX)/2,(hipY+kneeY)/2,z],[upperR*.72,(hipY-kneeY)/2+.065,upperR*.68],-Math.atan2(x-kneeX,hipY-kneeY));
   s(n+"Knee",[kneeX,kneeY,z],[upperR*.64,.095,upperR*.64],0);
   s(n+"Knee",[(kneeX+footX)/2,(kneeY+.085)/2,z],[upperR*.43,(kneeY-.085)/2+.075,upperR*.43],-Math.atan2(kneeX-footX,kneeY-.085),"shank",.040);
   s(n+"Foot",[footX,.105,z],[upperR*.49,.077,upperR*.43],0,"shank",.045);
   for(const d of [-1,1])s(n+"Foot",[footX+.025,.057,z+d*upperR*.35],[upperR*.67,.056,upperR*.36],-.03,"hoof",.012);
  }
 }
 return {name,bones,parts,torso:pig?[[0,.73,0],[.59,.32,.25]]:[[0,.86,0],[.66,.37,.31]],headOrigin:pig?[.59,.74,0]:[.75,.94,0],eyes:[pig?[.77,.85,.156]:[.84,.99,.209]],stride:pig?.62:.72,spacing:.036,bird:false};
}
function ostrich(){
 const bones=[["Spine",null,[0,.98,0]],["Neck","Spine",[.32,1.05,0]],["NeckMid","Neck",[.47,1.40,0]],["Head","NeckMid",[.51,1.79,0]],["Tail","Spine",[-.39,1.05,0]]],parts=[];
 const s=(...x)=>parts.push(shape(...x));
 // Sloping back and continuous breast; thin S-curve bare neck.
 s("Spine",[-.10,1.02,0],[.49,.32,.30],.09,"plume");
 s("Spine",[.22,.98,0],[.31,.25,.255],-.12,"plume");
 s("Tail",[-.46,1.04,0],[.27,.14,.23],.2,"white");
 s("Neck",[.35,1.13,0],[.115,.23,.105],-.37,"skin",.04);
 s("Neck",[.43,1.34,0],[.068,.20,.068],-.23,"skin",.025);
 s("NeckMid",[.47,1.54,0],[.056,.205,.059],.04,"skin",.022);
 s("NeckMid",[.49,1.72,0],[.062,.14,.061],-.15,"skin",.022);
 s("Head",[.54,1.80,0],[.112,.082,.077],-.05,"skin",.026);
 s("Head",[.65,1.78,0],[.105,.031,.049],-.02,"beak",.012);
 for(const [side,sign] of [["L",1],["R",-1]]){
  const z=sign*.14,n="Hind"+side,wing="Wing"+side;
  bones.push([wing,"Spine",[-.04,1.03,sign*.21]],[n,"Spine",[-.055,.84,z]],[n+"Knee",n,[-.13,.43,z]],[n+"Foot",n,[.015,.078,z]]);
  // Thigh emerges from plumage; hock and two digits are separate surfaces.
  bones[bones.length-1][1]=n+"Knee";
  s(wing,[-.14,.96,sign*.225],[.39,.18,.13],-.10,"white",.055);
  s(n,[-.08,.75,z],[.11,.19,.095],.06,"skin",.038);
  s(n,[-.115,.57,z],[.058,.185,.054],-.10,"skin",.022);
  s(n+"Knee",[-.13,.43,z],[.058,.056,.053],0,"skin",.017);
  s(n+"Knee",[-.06,.27,z],[.045,.224,.041],.35,"skin",.032);
  s(n+"Foot",[.015,.074,z],[.054,.088,.048],-.25,"skin",.033);
  s(n+"Foot",[.102,.038,z-sign*.018],[.13,.035,.034],0,"skin",.021);
  s(n+"Foot",[.081,.04,z+sign*.052],[.086,.031,.028],0,"skin",.021);
  s(n+"Foot",[.225,.029,z-sign*.018],[.035,.022,.022],0,"hoof",.008);
 }
 return {name:"Ostrich",bones,parts,torso:[[-.02,1.01,0],[.47,.30,.28]],headOrigin:[.54,1.80,0],eyes:[[.585,1.825,.064]],stride:.86,spacing:.027,bird:true};
}
export const originalProfiles={Bushpig:()=>quadruped("Bushpig"),Buffalo:()=>quadruped("Buffalo"),Ostrich:ostrich};
