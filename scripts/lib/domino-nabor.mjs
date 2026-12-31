import {tiles,razlozhit,umnozhenie,slozhenie} from '../../site/js/engine/domino.js';
import {listChasti,kostiChasti} from '../../site/js/engine/domino-risunok.js';
import {abzac,levo,liniya,listy,OTV,pole,T,zagolovok} from './chasti-lista.mjs';
import {nabor,dva} from './shkola-listy.mjs';

const heading=(name,subtitle)=>zagolovok(name,subtitle).map(q=>q.size===4?{...q,size:4.3}:q);
const card=(deck,w,title,subtitle)=> {
  const pages=razlozhit(deck,w);
  return pages.map((page,i)=>()=> {
    const out=listChasti(page,i+1,pages.length,title);
    // Инструкция зависит от набора. Две строки помещаются отдельно от рисунков.
    out[1]={...out[1],t:subtitle};
    return out;
  });
};
function ordered(t){
  const first=t.find(x=>x[0].key==='start'),out=[first];
  while(out[out.length-1][1].key!=='end'){
    const next=t.find(x=>x[0].key===out[out.length-1][1].key);
    if(!next||out.includes(next))throw Error('Цепочка не собирается');
    out.push(next);
  }
  if(out.length!==t.length)throw Error('Не все кости использованы');
  return out;
}
const chainText='Вырежи кости. Найди «Старт». Соедини пример с ответом.';
const mult=Array.from({length:8},(_,i)=>umnozhenie(i+2));
const add=slozhenie();
const multKeys=()=>{
 const out=heading('Умножение: ответы','Порядок костей от старта до финиша');
 mult.forEach((t,i)=>{
  const y=38+i*30;
  const chain=ordered(t);
  out.push(levo('Таблица на '+(i+2),14,y,5.4,{zhirno:true,c:OTV}));
  out.push(levo('Примеры:',14,y+8,4.5));
  out.push(T(chain.filter(x=>x[1].key!=='end').map(x=>x[1].value).join('; '),115,y+8,4.4));
  out.push(levo('Ответы:',14,y+16,4.5));
  out.push(T(chain.filter(x=>x[0].key!=='start').map(x=>x[0].value).join('; '),115,y+16,5,{c:OTV}));
  if(i<7)out.push(liniya(12,y+22,198,y+22,0.25,'#aaa'));
 });
 out.push(levo('На каждой цепочке: «Старт», восемь произведений, «Финиш».',12,280,4.3));
 return out;
};
const addKeys=()=>{
 const out=listChasti(razlozhit(ordered(add),80)[0],1,1,'Сложение: ответы');
 out[1]={...out[1],t:'Порядок костей: читай слева направо, затем переходи ниже.'};
 return out;
};
const ref=()=>{
 const out=heading('Домино: памятка','Числа, правила «Козла» и счёт');
 const specs=[
  [36,'1. Набор','От 0 до 6 точек. Всего 28 костей. Дублей 7.'],
  [76,'2. Начало','Возьми 7 костей. Остальные оставь на базаре рубашкой вверх.'],
  [122,'3. Ход','Приставь к одному из концов кость с таким же числом.'],
  [178,'4. Нет хода','Бери кости с базара по одной. Если базар пуст, пропусти ход.'],
  [215,'5. Конец раздачи','Выигрывает тот, кто выложил все кости. Если получилась рыба, сравни штрафы. При равном штрафе – ничья.'],
  [254,'6. Штраф','Обычные кости – сумма точек. 0–0 стоит 25, 6–6 стоит 50. Кто набрал 101 или больше, проиграл матч.']
 ];
 specs.forEach(([y,title,t])=>{
  out.push(levo(title,12,y,5.8,{zhirno:true,c:OTV}),...abzac(t,12,y+9,180,4.7).chasti);
 });
 const one=tiles('points',6);
 const get=(a,b)=>one.find(t=>t[0].value===a&&t[1].value===b);
 out.push(...kostiChasti({tile:get(2,4),x:140,y:48,w:44,h:22}));
 // Показываем наглядно два совпадающих конца цепочки.
 const first=get(1,4),second=get(4,6);
 out.push(...kostiChasti({tile:first,x:32,y:140,w:60,h:30}),...kostiChasti({tile:second,x:92,y:140,w:60,h:30}));
 return out;
};
const tasks=[
 ['Сколько всего половинок у десяти костей?','20 половинок. 10 · 2 = 20.'],
 ['Сколько костей с числом 3 в наборе 0–6?','7 костей: 0–3, 1–3, 2–3, 3–3, 3–4, 3–5, 3–6.'],
 ['Петя положил 6–2, к концу 2 приставил 2–0. Какие два числа на концах всей цепочки?','6 и 0.'],
 ['На концах цепочки 1 и 4. У тебя кости 2–3, 0–4, 1–5. Назови обе подходящие кости.','0–4, 1–5.'],
 ['Взяли из полного набора 9 костей. Сколько осталось?','28 − 9 = 19 костей.'],
 ['Посчитай штраф за 0–0 и 3–4 по правилам памятки.','25 + 7 = 32 очка.'],
 ['Коля набрал 89 штрафных очков. За раздачу он получил ещё 15. Проиграл ли он матч?','89 + 15 = 104. Да, набрал больше 101.']
];
function taskPage(o){
 const out=heading(o?'Домино: решения задач':'Домино: задачи','Запиши ответы. Где нужно, покажи вычисления.');
 tasks.forEach(([q,a],i)=>{
  const y=38+35*i;
  const block=abzac((i+1)+'. '+q,12,y,180,4.7);out.push(...block.chasti);
  if(o)out.push(...abzac(a,18,block.niz+2,174,4.6,{c:OTV,zhirno:true}).chasti);
  else out.push(liniya(18,block.niz+4,192,block.niz+4,0.25,'#888'));
 });
 out.push(levo(o?'Сверь свои ответы и проверь вычисления.':'Проверь, что ответил на все семь вопросов.',12,280,4.3));
 return out;
}

