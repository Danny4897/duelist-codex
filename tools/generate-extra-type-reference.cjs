// Build a printed-method reference using locally verified game and mod archives.
// Output includes IDs, type bits, rank/level and effect fingerprints only, no card text.
const fs=require('node:fs');const {execFileSync}=require('node:child_process');
const rgNorm=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
function fingerprint(text){let n=2166136261;for(const c of rgNorm(text))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n.toString(16).padStart(8,'0');}
const MASK=64|8192|8388608|67108864, entries={};
for(const f of process.argv.slice(2)){
 const raw=f.endsWith('.zip')?JSON.parse(execFileSync('unzip',['-p',f,'cards/cards.json'],{maxBuffer:36*1024*1024})).add:JSON.parse(fs.readFileSync(f)).cards;
 for(const c of raw){const type=Number(c.data?.type),kind=type&MASK,level=Number(c.level??c.data?.level)||0;if(!kind||(kind&(kind-1))!==0||!c.id||typeof c.desc!=='string'||!c.desc.trim())continue;const norm=rgNorm(c.desc),row=[type,level,fingerprint(norm),norm.length];const rows=entries[c.id]??=[];if(!rows.some(r=>JSON.stringify(r)===JSON.stringify(row)))rows.push(row);}
}
process.stdout.write('const EXTRA_METHOD_REFERENCE='+JSON.stringify(entries)+';\n');
