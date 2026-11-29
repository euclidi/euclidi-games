export function archiveName(name){const n=String(name).toLowerCase();if(n==='diabdat.mpq'||n==='spawn.mpq')return n;throw Error('Select DIABDAT.MPQ or SPAWN.MPQ.');}
export function checkHeader(bytes,size){if(size<32||bytes.length<4||bytes[0]!==77||bytes[1]!==80||bytes[2]!==81||![26,27].includes(bytes[3]))throw Error('Not an MPQ archive.');}
export function profileIni(ini,profile){
  if(!['classic','enhanced'].includes(profile))throw Error('Unknown profile.');
  const enhanced=profile==='enhanced';
  const values={Graphics:{Width:enhanced?960:640,Height:enhanced?540:480,'Fit to Screen':0,'Integer Scaling':0,'Scaling Quality':0,'Per-pixel Lighting':enhanced?1:0},Game:{'Run in Town':0,Speed:20}};
  let lines=ini.replace(/\r/g,'').split('\n');
  for(const [section,keys] of Object.entries(values)){
    let start=lines.findIndex(l=>l.trim().toLowerCase()===('['+section+']').toLowerCase());
    if(start<0){start=lines.length;lines.push('['+section+']');}
    let end=lines.findIndex((l,i)=>i>start&&/^\s*\[/.test(l));if(end<0)end=lines.length;
    for(const [k,v] of Object.entries(keys)){
      const matches=[];for(let i=start+1;i<end;i++)if(lines[i].split('=')[0].trim().toLowerCase()===k.toLowerCase())matches.push(i);
      if(matches.length){lines[matches[0]]=k+'='+v;for(let j=matches.length-1;j>0;j--){lines.splice(matches[j],1);end--;}}
      else {lines.splice(end++,0,k+'='+v);}
    }
  }
  return lines.join('\n')+'\n';
}
