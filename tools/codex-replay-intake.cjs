#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const isInt=Number.isSafeInteger,isCardList=x=>Array.isArray(x)&&x.every(n=>isInt(n)&&n>0);
const checks=[/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,/https?:\/\//i,/[A-Za-z]:\\(?:Users|Documents)\\|\/home\/[^/]+\//i,/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i,/\b(?:password|access[_ -]?token|api[_ -]?key|account[_ -]?id)\s*[:=]/i];
const need=(ok,code)=>{if(!ok)throw Object.assign(new Error(code),{safe:true});};
const responseKeys=new Set(['type','position','yes','index','value','indicies','action','places']);
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const safePosition=p=>p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).every(k=>['location','player','sequence'].includes(k))&&Object.values(p).every(isInt);
const safeResponse=r=>r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).every(k=>responseKeys.has(k))&&isInt(r.type)&&Object.entries(r).every(([k,v])=>k==='places'?Array.isArray(v)&&v.every(safePosition):k==='indicies'?Array.isArray(v)&&v.every(isInt):k==='yes'?typeof v==='boolean':k==='index'?v===null||isInt(v):isInt(v));
function compactPassives(text){return text.replace(/^-- SHADOW_RUN_AI (.+)$/gm,(line,json)=>{let info;try{info=JSON.parse(json)}catch{need(false,'invalid-ai-comment')};if(Array.isArray(info.statRelics))info.statRelics=info.statRelics.map(side=>Array.isArray(side)?side.map(relic=>{if(!relic||typeof relic!=='object')return relic;const{art,tag,...used}=relic;return used}):side);return '-- SHADOW_RUN_AI '+JSON.stringify(info)});}
function sanitize(raw,{allowPvp=false,extraIdentifierPatterns=[]}={}){
 let d;try{d=JSON.parse(raw.toString('utf8'))}catch{need(false,'invalid-json')};
 const a=d?.start;
 need(d?.format==='ygo-replay'&&d.version===1,'unsupported-format');need(typeof d.core==='string'&&/^ocgcore-wasm-\d+\.\d+\.\d+$/.test(d.core),'unsupported-core');need(typeof d.build==='string'&&/^0\.2\.\d+$/.test(d.build),'unsupported-build');
 need(d.players==='pve'||allowPvp&&d.players==='pvp','unsupported-player-mode');
 need(typeof d.ended==='boolean'&&Array.isArray(d.responses)&&Array.isArray(a)&&a.length===12,'invalid-shape');
 for(const i of [0,1,6,7])need(isCardList(a[i]),'invalid-card-list');
 for(const i of [2,3,4,5,9])need(isInt(a[i]),'invalid-numeric-parameter');
 need(a[10]===null,'unsupported-tag-teams');need(a[11]===null||isInt(a[11]),'invalid-rules');
 need(typeof a[8]==='string','invalid-passive-script');
 // Preserve deterministic script, but fail closed instead of exporting a string
 // that may include user info. No execution of replay Lua/commands in this adapter.
 need(![...checks,...extraIdentifierPatterns].some(re=>re.test(a[8])),'possible-private-script');
 need(!d.randomCards,'unsupported-runtime-random-card-payload');
 need(d.responses.every(safeResponse),'invalid-response-fields');
 const start=[...a];start[8]=compactPassives(start[8]);need(![...checks,...extraIdentifierPatterns].some(re=>re.test(start[8])),'possible-private-compact-script');
 const replay=canonical({format:d.format,version:d.version,core:d.core,build:d.build,at:0,players:d.players,start,responses:d.responses,ended:d.ended,...(typeof d.modded==='boolean'?{modded:d.modded}:{})});
 const m=d.meta||{},groupKey=isInt(m.character)&&Number.isFinite(m.started_at)?JSON.stringify([m.character,m.started_at]):null;
 const signal={character:isInt(m.character)?m.character:null,opponent:isInt(m.opponent)?m.opponent:null,loop:isInt(m.loop)?m.loop:null,duel:isInt(m.duel)?m.duel:null};
 return {recordHash:sha(JSON.stringify(replay)),sourceSha256:sha(raw),signal,groupKey,replay};
}
function makeCorpus(entries,options={}){
 const groups=new Map(),hashes=new Set(),records=[],excluded=[],counts={};
 for(const entry of entries){
  try{
   if(entry.error)need(false,entry.error);
   const item=sanitize(entry.raw,options);
   if(hashes.has(item.recordHash)){excluded.push({reason:'duplicate-sanitized-record'});continue;}hashes.add(item.recordHash);
   const {groupKey,...record}=item;if(groupKey&&!groups.has(groupKey))groups.set(groupKey,'run-'+(groups.size+1));
   record.signal={group:groupKey?groups.get(groupKey):null,...record.signal};
   records.push(record);counts[record.replay.build]=(counts[record.replay.build]||0)+1;
  }catch(e){excluded.push({reason:e.safe?e.message:'malformed-record'});}
 }
 return {schema:'codex-private-replay-corpus',schemaVersion:1,provenance:{origin:'User-selected local YGORD replay files',scope:'Private local-learning only; no external upload or release',format:'native ygo-replay v1; official uploader strips meta',privacy:'Removed original filenames, account/profile/save metadata and exact timestamps. Pseudonymous run groups, numeric game character/opponent/duel/loop only. Generated Lua script retained for deterministic decode after an identifier scan; statRelics art/tag removed exactly like native compactPassives. Unknown schema, non-PVE by default, randomCards, tag teams and duplicates excluded. No inferred action semantics.',moddedEligibility:'Not an official uploader; do not resubmit. Explicit boolean modded metadata is preserved when present; absent/invalid remains unknown. Never assume vanilla/competitive evidence.',dedup:'SHA256 sorted-object-key canonical sanitized replay; sourceSha256 from original file bytes.'},counts:{seen:entries.length,included:records.length,excluded:excluded.length,ended:records.filter(r=>r.replay.ended).length,unfinished:records.filter(r=>!r.replay.ended).length,groups:groups.size,builds:counts,responses:records.reduce((n,r)=>n+r.replay.responses.length,0)},excluded,records};
}
function readFolder(root){
 const files=fs.readdirSync(root,{withFileTypes:true}).filter(e=>e.isFile()&&/\.json$/i.test(e.name)).map(e=>{const file=path.join(root,e.name),st=fs.lstatSync(file);return{file,mtime:st.mtimeMs}}).sort((a,b)=>a.mtime-b.mtime||a.file.localeCompare(b.file));
 return files.map(entry=>{try{const before=fs.lstatSync(entry.file);need(before.isFile()&&!before.isSymbolicLink(),'not-regular-file');need(before.size<=8*1024*1024,'file-size-limit');const raw=fs.readFileSync(entry.file),after=fs.lstatSync(entry.file);need(before.mtimeMs===after.mtimeMs&&before.size===after.size&&raw.length===after.size,'changed-during-read');return{raw};}catch(e){return{error:e.safe?e.message:'read-error'};}});
}
function main(args){
 const [input,output,...flags]=args;
 need(input&&output&&flags.every(f=>f==='--allow-pvp'),'usage: node codex-replay-intake.cjs INPUT_FOLDER OUTPUT.json.gz [--allow-pvp]');
 const root=fs.realpathSync(input),out=path.resolve(output),parent=fs.realpathSync(path.dirname(out));
 const inside=path.relative(root,path.join(parent,path.basename(out)));need(inside.startsWith('..'+path.sep)||path.isAbsolute(inside),'output-must-be-outside-source');need(/\.json\.gz$/i.test(out),'output-extension');
 const dataset=makeCorpus(readFolder(root),{allowPvp:flags.includes('--allow-pvp')});
 const bytes=zlib.gzipSync(Buffer.from(JSON.stringify(dataset)),{level:9});fs.writeFileSync(out,bytes,{flag:'wx'});
 const checked=JSON.parse(zlib.gunzipSync(fs.readFileSync(out)));need(checked.records.every(r=>r.recordHash===sha(JSON.stringify(canonical(r.replay)))),'archive-verification-failed');
 console.log(JSON.stringify({counts:dataset.counts,excludedByReason:dataset.excluded.reduce((a,x)=>(a[x.reason]=(a[x.reason]||0)+1,a),{}),bytes:bytes.length,sha256:sha(bytes)}));
}
module.exports={sanitize,makeCorpus,canonical,compactPassives,readFolder};
if(require.main===module){try{main(process.argv.slice(2));}catch(e){console.error(e.safe?e.message:'Could not create corpus; no replay content was printed.');process.exitCode=1;}}
