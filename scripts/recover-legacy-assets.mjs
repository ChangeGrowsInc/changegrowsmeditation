import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
const manifest=JSON.parse(await fs.readFile('assets/legacy-manifest.json','utf8'));
const all=Object.entries({...manifest.scenes,...manifest.soundscapes,...manifest.narration});
const results=[];
for(const [relative,url] of all){
 if(!/^https:\/\/media\.base44\.com\/(?:images|files)\/public\//.test(url)) throw Error('Unexpected asset source for '+relative);
 if(relative.includes('..')||!(/^(?:scenes|audio|narration)\/[a-zA-Z0-9_/.\-]+$/.test(relative)))throw Error('Invalid destination');
 const dest=path.join('public/media',relative); await fs.mkdir(path.dirname(dest),{recursive:true});
 let ok=false;
 for(let attempt=0;attempt<3;attempt++){
  try {const res=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!res.ok)throw Error('HTTP '+res.status);const bytes=Buffer.from(await res.arrayBuffer());
   if(bytes.length<200||bytes.length>15_000_000)throw Error('Invalid asset size '+bytes.length);
   await fs.writeFile(dest,bytes);results.push({path:relative,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});ok=true;break;
  }catch(error){console.error('Asset attempt '+(attempt+1)+' '+relative+': '+error.message);if(attempt<2)await new Promise(r=>setTimeout(r,1500*(attempt+1)));}
 }
 if(!ok)throw Error('Could not recover original asset '+relative);
}
await fs.writeFile('assets/recovered-checksums.json',JSON.stringify({recoveredAt:new Date().toISOString(),files:results},null,2)+'\n');
console.log('Recovered '+results.length+' original assets');
