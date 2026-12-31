import {featureList} from './sela-features.js'
export const base='https://rafli.studio'
export const root=base+'/sela'
import {repo as github,version,bytes,windows,androidVersion,android} from './sela-release.js'
export {github}
const title='SELA Lyrics – Windows, Web & Android Alpha'
const description=`Download SELA Lyrics ${version} for Windows. Sync Spotify or local lyrics, try four video presets, use OBS Capture, open the web player or test Android Alpha.`
const logo=root+'-assets/mark.svg'
const image=root+'-assets/album.webp?v=100'
const studio={'@type':'Organization','@id':base+'/#studio',name:'Rafli Studio',url:base+'/',logo:base+'/icon.svg'}
const website={'@type':'WebSite','@id':base+'/#site',name:'Rafli Studio',url:base+'/',publisher:{'@id':studio['@id']},inLanguage:['id','en']}
const breadcrumbs={'@type':'BreadcrumbList','@id':root+'#breadcrumbs',itemListElement:[
 {'@type':'ListItem',position:1,name:'Rafli Studio',item:base+'/'},
 {'@type':'ListItem',position:2,name:'SELA Lyrics',item:root}
]}
export function verification(env=process.env){
 return [['google-site-verification',env.GOOGLE_SITE_VERIFICATION],['msvalidate.01',env.BING_SITE_VERIFICATION]]
  .filter(([,id])=>id&&/^[a-zA-Z0-9_-]{5,250}$/.test(id)).map(([name,value])=>'<meta name="'+name+'" content="'+value+'">').join('')
}
export function graph(...items){
 return '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':[studio,website,...items]}).replaceAll('<','\\u003c')+'</script>'
}
export function faviconLinks(dir=''){
 return `<link rel="icon" type="image/png" sizes="96x96" href="${dir}/favicon-96x96.png">
<link rel="icon" type="image/x-icon" sizes="16x16 32x32 48x48 96x96" href="${dir}/favicon.ico">`
}
export function selaHead(d,storeUrl){
 const app={'@type':'SoftwareApplication','@id':root+'#app',name:'SELA Lyrics',alternateName:'SELA',
  softwareVersion:version,fileSize:bytes+' B',operatingSystem:'Windows',applicationCategory:'MultimediaApplication',applicationSubCategory:'Desktop Lyrics Visualizer',
  description,url:root,image,logo,screenshot:image,featureList:[...featureList,'Vocal Echo','Multiple displays','Video lyric presets','SELA Capture for OBS'],license:github+'/blob/main/LICENSE',
  inLanguage:['en','id'],author:{'@id':studio['@id']},publisher:{'@id':studio['@id']},
  isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'IDR',url:root+'#download'}}
 const mobile={'@type':'SoftwareApplication','@id':root+'#app-android',name:'SELA Player',featureList:['Local music','Synced lyrics','Optional YouTube Music extension'],
  operatingSystem:'Android 10+',applicationCategory:'MultimediaApplication',softwareVersion:androidVersion+'-alpha',
  isAccessibleForFree:true,publisher:{'@id':studio['@id']},url:root+'#android'}
 if(d.selaDownloads!==false){
  app.downloadUrl=windows
  if(storeUrl)app.installUrl=storeUrl
  mobile.downloadUrl=android('Player')
 }
 const page={'@type':'WebPage','@id':root+'#page',url:root,name:title,description,
  isPartOf:{'@id':website['@id']},mainEntity:{'@id':app['@id']},breadcrumb:{'@id':breadcrumbs['@id']}}
 return `<title>${title}</title>
<meta name="description" content="${description}"><meta name="application-name" content="SELA Lyrics">
<meta name="author" content="Rafli Studio"><link rel="canonical" href="${root}">
${faviconLinks('/sela-assets')}
<meta property="og:url" content="${root}"><meta property="og:type" content="website"><meta property="og:site_name" content="Rafli Studio">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:image" content="${image}"><meta property="og:image:type" content="image/webp">
<meta property="og:image:width" content="1280"><meta property="og:image:height" content="720"><meta property="og:image:alt" content="SELA Lyrics on Windows in Aura mode">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="SELA Lyrics on Windows in Aura mode">
${verification()}${graph(app,mobile,page,breadcrumbs)}
<link rel="preload" as="font" href="/sela-assets/SpaceGrotesk_700Bold.woff" type="font/woff" crossorigin>
<link rel="preload" as="font" href="/sela-assets/DMSans_400Regular.woff" type="font/woff" crossorigin>`
}
export const robots='User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/site\nDisallow: /api/library\nDisallow: /api/upload\nDisallow: /api/visits\nSitemap: '+base+'/sitemap.xml\n'
export function sitemap(d){
 const paths=d.noIndex?[]:['/','/about','/works',...(d.cardLive?['/card']:[]),...(d.selaLive===false?[]:['/sela']),...d.works.map(w=>'/works/'+encodeURIComponent(w.id))]
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...new Set(paths)].map(path=>'<url><loc>'+base+path+'</loc></url>').join('')+'</urlset>'
}
