(function(root){
'use strict';
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const same=(a,b)=>{if(a===b)return true;if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((v,i)=>same(v,b[i]));if(isObj(a)&&isObj(b)){const ak=Object.keys(a),bk=Object.keys(b);return ak.length===bk.length&&ak.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&same(a[k],b[k]));}return false;};
const safe=k=>!['__proto__','prototype','constructor'].includes(k);
function merge(base,local,latest){const conflicts=[];
 function visit(b,l,r,path){
  if(l===undefined)return clone(r); // ausência nunca exclui conteúdo publicado
  if(same(l,b))return clone(r);
  if(same(l,r))return clone(r);
  if(r===undefined||same(r,b))return clone(l);
  if(Array.isArray(l)&&Array.isArray(r)&&((path.length===2&&path[0]==='styles')||(path.length===1&&path[0]==='breeds'))){
   const bm=new Map((Array.isArray(b)?b:[]).map(v=>[v.id,v])),lm=new Map(l.map(v=>[v.id,v])),rm=new Map(r.map(v=>[v.id,v]));
   return [...new Set([...rm.keys(),...lm.keys()])].map(id=>visit(bm.get(id),lm.get(id),rm.get(id),[...path,id])).filter(Boolean);
  }
  if(isObj(l)&&isObj(r)){
   const out={};for(const k of new Set([...Object.keys(r),...Object.keys(l)])){if(!safe(k))continue;const v=visit(isObj(b)?b[k]:undefined,l[k],r[k],[...path,k]);if(v!==undefined)out[k]=v;}return out;
  }
  conflicts.push(path.join('.'));return clone(r);
 }
 const b=base?clone(base):{},l=clone(local),r=clone(latest);delete b.catalogVersion;delete l.catalogVersion;delete r.catalogVersion;
 // Never replace a whole catalog, pose, style list or metadata object solely because a partial draft was based on it.
 function preserve(b,l,r,path){if(l===undefined)return clone(r);if(isObj(l)&&isObj(r)){const out={};for(const k of new Set([...Object.keys(r),...Object.keys(l)])){if(!safe(k))continue;const v=preserve(isObj(b)?b[k]:undefined,l[k],r[k],[...path,k]);if(v!==undefined)out[k]=v;}return out;}
 if(Array.isArray(l)&&Array.isArray(r)&&((path.length===2&&path[0]==='styles')||(path.length===1&&path[0]==='breeds'))){const bm=new Map((Array.isArray(b)?b:[]).map(v=>[v.id,v])),lm=new Map(l.map(v=>[v.id,v])),rm=new Map(r.map(v=>[v.id,v]));return [...new Set([...rm.keys(),...lm.keys()])].map(id=>preserve(bm.get(id),lm.get(id),rm.get(id),[...path,id])).filter(Boolean);}
 return visit(b,l,r,path);}
 const project=preserve(b,l,r,[]);project.catalogVersion=latest.catalogVersion;return {project,conflicts};
}
root.MFHarasProject={merge,same};
})(globalThis);
