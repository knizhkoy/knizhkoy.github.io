// Сохранение только в браузере: один атомарный объект, без сети.
// В движок хранилище не передаётся. В журнале – короткие проверяемые ходы.
import {session,replay,saveLog,validSeed,vyigral} from './kosyn.js';
export const STORAGE_KEY='kn-pasyans-kosynka-v1',BACKUP_KEY='kn-pasyans-kosynka-backup-v1';
export const zeroStats=()=>({played:0,won:0,best:null,streak:0});
export const defaults=()=>({draw:1,winOnly:true,large:false,four:false});
const int=(n)=>Number.isSafeInteger(n)&&n>=0;
function prefs(p){return {draw:p?.draw===3?3:1,winOnly:typeof p?.winOnly==='boolean'?p.winOnly:true,large:p?.large===true,four:p?.four===true};}
function stats(s){
 if(!s||![s.played,s.won,s.streak].every(int)||s.won>s.played||s.streak>s.won||s.best!==null&&!int(s.best))return zeroStats();
 return {played:s.played,won:s.won,best:s.best,streak:s.streak};
}
export function fresh(seed,draw=1,options=defaults(),st=zeroStats()){
 const game=session(seed,draw);
 return {game,record:{v:1,prefs:prefs(options),stats:{...stats(st),played:stats(st).played+1},seed,draw,log:'',elapsed:0,started:false,counted:true,wonCounted:false}};
}
export function serialize(record,game,elapsed){
 if(!int(elapsed))elapsed=0;
 return JSON.stringify({...record,v:1,seed:game.state.seed,draw:game.state.draw,log:saveLog(game),elapsed});
}
export function deserialize(raw){
 const r=JSON.parse(raw);
 if(!r||r.v!==1||!validSeed(r.seed)||![1,3].includes(r.draw)||typeof r.log!=='string')throw Error('Сохранённая партия повреждена.');
 const game=replay(r.seed,r.draw,r.log);
 const record={v:1,seed:r.seed,draw:r.draw,log:r.log,prefs:prefs(r.prefs),stats:stats(r.stats),elapsed:int(r.elapsed)?r.elapsed:0,started:r.started===true||game.moves.length>0,counted:r.counted!==false,wonCounted:r.wonCounted===true};
 return {record,game};
}
export function recordWin(record,game,elapsed){
 if(!vyigral(game.state)||record.wonCounted)return record;
 const s=record.stats,ms=Math.max(0,Math.floor(elapsed));
 return {...record,counted:true,wonCounted:true,stats:{played:s.played+(record.counted?0:1),won:s.won+1,best:s.best===null?ms:Math.min(s.best,ms),streak:s.streak+1}};
}
export function newParty(record,game,seed,draw){
 const st={...record.stats};
 if(record.counted&&!record.wonCounted)st.streak=0;
 return fresh(seed,draw,record.prefs,st);
}
export function resetStats(record,game){return {...record,stats:zeroStats(),counted:false,wonCounted:vyigral(game.state)};}
export function openSaved(storage,key=STORAGE_KEY){
 let raw=null;
 try{
  raw=storage?.getItem(key);
  if(raw===null||raw===undefined)return {raw:null,value:null,error:null};
  return {raw,value:deserialize(raw),error:null};
 }catch(e){return {raw,value:null,error:'Не удалось прочитать сохранённую партию.'};}
}
export function storeSaved(storage,record,game,elapsed,expected,{replace=false}={}){
 try{
  if(!storage)throw Error('Нет доступа к хранилищу.');
  const raw=serialize(record,game,elapsed),existing=storage.getItem(STORAGE_KEY);
  if(!replace&&existing!==expected){
   storage.setItem(BACKUP_KEY,raw);
   return {ok:false,backup:true,raw:expected,error:'Другая вкладка изменила игру. Этот вариант сохранён отдельно.'};
  }
  storage.setItem(STORAGE_KEY,raw);
  return {ok:true,raw,error:null};
 }catch(e){return {ok:false,backup:false,raw:expected,error:'Сохранение недоступно. Не закрывайте вкладку, чтобы не потерять партию.'};}
}
