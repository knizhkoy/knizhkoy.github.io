import { MESTA, REGIONY, POLYA, OBRAZCY } from './maloro-slova.js';
import { shirina } from './shirina.js';
export { MESTA, REGIONY, POLYA, OBRAZCY } from './maloro-slova.js';
const limits = Object.fromEntries(POLYA.map(([k,,m])=>[k,m]));
// Одна мысль в поле. Для рассказа убираем точки, которые могли бы создать лишнее предложение.
export function chisto(v, max=110) {
  const s=String(v??'').normalize('NFC').replace(/[\s\u00a0]+/g,' ').replace(/[—]/g,'–').replace(/[^а-яёА-ЯЁ0-9 ,:;«»()–%+\-]/g,' ').replace(/ +/g,' ').trim().replace(/^[ ,:;–-]+|[ ,:;–-]+$/g,'');
  if(s.length>max) throw new Error('Сократите текст поля до '+max+' знаков.');
  return s;
}
export function dannye(raw={}) {
  const r={kind:Object.prototype.hasOwnProperty.call(MESTA,raw.kind)?raw.kind:'gorod',klass:['1','2','3','4'].includes(String(raw.klass))?String(raw.klass):'1',region:REGIONY.includes(raw.region)&&raw.region!=='Другой регион'?raw.region:''};
  for(const [k,,m] of POLYA) r[k]=chisto(raw[k],m);
  return r;
}
const tochka=s=>s.trim().replace(/[.!?]+$/,'')+'.';
export function predlozheniya(raw) {
  const r=dannye(raw), [nom,prp,poss,,acc]=MESTA[r.kind], m=r.place?' '+r.place:'';
  const title=poss[0].toUpperCase()+poss.substring(1)+' '+nom;
  const love=r.love || 'за знакомые места';
  const f=r.favorite || 'места для прогулок';
  const water=r.water || 'интересные уголки природы';
  const fame=r.fame || 'своей историей';
  const advice=r.advice || 'любимый уголок природы';
  const prep=r.love && !/^за /i.test(love)?'за '+love:love;
  const rows=[
    [r.name?'Меня зовут '+r.name:'Хочу рассказать о своей малой родине',r.name?'Я '+r.name:'Я расскажу о месте, где живу'],
    ['Я живу в '+prp+m,title+(r.place?' называется '+r.place:' дорог мне')],
    ['Я учусь в '+r.klass+' классе','Мой класс – '+r.klass],
    [r.region?'Мой регион – '+r.region:'Я хочу лучше узнать свой край',r.region?'На карте я найду свой регион – '+r.region:'Мне интересно узнавать о своём крае'],
    [r.water?'Рядом есть '+water:'Я замечаю природу вокруг себя',r.water?'Мне нравится смотреть на природу рядом с домом: '+water:'На прогулке я замечаю растения и птиц'],
    [r.favorite?'Моё любимое место – '+f:'Мне нравятся '+f,r.favorite?'Мне нравится бывать в любимом месте: '+f:'Мне нравится находить места для прогулок'],
    [r.fame?'Наш край славится '+fame:'Я хочу узнать, чем славится наш край',r.fame?'Нам есть чем гордиться: наш край знаменит '+fame:'Мне хочется больше узнать об истории края'],
    [r.person?'Известный земляк – '+r.person:'Я хочу узнать об известных земляках',r.person?'В проекте я расскажу об известном земляке: '+r.person:'Об известных людях края я спрошу взрослых'],
    [r.advice?'Гостям я советую посмотреть '+advice:'Я посоветую гостям посмотреть красивые места',r.advice?'Я хочу показать гостям '+advice:'Гостям я покажу то, что хорошо знаю'],
    ['Я стараюсь беречь природу вокруг себя','Я не оставляю мусор после прогулок'],
    ['Моя малая родина дорога мне','Здесь у меня много дорогих воспоминаний'],
    ['Я люблю '+(r.kind==='selo'?'своё ':['derevnya','stanica'].includes(r.kind)?'свою ':'свой ')+acc+' '+prep,'Я ценю свой родной край '+prep]
  ];
  return rows.map(a=>a.map(tochka));
}
const index={5:[0,1,4,5,11],8:[0,1,3,4,5,6,8,11],12:[0,1,2,3,4,5,6,7,8,9,10,11]};
export function rasskaz(raw,len=8,variant={},edits={}) {
  const a=predlozheniya(raw);
  return (index[len]||index[8]).map(i=>{const own=edits[i]?chisto(edits[i],180):'';return {i,options:a[i],text:own?tochka(own):a[i][variant[i]===1?1:0]};});
}
export const RAZDELY=['Моя малая родина','Где я живу','Природа','Любимое место','Чем славится край','Люди родного края','Мой рисунок','Почему я люблю свой край'];
export const FORMATS={full:'Проект на 8 страницах',one:'Проект на одном листе',poster:'Плакат на двух листах'};
const ids=['cover','place','nature','favorite','fame','people','drawing','end'];
export function project(raw,format='full',overrides={}) {
  const a=predlozheniya(raw).map(x=>x[0]),r=dannye(raw);
  const cover=[a[0],a[2]];
  const sections=[
    cover,[a[1],a[3]],[a[4],a[9]],[a[5],a[8]],[a[6]],[a[7]],['Я нарисую место, которое мне дорого.'],[a[10],a[11]]
  ];
  const pages=ids.map((id,i)=>({id,title:RAZDELY[i],lines:sections[i],frame:i===6?'Нарисуй любимый уголок':'Наклей фото или нарисуй'}));
  if(format==='one') return [{id:'one',title:RAZDELY[0],lines:[cover.join(' '),a[1],a[4],a[5],a[6],a[7],a[8],a[11]],frame:'Наклей фото или нарисуй'}].map(p=>edit(p,overrides));
  if(format==='poster') return [
    {id:'poster1',title:'Моя малая родина',lines:[...cover,a[1],a[3],a[4]],frame:'Наклей фото или нарисуй'},
    {id:'poster2',title:'Почему я люблю свой край',lines:[a[5],a[6],a[7],a[8],a[11]],frame:'Наклей фото или нарисуй'}
  ].map(p=>edit(p,overrides));
  return pages.map(p=>edit(p,overrides));
}
function edit(p,o) {
  const q=o[p.id]||{};
  const title=q.title===undefined?p.title:chisto(q.title,60)||p.title;
  // Редактор абзаца: одна строка на мысль, свободное число строк в пределах 480 знаков.
  let lines=p.lines;
  if(q.body!==undefined) {
    if(String(q.body).length>480) throw new Error('Текст страницы должен быть не длиннее 480 знаков.');
    lines=String(q.body).split(/\r?\n/).map(s=>s.normalize('NFC').replace(/[—]/g,'–').replace(/[^а-яёА-ЯЁ0-9 ,:;«»()–%+.?!\-]/g,' ').replace(/ +/g,' ').trim()).filter(Boolean).map(s=>/[.!?]$/.test(s)?s:tochka(s));
    if(!lines.length) lines=['Здесь можно написать о своём крае.'];
  }
  return {...p,title,lines};
}
export function voprosy(raw) {
  const r=dannye(raw),a=predlozheniya(r).map(x=>x[0]),[nom,prp]=MESTA[r.kind];
  return [
   ['Где ты живёшь?',a[1]],['Что значит малая родина?','Это близкое мне место, где я живу или рос.'],
   ['Как называется твой регион?',r.region?r.region+'.':'Я уточню название на карте.'],
   ['Что есть рядом с домом?',a[4]],['Какое место тебе особенно дорого?',a[5]],['Почему тебе нравится этот край?',a[11]],
   ['Чем славится твой край?',a[6]],['Кто из земляков известен?',a[7]],['Что ты покажешь гостям?',a[8]],
   ['Что нарисуешь для проекта?','Любимый уголок родного края.'],['Как ты бережёшь природу?',a[9]],['Что нового ты хочешь узнать?','Историю знакомых мест.']
  ];
}
const T=(t,x,y,size,o={})=>({t,x,y,size,...o});
const path=(d,stroke='#555555',fill,lw=.45)=>({d,m:[0,0,1],stroke,lw,...(fill?{fill}:{})});
const rect=(x,y,w,h,fill)=>path(`M${x} ${y}h${w}v${h}h${-w}Z`,'#517b78',fill);
function wrap(t,w,size,bold=false) {
  const out=[]; let line='';
  for(const word of t.split(' ')) {
    if(shirina(word,size,bold)*1.08>w) throw new Error('Слишком длинное слово. Добавьте пробел.');
    const q=line?line+' '+word:word;
    if(shirina(q,size,bold)*1.08>w){out.push(line);line=word;}else line=q;
  }
  if(line)out.push(line);return out;
}
const wrapMozhno=(q,w,n)=>{try{return wrap(q,w,n);}catch{return Array(99);}};
export function layout(p,number,total,hasPhoto=false) {
  const out=[rect(12,12,186,266)];
  let y=22;
  for(const line of wrap(p.title,172,6,true)){out.push(T(line,105,y,6));y+=8;}
  out.push(path(`M18 ${y}H192`,'#517b78'));
  y+=9;
  // Короткий текст печатаем крупно, длинный – мельче, чтобы осталось место для фото.
  const predel=p.id==='one'?135:88,shag=n=>n*1.5;
  const size=[7,6.2,5.4,4.6].find(n=>y+p.lines.flatMap(q=>wrapMozhno(q,170,n)).length*shag(n)<=predel)??4.6;
  if(size>4.6)y+=size-4.6;
  for(const paragraph of p.lines) for(const line of wrap(paragraph,170,size)) {out.push(T(line,19,y,size,{sleva:true}));y+=shag(size);}
  let top=Math.max(p.id==='one'?142:112,y+5);
  // Пустые строчки, чтобы дописать своё.
  for(let q=y+3;q<=top-6;q+=11)out.push(path(`M19 ${q}H191`,'#b9c9c7',undefined,.25));
  if(top>208)throw new Error('Сократите текст страницы: он не помещается рядом с фото.');
  const frame={x:18,y:top,w:174,h:252-top};
  out.push(rect(frame.x,frame.y,frame.w,frame.h));
  if(!hasPhoto)out.push(T(p.frame,105,top+frame.h/2,4.5,{c:'#555555'}));
  out.push(T(`${number} из ${total}`,105,269,4.3));
  return {list:out,frame};
}
export function cropRect(w,h,targetW,targetH) {
  if(![w,h,targetW,targetH].every(n=>Number.isFinite(n)&&n>0))throw new Error('Неверный размер снимка.');
  const k=targetW/targetH; const sw=Math.min(w,h*k),sh=sw/k;
  return {x:(w-sw)/2,y:(h-sh)/2,w:sw,h:sh};
}
