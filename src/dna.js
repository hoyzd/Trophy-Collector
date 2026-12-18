// Version 2. Two byte-sized alleles per locus. Keep the locus order stable.
const loci = ["build","frame","chest","prime","beam","width","mass","points",
  "tine","balance","curl","height","fork","temper","tone","abnormal",
  "Albino","Leucistic","Piebald","Melanistic","velvet","palm","potential"];
export const odds = {Albino:.0005, Leucistic:.0015, Piebald:.004, Melanistic:.002,
  velvet:.0004, palm:.003, mutation:.012, abnormal:.035};
export const validDNA = s => typeof s==="string" && s.length===loci.length*4 && /^[0-9a-f]+$/.test(s);
export function randomStream(seed) {
  let n = 2166136261;
  for (const c of seed) n = Math.imul(n ^ c.charCodeAt(0),16777619);
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let x = Math.imul(n ^ n >>> 15, 1 | n);
    x ^= x + Math.imul(x ^ x >>> 7, 61 | x);
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
}
export function genome(seed,mother,father) {
  const r=randomStream(seed+"/dna");
  return loci.map((_,i)=>[mother,father].map(parent=>{
    if(!parent || r()<odds.mutation) return Math.floor(r()*256).toString(16).padStart(2,"0");
    const start=4*i+(r()<.5?0:2);
    return parent.slice(start,start+2);
  }).join("")).join("");
}
export function decode(dna) {
  const result={};
  loci.forEach((key,i)=>{
    const a=parseInt(dna.slice(i*4,i*4+2),16), b=parseInt(dna.slice(i*4+2,i*4+4),16);
    result[key]=["Albino","Leucistic","Piebald","Melanistic","velvet","palm"].includes(key)
      ? Math.max(a,b)+.5<256*Math.sqrt(odds[key]) : (a+b)/510;
  });
  return result;
}
export function pigment(spec,d) {
  const patterned=["deer","lyre","horse","twist","spike","bull","pig","spear"].includes(spec.type);
  return d.Albino?"Albino":d.Leucistic?"Leucistic":
    d.Melanistic && (patterned || spec.type==="cat")?"Melanistic":
    d.Piebald && patterned?"Piebald":d.tone>.92?"Pale":"Natural";
}
