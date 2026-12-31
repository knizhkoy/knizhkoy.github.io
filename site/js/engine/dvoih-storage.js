import {KEYS,first,move,valid,raceStart,raceSignal,racePress,racePause,seedOK} from './dvoih.js';
export const KEY='kn-igry-na-dvoih-v1',BACKUP=KEY+'-backup';
export const CPU_GAMES=['dots','four','nim'],LEVELS=['human','simple','normal','strong'];
const defaults={dots:{n:3,level:'human'},four:{level:'human'},nim:{heaps:3,level:'human'},word:{level:'human'},race:{level:'human'}};
const noScore=()=>[0,0,0];
export function create(seed){
 if(!seedOK(seed))throw Error('Неверный номер партии.');
 return {v:1,current:'dots',names:['Игрок 1','Игрок 2'],games:Object.fromEntries(KEYS.map((k,i)=>[k,{state:first(k,((seed+i-1)%4294967295)+1,0,defaults[k]),opts:{...defaults[k]},scores:noScore(),history:[]}]))};
}
export const current=r=>r.games[r.current];
const change=(r,k,v)=>({...r,games:{...r.games,[k]:v}});
export function select(r,k){if(!KEYS.includes(k))throw Error('Неизвестная игра.');const old=current(r);return {...change(r,r.current,{...old,state:racePause(old.state)}),current:k};}
function tally(g,state){let scores=g.scores.slice();if(g.state.winner===null&&state.winner!==null)scores[state.winner]++;return {...g,state,scores};}
export function apply(r,m,human=true){
 const g=current(r),s=move(g.state,m),canUndo=CPU_GAMES.includes(r.current)&&(g.opts.level==='human'||human);
 const history=canUndo?g.history.concat([{state:g.state,scores:g.scores.slice()}]):g.history;
 return change(r,r.current,{...tally(g,s),history});
}
export function undo(r){const g=current(r);if(!g.history.length)return r;const a=g.history[g.history.length-1];return change(r,r.current,{...g,state:a.state,scores:a.scores,history:g.history.slice(0,-1)});}
export function round(r,seed,opts,repeat=false){
 const g=current(r),k=r.current,o=repeat?g.opts:{...g.opts,...opts};
 if(!LEVELS.includes(o.level)||!CPU_GAMES.includes(k)&&o.level!=='human')throw Error('Неверный соперник.');
 return change(r,k,{...g,opts:o,state:first(k,repeat?g.state.seed:seed,repeat?g.state.starter:1-g.state.starter,o),history:[]});
}
export function race(r,t,p=0,ms=0){const g=current(r);if(r.current!=='race')return r;const s=t==='start'?raceStart(g.state):t==='signal'?raceSignal(g.state):t==='press'?racePress(g.state,p,ms):racePause(g.state);return change(r,'race',tally(g,s));}
export function names(r,a,b){const clean=(x,i)=>String(x).trim().slice(0,20)||'Игрок '+(i+1);return {...r,names:[clean(a,0),clean(b,1)]};}
export function resetScore(r){const g=current(r);return change(r,r.current,{...g,scores:noScore(),history:[]});}
export function deserialize(raw){
 const r=JSON.parse(raw);if(r.v!==1||!KEYS.includes(r.current)||!Array.isArray(r.names)||r.names.length!==2||!r.names.every(n=>typeof n==='string'&&n.length<=20))throw Error('Повреждены настройки.');
 const scores=a=>Array.isArray(a)&&a.length===3&&a.every(v=>Number.isSafeInteger(v)&&v>=0);
 for(const k of KEYS){const g=r.games?.[k];if(!g||g.state.key!==k||!valid(g.state)||!LEVELS.includes(g.opts.level)||!CPU_GAMES.includes(k)&&g.opts.level!=='human'||!scores(g.scores)||!Array.isArray(g.history)||g.history.length>150||!g.history.every(a=>a.state.key===k&&valid(a.state)&&scores(a.scores)))throw Error('Повреждена сохранённая партия.');}
 r.games.race.state=racePause(r.games.race.state);return r;
}
export function read(storage,key=KEY){try{const raw=storage?.getItem(key);return {raw:raw??null,record:raw?deserialize(raw):null,error:''};}catch(e){return {raw:null,record:null,error:'Не удалось прочитать сохранённые партии.'};}}
export function write(storage,r,expected,replace=false){try{if(!storage)throw Error('Нет хранилища.');const raw=JSON.stringify(r),old=storage.getItem(KEY);if(old!==expected&&old!==null&&!replace){storage.setItem(BACKUP,raw);return {ok:false,raw:expected,backup:true,error:'Игры изменены в другой вкладке. Эта версия сохранена как запасная.'};}storage.setItem(KEY,raw);return {ok:true,raw,backup:false,error:''};}catch(e){return {ok:false,raw:expected,backup:false,error:'Сохранение недоступно. Не закрывайте вкладку, если хотите продолжить.'};}}
