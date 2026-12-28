import { tvoritelnyy, levye, slova, isklyucheniya, predlogi, narechiya, mestoimeniya } from './prichoborot-slova.js';

const lower = s => s.toLowerCase().replace(/ё/g, 'е');
const endings = /(ыми|ими|ого|его|ому|ему|ую|юю|ая|яя|ое|ее|ые|ие|ый|ий|ой|ей|ым|им|ом|ем|ых|их|ою|ею)$/;
export function forma(word) {
  if (tvoritelnyy.has(lower(word))) return null;
  const base = lower(word).replace(/ся$/, '');
  const end = base.match(endings)?.[0];
  if (!end) return null;
  const stem = base.slice(0,-end.length);
  if (isklyucheniya.has(stem) || stem.length < 3) return null;
  const suffix = stem.match(/(ущ|ющ|ащ|ящ|вш|ш|ем|ом|им|нн|т)$/)?.[0];
  if (suffix === 'ом' && !/(ведом|несом|влеком|движом|иском)$/.test(stem)) return null;
  if (!suffix || stem === suffix) return null;
  return { end, suffix, active: /[щш]$/.test(suffix) };
}

function parse(line) {
  const [tag, question, extra] = line.split('|');
  const head = tag.match(/\{(.+?)\}/)[1];
  const group = tag.match(/\[(.+?)\]/)[1];
  const sentence = tag.replace(/[\[\]{}]/g,'');
  const words = group.split(' ');
  const part = words.find(forma);
  if (!part) throw Error(group);
  const after = tag.indexOf('[') > tag.indexOf('{');
  const count = sentence.split(',').length - 1;
  const rule = extra === 'м' ? 'Оборот относится к личному местоимению «'+head+'». Такое определение обособляем и перед местоимением, и после него.'
    : extra ? 'Оборот перед существительным указывает на причину. '+extra
    : after ? 'Оборот стоит после существительного «'+head+'».'
    : 'Оборот стоит перед существительным «'+head+'» и просто описывает предмет.';
  const reason = rule+' '+['Запятые не нужны.',tag.startsWith('[') ? 'После оборота нужна запятая.' : 'Перед оборотом нужна запятая. В конце предложения ставим точку.','Оборот находится внутри предложения. Нужны две запятые.'][count];
  return {tag,head,group,sentence,part,question,count,reason,active:forma(part).active};
}
export const primery = slova.map(parse);
const norm = s => lower(s).replace(/[,!.?…]/g,' ').trim().replace(/\s+/g,' ');
const known = new Map(primery.map(q=>[norm(q.sentence),q]));
const token = /^[а-яё]/i;
const prep = s => predlogi.has(lower(s || ''));
const adverb = s => narechiya.has(lower(s || ''));
const link = s => /^(и|но|или|а|да|что|где|когда|как|чтобы|если|котор[а-яё]+)$/i.test(s);
const heads=new Set(primery.map(q=>lower(q.head)));
function verb(s) {
  if(heads.has(lower(s))) return false;
  return /(?:[аеёиоуыя]л[аои]?|[ую]т|[аиуеё]ет|[ия]т|ишь|ешь|ёшь|[еи]м|ете|ите|[еиё]т|[аеия]ть)(?:ся|сь)?$/i.test(s) &&
    !/^(лес|дом|свет|цвет|ответ|портрет|самолёт|билет|третий|рассвет|салют|зал|пенал|стол|соседям|детям|кот|змея|сад|школу|материал|мел|ветром|снегом|солнцем)$/i.test(s);
}
// Согласование по самым частым окончаниям. Косвенные падежи могут совпадать.
function matches(s,end) {
  if (!s || !token.test(s) || prep(s) || adverb(s) || link(s) || forma(s)) return false;
  const w = lower(s);
  if (tvoritelnyy.has(w) || /[ая]ми$/.test(w)) return false;
  if (mestoimeniya.has(w)) return true;
  if (verb(s) || (endings.test(w) && !heads.has(w) && !/[а-я]ой$/.test(w))) return false;
  if (/^(ая|яя)$/.test(end)) return /[аяь]$/.test(w);
  if (/^(ую|юю)$/.test(end)) return /[уюь]$/.test(w);
  if (/^(ее|ое)$/.test(end)) return /[оея]$/.test(w);
  if (/^(ые|ие)$/.test(end)) return /[ыияа]$/.test(w);
  if (/^(ий|ый)$/.test(end)) return /[бвгджзйклмнпрстфхцчшщь]$/.test(w);
  if (/^(его|ого)$/.test(end)) return /[ая]$/.test(w);
  return true;
}
function suggest(a,i,f) {
  let start=i, stop=i, head='', before=false;
  while (start>0 && (adverb(a[start-1]) || levye.has(lower(a[start-1])) || /^(не|ещё|еще)$/i.test(a[start-1]))) start--;
  const comma = a[start-1] === ',';
  const prev = a[start-(comma?2:1)];
  if (matches(prev,f.end) || (comma && prev && token.test(prev))) head=prev;
  const paired=comma && a.slice(i+1).some(w=>w===',');
  let governed=false;
  for(let j=i+1;j<a.length && token.test(a[j]);j++){
    const s=a[j];
    if(link(s) || forma(s)) break;
    if(prep(s)){ governed=true; stop=j; continue; }
    if(!paired && !governed && !adverb(s) && !tvoritelnyy.has(lower(s))){
      if(!head && matches(s,f.end)){head=s; before=true; break;}
      if(verb(s)) break;
    }
    if(!adverb(s) && (!endings.test(lower(s)) || heads.has(lower(s)) || tvoritelnyy.has(lower(s)))) governed=false;
    stop=j;
  }
  if(!head && a[stop+1]===',' && mestoimeniya.has(lower(a[stop+2]||''))){
    head=a[stop+2]; before=true;
  }
  while(stop>i && prep(a[stop])) stop--;
  return {part:a[i],group:a.slice(start,stop+1).join(' '),head,before,pronoun:mestoimeniya.has(lower(head))};
}
export function razbor(raw) {
  const s=String(raw??'').trim();
  if(s.length>600) return {hint:'Оставьте одно предложение длиной до 600 знаков.'};
  if(!/[а-яё]/i.test(s)) return {hint:'Введите предложение на русском языке, например «У реки росли ивы».'};
  const exact=known.get(norm(s));
  if(exact) return {exact};
  const a=s.match(/[а-яё]+(?:-[а-яё]+)*|[^\s]/gi);
  const found=[];
  a.forEach((w,i)=>{const f=forma(w); if(f) found.push(suggest(a,i,f));});
  return found.length ? {found} : {hint:'Похожих полных причастий не нашлось. Поиск может пропустить редкую форму. Проверьте, есть ли признак по действию. В сочетании «дверь закрыта» форма краткая.'};
}

