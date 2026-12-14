import { cp, copyFile, mkdir, writeFile, readFile } from 'node:fs/promises';
await mkdir('docs',{recursive:true});
await cp('public','docs',{recursive:true,filter:p=>!p.includes('/assets')});
await copyFile('public/learn.html','docs/index.html');
const data=await readFile('public/data.js','utf8');
await writeFile('docs/data.js',data.replaceAll('"assets/','"https://fes-truck-study-100.ff4156.chatgpt.site/assets/'));
await writeFile('docs/.nojekyll','');
console.log('GitHub Pages: docs/ ready');
