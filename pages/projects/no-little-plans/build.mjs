// node build.mjs [out.html] : joins src/ into the single page the game ships as.
// The files share one scope and run in the order listed in src/files.json.
import fs from 'node:fs';
const dir=new URL('.',import.meta.url).pathname,read=f=>fs.readFileSync(dir+f,'utf8');
const js=JSON.parse(read('src/files.json')).map(f=>`// ---- ${f}\n${read('src/'+f)}`).join('\n');
const page=read('page/page.html').replace('<!--STYLE-->',()=>`<style>\n${read('page/style.css')}</style>`).replace('<!--SCRIPT-->',()=>`<script>\n(() => {\n'use strict';\n${js}\n})();\n</script>`);
const out=process.argv[2]||dir+'dist/index.html';fs.mkdirSync(out.replace(/[^/]*$/,''),{recursive:true});fs.writeFileSync(out,page);console.log(out,Math.round(page.length/1024)+' KB');
