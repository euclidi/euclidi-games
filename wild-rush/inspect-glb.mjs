import fs from 'node:fs/promises';
import crypto from 'node:crypto';
const files=process.argv.slice(2);
if(!files.length)throw Error('Pass acquired local GLB files; this tool does not certify licenses.');
for(const file of files){
 const b=await fs.readFile(file);
 if(b.length<20||b.readUInt32LE(0)!==0x46546c67||b.readUInt32LE(4)!==2||b.readUInt32LE(8)!==b.length||b.readUInt32LE(16)!==0x4e4f534a)throw Error('Invalid GLB: '+file);
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString('utf8'));
 console.log(JSON.stringify({file,bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex'),copyright:j.asset?.copyright,meshes:j.meshes?.length,images:j.images?.length||0,skins:j.skins?.map(s=>({joints:s.joints.map(i=>j.nodes[i]?.name||i)})),animations:j.animations?.map(a=>({name:a.name,channels:a.channels.length,paths:[...new Set(a.channels.map(c=>c.target.path))]}))},null,2));
}
