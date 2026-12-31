// Правило НЕ с глаголами и деепричастиями.
import {OBYCHNYE,ISKL,NEDO,PRIMERY} from './neglag-slova.js';
export const RAZDELNO='раздельно', SLITNO='слитно';
export const PRAVILA={
 obychn:'С глаголом НЕ пишется раздельно.',
 iskl:'Это слово без НЕ не употребляется.',
 nedo:'НЕДО- означает, что сделано меньше, чем нужно.',
 nedodel:'Действие не довели до конца. НЕ пишется раздельно.',
 deepr:'С деепричастием НЕ пишется так же, как с глаголом.'
};
const norm=s=>s.toLowerCase().replace(/ё/g,'е');
const normal=new Map(),iskl=new Map(),nedo=new Map();
const deeps=new Set(['прочитав','думая','глядя','зная','читая','слушая','заметив','увидев']);
const forms=a=>a.flatMap(s=>s.split(' ')).filter(Boolean);
for(const s of forms(OBYCHNYE))normal.set(norm(s),s);
for(const s of forms(ISKL))iskl.set(norm(s.slice(2)),s);
for(const row of NEDO)for(const s of row.forms.split(' '))nedo.set(norm(s.slice(2)),{s,row});
export const SLOVAR=Object.freeze([...new Set([...normal.values(),...iskl.values(),...Array.from(nedo.values(),x=>x.s)])]);
export function razbor(v){
 const s=String(v??'').trim().replace(/\s+/g,' ').toLowerCase();
 if(!s||s==='не')return {ok:false,soobshchenie:'Введите глагол с НЕ, например: не читал.'};
 if(s.length>60||!/^не ?[а-яё]+$/.test(s))return {ok:false,soobshchenie:'Введите один глагол с НЕ, слитно или раздельно.'};
 const osnova=s.slice(2).trim(),key=norm(osnova);
 if(iskl.has(key))return {ok:true,tip:'iskl',otvet:iskl.get(key),pravilo:PRAVILA.iskl,varianty:[]};
 if(nedo.has(key)){
  const {s:slit,row}=nedo.get(key),separate='не '+slit.slice(2);
  if(!row.razd)return {ok:true,tip:'nedo',otvet:slit,pravilo:PRAVILA.nedo,varianty:[]};
  return {ok:true,tip:'nedo',otvet:slit+' / '+separate,pravilo:'Смотрите на смысл: возможны два написания.',varianty:[{otvet:slit,pravilo:PRAVILA.nedo,primer:row.slit},{otvet:separate,pravilo:PRAVILA.nedodel,primer:row.razd}]};
 }
 if(key==='спеша')return {ok:true,tip:'deepr',otvet:'не спеша',pravilo:'Пишется раздельно: не спеша.',varianty:[]};
 if(deeps.has(key))return {ok:true,tip:'deepr',otvet:'не '+osnova,pravilo:PRAVILA.deepr,varianty:[]};
 if(PRIMERY.some(([a,,tip])=>tip==='nedodel'&&norm(a.slice(3))===key))return {ok:true,tip:'nedodel',otvet:'не '+normal.get(key),pravilo:PRAVILA.nedodel,varianty:[]};
 if(normal.has(key))return {ok:true,tip:'obychn',otvet:'не '+normal.get(key),pravilo:PRAVILA.obychn,varianty:[]};
 return {ok:true,tip:'unknown',otvet:'не '+osnova,pravilo:'Скорее всего, раздельно. Проверьте по словарю: не относится ли слово к исключениям и нет ли приставки НЕДО-.',varianty:[]};
}
// Упражнения с контекстом: ответ известен заранее, не выводится из пробела во вводе.
export const UPR=PRIMERY.map(([otvet,predlozhenie,tip],i)=>{
 const osnov=otvet.replace(/^не ?/,'');
 const slit='не'+osnov,razd='не '+osnov;
 const wrong=otvet===slit?razd:slit;
 const text=predlozhenie.replace('@',otvet),skob=predlozhenie.replace('@','(не)'+osnov);
 const vid=i%5===4&&(tip==='nedo'||tip==='nedodel')?'nedo':['slit','oshibka','sluchay','propusk','slit'][i%5];
 let vopros,pole,options;
 if(vid==='oshibka'){pole=predlozhenie.replace('@',wrong);vopros='Как исправить ошибку?';options=[otvet,wrong];}
 else if(vid==='sluchay'){pole=text;vopros='Почему так пишется?';options=['obychn','iskl','nedo','nedodel','deepr'];}
 else if(vid==='propusk'){pole=predlozhenie.replace('@','___'+osnov);vopros='Вставьте НЕ.';options=[slit,razd];}
 else {pole=skob;vopros=vid==='nedo'?'НЕДО- или НЕ ДО-?':'Слитно или раздельно?';options=[slit,razd];}
 const verno=vid==='sluchay'?tip:otvet;
 return {id:i,tip,vid,pole,vopros,otvet,text,skob,options:options.map(k=>({k,t:vid==='sluchay'?({obychn:'Обычный глагол, без особого значения ДО- или НЕДО-',iskl:'Без НЕ не употребляется',nedo:'НЕДО-: меньше, чем нужно',nedodel:'НЕ ДО-: действие не закончено',deepr:'Деепричастие обычного глагола'})[k]:k,verno:k===verno,h:PRAVILA[tip]}))};
});
export function voprosy(k=15,random=Math.random){
 const a=UPR.slice();
 for(let j=a.length-1;j>0;j--){const i=Math.floor(random()*(j+1));[a[i],a[j]]=[a[j],a[i]];}
 return a.slice(0,k).map(q=>{
  const v=q.options.slice();
  for(let j=v.length-1;j>0;j--){const i=Math.floor(random()*(j+1));[v[i],v[j]]=[v[j],v[i]];}
  return {...q,options:v};
 });
}
export const shag=({q,k})=>k?null:{pole:q.pole,vopros:q.vopros,v:q.options};
