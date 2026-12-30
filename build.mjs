// Build exactly the validated source entries; the package layout is generated.
import './build.cjs';
import fs from 'node:fs';
fs.rmSync('mod',{recursive:true,force:true});
fs.cpSync('dist/codex','mod',{recursive:true});
