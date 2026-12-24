import test from 'node:test'
import assert from 'node:assert/strict'
import {clean,visible,migrate,refs} from '../lib/core.js'
import {dimensions} from '../public/image-engine.js'
const state={angle:0,ratio:1,fit:'cover',zoom:1,limit:800,width:0,x:0,y:0,fx:50,fy:40,alpha:true,matte:'#121212',quality:92,format:'webp',preset:'1:1',sharp:0,bright:100,sat:100,contrast:100}
const src=n=>'/api/media?id=cl-'+n.repeat(32)+'.webp'
test('Crop, contain, zoom, rotation and custom size',()=>{
 assert.equal(dimensions(state,640,480).width,480)
 assert.equal(dimensions({...state,fit:'contain'},640,480).width,640)
 assert.equal(dimensions({...state,zoom:2},640,480).width,240)
 assert.equal(dimensions({...state,ratio:3/4,angle:90},640,480).height,640)
 assert.equal(dimensions({...state,width:1200,ratio:1200/630},2000,2000).height,630)
})
test('Versions survive a save without publishing the original or unrelated versions',()=>{
 const d=clean({...migrate(),portrait:src('b'),edits:['b','c'].map(k=>({src:src(k),original:src('a'),state}))})
 const saved=clean(JSON.parse(JSON.stringify(d)))
 assert.equal(saved.edits.length,2)
 assert.equal(saved.edits[0].state.fy,40)
 assert(refs(saved).has(src('a')))
 assert(!refs(visible(saved)).has(src('a')))
 assert(!JSON.stringify(visible(saved)).includes(src('c')))
 assert.equal(visible(saved).placements[src('b')].y,40)
 saved.portrait=saved.edits[0].original
 assert(refs(visible(saved)).has(src('a')))
 assert(!refs(visible(saved)).has(src('b')))
 saved.edits[0].state.fx=101
 assert.throws(()=>clean(saved))
})
