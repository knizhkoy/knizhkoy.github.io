import { text } from './listy.mjs';
import { levo, T, liniya, pole, listy, OTV, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { solve } from '../../site/js/engine/logarifmy.js';
import { chislo, delit, umn, tochno } from '../../site/js/engine/schet.js';

// Скобки после _ и ^ выделяют индекс или показатель.
function line(s,x,y,size=6,color='#222') {
  const parts = [];
  for (const part of s.split(/([_^]\{[^}]+\})/).filter(Boolean)) {
    const index = /^[^a-zA-Z]\{/.test(part);
    const t = index ? part.slice(2,-1) : part;
    const h = index ? Math.max(4.4,size*0.72) : size;
    const offset = index ? (part[0]==='_' ? 0.28 : -0.46)*size : 0;
    const pad = shirina(t.match(/^ */)[0],h,true);
    if (t.trim()) parts.push(levo(t.trim(),x+pad,y+offset,h,{c:color,zhirno:true}));
    x += shirina(t,h,true);
  }
  if (x>198) throw new Error('Строка шире листа '+s);
  return parts;
}
const memo = () => [
  ...zagolovok('Логарифмы в шести правилах'),
  ...[
    ['Как читать запись','log_{a} b = c означает a^{c} = b','Спроси себя, в какую степень нужно возвести a, чтобы получить b.'],
    ['Какие числа подходят','a > 0,   a ≠ 1,   b > 0','Основание может быть дробным. Например, log по основанию 1/2 от 4 равен −2.'],
    ['Два опорных значения','log_{a} 1 = 0, log_{a} a = 1','Любое допустимое основание в нулевой степени даёт единицу.'],
    ['Сумма и разность при b > 0 и d > 0','log_{a} b + log_{a} d = log_{a} (b · d)','При вычитании раздели первый аргумент на второй. Основание сохрани.'],
    ['Как вынести показатель','log_{a} (b^{r}) = r · log_{a} b','Сначала проверь, что b положительно. Затем вынеси r перед логарифмом.'],
    ['Как сменить основание','log_{a} b = ln b : ln a','В числителе стоит логарифм аргумента, в знаменателе – основания.']
  ].flatMap(([name,expr,tip],i)=>{
    const y=36+i*43;
    return [levo(name,12,y,5.6,{c:OTV,zhirno:true}),pole(12,y+4,186,15,'#fff3c9'),
      ...line(expr,16,y+14,6.4),levo(tip,12,y+27,4.45)];
  })
];
const bases=[2,3,5,10];
const table = () => [
  ...zagolovok('Степени и логарифмы'),
  levo('Выбери столбец с основанием a. Найди число b и прочитай слева показатель c.',12,31,4.6),
  pole(12,38,186,14,'#ffe27a'),
  ...['c',...bases.map(a=>'a = '+a)].map((s,i)=>T(s,25+37*i+(i?4:0),47,5.3,{zhirno:true})),
  ...Array.from({length:13},(_,i)=>{
    const c=i-4, y=52+15*i;
    return [pole(12,y,186,15,i%2?'#f6f3e8':'#fff'),
      T(String(c).replace('-','−'),25,y+10,5.7,{c:OTV}),
      ...bases.map((a,j)=>T(c<0?'1/'+a**(-c):a**c,66+37*j,y+10,5.2))];
  }).flat(),
  ...[12,47.5,84.5,121.5,158.5,198].map(x=>liniya(x,38,x,247,0.25)),
  liniya(12,38,198,38),liniya(12,247,198,247),
  ...line('Столбец 3, число 81. Получаем log_{3} 81 = 4.',12,262,5.5),
  ...line('Столбец 5, число 1/25. Получаем log_{5} (1/25) = −2.',12,277,5.5)
];
const L=(a,b)=>'log_{'+a+'} '+(String(b).includes('/')?'('+b+')':b);
const answer=(a,b)=>solve('log',{a,b}).answer.split(' = ')[1];
const simple=[[2,64],[3,27],[10,'0,01'],[5,625],[2,'1/8'],[7,49],[4,2],[9,27],[8,16],['1/3',81]]
  .map(([a,b])=>{
    const c=answer(a,b);
    return [L(a,b),'Проверка. '+(String(a).includes('/')?'('+a+')':a)+'^{'+c+'} = '+b,'Ответ '+c];
  });
const ops=[[2,6,3,'−'],[3,6,'3/2','+'],[5,125,625,'−'],[2,12,'4/3','+'],[3,15,5,'−'],
  [10,'0,2','0,05','+'],[4,24,3,'−'],[2,'1/6','3/2','+'],[9,2,'3/2','+'],[5,10,250,'−']]
  .map(([a,b,d,sign])=>{
    const add=sign==='+', q=tochno((add?umn:delit)(chislo(b),chislo(d)));
    return [L(a,b)+' '+sign+' '+L(a,d),b+(add?' · ':' : ')+d+' = '+q,L(a,q)+' = '+answer(a,q)];
  });
const equations=[[2,2,4,4],[3,3,-6,2],[5,2,7,1],[2,-4,12,3],[4,3,2,0],[3,-2,1,3],
  [2,5,-2,-1],[9,4,5,'1/2'],['1/2',-3,6,-2],[8,6,-1,'2/3']]
  .map(([a,k,m,c])=>{
    const f=String(k).replace('-','−')+'x'+(m<0?' − ':' + ')+Math.abs(m);
    const r=solve('eq',{a,k,m,c});
    const y=solve('number',{a,c}).answer.slice(4);
    const bound=tochno(delit(chislo(-m),chislo(k)));
    return [L(a,'('+f+')')+' = '+String(c).replace('-','−'),'ОДЗ. x '+(k>0?'>':'<')+' '+bound,
      f+' = '+y+' > 0,   '+r.answer];
  });
const task = (name,tip,rows) => dva(o=>[
  ...zagolovok(name+(o?' – ответы':'')),
  levo(o?'Сверь ход решения и ответ в каждой строке.':tip,12,29,4.6),
  ...rows.flatMap(([q,step,ans],i)=>{
    const y=35+24.5*i;
    return [pole(12,y,186,24,i%2?'#faf8ef':'#fff'),T(i+1,18,y+10,5.2),
      ...line(q,26,y+10,6),
      ...(o?[...line(step,112,y+9,5.2,OTV),...line(ans,112,y+19,5.3,OTV)]:
        [liniya(111,y+10,196,y+10,0.25,'#888'),liniya(26,y+20,196,y+20,0.25,'#888')])];
  })
]);
export const NABORY = { logarifmy:nabor('logarifmy',[
  {id:'pamyatka',n:'Свойства логарифмов',alt:'Шесть правил от определения до смены основания',t:'Памятка по формулам логарифмов',listy:listy(memo)},
  {id:'stepeni',n:'Таблица степеней для логарифмов',alt:'Степени двойки, тройки, пятёрки и десятки от −4 до 8',t:'Как найти показатель по таблице',listy:listy(table)},
  {id:'znacheniya',n:'Вычисление логарифмов',alt:'Десять логарифмов с проверкой возведением в степень',t:'Найди показатель и проверь ответ',listy:task('Найди логарифм','Запиши ответ и проверь его возведением в степень.',simple)},
  {id:'deystviya',n:'Сумма и разность логарифмов',alt:'Десять выражений с одинаковыми основаниями и решения',t:'Сложи или вычти логарифмы',listy:task('Сумма и разность','Собери выражение в один логарифм и вычисли его.',ops)},
  {id:'uravneniya',n:'Логарифмические уравнения с ОДЗ',alt:'Десять уравнений с линейным выражением под знаком логарифма',t:'Реши уравнения и проверь ОДЗ',listy:task('Уравнения с логарифмами','Запиши ОДЗ, найди корень и проверь, подходит ли он.',equations)}
],[1,2,0,'#235489'],['Логарифмы','формулы и уравнения',text('log₂ 8 = 3',60,47,17,'b')+text('2³ = 8',60,69,13,'b')]) };
