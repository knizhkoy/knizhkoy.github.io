// -тся/-ться: словарь реальных пар, а не угадывание намерения по одному слову.
import {PARY,FORMY,PREDLOZHENIYA} from './tsya-slova.js';
export const PRAVILO_INF='Если в вопросе «что делать?» или «что сделать?» есть мягкий знак, в неопределённой форме глагола пишется -ться.';
export const PRAVILO_FIN='В вопросе «что делает?», «что делают?», «что сделает?» или «что сделают?» мягкого знака нет. В глаголе 3-го лица пишется -тся.';
const norm=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,' ').replace(/ё/g,'е');
const map=new Map(),qmap=new Map();
for(const [inf,fin,pl] of PARY){
 for(const [v,tip] of [[inf,'inf'],[fin,'fin'],[pl,'plural']])if(v)map.set(norm(v),{v,inf,fin,pl,tip});
}
for(const [inf,fin,pl] of FORMY)for(const [v,tip] of [[inf,'inf'],[fin,'fin'],[pl,'plural']])if(v)map.set(norm(v),{v,inf,fin,pl,tip});
for(const [s,q] of PREDLOZHENIYA){const a=s.match(/\[([^\]]+)\]/);if(a)qmap.set(norm(a[1]),q);}
export const SLOVAR=PARY;
export function razbor(input){
 const original=String(input??'').trim().toLowerCase().replace(/\s+/g,' '),s=norm(original),negative=s.startsWith('не '),word=negative?s.slice(3):s;
 if(!word)return {ok:false,soobshchenie:'Введите один глагол, например: учится.'};
 if(word.length>60||!/^([а-яё]+)$/.test(word))return {ok:false,soobshchenie:'Введите один глагол без лишних слов.'};
 const r=map.get(word);
 if(!r){
  if(!/т(?:ь)?ся$/.test(word))return {ok:false,soobshchenie:'Введите глагол на -тся или -ться; другие формы смотрите в словаре.'};
  return {ok:true,tip:'unknown',v:original,soobshchenie:'Слова нет в словаре. Задайте вопрос к нему в предложении.',varianty:['Что делать? / что сделать?','Что делает? / что делают? / что сделает?']};
 }
 const prefix=negative?'не ':'',inf=r.tip==='inf',ch=r.inf.endsWith('чься');
 const q=qmap.get(word)??(inf?'Что делать? / что сделать?':r.tip==='plural'?'Что делают? / что сделают?':'Что делает? / что сделает?');
 return {ok:true,...r,v:prefix+r.v,inf:prefix+r.inf,fin:prefix+r.fin,pl:r.pl?prefix+r.pl:undefined,question:q,pravilo:inf&&ch?'Неопределённая форма на -чься: мягкий знак после ч сохраняется.':inf?PRAVILO_INF:['спится','хочется','нездоровится','смеркается','работается','дышится','сидится','верится'].includes(r.v)?'Это безличная форма, совпадающая с 3-м лицом единственного числа. Пишется -тся.':PRAVILO_FIN};
}
export function neznakomoe(s,inf){
 const input=String(s??'').trim().toLowerCase().replace(/\s+/g,' ');if(!/^(?:не )?[а-яё]+т(?:ь)?ся$/.test(input))return {ok:false,soobshchenie:'Введите глагол на -тся или -ться.'};
 return {ok:true,v:input.replace(/т(?:ь)?ся$/,inf?'ться':'тся'),pravilo:inf?PRAVILO_INF:PRAVILO_FIN,soobshchenie:'Проверьте сам глагол в словаре.'};
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const types=['forma','vopros','oshibka'];
export function zadacha(row,i){
 const [s,q,tip]=row,m=s.match(/\[([^\]]+)\]/);if(!m)throw Error('Нет выделенного глагола');
 const word=m[1],inf=word.endsWith('ться'),stem=word.replace(/т(?:ь)?ся$/,'');
 if(!/т(?:ь)?ся$/.test(word))throw Error('Неподходящий глагол: '+word);
 const correct=word,wrong=stem+(inf?'тся':'ться'),pron=q.toLowerCase().startsWith('что');
 if(!pron)throw Error('Нет вопроса: '+q);
 const full=s.replace('['+word+']',word),gap=s.replace('['+word+']',stem+'т…ся');
 const why=q+' '+(tip==='bezlich'?'Безличная форма, как в 3-м лице. ':'')+(inf?'В вопросе есть ь – пишем -ться.':'В вопросе нет ь – пишем -тся.');
 const vid=types[i%3];let pole,vopros,options,answer;
 if(vid==='vopros'){pole=s;vopros='Какой вопрос задаём к выделенному глаголу?';answer=q;options=[q,inf?'Что делает?':'Что делать?'];}
 else if(vid==='oshibka'){pole=s.replace('['+word+']','['+wrong+']');vopros='Как исправить ошибку?';answer=correct;options=[correct,wrong];}
 else{pole=gap;vopros='Выберите верную форму.';answer=correct;options=[stem+'тся',stem+'ться'];}
 return {id:i,tip,vid,word,correct,wrong,full,gap,question:q,why,pole,vopros,answer,options};
}
export const UPR=PREDLOZHENIYA.map(zadacha);
export const PRIMERY=UPR.filter(q=>q.tip==='bezlich'||q.tip==='daleko').slice(0,9).concat(UPR.slice(0,9));
export function voprosy(k=15,random=Math.random){
 const a=UPR.slice();for(let j=a.length-1;j>0;j--){const i=Math.floor(random()*(j+1));[a[i],a[j]]=[a[j],a[i]];}
 return a.slice(0,k).map(q=>{const ops=q.options.slice();for(let j=ops.length-1;j>0;j--){const i=Math.floor(random()*(j+1));[ops[i],ops[j]]=[ops[j],ops[i]];}return {...q,ops};});
}
export function shag({q,k}){return k?null:{pole:'<p class="mr-fraza">'+esc(q.pole).replace(/\[([^\]]+)\]/g,'<b>$1</b>')+'</p>',vopros:q.vopros,v:(q.ops??q.options).map(t=>({t:esc(t),verno:t===q.answer,h:q.why}))};}
