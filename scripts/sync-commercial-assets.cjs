// Fingerprint only public JavaScript URLs, without changing page content or routes.
// Run from repository root: node scripts/sync-commercial-assets.cjs --write
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const files=['catalog-data.js','catalog.js','product.js','request.js','site.js'];
const versions=Object.fromEntries(files.map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(path.join('assets',f))).digest('hex').slice(0,12)]));
const roots=['index.html','404.html','catalog','product','request','brands','about','contacts','library','solutions','services','podbor'];
const pending=[];
let pages=0,refs=0;
function visit(p){
 if(!fs.existsSync(p))return;
 const stat=fs.lstatSync(p);
 if(stat.isSymbolicLink())return;
 if(stat.isDirectory()){for(const name of fs.readdirSync(p))visit(path.join(p,name));return;}
 if(!stat.isFile()||!p.endsWith('.html'))return;
 pages++;
 const old=fs.readFileSync(p,'utf8');
 const next=old.replace(/(<script\b[^>]*?\bsrc\s*=\s*["']\/assets\/)(catalog-data\.js|catalog\.js|product\.js|request\.js|site\.js)(?:\?v=[a-zA-Z0-9._-]+)?(["'])/gi,(match,pre,file,end)=>{
  if(!Object.hasOwn(versions,file))return match;
  refs++;return pre+file+'?v='+versions[file]+end;
 });
 if(next!==old)pending.push([p,next]);
}
for(const p of roots)visit(p);
if(pages<10000||refs<10000)throw Error('Incomplete public HTML tree: '+pages+' pages, '+refs+' references');
if(process.argv.includes('--write'))for(const [p,html] of pending)fs.writeFileSync(p,html);
else if(pending.length){console.error('Outdated asset references in '+pending.length+' pages');process.exitCode=1;}
console.log('Asset fingerprints:',versions,'Checked HTML:',pages,'Script references:',refs,'Updated pages:',pending.length);
