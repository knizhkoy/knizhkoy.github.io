import {initial,valid,complete,seedOK} from './pazl.js';
import {picture} from './pazl-kartiny.js';
export const KEY='kn-pazly-onlayn-v1',BACKUP=KEY+'-backup';
const customOK=d=>typeof d==='string'&&d.length<2500000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16);};
export function fresh(seed,count=12,turn=false,id='kotyata',custom='',best={}){
 if(id==='custom'?!customOK(custom):!picture(id))throw Error('Неизвестная картина.');
 return {v:1,game:initial(count,seed,turn),id,custom:customOK(custom)?custom:'',best:{...best},elapsed:0,started:false,counted:false,view:{zoom:1,panX:0,panY:0},show:true,edges:false};
}
export const recordKey=r=>(r.id==='custom'?'custom-'+hash(r.custom):r.id)+'-'+r.game.count+'-'+Number(r.game.turn);
export function changed(r,game,elapsed){
 let z={...r,game,elapsed:Math.max(0,Math.round(elapsed)),started:true};
 if(complete(game)&&!r.counted){const k=recordKey(z),best={...z.best};best[k]=Math.min(best[k]??Infinity,z.elapsed);z={...z,counted:true,best};}
 return z;
}
export function deserialize(raw){
 const r=JSON.parse(raw);if(r.v!==1||!valid(r.game)||r.id==='custom'&&!customOK(r.custom)||r.id!=='custom'&&!picture(r.id)||!Number.isSafeInteger(r.elapsed)||r.elapsed<0||typeof r.started!=='boolean'||typeof r.counted!=='boolean'||typeof r.show!=='boolean'||typeof r.edges!=='boolean')throw Error('Повреждена сохранённая партия.');
 const best={};for(const [k,v] of Object.entries(r.best??{}))if(/^[a-z0-9-]+$/.test(k)&&Number.isSafeInteger(v)&&v>=0)best[k]=v;
 const view=r.view&&Number.isFinite(r.view.zoom)&&r.view.zoom>=.5&&r.view.zoom<=12&&Number.isFinite(r.view.panX)&&Number.isFinite(r.view.panY)&&Math.abs(r.view.panX)<10000&&Math.abs(r.view.panY)<10000?r.view:{zoom:1,panX:0,panY:0};
 return {...r,best,view,custom:customOK(r.custom)?r.custom:''};
}
export function read(storage,key=KEY){try{const raw=storage?.getItem(key);return {raw:raw??null,record:raw?deserialize(raw):null,error:''};}catch(e){return {raw:null,record:null,error:'Не удалось прочитать сохранённый пазл.'};}}
export function write(storage,r,expected,replace=false){try{if(!storage)throw Error('Нет хранилища');const raw=JSON.stringify(r),old=storage.getItem(KEY);if(old!==expected&&old!==null&&!replace){storage.setItem(BACKUP,raw);return {ok:false,raw:expected,backup:true,error:'Пазл изменён в другой вкладке. Эта версия сохранена как запасная.'};}storage.setItem(KEY,raw);return {ok:true,raw,backup:false,error:''};}catch(e){return {ok:false,raw:expected,backup:false,error:'Сохранение недоступно. Не закрывайте вкладку, если хотите продолжить.'};}}
