// Rebuild the browser scripts without bundling modules or changing shared globals.
// npm install --no-save esbuild@0.25.12 && node tools/pack.mjs
import {transform,version} from 'esbuild';
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
if(version!=='0.25.12') throw Error('Use esbuild 0.25.12');
const html=fs.readFileSync('index.html','utf8');
const paths=[...html.matchAll(/<script src="(js\/[^"?]+)\?/g)].map(m=>m[1]);
const groups=[2,6,10,14,18,21,25,28,32,38,45,50,60,71];
const optional=[39,51,52];
let js=0, zip=0;
fs.mkdirSync('play',{recursive:true});
function count(code) { js+=Buffer.byteLength(code); zip+=gzipSync(code).length; }
for(const file of ['fflate.min.js','game.js','play/regular.js','play/solo.js']) count(fs.readFileSync(file));
for(const end of groups) {
  const start=groups[groups.indexOf(end)-1]||0;
  let code='';
  for(const file of paths) {
    const n=parseInt(file.slice(3),10);
    if(n<=start||n>end||optional.includes(n)) continue;
    const out=await transform(fs.readFileSync(file,'utf8'),{target:'es2020',minify:true,charset:'utf8',legalComments:'inline'});
    code+=out.code+';\n';
  }
  const dest='play/'+end+'.js';
  if(process.argv.includes('--check')) {
    if(fs.readFileSync(dest,'utf8')!==code) throw Error('Rebuild '+dest);
  } else fs.writeFileSync(dest,code);
  count(code);
}
console.log('Solo JS bytes',js,'gzip',zip);

// What the packs were made from, so tests/check.mjs can tell at once (without esbuild) that they are out of date.
if (!process.argv.includes('--check')) {
  const { createHash } = await import('node:crypto');
  const made = {};
  for (const file of paths) made[file] = createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 12);
  fs.writeFileSync('play/sources.json', JSON.stringify(made, null, 1) + '\n');
}
