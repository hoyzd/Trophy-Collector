// Exact Ovibos review only: male and female permanent hooks, adult bull
// forehead boss, actual measured source head coordinates. No live registry.
// Biology: University of Alaska Fairbanks LARS and ADF&G species profile.
import {decode} from "./dna.js";
import {permanentReviewHornAxes} from "./v4ExpansionMammalShape.js";
// Exact 65,536 per generator mature male score calibration (64,748 mature each).
export const muskoxScoreCutoffs=Object.freeze({legacy:Object.freeze([115,118,120]),revision:Object.freeze([109,114,116])});
const arc=path=>path.slice(1).reduce((s,v,i)=>s+Math.hypot(...v.map((x,k)=>x-path[i][k])),0);
// 31 ray-triangle samples per side from exact retained source forehead (y1.02), all rigid Head.
const sourceForeheadX=Object.freeze({"-1":[0.89492524,0.89461964,0.89431404,0.89400844,0.89370284,0.89339724,0.89309164,0.89278604,0.89248044,0.89217484,0.89186924,0.89156364,0.89125804,0.89095244,0.89064684,0.89034124,0.89003564,0.88973004,0.88942444,0.88911884,0.86768369,0.86694971,0.86621573,0.86548176,0.86474778,0.8640138,0.86327982,0.86254584,0.86181186,0.86107789,0.86075035],"1":[0.89719805,0.89660343,0.89600881,0.89541419,0.89481957,0.89423187,0.89400626,0.89378066,0.89355505,0.89332944,0.89310384,0.89286435,0.89249973,0.8921351,0.89177048,0.89140586,0.89104123,0.89067661,0.89031198,0.88994736,0.88958273,0.88921811,0.88885348,0.88848886,0.88812423,0.88775961,0.88523793,0.88162155,0.87800516,0.87438877,0.86991004]});
export function muskoxRootBind(g,side){
 const boss=g.sex==="Female"?0:Math.min(1,Math.max(0,(g.age-1.2)/3.8)),u=(1-boss)*30,i=Math.min(29,Math.floor(u)),f=u-i;
 const x=sourceForeheadX[side][i]*(1-f)+sourceForeheadX[side][i+1]*f;
 return [x-.001,1.02,side*(.10-.045*boss)];
}
export function muskoxHornParts(g,onlySide,curve){
 if(g?.muskoxHornRevision!==1||!g.development||typeof curve!=="function")return [];
 const d=decode(g.dna),female=g.sex==="Female",adult=Math.min(1,Math.max(0,(g.age-1.2)/3.8)),
  [xAxis,yAxis,zAxis]=permanentReviewHornAxes("Musk ox",g),boss=female?0:adult;
 const parts=[];
 for(const side of onlySide?[onlySide]:[-1,1]){
  const length=g.development*(side===1?g.symmetry:1);
  // Source forehead x≈.897,y1.02,z±.055 in physical metres.
  // Cows keep more visible forehead between their thinner bases.
  const seat=muskoxRootBind(g,side);const base=[100*(seat[0]-.759)*xAxis,100*(seat[1]-.88)*yAxis,100*seat[2]*zAxis];
  const lateral=(female?.32:.36)+.07*d.width,drop=(female?.30:.36)+.08*d.curl;
  const local=curve([[0,0,0],[-.025,-.035,lateral*.38],[-.09,-drop*.42,lateral*.78],
   [-.12,-drop*.89,lateral],[-.06,-drop,lateral*1.06],[.025,-drop*.83,lateral*1.13],
   [.10+.05*d.curl,-drop*.38,lateral*1.15],[.105+.06*d.curl,-drop*.02,lateral*1.12]],8);
  const scale=length/arc(local),path=local.map(([x,y,z])=>[base[0]+x*scale,base[1]+y*scale,base[2]+side*z*scale]);
  const radius=length*(female?.048:.060+.078*boss)*g.girth;
  parts.push({side,kind:"Horn",path,radius,tip:.018});
 }
 return parts;
}
export function muskoxHornSection(p,t,g){
 const adult=g.sex==="Female"?0:Math.min(1,Math.max(0,(g.age-1.2)/3.8));
 // Equivalent circumference radius at the base, elliptical boss and
 // gradually narrowed hook; preserve measured keratin radius.
 const ratio=1+.36*adult*Math.exp(-t*8);
 const ellipse=(3*(1+ratio)-Math.sqrt((3+ratio)*(1+3*ratio)))/2;
 const taper=((1-t)**(adult?.68:.85))*(1-(p.tip??.018))+(p.tip??.018);
 const r=p.radius*taper/ellipse;
 return [r*ratio,r];
}
export function muskoxReviewScore(m){
 // Species-specific game index, not an official hunting score.
 return Math.round(22+73*(m.total+.38*m.mass+.12*m.spread-.35*m.difference)/(136+.38*110+.12*65));
}
