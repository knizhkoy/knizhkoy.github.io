import {start,step,invariant} from './durak.js';
export const KEY='kn-igra-durak-v1',BACKUP=KEY+'-backup';
export function create(seed,n=36,players=2,variant='throw',rules={},level='normal'){if(!['simple','normal','strong'].includes(level))throw Error('Неверная сила соперника.');return {v:1,state:start(seed,n,players,variant,rules),level,history:[]};}
export function apply(r,m){
 const before=r.state.actor===0&&r.level==='simple'?r.history.concat([r.state]).slice(-30):r.history;
 return {...r,state:step(r.state,m),history:before};
}
export function undo(r){if(r.level!=='simple'||!r.history.length)return r;return {...r,state:r.history[r.history.length-1],history:r.history.slice(0,-1)};}
export function deserialize(raw){const r=JSON.parse(raw);if(r.v!==1||!['simple','normal','strong'].includes(r.level)||!invariant(r.state)||!Array.isArray(r.history)||r.history.length>30||!r.history.every(s=>invariant(s)&&s.actor===0&&s.seed===r.state.seed&&s.n===r.state.n&&s.variant===r.state.variant&&s.hands.length===r.state.hands.length))throw Error('Повреждена сохранённая партия.');return r;}
export function read(storage,key=KEY){try{const raw=storage?.getItem(key);return {raw:raw??null,record:raw?deserialize(raw):null,error:''};}catch(e){return {raw:null,record:null,error:'Не удалось прочитать сохранённую партию.'};}}
export function write(storage,r,expected,replace=false){try{if(!storage)throw Error('Нет хранилища');const raw=JSON.stringify(r),existing=storage.getItem(KEY);if(!replace&&existing!==expected&&existing!==null){storage.setItem(BACKUP,raw);return {ok:false,raw:expected,backup:true,error:'Партия изменена в другой вкладке. Эта партия сохранена как запасная.'};}storage.setItem(KEY,raw);return {ok:true,raw,backup:false,error:''};}catch(e){return {ok:false,raw:expected,backup:false,error:'Сохранение недоступно. Не закрывайте вкладку, если хотите продолжить игру.'};}}
