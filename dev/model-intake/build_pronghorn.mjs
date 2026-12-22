// Review-only original Pronghorn donor. Do not install into live assets.
import {generate} from "../authoredWildlife.mjs";
import {mkdirSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
const out=process.argv[2]??"candidate-output";
const a=generate("Pronghorn"),b=generate("Pronghorn");
const sha=raw=>createHash("sha256").update(raw).digest("hex");
if(sha(a.bytes)!==sha(b.bytes)||a.stats.joints!==19||a.stats.triangles>48000||a.stats.bytes>1800000)throw Error("Review model invalid");
mkdirSync(out,{recursive:true});
writeFileSync(out+"/pronghorn-original.glb",a.bytes);
writeFileSync(out+"/pronghorn-original.json",JSON.stringify({...a.stats,sha256:sha(a.bytes),reviewOnly:true,liveRegistration:false},null,2));
console.log(a.stats);