export const zadaniya = primery.flatMap((q,i)=>{
  const plain=q.sentence.replace(/,/g,'');
  const a={q,pole:plain,ask:'Сколько запятых нужно поставить?'+(q.reason.includes('указывает на причину')?' Передай смысл причины.':q.count===0?' Оборот только описывает предмет.':''),choices:['Ни одной','Одну','Две'],index:q.count,why:q.reason};
  const withHead=q.tag.indexOf('{')<q.tag.indexOf('[')?q.head+' '+q.group:q.group+' '+q.head;
  const b=i%3===0
    ? {ask:'К какому слову относится оборот?',choices:[q.head,q.part,q.group.split(' ').filter(w=>w!==q.part).pop()],index:0,why:'От слова «'+q.head+'» задаём вопрос к признаку. Само это слово в оборот не входит.'}
    : i%3===1 ? {ask:'Где оборот целиком?',choices:[q.part,q.group,withHead],index:1,why:'Включи зависимые слова и оставь определяемое слово за границей оборота. '+q.part+' – '+q.question+'.'}
    : {ask:'Какое здесь причастие?',choices:['Действительное','Страдательное'],index:q.active?0:1,why:'«'+q.part+'» – '+(q.active?'действительное причастие. Предмет сам выполняет действие.':'страдательное причастие. Действие направлено на предмет.')};
  return [a,{q,pole:q.sentence,...b}];
});
export function peremeshat(arr) {
  const copy=arr.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
export function seriya(n=10) {
  return peremeshat(primery).slice(0,n).map(q=>peremeshat(zadaniya.filter(z=>z.q===q))[0]);
}
export function shag({q:z,k}){
  if(k) return null;
  return {pole:z.pole,vopros:z.ask,v:peremeshat(z.choices.map((t,i)=>({t,verno:i===z.index,h:z.why})))};
}
