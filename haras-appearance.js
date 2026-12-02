(function(root){
'use strict';
const poses=['idleFront','idleBack','walkFront','walkBack'],parts=['body','mane','forelock','tail','accessory'],hair=['mane','forelock','tail'],styleParts=[...hair,'accessory'];
const palette={natural:{name:'Padrão',hex:'#ad7855',filter:''},rosa:{name:'Rosa',hex:'#d7759b',filter:'grayscale(1) sepia(.8) saturate(2.5) hue-rotate(280deg) brightness(1.16)'},branco:{name:'Branco',hex:'#fffdf8',filter:'grayscale(1) brightness(2.65) contrast(.82)'},preto:{name:'Preto',hex:'#29272a',filter:'grayscale(1) brightness(.39)'},amarelo:{name:'Amarelo',hex:'#ffcf74',filter:'url(#mf-haras-body-amarelo) saturate(1.30)'}};
const hairPalette=palette;
const bodyPalette={natural:{name:'Original',hex:'#ad7855'},rosa:{name:'Rosa',hex:'#d17d9b',coeff:[.57,-.19,.16]},branco:{name:'Branco',hex:'#f0ede7',coeff:[.83,.82,.80]},preto:{name:'Preto',hex:'#343333',coeff:[-.48,-.48,-.48]},amarelo:{name:'Amarelo',hex:'#fbd793',coeff:[1.12,.794,.183]},beje:{name:'Bege',hex:'#dfb69a',coeff:[1.025,.605,.33]}};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const pair=p=>[idle(p),'walk'+(p.endsWith('Back')?'Back':'Front')];
function installFilters(doc){if(!doc?.body||doc.getElementById('mf-haras-color-filters'))return;const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg');svg.id='mf-haras-color-filters';svg.setAttribute('width','0');svg.setAttribute('height','0');svg.setAttribute('aria-hidden','true');svg.style.cssText='position:absolute;width:0;height:0;pointer-events:none';const defs=doc.createElementNS(ns,'defs');svg.append(defs);for(const [key,o]of Object.entries(bodyPalette)){if(!o.coeff)continue;const f=doc.createElementNS(ns,'filter');f.id='mf-haras-body-'+key;f.setAttribute('color-interpolation-filters','sRGB');const m=doc.createElementNS(ns,'feColorMatrix');m.setAttribute('type','matrix');m.setAttribute('values',o.coeff.map(v=>[.2126+v,.7152,.0722-v,0,0].join(' ')).join(' ')+' 0 0 0 1 0');f.append(m);defs.append(f);}doc.body.append(svg);}
function colorFilter(k,selection){const colors=selection?.colors||{};if(k==='accessory')return '';if(k==='body'){if(selection?.breedId&&selection.breedId!=='base')return '';const id=colors.body;return own(bodyPalette,id)&&id!=='natural'?'url(#mf-haras-body-'+id+')':'';}return own(hairPalette,colors.hair)?hairPalette[colors.hair].filter:'';}
function normalizePair(get,set,del,k,p,src,initial){if(k==='body'){if(src)set(p,k,{...initial,...get(p,k),src});else del(p,k);return;}for(const q of pair(p)){if(src)set(q,k,{...initial,...get(q,k),src});else del(q,k);}}
function sharedLayer(get,p,k){const a=get(p,k);if(k==='body')return a||get(idle(p),k)||null;const [i,w]=pair(p),b=get(i,k),c=get(w,k),src=b?.src||c?.src;if(!src)return null;return {...(a||b||c),src};}
function syncAssets(data){for(const k of styleParts){for(const model of [null,...variants(data,k)]){const get=(p)=>model?model.poses?.[p]:data.poses?.[p]?.[k];for(const p of ['idleFront','idleBack']){const [i,w]=pair(p),a=get(i),b=get(w),src=a?.src||b?.src;if(!src)continue;for(const q of [i,w]){const next={...(get(q)||a||b),src};if(model){model.poses??={};model.poses[q]=next;}else{data.poses[q]??={};data.poses[q][k]=next;}}}}}return data;}
const idOK=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(id)&&id!=='base'&&id!=='none';
const variants=(data,k)=>Array.isArray(data?.styles?.[k])?data.styles[k]:[];
const variant=(data,k,id)=>variants(data,k).find(v=>v.id===id);
const idle=p=>'idle'+(p.endsWith('Back')?'Back':'Front');
const BREED_PRICE=2500,ACCESSORY_PRICE=500;
const completeAccessory=v=>!!v&&['idleFront','idleBack'].every(p=>pair(p).some(q=>!!v.poses?.[q]?.src));
const ownedAccessories=(raw,data)=>Array.isArray(raw)?[...new Set(raw.filter(id=>idOK(id)&&variant(data,'accessory',id)))].slice(0,24):[];
function accessoryCost(current,next){const id=next?.styles?.accessory;return id&&id!=='none'&&id!==current?.styles?.accessory&&!current?.ownedAccessories?.includes(id)?ACCESSORY_PRICE:0;}
const appearanceCost=(current,next)=>breedCost(current,next)+accessoryCost(current,next);
function breedCost(current,next){return next?.breedId&&next.breedId!=='base'&&next.breedId!==(current?.breedId||'base')?BREED_PRICE:0;}
const breeds=data=>Array.isArray(data?.breeds)?data.breeds:[];
const breed=(data,id)=>breeds(data).find(b=>b.id===id);
const completeBreed=b=>!!b&&poses.every(p=>!!b.poses?.[p]?.src);
function appearance(raw,data,editing=false){if(typeof raw==='string'){try{raw=JSON.parse(raw)}catch{raw={}}}const b=breed(data,raw?.breedId);const out={breedId:idOK(raw?.breedId)&&b&&(editing||completeBreed(b))?b.id:'base',styles:{},colors:{body:'natural',hair:'natural'}};const c=raw?.colors||{};if(out.breedId==='base'&&own(bodyPalette,c.body))out.colors.body=c.body;const hc=c.hair??c.mane??c.forelock??c.tail;if(own(hairPalette,hc))out.colors.hair=hc;for(const k of hair){const id=raw?.styles?.[k];out.styles[k]=id==='base'||(idOK(id)&&variant(data,k,id))?id:'base';}const acc=variant(data,'accessory',raw?.styles?.accessory);out.styles.accessory=acc&&(editing||completeAccessory(acc))?acc.id:'none';out.ownedAccessories=ownedAccessories(raw?.ownedAccessories,data);return out;}
function layer(data,p,k,selection,editing=false){if(k==='accessory'){const v=variant(data,k,selection?.styles?.accessory);return v&&(editing||completeAccessory(v))?sharedLayer(q=>v.poses?.[q],p,k):null;}if(k==='body'&&selection?.breedId&&selection.breedId!=='base'){const b=breed(data,selection.breedId);if(b&&(editing||completeBreed(b)))return sharedLayer(q=>b.poses?.[q],p,k);}const id=selection?.styles?.[k]||'base';const v=k!=='body'&&id!=='base'?variant(data,k,id):null;if(v){const a=sharedLayer(q=>v.poses?.[q],p,k);if(a||editing)return a||null;}return sharedLayer(q=>data?.poses?.[q]?.[k],p,k);}
function motion(raw){const amp=Number(raw?.amplitude),speed=Number(raw?.speed);return {enabled:raw?.enabled===true,amplitude:Number.isFinite(amp)?Math.max(0,Math.min(20,amp)):2,speed:Number.isFinite(speed)?Math.max(.5,Math.min(8,speed)):2};}
function motionFor(data,p,k){return motion(data?.motion?.[p]?.[k]);}
function filter(color){return Object.prototype.hasOwnProperty.call(palette,color)?palette[color].filter:'';}
function assets(data){const a=[];for(const b of breeds(data))for(const p of poses)if(b.poses?.[p])a.push(b.poses[p]);for(const p of poses)for(const k of parts)if(data?.poses?.[p]?.[k])a.push(data.poses[p][k]);for(const k of styleParts)for(const v of variants(data,k))for(const p of poses)if(v.poses?.[p])a.push(v.poses[p]);return a;}
function canCustomize(level){return level===3;}
root.MFHarasAppearance={poses,parts,hair,styleParts,ACCESSORY_PRICE,completeAccessory,ownedAccessories,accessoryCost,appearanceCost,palette,hairPalette,bodyPalette,idOK,BREED_PRICE,breedCost,breeds,breed,completeBreed,variants,variant,idle,pair,appearance,layer,motion,motionFor,filter,colorFilter,installFilters,normalizePair,sharedLayer,syncAssets,assets,canCustomize};
})(globalThis);
