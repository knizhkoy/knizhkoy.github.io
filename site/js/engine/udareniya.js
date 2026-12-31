import {SLOVA,OSHIBKI,VARIANTY} from './udareniya-slova.js';
export {SLOVA,OSHIBKI,VARIANTY};
export const GROUPS=[['s','Существительные'],['a','Прилагательные'],['v','Глаголы'],['p','Причастия'],['d','Деепричастия'],['n','Наречия']];
const V='аеёиоуыэюя',UP=V.toUpperCase(),isV=c=>V.includes(c.toLowerCase());
export const normal=s=>String(s??'').normalize('NFC').toLowerCase().replace(/[\u0300\u0301]/g,'').replace(/ё/g,'е').trim();
export const plain=s=>s.toLowerCase();
export const vowels=s=>[...s].flatMap((c,i)=>isV(c)?[i]:[]);
export const stress=s=>[...s].findIndex(c=>UP.includes(c));
const D=new Map();
for(const q of SLOVA){const k=normal(q.word);if(!D.has(k))D.set(k,[]);D.get(k).push(q);}
export function najti(v){
 const s=normal(v);
 if(!s)return {ok:false,oshibka:'Введите одно слово, например звонит.'};
 if(s.length>70||!/^([а-я]+)(-[а-я]+)*$/.test(s))return {ok:false,oshibka:'Введите одно русское слово без знаков препинания.'};
 const list=D.get(s);
 if(list)return {ok:true,slova:list};
 const variants=[...D.keys()].filter(w=>w.startsWith(s)).slice(0,8);
 return {ok:false,oshibka:'Такого слова пока нет в словаре.',variants:variants.map(w=>D.get(w)[0].word.toLowerCase())};
}
export function udarnyySlog(w){return vowels(w).indexOf(stress(w))+1;}
const nLast=(w)=>vowels(w).length;
const pastEnd=w=>/лА(?:сь)?$/.test(w);
const infEnding=w=>/ть(?:ся)?$/.test(w.toLowerCase());
const FIXED=['договОр','договОры','алфавИт','каталОг','квартАл','бухгАлтер','бухгАлтеров','аэропОрт','аэропОрты','кОнус','кОнусов','лЕктор','лЕкторов','срЕдство','срЕдства'];
export function poyasnenie(q){
 const w=q.word,sy=udarnyySlog(w),end=nLast(w);
 const prefix='Ударение на '+(sy===1?'первом':sy===end?'последнем':sy===2?'втором':sy===3?'третьем':sy===4?'четвёртом':sy+'-м')+' слоге.';
 const v=VARIANTY[normal(w)];
 if(normal(w)==='кулинария')return 'В нормативном словаре 2025 года – кулинарИя. Грамота.ру допускает старшую норму кулинАрия.';
 if(v)return prefix+' Словарь допускает оба ударения: '+v.join(' и ')+'.'+(q.source==='F'?' В списке ФИПИ 2026 указано '+w+'.':'');
 if(w.includes('Ё'))return 'Буква ё здесь ударная. '+prefix;
 if(q.group==='v'&&pastEnd(w))return prefix+' В этой форме женского рода прошедшего времени ударение перешло на -ла.';
 if(q.group==='v'&&['клАла','послАла','крАлась'].includes(w))return prefix+' Это исключение из подсказки о женской форме на -ла.';
 if(q.group==='v'&&infEnding(w)&&/[Ии]ть(?:ся)?$/.test(w)&&w.includes('И'))return prefix+' В этой форме ударная гласная и в конце основы.';
 if(q.group==='p'&&/тА$|нА$/.test(w))return prefix+' Это краткая форма причастия женского рода.';
 if(q.group==='a'&&['вернА','ловкА','прозорлИва'].includes(w))return prefix+' Запомните ударение в краткой форме женского рода.';
 if(w==='красИвее'||w==='красИвейший')return prefix+' Сравните: красИвый, красИвее, красИвейший.';
 if(FIXED.includes(w))return prefix+' Запомните ударение этой формы.';
 if(w.endsWith('провОд'))return prefix+' В словах водопровОд, газопровОд, нефтепровОд ударение падает на -вОд.';
 return prefix+' Это словарное ударение. Запомните слово в сочетании.';
}
const H=new Set(OSHIBKI.map(x=>normal(x[0])));
export const REZHIMY=[['all','Все слова'],['ege','По списку ФИПИ 2026'],['hard','60 трудных слов'],...GROUPS];
// Слова с двумя равноправными ударениями не задаём как вопросы с одним ответом.
export const BANK=SLOVA.filter(q=>!VARIANTY[normal(q.word)]&&vowels(q.word).length>1);
const mix=(a,r)=>{let x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
export function vzyat(mode='all',n=10,r=Math.random){
 const all=BANK.filter(q=>mode==='all'||mode==='ege'&&q.source==='F'||mode==='hard'&&H.has(normal(q.word))||q.group===mode);
 return mix(all,r).slice(0,Math.min(n,all.length));
}
export function verno(q,i){return Number(i)===stress(q.word);}
export const bezOtmeta=w=>plain(w).replace(/ё/g,'е');
export const context=q=>q.phrase.replace(q.word,'…');
export const variants=q=>vowels(q.word).map(i=>({t:bezOtmeta(q.word).slice(0,i)+bezOtmeta(q.word)[i].toUpperCase()+bezOtmeta(q.word).slice(i+1),verno:verno(q,i),h:poyasnenie(q)}));
export function bezDubley(a){return a.filter((x,i)=>a.findIndex(y=>normal(y.word)===normal(x.word))===i);}

const hardList=OSHIBKI.map(([w])=>SLOVA.find(q=>q.word===w));
const oneEach=bezDubley([...hardList,...BANK.filter(q=>!['отзыв','кружева'].includes(normal(q.word)))]);
export const PLAN=oneEach.slice(0,300);
const extras=oneEach.filter(q=>!hardList.some(x=>normal(x.word)===normal(q.word)));
export const PRACTICE=[hardList.slice(0,30),hardList.slice(30,60),extras.filter(q=>q.group!=='s').slice(0,30)];
