import {T,levo,liniya,pole,abzac,listy,OTV} from './chasti-lista.mjs';
import {nabor,dva} from './shkola-listy.mjs';
import {text} from './listy.mjs';
import {answers} from '../../site/js/engine/slova.js';
export const LEVELS=[
 ['карандаш','снеговик','пластилин','аквариум','снегопад','подсолнух'],
 ['календарь','картотека','библиотека','фотография','лаборатория','микроскоп'],
 ['конструктор','архитектура','энциклопедия','краеведение','предложение','наблюдатель']
];
const head=(t,s)=>[T(t,105,20,7.4),T(s,105,30,4.6,{c:'#444'})];
const zad=level=>o=>{const klass=['2–3','4–5','6–7'][level],out=head('Слова из слова: '+klass+' класс'+(o?' – ответы':''),o?'Все ответы по игровому словарю':'Составь слова из букв каждого слова');
 LEVELS[level].forEach((w,i)=>{const y=43+i*39;out.push(levo((i+1)+'. '+w.toUpperCase(),14,y,5.5,{zhirno:true,c:o?OTV:'#222'}));
 if(o)out.push(...abzac(answers(w).join(', '),14,y+8,172,4.5,{c:OTV,shag:5.5}).chasti);
 else{out.push(...[11,20,29].map(d=>liniya(14,y+d,196,y+d,.3,'#888')));}});
 out.push(T(o?'Другие существительные можно проверить по словарю.':'Е и Ё – одна буква. Не повторяй уже найденные слова.',105,280,4.5));return out;};
const balda=()=>{const p=head('Балда: поле 5 × 5','Добавь букву и составь слово по соседним клеткам');const x=25,y=46,w=32;
 for(let i=0;i<6;i++){p.push(liniya(x+i*w,y,x+i*w,y+5*w,.5));p.push(liniya(x,y+i*w,x+5*w,y+i*w,.5));}
 Array.from('ШКОЛА').forEach((c,i)=>p.push(T(c,x+i*w+w/2,y+2*w+w/2+4,11)));
 p.push(T('Найденные слова',105,221,5.4));for(const yy of [235,247,259,271]){p.push(liniya(14,yy,101,yy,.3,'#888'),liniya(109,yy,196,yy,.3,'#888'));}p.push(T('Сложи очки за найденные слова.',105,281,4.5));return p;};
const blank=()=>{const p=head('Слова из слова: игра классом','Запиши исходное слово и найденные слова');
 p.push(levo('Исходное слово:',14,44,5.2),liniya(73,46,196,46));
 p.push(levo('Игрок или команда:',14,57,5.2),liniya(83,59,196,59));
 for(let i=0;i<8;i++)for(let j=0;j<3;j++){const x=14+j*61,y=76+i*24;p.push(levo(i*3+j+1+'.',x,y,4.6),liniya(x+8,y+3,x+54,y+3,.3,'#888'));}
 p.push(levo('Слов:',14,275,5),liniya(40,277,88,277),levo('Очков:',104,275,5),liniya(132,277,196,277));return p;};
export const PARTS=[...LEVELS.flatMap((_,i)=>[zad(i)(false),zad(i)(true)]),balda(),blank()];
export const LISTY=[
{id:'2-3',n:'Слова из слова для 2–3 класса с ответами',alt:'Шесть простых исходных слов и полный список ответов',t:'2–3 класс, 2 листа',listy:dva(zad(0))},
{id:'4-5',n:'Слова из слова для 4–5 класса с ответами',alt:'Шесть слов среднего уровня и полный список ответов',t:'4–5 класс, 2 листа',listy:dva(zad(1))},
{id:'6-7',n:'Слова из слова для 6–7 класса с ответами',alt:'Шесть длинных слов и полный список ответов',t:'6–7 класс, 2 листа',listy:dva(zad(2))},
{id:'balda',n:'Поле для игры балда 5 на 5',alt:'Клетки 5 на 5 с исходным словом школа',t:'Балда 5 × 5',listy:listy(balda)},
{id:'klass',n:'Бланк игры слова из слова для класса',alt:'Двадцать четыре места для слов и поля очков',t:'Бланк классом',listy:listy(blank)}];
export const NABORY={slova:nabor('slova-iz-slova',LISTY,[0,2,3,'#b30062'],['Слова из слова','игра и листы',text('КОТ',60,40,11)])};
