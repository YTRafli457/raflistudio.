// Share playback with the editor so the preview has the same gain and time limit.
let ctx,current,request=0,loaded;
export function stopClick(){
 request++;
 if(current){current.stop();current=null}
}
export async function playClick(url,volume,up=false){
 stopClick();
 const token=request;
 if(!volume)return;
 ctx??=new AudioContext();
 if(ctx.state==='suspended')await ctx.resume();
 let buffer;
 if(url){
  if(loaded?.url!==url){
   const data=fetch(url).then(r=>{
    if(!r.ok)throw Error('File tidak tersedia.');
    return r.arrayBuffer()
   }).then(bytes=>ctx.decodeAudioData(bytes));
   loaded={url,data}
  }
  try{buffer=await loaded.data}catch(err){if(loaded?.url===url)loaded=null;throw err}
 }
 if(token!==request)return;
 const source=buffer?ctx.createBufferSource():ctx.createOscillator();
 const gain=ctx.createGain(),t=ctx.currentTime,duration=buffer?Math.min(1,buffer.duration):.11;
 if(buffer)source.buffer=buffer;
 else{
  source.frequency.setValueAtTime(up?540:490,t);
  source.frequency.exponentialRampToValueAtTime(up?810:365,t+.065)
 }
 const peak=(buffer?.duration?1:.1)*volume/100;
 gain.gain.setValueAtTime(0,t);
 gain.gain.linearRampToValueAtTime(peak,t+Math.min(.005,duration/4));
 if(buffer){
  gain.gain.setValueAtTime(peak,t+duration*.94);
  gain.gain.linearRampToValueAtTime(0,t+duration)
 }else gain.gain.exponentialRampToValueAtTime(.0001,t+.105);
 source.connect(gain).connect(ctx.destination);
 source.onended=()=>{source.disconnect();gain.disconnect();if(current===source)current=null};
 current=source;source.start(t);source.stop(t+duration)
}
