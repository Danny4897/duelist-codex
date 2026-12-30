import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('all shipped entrypoints carry the same deterministic, non-placeholder source build identity',()=>{
 const ids=['main','deck-builder','opponent-select'].map(n=>fs.readFileSync(new URL('../dist/codex/code/'+n+'.js',import.meta.url),'utf8').match(/const CODEX_BUILD_FLAG='(1\.4\.0\+build\.[a-f0-9]{12})'/)?.[1]);
 assert.ok(ids.every(Boolean));assert.equal(new Set(ids).size,1);
});