export const NABORY={domino:nabor('domino',[
 {id:'klassicheskoe',n:'Классическое домино 0–6 для печати',alt:'28 костей с точками от нуля до шести, линии для резки',t:'28 костей с точками',listy:listy(...card(tiles('points',6),44,'Классическое домино','Вырежи кости по внешним линиям. Середину не разрезай.'))},
 {id:'malyshi',n:'Крупное домино 0–3 с фигурами и цветами',alt:'десять крупных цветных костей с четырьмя фигурами',t:'Цветные фигуры для малышей',listy:listy(...card(tiles('kids',3),80,'Домино для малышей','Попроси взрослого вырезать кости. Соединяй одинаковые фигуры.'))},
 {id:'cifry',n:'Домино с цифрами и точками',alt:'цифры от нуля до шести и соответствующие количества точек',t:'Цифры и точки',listy:listy(...card(tiles('mixed',6),44,'Цифры и точки','Вырежи кости. Соедини половинки с равными значениями.'))},
 {id:'slozhenie',n:'Математическое домино на сложение до 10',alt:'цепочка из десяти костей с суммами до десяти и ответами',t:'Сложение до 10 с ответами',listy:listy(...card(add,80,'Домино: сложение',chainText),addKeys)},
 {id:'umnozhenie',n:'Математическое домино: таблица умножения 2–9',alt:'восемь наборов из девяти костей и ключи к цепочкам',t:'8 цепочек на умножение и ответы',listy:listy(...mult.flatMap((t,i)=>card(t,80,'Домино: умножение на '+(i+2),chainText)),multKeys)},
 {id:'pravila',n:'Памятка по правилам домино «Козёл»',alt:'правила хода с рисунками костей, базар и штрафные очки',t:'Памятка с правилами',listy:listy(ref)},
 {id:'zadachi',n:'Задачи с костями домино и ответы',alt:'семь задач на счёт, ход и штраф с отдельным листом решений',t:'Семь задач с ответами',listy:dva(taskPage)}
],[0,1,4,'#2a5db0'],['Домино','классическое и математическое','<rect x="18" y="25" width="84" height="42" rx="2" fill="#fff" stroke="#222" stroke-width="1.6"/><path d="M60 25V67" stroke="#222" stroke-width="1.6"/><circle cx="32" cy="39" r="4" fill="#222"/><circle cx="46" cy="53" r="4" fill="#222"/><circle cx="74" cy="39" r="4" fill="#222"/><circle cx="88" cy="53" r="4" fill="#222"/><circle cx="81" cy="46" r="4" fill="#222"/>'])};
