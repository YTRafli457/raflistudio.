import {build} from 'esbuild';
import {copyFileSync} from 'node:fs';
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
