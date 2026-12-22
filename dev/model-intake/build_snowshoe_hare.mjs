// Reuse the original authored geometry pipeline, separate species source.
import {generate} from '../authoredWildlife.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const out=process.argv[2]??'dev/model-intake/snowshoe-hare-review';const a=generate('Snowshoe hare'),b=generate('Snowshoe hare'),hash=x=>createHash('sha256').update(x).digest('hex');
if(hash(a.bytes)!==hash(b.bytes)||a.stats.joints!==19||a.stats.triangles>48000||a.stats.bytes>1800000)throw Error('Snowshoe hare review candidate invalid');
mkdirSync(out,{recursive:true});writeFileSync(out+'/snowshoe-hare-original.glb',a.bytes);writeFileSync(out+'/snowshoe-hare-original.json',JSON.stringify({...a.stats,guardHairAndWhiskerBlades:a.stats.feathers,sha256:hash(a.bytes),reviewOnly:true,liveRegistration:false,provenance:'original authored model, no donor mesh'},null,2)+'\n');console.log(a.stats,hash(a.bytes));
