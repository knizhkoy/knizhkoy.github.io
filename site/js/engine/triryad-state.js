import {start,valid,move} from './triryad.js';
import {LEVELS} from './triryad-data.js';
export const KEY='kn-tri-v-ryad-v1',BACKUP=KEY+'-backup';
export const MODES=['calm','levels','time'];
export function create(seed,n=8,mode='calm',level=1,best={}){
 if(!MODES.includes(mode)||!Number.isInteger(level)||level<1||level>60)throw Error('Неверный режим или уровень.');
 if(mode==='levels')seed=LEVELS[n][level-1].seed;
 return {v:1,mode,level,game:start(seed,n),ms:0,started:false,best:{...best}};
}
export const levelData=r=>LEVELS[r.game.n][r.level-1];
export function result(r){
 if(r.mode==='levels'){const q=levelData(r);if(r.game.score>=q.goal)return 'win';if(r.game.moves>=q.limit)return 'lose';}
 if(r.mode==='time'&&r.ms>=90000)return 'end';return '';
}
export function step(r,a,b){
 if(result(r))return {ok:false,state:r.game,waves:[],removed:0,gained:0,shuffled:false,record:r};
 const m=move(r.game,a,b);if(!m.ok)return {...m,record:r};
 const key=r.mode+'-'+r.game.n;
 return {...m,record:{...r,started:true,game:m.state,best:{...r.best,[key]:Math.max(r.best[key]||0,m.state.score)}}};
}
export function deserialize(raw){
 const r=JSON.parse(raw);
 if(r.v!==1||!MODES.includes(r.mode)||!Number.isInteger(r.level)||r.level<1||r.level>60||!valid(r.game)||!Number.isSafeInteger(r.ms)||r.ms<0||typeof r.started!=='boolean')throw Error('Повреждена сохранённая партия.');
 if(r.mode==='levels'&&(r.game.seed!==LEVELS[r.game.n][r.level-1].seed||r.game.moves>levelData(r).limit))throw Error('Повреждён уровень.');
 const best={};for(const m of MODES)for(const n of [6,8]){const k=m+'-'+n,v=r.best?.[k];if(Number.isSafeInteger(v)&&v>=0)best[k]=v;}
 return {...r,best,started:r.started||r.game.moves>0};
}
export function read(storage,key=KEY){try{const raw=storage?.getItem(key);return {raw:raw??null,record:raw?deserialize(raw):null,error:''};}catch(e){return {raw:null,record:null,error:'Не удалось прочитать сохранённую партию.'};}}
export function write(storage,record,expected,replace=false){try{
 if(!storage)throw Error('Нет хранилища');
 const raw=JSON.stringify(record),existing=storage.getItem(KEY);
 if(!replace&&existing!==expected&&existing!==null){storage.setItem(BACKUP,raw);return {ok:false,raw:expected,backup:true,error:'В другой вкладке изменена партия. Эта сохранена как запасная.'};}
 storage.setItem(KEY,raw);return {ok:true,raw,backup:false,error:''};
 }catch(e){return {ok:false,raw:expected,backup:false,error:'Сохранение недоступно. Не закрывайте вкладку, если хотите продолжить эту партию.'};}}
