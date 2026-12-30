import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {pathToFileURL} from 'node:url';
import zlib from 'node:zlib'; import crypto from 'node:crypto'; import {execFileSync} from 'node:child_process';
import {nativeEvidence} from './native-message-evidence.mjs'; import {captureOwnDecision} from './coach-decision-evidence.mjs';
// Hash-pinned original official WEB release archives, NOT bundled here. Historical mod composition is not encoded by native replay v1.
const WEB={
 '0.2.69':['c8302fcb178c954c05dbaa3c44b55d6c1efaeb5c953b2f1d3a9cd300927f3f6f','client-engine-CAUZyXlq.js','client-mod-loader-DgXs3paZ.js'],
 '0.2.70':['b9b33d64ac93613a7d58ba7f966cc51142d1b739974ec8c6f078abf0d1f43490','client-engine-SWA18izl.js','client-mod-loader-BQKE7Ftf.js'],
 '0.2.71':['cc121ece095e61a5530ce41ff722b85e219cd829f04dad3483e9c62cb2142671','client-engine-BPQBZSY-.js','client-mod-loader-uli14Zw1.js'],
 '0.2.72':['b835dbe96bd856b03f325190a85d7457741f3c0c4787449a6931a2da8c04ffb9','client-engine-Bv0ZyfIV.js','client-mod-loader-BuQPuagp.js']
};
const CORE='ocgcore-wasm-0.1.2', WASM='7415337a6f88653b38e10faa3a087c0a5ab64dd27a7d7cf8a1e6872747c5c265';
const AIO_CARDS='1247d4246455e0e81c7e363ca8e3bbf0ebb6675b449f8863d109e37d53353afa';
const AIO_LUA='9bb7a664591b9b1dc00cf941fcb86138a20f93b6ecf65e252dca710df6b96922';
const AIO_RULE_ORDER=['5ds-era-compat.lua','5ds-era.lua','arcv-era-compat.lua','arcv-era.lua','gx-era-compat.lua','gx-era.lua','vrains-era-compat.lua','vrains-era.lua','zexal-era.lua'];
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const hex64=/^[a-f0-9]{64}$/;
const dataFile=(name,max=512*1024*1024)=>{const s=fs.statSync(name);if(!s.isFile()||s.size>max)throw Error('Missing/oversize file: '+path.basename(name));return fs.readFileSync(name);};
const expect=(bytes,hash,label)=>{if(!hex64.test(hash)||sha(bytes)!==hash)throw Error(label+' SHA256 mismatch/invalid trust pin');};
const gzJson=bytes=>JSON.parse(zlib.gunzipSync(bytes,{maxOutputLength:64*1024*1024}).toString('utf8'));
const json=p=>JSON.parse(dataFile(p,64*1024*1024).toString('utf8'));
const imports=p=>import(pathToFileURL(p).href);
const forbidden=/\b(?:os|io|package|require|load|loadfile|dofile|debug|collectgarbage|ffi|socket|http)\s*(?:\.|\(|\[)/i;
const vettedPassive=s=>typeof s==='string'&&s.length<=512000&&!forbidden.test(s)&&!/\bDuel\.LoadScript\s*\(/.test(s)&&!/\b_G\s*(?:\[|\.(?!Duel\b))/.test(s);
const ints=v=>Array.isArray(v)&&v.length<=512&&v.every(n=>Number.isSafeInteger(n)&&n>0&&n<=0xffffffff);
function validateReplay(r){
  if(r?.format!=='ygo-replay'||r.version!==1||r.core!==CORE||r.players!=='pve'||!Array.isArray(r.start)||r.start.length!==12||!Array.isArray(r.responses)||r.responses.length>20000||typeof r.ended!=='boolean'||r.randomCards)throw Error('Unsupported replay shape/core/players/random cards');
  const a=r.start;if(![0,1,6,7].every(i=>ints(a[i]))||![2,3,4,5,9].every(i=>Number.isSafeInteger(a[i])&&a[i]>=0)||a[10]!==null||!(a[11]===null||Number.isSafeInteger(a[11])))throw Error('Unsupported deck/start/rules/tag input');
  if(!vettedPassive(a[8]))throw Error('Passive Lua safety preflight rejected (not arbitrary/community replay execution)');
  const keys=new Set(['type','action','index','places','indicies','position','yes','value']);if(r.responses.some(x=>!x||typeof x!=='object'||!Number.isInteger(x.type)||Object.keys(x).some(k=>!keys.has(k))))throw Error('Unsupported response shape');
}
function cli(args){const out={};for(let i=0;i<args.length;i++){if(args[i]==='--compatibility-only'){out.compatibilityOnly=true;continue;}if(!args[i].startsWith('--')||i+1>=args.length)throw Error('Expected --flag value');out[args[i].slice(2)]=args[++i];}return out;}
async function main(){
 const arg=cli(process.argv.slice(2)), version=arg.version, spec=WEB[version];
 if(!spec||!arg.web||!arg.corpus||!arg['corpus-sha256']||!arg['aio-cards']||!arg['aio-lua']||!arg.out)throw Error('Required: --version 0.2.69|70|71|72 --web official-web.zip --corpus private.json.gz --corpus-sha256 trusted SHA256 --aio-cards exact 3.1.0 cards.json --aio-lua exact audited private gzip --out private.json [--compatibility-only]');
 const zip=path.resolve(arg.web), corpusBytes=dataFile(arg.corpus,32*1024*1024), cardsBytes=dataFile(arg['aio-cards'],64*1024*1024), luaBytes=dataFile(arg['aio-lua'],16*1024*1024);
 expect(dataFile(zip),spec[0],'Official web archive');expect(corpusBytes,arg['corpus-sha256'],'Locally authorized corpus');expect(cardsBytes,AIO_CARDS,'Audited AIO cards');expect(luaBytes,AIO_LUA,'Audited AIO Lua');
 const corpus=gzJson(corpusBytes), lua=gzJson(luaBytes);if(corpus.schema!=='codex-private-replay-corpus'||corpus.schemaVersion!==1||!Array.isArray(corpus.records)||corpus.records.length>1000)throw Error('Unsupported corpus');
 if(version!=='0.2.72'&&!arg.compatibilityOnly)throw Error('Historical AIO version unavailable; use --compatibility-only (no Learn trace)');
 const sandbox=fs.mkdtempSync(path.join(os.tmpdir(),'codex-native-verifier-')); const trace=[],coverage=[],coachRecords=[]; let errors=0;
 try{
  // Only permanent output is explicit --out. Trusted archive extraction is throwaway, never the installed game.
  execFileSync('unzip',['-q',zip,'*.js','engine-data.json','scripts-*.json','build.json','content.json','vendor/package/lib/*','edopro-cards/*.json','-d',sandbox],{stdio:['ignore','ignore','pipe']});
  const f=n=>path.join(sandbox,n), build=json(f('build.json'));if(build.version!==version||build.webEngine!=='ocgcore-wasm 0.1.2')throw Error('Exact game/core mismatch');expect(dataFile(f('vendor/package/lib/ocgcore.sync.wasm')),WASM,'Native core WASM');
  const loaderSource=dataFile(f(spec[2])).toString('utf8'),instrumented=f('verifier-loader.mjs');
  fs.writeFileSync(instrumented,loaderSource+'\nexport {init_mod_merge,modCards,patchEngineData$1 as patchEngineData,patchScripts$1 as patchScripts,officialCardExtras};\n');
  // Disable network and native persistence in this process. Run additionally in a network-denied OS sandbox.
  globalThis.fetch=async()=>{throw Error('Offline verifier: network disabled')};globalThis.localStorage={getItem(){return '1'},setItem(){},removeItem(){}};globalThis.sessionStorage=globalThis.localStorage;
  const loader=await imports(instrumented),engine=await imports(f(spec[1])),{OcgMessageType:M,OcgLocation:L,SelectIdleCMDAction:I,SelectBattleCMDAction:B,OcgResponseType:R}=await imports(f('vendor/package/dist/index.js'));
  const data=json(f('engine-data.json')),scripts=json(f('scripts-0.json')),content=json(f('content.json'));
  loader.init_mod_merge();const files=new Map([['cards/cards.json',cardsBytes]]);
  const cardLua=Object.keys(lua.files).filter(p=>/^cards\/scripts\/c\d+\.lua$/.test(p));
  for(const p of [...cardLua,...AIO_RULE_ORDER.map(n=>'code/lua/'+n)]){const x=lua.files[p];if(!x||typeof x.text!=='string')throw Error('Missing audited Lua resource');expect(Buffer.from(x.text),x.sha256,'Audited Lua file');if(forbidden.test(x.text))throw Error('Lua safety preflight');files.set(p,Buffer.from(x.text));}
  const mods=[{id:'rd-complete-collection',trusted:true,manifest:{name:'AIO 3.1.0 audited compatibility'},files}];
  const added=loader.modCards(mods).added.map(x=>x.card),extras=await loader.officialCardExtras(added.map(c=>c.id),async()=>json(f('edopro-cards/index.json')),async i=>json(f(`edopro-cards/${i}.json`)));
  for(const [k,v] of Object.entries(extras.data))if(!(k in data))data[k]=v;for(const [k,v] of Object.entries(extras.scripts))if(!(k in scripts))scripts[k]=v;
  loader.patchEngineData(data,mods);loader.patchScripts(scripts,mods);await engine.u();
  const cards=[...content.cards,...content.tokenCards||[],...added],seen=new Set();
  for(const rec of corpus.records){const r=rec?.replay;if(r?.build!==version)continue;
    const sourceReplayDigest=rec.recordHash,base={sourceReplayDigest};let d,step=-1;
    try{
      if(!hex64.test(sourceReplayDigest)||sha(JSON.stringify(r))!==sourceReplayDigest||seen.has(sourceReplayDigest))throw Error('Invalid/duplicate replay digest');seen.add(sourceReplayDigest);validateReplay(r);
      if(!r.ended){coverage.push({...base,status:'partial-excluded'});continue;}
      const a=r.start,ids=new Set([...a[0],...a[1],...a[6],...a[7]]);if([...ids].some(id=>!data[id]))throw Error('Missing engine card definitions');
      const ownInitial=[...a[0],...a[6]],observed=nativeEvidence(M,L,ownInitial),decisions=[];d=new engine.n(cards);d.onMessage=observed.message;await d.init([data,scripts]);let state=d.start(...a);d.replayRecord=null;let consumed=0;
      for(step=0;step<r.responses.length;step++){if(state.finished)throw Error('Premature core finish');observed.setResponseIndex(step);if(arg['coach-out']&&!arg.compatibilityOnly&&decisions.length<128&&d.pending?.player===0&&[M.SELECT_IDLECMD,M.SELECT_BATTLECMD,M.SELECT_CHAIN].includes(d.pending.type)){const sample=captureOwnDecision({state,prompt:d.pending,choices:d.choices(d.pending),response:r.responses[step],responseIndex:step,M,I,B,R,ownInitial});if(sample)decisions.push(sample);}state=d.respond(r.responses[step]);consumed++;}
      if(state.finished?.type!==M.WIN||![0,1,2].includes(state.finished.player)||consumed!==r.responses.length||d.errors.length!==0)throw Error('Incomplete/core/script-error replay');
      const outcome=state.finished.player===0?'win':state.finished.player===1?'loss':'draw';coverage.push({...base,status:'compatible-complete',replayedResponses:consumed,outcome});
      if(!arg.compatibilityOnly&&decisions.length)coachRecords.push({sourceReplayDigest,gameVersion:version,core:CORE,completed:true,expectedResponses:r.responses.length,replayedResponses:consumed,observations:decisions});
      if(!arg.compatibilityOnly){const obs=observed.result(),s=rec.signal||{};trace.push({sourceReplayDigest,scenarioDigest:sha(JSON.stringify([r.build,r.core,a[1],a[2],a[3],a[4],a[5],a[7],a[8],a[9],a[10],a[11]])),inputDigest:sha(JSON.stringify([r.build,r.core,a])),verifier:{engine:'ygord-native',version,completed:true,errors:0,legalReplay:true,expectedResponses:r.responses.length,replayedResponses:consumed},context:{gameVersion:version,core:CORE,format:'solo-campaign',deck:{main:a[0],extra:a[6],ordered:true},nativeStart:{startingLP:[a[2],a[3]],openingHand:[a[4],a[9]],seed:a[5],rules:a[11],passiveDigest:sha(a[8])}},sourceSignal:{group:/^run-\d+$/.test(s.group)?s.group:undefined,duel:Number.isInteger(s.duel)?s.duel:undefined,character:Number.isInteger(s.character)?s.character:undefined,opponent:Number.isInteger(s.opponent)?s.opponent:undefined},result:{outcome,metrics:obs.metrics,finalLP:state.lp},ownEvents:obs.ownEvents,excludedOwnEventCount:obs.excludedOwnEventCount});}
    }catch(error){errors++;coverage.push({...base,status:'excluded',responseIndex:step,reason:/invalid CHAININFO/i.test(String(d?.errors))?'native CHAININFO error':String(error.message).slice(0,160)});}
    finally{if(d){d.replayRecord=null;try{d.destroy()}catch{}}}
  }
  const provenance={status:arg.compatibilityOnly?'Historical compatible reconstruction only; unknown historical AIO version; not Learn trace':'Native deterministic replay validation, not matched comparison',gameBuild:build,officialWebSHA256:spec[0],engineWasmSHA256:WASM,aioCardsSHA256:AIO_CARDS,aioLuaSHA256:AIO_LUA,localCorpusSHA256:arg['corpus-sha256'],limitations:['Only authorized local corpus; no network, original save changes, or arbitrary community script execution.','Pilot, full active mod list and exact relic IDs not encoded; cannot form causal comparisons.','Events identify only initial own deck-member card IDs; aggregate metrics include other own cards.','Chain declarations and native movements are observations, not causal contribution or proof of effect resolution.','No opposing hand, raw passive scripts or response contents exported.']};
  const report={schemaVersion:1,kind:arg.compatibilityOnly?'codex-native-compatibility-report':'codex-learn-verified-trace',provenance,coverage,records:arg.compatibilityOnly?[]:trace};fs.writeFileSync(arg.out,JSON.stringify(report,null,2)+'\n',{flag:'wx'});if(arg['coach-out']&&!arg.compatibilityOnly)fs.writeFileSync(arg['coach-out'],JSON.stringify({schemaVersion:1,kind:'codex-native-visible-decisions',provenance,records:coachRecords},null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({version,records:coverage.length,complete:coverage.filter(x=>x.status==='compatible-complete').length,partial:coverage.filter(x=>x.status==='partial-excluded').length,excluded:errors,traceRecords:trace.length}));
 }finally{fs.rmSync(sandbox,{recursive:true,force:true});}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
