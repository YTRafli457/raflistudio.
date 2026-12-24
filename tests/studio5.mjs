import test from 'node:test'
import assert from 'node:assert/strict'
import {clean,migrate,visible,refs} from '../lib/core.js'

test('Studio keeps unpublished assets, folder assignments and trash private',()=>{
 const photo='/api/media?id='+'a'.repeat(32)+'.jpg'
 const item={id:'one',title:'Example',photo}
 const data=clean({...migrate(),works:[],trash:[{id:'old',title:'Old',desc:'Test',category:'design',status:'published',media:[],tags:[],bts:[item]}],
 folders:[{id:'one',name:'Drafts'}],fileGroups:{[photo.split('=')[1]]:'one'},clients:[item],services:[{...item,photo:'',live:true}],faq:[{...item,info:'Answer'}]})
 assert.deepEqual(clean(data),data)
 assert(refs(data).has(photo))
 const site=visible({...data,activity:[{time:1}]})
 assert(!refs(site).has(photo))
 assert.equal(site.services.length,1)
 assert.equal(site.faq.length+site.clients.length,0)
 for(const k of ['activity','trash','folders','fileGroups'])assert(!Object.hasOwn(site,k))
})
test('Showreel must be video, and requires explicit publication',()=>{
 const reel='/api/media?id='+'b'.repeat(32)+'.mp4'
 const data=clean({...migrate(),reel})
 assert(!visible(data).reel)
 assert.equal(visible(clean({...data,reelLive:true})).reel,reel)
 assert.throws(()=>clean({...data,reel:reel.replace('mp4','jpg')}))
})
