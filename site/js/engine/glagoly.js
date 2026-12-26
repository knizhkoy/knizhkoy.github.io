// Чистый модуль: накопительные уровни, поиск, проверка и тренировка.
import {VERBS} from './glagoly-dannye.js';
export {VERBS};
export const LEVELS=[30,60,120,200],GROUPS=['AAA','ABA','ABB','ABC','AAB'];
const key=s=>String(s??'').trim().toLowerCase().replace(/ё/g,'е');
const clean=s=>key(s).replace(/\s+/g,'');
export function formy(v,accent='uk'){return (accent==='us'?v.us:v.uk);}
export function skupina(v,accent='uk'){return accent==='us'?v.groupUS:v.group;}
export function vybrat({level=200,group='',accent='uk',q=''}={}){
 if(!LEVELS.includes(Number(level)))throw Error('Выберите уровень 30, 60, 120 или 200.');
 const needle=key(q);return VERBS.filter(v=>v.level<=Number(level)&&(!group||skupina(v,accent)===group)&&(!needle||[v.base,v.translation,...(v.base==='bear'?['born']:[]),...v.uk.flat().map(x=>x.word),...v.us.flat().map(x=>x.word)].some(x=>key(x).includes(needle))));
}
export function poisk(q,options={}){return vybrat({...options,q});}
export function proverit(v,past,participle,accent='uk'){
 const f=formy(v,accent),ok=(s,a)=>a.some(t=>clean(s)===t.word)||clean(s).split('/').sort().join('/')===a.map(x=>x.word).sort().join('/');
 return {past:ok(past,f[1]),participle:ok(participle,f[2]),get verno(){return this.past&&this.participle;}};
}
const choose=(a,r)=>a[Math.max(0,Math.min(a.length-1,Math.floor(r()*a.length)))];
function shuffle(a,r){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.max(0,Math.min(i,Math.floor(r()*(i+1))));[b[i],b[j]]=[b[j],b[i]];}return b;}
export function zadaniya({level=200,group='',accent='uk',mode='write',count=10,rnd=Math.random}={}){
 if(!Number.isInteger(count)||count<1||count>200)throw Error('Количество заданий от 1 до 200.');
 const pool=vybrat({level,group,accent});
 const result=shuffle(pool,rnd).slice(0,count).map(v=>{
  const f=formy(v,accent),past=f[1][0].word,part=f[2][0].word;
  const right=past+' / '+part;
  const wrongs=new Set();
  for(const w of shuffle(VERBS,rnd)){
   const g=formy(w,accent),p=g[1][0].word,pp=g[2][0].word;
   if(!proverit(v,p,pp,accent).verno)wrongs.add(p+' / '+pp);
   if(wrongs.size>=3)break;
  }
  return {id:v.id,verb:v,accent,mode,correct:right,options:shuffle([right,...wrongs],rnd)};
 });
 return result;
}
export function labelLevel(n){return ({30:'Начальная школа · 30',60:'5–6 класс · 60',120:'7–9 класс · 120',200:'Все · 200'})[n]||'Все';}
