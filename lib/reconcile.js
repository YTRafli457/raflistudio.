// Browser-only, bundled with the admin. Preserve all untouched server fields.
// Lists without matching identities are one change: never guess after a reorder.
const isRecord=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const same=(a,b)=>a===b || (a==null&&b==='') || (b==null&&a==='') ||
 (Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]))) ||
 (isRecord(a)&&isRecord(b)&&[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>same(a[k],b[k])));
function keys(list){
 const ids=list.map(x=>x?.id||x?.url||x?.src);
 return ids.every(Boolean)&&new Set(ids).size===ids.length?ids:null
}
export function reconcile(base,local,latest){
 const conflicts=[];
 function merge(a,b,c,path){
  if(same(a,b)||same(b,c))return c;
  if(same(a,c))return b;
  if([a,b,c].every(isRecord)){
   const result={};
   for(const key of new Set([...Object.keys(a),...Object.keys(b),...Object.keys(c)])){
    result[key]=merge(a[key],b[key],c[key],[...path,key])
   }
   return result
  }
  if([a,b,c].every(Array.isArray)){
   const ids=keys(a);
   if(ids&&same(ids,keys(b))&&same(ids,keys(c))){
    return a.map((item,i)=>merge(item,b[i],c[i],[...path,i]))
   }
  }
  conflicts.push({path,local:b,latest:c});
  return c
 }
 const next=merge(base,local,latest,[]);
 return {next,conflicts}
}
export function chooseLocal(next,{path,local}){
 const target=path.slice(0,-1).reduce((a,k)=>a[k],next);
 target[path.at(-1)]=local
}
