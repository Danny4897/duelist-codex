const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function sourceDigest(root){const files=[];function visit(dir){for(const x of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){const p=path.join(dir,x.name);if(x.isDirectory())visit(p);else files.push(p);}}visit(root);const hash=crypto.createHash('sha256');for(const p of files){hash.update(path.relative(root,p).split(path.sep).join('/'));hash.update('\0');hash.update(fs.readFileSync(p));hash.update('\0');}return hash.digest('hex').slice(0,12);}
for(const [folder,version,display] of [['codex','1.4.0','Duelist-Codex']]){
 const src='src/'+folder+'/', out='dist/'+folder+'/',fingerprint=sourceDigest(src);
 fs.rmSync(out,{recursive:true,force:true});
 fs.mkdirSync(out+'code',{recursive:true});
 for(const entry of ['main','deck-builder','opponent-select']){
 const order=folder==='codex'?(['main','opponent-select'].includes(entry)?['relic-semantics','common','card-semantics','learn','coach-learn','route-advisor',entry]:['relic-semantics','common','card-semantics','learn','coach-learn',entry]):['common',entry];
  const script=order.map(x=>fs.readFileSync(src+x+'.js','utf8')).join('\n').replaceAll('__CODEX_BUILD_FINGERPRINT__',fingerprint);
 if(!/^export default \w+;/m.test(script))throw Error(entry);
 new Function(script.replace(/^export default .+$/m,''));
 fs.writeFileSync(out+'code/'+entry+'.js','// '+display+' '+version+' | Built with build.cjs\n'+script);
 }
 for(let name of fs.readdirSync(src).filter(f=>!f.endsWith('.js')))fs.cpSync(src+name,out+(name==='python'?'code/python':name),{recursive:true});
}
