import {calculate,str} from '../../site/js/engine/matr.js';
import {T,levo,liniya,pole,listy,abzac,zagolovok,OTV} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
import {znaki} from './indeksy.mjs';
const fmt=A=>A.map(r=>'['+r.map(x=>Array.isArray(x)?str(x):x===null?'·':String(x).replace('-','−')).join('  ')+']').join(' ');
const zad=(op,A,B=[],v='2')=>({op,A,B,v});
const names={add:'Сложи A + B',sub:'Вычти A − B',scale:'Умножь A на число',mul:'Найди A · B',transpose:'Транспонируй A',det:'Найди определитель A',inverse:'Найди обратную матрицу',rank:'Найди ранг A',power:'Найди степень A',gauss:'Реши систему методом Гаусса',cramer:'Реши систему методом Крамера',solveinv:'Реши систему через обратную'};
function make(title,Q){
 return answers=>{
  const out=[...zagolovok(title+(answers?': ответы':''),'Запиши ход решения и итог')];
  const h=244/Q.length;
  Q.forEach((q,i)=>{
   const y=34+h*i;
   const head=abzac(`${i+1}. ${names[q.op]}${['power','scale'].includes(q.op)?': '+q.v:''}. A = ${fmt(q.A)}${q.B.length?'; B = '+fmt(q.B):''}.`,12,y,178,4.8,{zhirno:true});out.push(...head.chasti);
   let yy=head.niz+4;
   if(answers){
    const r=calculate(q.op,q.A,q.B,q.v);if(r.error)throw Error(r.error);
    // Компактный ход: каждое преобразование и промежуточная матрица.
    for(const step of r.steps){
     const a=abzac(step.text+(/строк|Исходная|единичн|степени|столбец/.test(step.text)&&!/^Число/.test(step.text)?' '+fmt(step.matrix):''),16,yy,178,4.2,{shag:5.4});out.push(...a.chasti);yy=a.niz;
    }
    const result=r.matrix?fmt(r.matrix):r.value?str(r.value):r.note;
    const a=abzac('Ответ: '+result,16,yy+1,178,4.5,{zhirno:true,c:OTV,shag:5.5});out.push(...a.chasti);yy=a.niz;
    if(yy>y+h-3)throw Error(title+': ответ '+(i+1)+' до '+yy+', граница '+(y+h));
   }else{
    while(yy<=y+h-8){out.push(liniya(16,yy,194,yy,.25,'#999'));yy+=11;}
   }
  });
  out.push(levo(answers?'Сверь не только ответ, но и преобразования.':'Проверь размеры и знаки в ответе.',12,281,4.4,{c:'#444'}));
  return out.flatMap(znaki);
 };
}
const memo=()=>[
 ...zagolovok('Матрицы: памятка','Размеры, действия и определители'),
 ...[
 ['Размер','Строки × столбцы. Матрица [1 2 3; 4 5 6] имеет размер 2 × 3.'],
 ['Сумма и разность','Размеры совпадают. Складываем или вычитаем элементы на одинаковых местах.'],
 ['Произведение','Строку A умножаем на столбец B: попарно перемножаем элементы и складываем.'],
 ['Определитель','Для [a b; c d] det = ad − bc. Для [a b c; d e f; g h i]: aei + bfg + cdh − ceg − bdi − afh.'],
 ['Обратная матрица','У квадратной матрицы с det ≠ 0 найдём обратную. Припишем единичную матрицу справа.'],
 ['Ранг и система','Метод Гаусса: преобразуй строки. Ранг – число ненулевых строк в ступенчатой форме.']
 ].flatMap(([t,body],i)=>{const y=34+i*40;return [pole(12,y,186,37,i%2?'#e8f3fb':'#fff3c9',.2),levo(t,17,y+10,5.6,{zhirno:true}),...abzac(body,17,y+20,176,4.8).chasti]})
].flatMap(znaki);
const act=[zad('add',[[1,2],[3,4]],[[5,6],[7,8]]),zad('scale',[[2,4],[6,8]],[],'1/2'),zad('mul',[[2,1]],[[3],[4]])];
const det1=[zad('det',[[2,3],[4,5]]),zad('det',[[5,1],[3,2]]),zad('det',[[4,2],[2,1]]),zad('det',[[0,3],[2,5]])];
const det2=[zad('det',[[1,2,3],[0,1,4],[5,6,0]]),zad('det',[[2,1,0],[1,3,2],[0,0,4]]),zad('det',[[1,2,0],[0,3,1],[2,0,1]])];
const inv=[zad('inverse',[[1,1],[0,2]]),zad('inverse',[[2,1],[1,1]])];
const sys=[zad('gauss',[[2,1],[1,-1]],[[5],[1]]),zad('cramer',[[1,1],[1,-1]],[[7],[1]]),zad('solveinv',[[1,1],[0,2]],[[5],[4]])];
const check=[zad('transpose',[[2,3,4],[5,6,7]]),zad('rank',[[1,2],[2,4]]),zad('power',[[1,1],[0,1]],[],'3')];
const cards=[
{id:'pamyatka',n:'Матрицы: памятка с формулами',alt:'правила операций с матрицами',t:'Формулы и правила',listy:listy(memo)},
{id:'deystviya',n:'Действия с матрицами',alt:'сумма, множитель и произведение',t:'Вычисления с матрицами',listy:dva(make('Действия с матрицами',act))},
{id:'opredeliteli',n:'Определители: два уровня',alt:'два уровня определителей и ответы',t:'Определители второго и третьего порядка',listy:listy(()=>make('Определители: уровень 1',det1)(false),()=>make('Определители: уровень 1',det1)(true),()=>make('Определители: уровень 2',det2)(false),()=>make('Определители: уровень 2',det2)(true))},
{id:'obratnaya',n:'Обратная матрица: задания',alt:'поиск обратной матрицы методом Гаусса',t:'Обратная матрица',listy:dva(make('Обратная матрица',inv))},
{id:'sistemy',n:'Решение систем матрицами',alt:'Гаусс, Крамер, обратная матрица',t:'Три метода решения систем',listy:dva(make('Решение систем',sys))},
{id:'proverka',n:'Проверочная работа по матрицам',alt:'ранг, степень, транспонирование',t:'Проверь себя',listy:dva(make('Проверочная работа',check))}
];
export const NABORY={matr:nabor('matricy',cards,[0,1,5,'#316e99'],['Матрицы','действия и определители','<rect x="23" y="22" width="74" height="52" rx="4" fill="#e8f3fb" stroke="#222"/><path d="M35 30V66M85 30V66M35 30H42M35 66H42M78 30H85M78 66H85" fill="none" stroke="#222" stroke-width="2"/><text x="60" y="48" text-anchor="middle" font-size="12">1  2</text><text x="60" y="61" text-anchor="middle" font-size="12">3  4</text>'])};
