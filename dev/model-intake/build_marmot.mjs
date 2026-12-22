// Original independent quadruped donor for yellow-bellied marmot review.
import {generate} from "../authoredWildlife.mjs";
import {mkdirSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
const out=process.argv[2]??"candidate-output";
const a=generate("Marmot"),b=generate("Marmot"),hash=x=>createHash("sha256").update(x).digest("hex");
if(hash(a.bytes)!==hash(b.bytes)||a.stats.joints!==19||a.stats.triangles>48000||a.stats.bytes>1800000)throw Error("Marmot candidate invalid");
mkdirSync(out,{recursive:true});
writeFileSync(out+"/marmot-original.glb",a.bytes);
writeFileSync(out+"/marmot-original.json",JSON.stringify({...a.stats,sha256:hash(a.bytes),reviewOnly:true,liveRegistration:false},null,2));
console.log(a.stats);
