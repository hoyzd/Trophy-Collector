// Explicit candidate regeneration. The shipped asset directory is never
// modified unless it is explicitly supplied with --out.
import {generate} from "./authoredWildlife.mjs";
import {createHash} from "node:crypto";
import {mkdirSync,writeFileSync,readFileSync} from "node:fs";
import {resolve} from "node:path";

const names=["Buffalo","Bushpig","Ostrich"];
const args=process.argv.slice(2);
const check=args.includes("--check");
if(check)args.splice(args.indexOf("--check"),1);
const option=args.indexOf("--out");
if(option>=0 && (!args[option+1] || args[option+1].startsWith("--")))throw Error("Missing output directory");
const out=resolve(option>=0?args[option+1]:"candidate-review");
const shipped=resolve("src/assets");
if(check&&out===shipped)throw Error("Verification output must not overwrite shipped assets");
if(option>=0)args.splice(option,2);
const selected=args.length?args:names;
if(selected.some(n=>!names.includes(n))||new Set(selected).size!==selected.length)throw Error("Unknown or repeated species");
mkdirSync(out,{recursive:true});
const report=[];
for(const name of selected){
 const {bytes,stats}=generate(name);
 if(bytes.length!==stats.bytes||stats.joints!==(name==="Ostrich"?14:19)||stats.species!==name)throw Error("Unexpected generated rig "+name);
 if(stats.bounds.some(([low,high])=>!Number.isFinite(low)||!Number.isFinite(high)||high<=low))throw Error("Invalid model bounds "+name);
 const again=generate(name).bytes;
 const digest=data=>createHash("sha256").update(data).digest("hex");
 const sha256=digest(bytes);
 if(sha256!==digest(again))throw Error("Non-deterministic asset "+name);
 if(stats.bytes>1800000||stats.triangles<=0||stats.triangles>48000||stats.vertices<=0||stats.vertices>65535)throw Error("Mobile budget exceeded "+name);
 const file=name.toLowerCase()+"-v2.glb";
 if(check&&digest(readFileSync(resolve(shipped,file)))!==sha256)throw Error("Committed asset is not reproducible: "+file);
 writeFileSync(resolve(out,file),bytes);
 if(digest(readFileSync(resolve(out,file)))!==sha256)throw Error("Saved bytes differ "+name);
 report.push({...stats,file,sha256});
}
writeFileSync(resolve(out,"authored-manifest.json"),JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));
