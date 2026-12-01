(function(root){
'use strict';
const poses=['idleFront','idleBack','walkFront','walkBack'],parts=['body','mane','forelock','tail'],hair=parts.slice(1);
const palette={natural:{name:'Original',hex:'#ad7855',filter:''},castanho:{name:'Castanho',hex:'#805133',filter:'grayscale(1) sepia(1) saturate(1.6) brightness(.85)'},escuro:{name:'Castanho escuro',hex:'#51372d',filter:'grayscale(1) sepia(.8) saturate(1.4) brightness(.52)'},preto:{name:'Preto',hex:'#29272a',filter:'grayscale(1) brightness(.39)'},loiro:{name:'Loiro',hex:'#d6b16d',filter:'grayscale(1) sepia(1) saturate(1.25) brightness(1.32)'},ruivo:{name:'Ruivo',hex:'#a34b31',filter:'grayscale(1) sepia(1) saturate(2.8) hue-rotate(337deg) brightness(.86)'},cinza:{name:'Cinza',hex:'#98999b',filter:'grayscale(1) brightness(1.05)'},branco:{name:'Branco',hex:'#eee7db',filter:'grayscale(1) brightness(1.75) contrast(.85)'},rosa:{name:'Rosa',hex:'#c77e99',filter:'grayscale(1) sepia(.8) saturate(1.8) hue-rotate(280deg) brightness(1.16)'}};
const idOK=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(id)&&id!=='base'&&id!=='none';
const variants=(data,k)=>Array.isArray(data?.styles?.[k])?data.styles[k]:[];
const variant=(data,k,id)=>variants(data,k).find(v=>v.id===id);
const idle=p=>'idle'+(p.endsWith('Back')?'Back':'Front');
function appearance(raw,data){if(typeof raw==='string'){try{raw=JSON.parse(raw)}catch{raw={}}}const out={styles:{},colors:{}};for(const k of parts){const color=raw?.colors?.[k];out.colors[k]=typeof color==='string'&&Object.prototype.hasOwnProperty.call(palette,color)?color:'natural';if(k==='body')continue;const id=raw?.styles?.[k];out.styles[k]=id==='none'||id==='base'||(idOK(id)&&variant(data,k,id))?id:'base';}return out;}
function layer(data,p,k,selection,editing=false){const id=selection?.styles?.[k]||'base';if(k!=='body'&&id==='none')return null;const v=k!=='body'&&id!=='base'?variant(data,k,id):null;if(v){const a=v.poses?.[p]||v.poses?.[idle(p)];if(a||editing)return a||null;}return data?.poses?.[p]?.[k]||data?.poses?.[idle(p)]?.[k]||null;}
function motion(raw){const amp=Number(raw?.amplitude),speed=Number(raw?.speed);return {enabled:raw?.enabled===true,amplitude:Number.isFinite(amp)?Math.max(0,Math.min(20,amp)):2,speed:Number.isFinite(speed)?Math.max(.5,Math.min(8,speed)):2};}
function motionFor(data,p,k){return motion(data?.motion?.[p]?.[k]);}
function filter(color){return Object.prototype.hasOwnProperty.call(palette,color)?palette[color].filter:'';}
function assets(data){const a=[];for(const p of poses)for(const k of parts)if(data?.poses?.[p]?.[k])a.push(data.poses[p][k]);for(const k of hair)for(const v of variants(data,k))for(const p of poses)if(v.poses?.[p])a.push(v.poses[p]);return a;}
function canCustomize(level){return level===3;}
root.MFHarasAppearance={poses,parts,hair,palette,idOK,variants,variant,idle,appearance,layer,motion,motionFor,filter,assets,canCustomize};
})(globalThis);
