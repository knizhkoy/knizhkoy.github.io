import {SLOVA,OKONCHANIYA,TSYA} from './spryazhenie-slova.js';
export {SLOVA,OKONCHANIYA,TSYA};
export const PRONOUNS=['я','ты','он, она, оно','мы','вы','они'];
export const PAST=['он','она','оно','они'];
export const ENDS={'1':['у / ю','ешь / ёшь','ет / ёт','ем / ём','ете / ёте','ут / ют'],'2':['у / ю','ишь','ит','им','ите','ат / ят']};
export const EXCEPTIONS=['гнать','держать','дышать','слышать','смотреть','видеть','ненавидеть','обидеть','терпеть','вертеть','зависеть'];
export const strip=s=>String(s).replace(/[́'’]/g,'').toLowerCase();
export const norm=s=>strip(s).replace(/ё/g,'е').trim().replace(/\s+/g,' ');
export const label=c=>({'1':'I спряжение','2':'II спряжение','mixed':'разноспрягаемый','special':'особое спряжение','variant':'II спряжение (вариантные формы)','impersonal':'безличный глагол'})[c]||'не определено';
const endingRegex=[/[ую]$/,/([еёи]шь)$/,/([еёи]т)$/,/([еёи]м)$/,/([еёи]те)$/,/([уюая]т)$/];
function takeTail(s,n){const a=s.match(/.[́]?/gu)||[];return [a.slice(0,a.length-n).join(''),a.slice(-n).join('')];}
export function splitForm(form,i,entry,past=false){
 if(!form)return {stem:'',ending:'',post:'',missing:true};
 let word=form, suffix='', post='';
 if(/с[яь]$/.test(word)){post=word.slice(-2);word=word.slice(0,-2);}
 const p=strip(word);
 if(past){if(i===0)return {stem:word,ending:'',post,zero:true};suffix=p.slice(-1);}
 else {
  const m=p.match(endingRegex[i]);suffix=m?m[0]:'';
  if(entry&&entry.family==='дать'&&i<3){suffix=['м','шь','ст'][i];}
  if(entry&&entry.family==='есть'&&i<3){suffix=['м','шь','ст'][i];}
 }
 if(!suffix)return {stem:word,ending:'',post,unparsed:true};
 const [stem,ending]=takeTail(word,suffix.length);
 return {stem,ending,post};
}
const auxiliaries=['бу́ду','бу́дешь','бу́дет','бу́дем','бу́дете','бу́дут'];
export function paradigms(e){
 const items=(forms,past=false)=>forms.map((f,i)=>({person:(past?PAST:PRONOUNS)[i],variants:f?f.split('/').map(v=>splitForm(v,i,e,past)):[],form:f||''}));
 const main={title:e.lemma==='быть'?'Будущее время':e.aspect==='св'?'Будущее простое время':'Настоящее время',rows:items(e.forms)};
 const groups=[main];
 if(e.aspect==='нсв'&&e.lemma!=='быть'&&e.conj!=='impersonal')groups.push({title:'Будущее составное время',rows:auxiliaries.map((a,i)=>({person:PRONOUNS[i],form:a+' '+e.stress,variants:[{...splitForm(a,i,null),after:' '+e.stress}]}))});
 groups.push({title:'Прошедшее время',rows:items(e.past,true)});
 return groups;
}
const index=new Map(),byLemma=new Map();
function add(s,e,slot){if(!s)return;const k=norm(s);if(!index.has(k))index.set(k,[]);index.get(k).push({e,slot,form:s});}
for(const e of SLOVA){
 if(!byLemma.has(norm(e.lemma)))byLemma.set(norm(e.lemma),e);add(e.stress,e,'inf');
 e.forms.forEach((f,i)=>f.split('/').forEach(v=>add(v,e,i)));
 e.past.forEach((f,i)=>f.split('/').forEach(v=>add(v,e,'past'+i)));
 if(e.lemma==='быть'){add('есть',e,'present');add('суть',e,'present');}
 if(e.aspect==='нсв'&&e.lemma!=='быть'&&e.conj!=='impersonal')auxiliaries.forEach((a,i)=>add(a+' '+e.stress,e,'future'+i));
}
export function byInfinitive(s){return byLemma.get(norm(s));}
export function alternations(e){
 const stems=e.forms.flatMap((f,i)=>f?f.split('/').map(v=>splitForm(v,i,e).stem):[]).map(strip);
 return Array.from(new Set(stems));
}
export function ruleGuess(s){
 const n=norm(s).replace(/с[яь]$/,'');
 if(!/(ть|ти|чь)$/.test(n))return null;
 if(n==='брить'||n==='стелить')return '1';
 if(EXCEPTIONS.includes(n)||/ить$/.test(n))return '2';
 return '1';
}
function stressed(e,slot){
 const order=(typeof slot==='number'&&slot>0?[slot]:[]).concat([1,2,5,3,4]);
 for(const i of order){for(const f of e.forms[i].split('/')){const z=splitForm(f,i,e);if(/[́ё]/.test(z.ending))return {f,z};}}
 return null;
}
export function explanation(e,slot){
 const a=['Начальная форма: '+e.stress+'.'];
 if(e.conj==='mixed'){a.push('У глагола окончания обоих спряжений. Сверьте его личные формы в таблице.');return a;}
 if(e.conj==='special'){a.push(e.lemma==='быть'?'У глагола особая система форм: в настоящем времени обычно нет выраженной связки, употребляется «есть»; будущее – буду, будешь и т. д.':'У глагола особые личные окончания. Обычный выбор I или II здесь не подходит.');return a;}
 if(e.conj==='impersonal'){a.push('Безличное употребление: не все личные формы существуют.');return a;}
 if(e.conj==='variant'){a.push('У глагола преобладают окончания II спряжения; у 3-го лица множественного числа есть нормативный вариант.');return a;}
 const check=stressed(e,slot);
 if(check){a.push('Личное окончание под ударением: '+check.f+' (−'+check.z.ending+'). Определяем по окончанию.');a.push('Это '+label(e.conj)+'.');return a;}
 const base=/^вы́/.test(e.stress)?byInfinitive(e.lemma==='выспаться'?'спать':e.lemma.slice(2)):null;
 if(base&&base.conj===e.conj&&stressed(base)){const c=stressed(base);a.push('Ударная приставка вы- перетянула ударение. Сравните однокоренной глагол '+base.stress+': '+c.f+'.');a.push('По окончанию – '+label(e.conj)+'.');return a;}
 a.push('Различительные личные окончания без ударения. Смотрим на инфинитив.');
 if(EXCEPTIONS.includes(e.family||e.lemma))a.push('Это исключение '+(e.family&&e.family!==e.lemma?'от глагола «'+e.family+'» ':'')+'– II спряжение.');
 else if(['брить','стелить'].includes(e.family||e.lemma))a.push('Это исключение – I спряжение.');
 else if(['зиждиться','зыбиться'].includes(e.lemma))a.push('Редкое словарное исключение на -ить: I спряжение.');
 else if(ruleGuess(e.lemma)===e.conj)a.push((e.conj==='2'?'Инфинитив оканчивается на -ить.':'Инфинитив не на -ить; это не одно из 11 исключений.')+' Значит, '+label(e.conj)+'.');
 else a.push('Одного инфинитива недостаточно (например, из-за приставки или особого типа). Проверенные личные формы показывают: '+label(e.conj)+'.');
 return a;
}
export function analyze(raw){
 const input=String(raw||'').trim();if(!input)return {kind:'empty',message:'Введите глагол.'};
 if(input.length>70||!/^[А-Яа-яЁё́'’\s]+$/.test(input))return {kind:'invalid',message:'Введите один глагол русскими буквами или составную форму будущего времени.'};
 const found=(index.get(norm(input))||[]).filter(x=>!/[ё]/i.test(input)||strip(x.form)===strip(input).replace(/\s+/g,' '));
 const unique=new Map();
 for(const x of found){const id=x.e.id;if(!unique.has(id))unique.set(id,{entry:x.e,matches:[]});unique.get(id).matches.push({slot:x.slot,form:x.form});}
 if(unique.size){const results=Array.from(unique.values()).sort((a,b)=>Number(b.matches.some(m=>m.slot==='inf'))-Number(a.matches.some(m=>m.slot==='inf'))).map(r=>({...r,steps:explanation(r.entry,r.matches[0].slot),tables:paradigms(r.entry),stems:alternations(r.entry)}));return {kind:'known',results};}
 const guess=ruleGuess(input);
 return {kind:'unknown',message:'Слова нет в нашем словаре. Формы не придуманы.',steps:guess?['Если это верный инфинитив и личные окончания безударные, обычное правило подсказывает '+label(guess)+'.','Ударные окончания, приставочные исключения и особые формы надо проверить в словаре.']:['По одной неизвестной личной форме нельзя надёжно определить инфинитив и спряжение. Проверьте ударение и словарь.']};
}
