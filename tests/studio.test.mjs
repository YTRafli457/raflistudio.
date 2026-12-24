import test from 'node:test'
import assert from 'node:assert/strict'
import {clean,visible,migrate} from '../lib/core.js'
import handler from '../api/page.js'
import {previous} from '../lib/revisions.js'
const demo={id:'take',title:'Example',line:'Line',genre:'Genre',live:false,audio:'/api/media?id=cl-'+'a'.repeat(32)+'.weba'}
test('Public voice and business card fields require publishing',()=>{
 const d=clean({...migrate(),cardRole:'Test',demos:[demo]})
 assert.equal(visible(d).demos.length,0)
 assert.equal(visible(d).cardRole,undefined)
 d.cardLive=true;d.demos[0].live=true
 assert.equal(visible(d).demos[0].line,'Line')
 assert.equal(visible(d).cardRole,'Test')
 assert.equal(visible({...d,maintenance:true}).cardLive,undefined)
})
test('Private preview denies unsigned requests',async()=>{
 const res={setHeader(){},status(n){this.code=n;return this},end(){}}
 await handler({method:'POST',url:'/api/page',headers:{}},res)
 assert.equal(res.code,403)
 assert.equal(await previous('../other'),null)
})
