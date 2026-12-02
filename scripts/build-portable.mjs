import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {build} from 'rolldown';
import postcss from 'postcss';
import tailwind from '@tailwindcss/postcss';
const root=process.cwd();
await fs.mkdir('dist/server',{recursive:true});await fs.mkdir('dist/client',{recursive:true});await fs.mkdir('dist/.openai',{recursive:true});
await build({input:'app/client.tsx',platform:'browser',resolve:{alias:{'@':root}},transform:{jsx:'react-jsx',define:{'process.env.NODE_ENV':'"production"'}},output:{file:'dist/client/app.js',format:'esm',minify:true}});
const css=await postcss([tailwind({base:root})]).process(await fs.readFile('app/globals.css','utf8'),{from:path.join(root,'app/globals.css')});await fs.writeFile('dist/client/app.css',css.css);
const icon=await fs.readFile('public/favicon.svg','utf8');
const revision=createHash('sha256').update(await fs.readFile('dist/client/app.js')).update(css.css).digest('hex').slice(0,12);
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#142d53"><title>UniPilot — Your next chapter, intelligently guided</title><meta name="description" content="Your university, skills, and career in one intelligent platform."><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/assets/app.css?v=${revision}"></head><body><div id="root"></div><script type="module" src="/assets/app.js?v=${revision}"></script></body></html>`;
await fs.writeFile('dist/client/index.html',html);
const assets={'/index.html':{body:html,type:'text/html'},'/favicon.svg':{body:icon,type:'image/svg+xml'},'/assets/app.js':{body:await fs.readFile('dist/client/app.js','utf8'),type:'text/javascript'},'/assets/app.css':{body:css.css,type:'text/css'}};
await build({input:'server/worker.ts',platform:'neutral',resolve:{conditionNames:['worker','browser','import','default']},plugins:[{name:'unipilot-assets',resolveId:id=>id==='virtual:assets'?id:null,load:id=>id==='virtual:assets'?`export default ${JSON.stringify(assets)}`:null}],output:{file:'dist/server/index.js',format:'esm',minify:true}});
await fs.copyFile('.openai/hosting.json','dist/.openai/hosting.json');try{await fs.cp('drizzle','dist/.openai/drizzle',{recursive:true})}catch(e){if(e.code!=='ENOENT')throw e}
console.log(JSON.stringify({ok:true,worker:'dist/server/index.js',clientBytes:(await fs.stat('dist/client/app.js')).size}));

await build({input:'server/ingestion.ts',platform:'neutral',output:{file:'dist/jobs.js',format:'esm'}});
await build({input:'server/advanced.ts',platform:'neutral',output:{file:'dist/advanced-jobs.js',format:'esm'}});
await build({input:'server/next.ts',platform:'neutral',output:{file:'dist/next-jobs.js',format:'esm'}});
