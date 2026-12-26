import {build} from 'esbuild';
import {copyFileSync,existsSync} from 'node:fs';
for(const file of ['api/page.js','lib/core.js','public/model.js','public/mic.webp','public/camera.webp']){
 if(!existsSync(file))throw Error('Berkas proyek hilang: '+file+'. Sertakan folder api, lib, dan public secara utuh.');
}
for (const [root,name,variant] of [['@fontsource-variable','manrope','wght-normal'],['@fontsource','instrument-serif','400-italic'],['@fontsource','ibm-plex-mono','400-normal']]) {
 const dir='node_modules/'+root+'/'+name+'/';
 copyFileSync(dir+'files/'+name+'-latin-'+variant+'.woff2','public/'+name+'.woff2');
 copyFileSync(dir+'LICENSE','public/'+name+'-license.txt');
}
await build({entryPoints:['admin-src.js'],bundle:true,outfile:'public/admin.js',minify:true,platform:'browser',target:'es2020'});
import sharp from 'sharp';
for(const [file,width] of [['camera',520],['mic',258]]){
 await sharp('public/'+file+'.webp').resize({width}).webp({quality:83}).toFile('public/'+file+'-sm.webp');
}

import {writeFileSync} from 'node:fs';
import {missingPage} from './lib/missing.js';
writeFileSync('public/404.html',missingPage);

// The IndexNow proof is public by design. No indexing requests run during builds.
const key=process.env.INDEXNOW_KEY||''
if(/^[A-Za-z0-9-]{8,128}$/.test(key)&&process.env.VERCEL_ENV==='production'){
 writeFileSync('public/'+key+'.txt',key,{flag:'wx'})
}
