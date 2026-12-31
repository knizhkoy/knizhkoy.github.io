import {calculate,display} from '../../site/js/engine/kalk.js';
import {T,levo,liniya,pole,listy,abzac,zagolovok,OTV} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
import {znaki} from './indeksy.mjs';
const memo=()=>[
 ...zagolovok('Калькулятор: памятка','Как пользоваться кнопками и проверять ответ'),
 ...[
  ['C и стереть','C очищает выражение. Кнопка со стрелкой стирает один знак. Enter записывает вычисление в историю.'],
  ['Основные действия','+ и −: сложение и вычитание; · и : – умножение и деление. Сначала скобки, затем степени.'],
  ['Проценты','200 + 10% = 220. 200 · 10% = 20. После плюса процент берётся от числа слева.'],
  ['Степень и корень','Знак ^ означает степень. sqrt(25) = 5. root(3;27) = 3.'],
  ['Память','M+ прибавляет ответ к памяти; M− вычитает; MR возвращает число; MC очищает память.'],
  ['Дроби','Вводи 1/2 или 0,5. Точный ответ обозначен знаком =, округлённый – знаком ≈.']
 ].flatMap(([t,body],i)=>{const y=34+i*41;return [pole(12,y,186,38,i%2?'#e8f3fb':'#fff3c9',.25),levo(t,17,y+10,5.6,{zhirno:true}),...abzac(body,17,y+21,176,4.7).chasti]})
].flatMap(znaki);
const tasks1=['7 + 4 · 3','(18 − 6) : 3','56 : 7 + 8','4 · (5 + 3)','81 : 9 − 6','30 − 3 · 7'];
const tasks2=['2³ + 4 · 3','(4,8 − 1,2) : 3','(1/3 + 1/6) · 8','(5 + 3)² − 14','7,5 · 2 − 8,4','4/5 : (2/5 + 1/5)'];
const solve=e=>{const r=calculate(e);if(r.error)throw Error(e+': '+r.error);return ['Ответ: '+display(r.value),r.steps.join('; ')];};
function order(title,tasks,answers){
 const out=[...zagolovok(title+(answers?': ответы':''),'Сначала отметь действия, потом вычисли')];
 tasks.forEach((e,i)=>{
  const y=36+i*40;
  out.push(levo((i+1)+'. '+e,12,y,5.8,{zhirno:true}));
  if(answers){
   let [a,b]=solve(e);
   const work=abzac(b,16,y+10,178,4.3,{shag:5.8});out.push(...work.chasti);
   const end=abzac(a,16,work.niz+2,178,4.6,{zhirno:true,c:OTV,shag:5.8});out.push(...end.chasti);if(end.niz>y+37)throw Error('Ответ не помещается: '+e);
  }else{out.push(liniya(16,y+13,194,y+13,.25,'#aaa'),liniya(16,y+25,194,y+25,.25,'#aaa'));}
 });
 out.push(levo('Проверь скобки, знаки и порядок действий.',12,281,4.4,{c:'#444'}));
 return out.flatMap(znaki);
}
const estimate=[
 [47,'+',32,50,30],[83,'−',28,80,30],[19,'·',32,20,30],[71,'+',46,70,50],[96,'−',41,100,40],[48,'·',11,50,10]
];
function estimateSheet(answers){
 const out=[...zagolovok('Прикидка без калькулятора'+(answers?': ответы':''),'Округли каждое число до десятков, затем сосчитай')];
 estimate.forEach(([a,op,b,aa,bb],i)=>{
  const y=36+i*40;
  out.push(levo(`${i+1}. ${a} ${op} ${b}`,12,y,6,{zhirno:true}));
  if(answers){
   const actual=calculate(`${a}${op}${b}`),est=calculate(`${aa}${op}${bb}`);
   out.push(levo(`Округляем: ${aa} ${op} ${bb} = ${display(est.value)}`,16,y+12,5.1,{c:OTV}),levo(`Точно: ${display(actual.value)}. Прикидка: ${display(est.value)}.`,16,y+25,4.8));
  }else{out.push(levo('Округлённые числа:',16,y+12,4.8),liniya(64,y+13,194,y+13,.25,'#999'),levo('Прикидка:',16,y+25,4.8),liniya(48,y+26,194,y+26,.25,'#999'));}
 });
 out.push(levo('Прикидка показывает примерную величину ответа.',12,281,4.4,{c:'#444'}));return out.flatMap(znaki);
}
const tricks=[
 ['Задумай число. Удвой, прибавь 8, раздели на 2 и вычти задуманное.','Пусть x – число. (2x + 8) : 2 − x = 4.'],
 ['Умножь 12345679 на 9. Что заметил?','12345679 · 9 = '+display(calculate('12345679*9').value)+'. Все цифры – единицы.'],
 ['Умножь 37 по очереди на 3, 6 и 9.','Получится '+[3,6,9].map(x=>display(calculate('37*'+x).value)).join(', ')+'.'],
 ['Возьми двузначное число и умножь на 101.','Например, 23 · 101 = '+display(calculate('23*101').value)+'. Число повторяется.'],
 ['Задумай число. Прибавь 5, утрой результат и вычти утроенное задуманное.','3 · (x + 5) − 3x = 15.']
];
const trickSheet=answers=>[
 ...zagolovok('Фокусы с числами'+(answers?': ответы':''),'Попробуй, а потом объясни, почему получилось'),
 ...tricks.flatMap(([q,a],i)=>{
  const y=36+i*48;const body=abzac((i+1)+'. '+q,12,y,178,5,{zhirno:true});
  if(answers)return [...body.chasti,...abzac(a,16,body.niz+4,178,4.8,{c:OTV,shag:6.2}).chasti];
  return [...body.chasti,liniya(16,body.niz+4,194,body.niz+4,.25,'#999'),liniya(16,body.niz+16,194,body.niz+16,.25,'#999')];
 }),levo('Объясни любой фокус другу.',12,281,4.4,{c:'#444'})
].flatMap(znaki);
const cards=[
 {id:'pamyatka',n:'Калькулятор: памятка кнопок',alt:'назначение кнопок калькулятора и правила',t:'Кнопки и основные действия',listy:listy(memo)},
 {id:'poryadok',n:'Порядок действий: два уровня',alt:'два листа выражений и два листа ответов',t:'Порядок действий с ответами',listy:listy(()=>order('Порядок действий: уровень 1',tasks1,false),()=>order('Порядок действий: уровень 1',tasks1,true),()=>order('Порядок действий: уровень 2',tasks2,false),()=>order('Порядок действий: уровень 2',tasks2,true))},
 {id:'prikidka',n:'Прикидка без калькулятора',alt:'округление чисел и приближённая оценка',t:'Округли и оцени ответ',listy:dva(estimateSheet)},
 {id:'fokusy',n:'Пять числовых фокусов',alt:'пять числовых фокусов с объяснениями',t:'Фокусы с числами',listy:dva(trickSheet)}
];
export const NABORY={kalk:nabor('kalkulyator-onlayn',cards,[0,1,3,'#316e99'],['Калькулятор','действия и проценты','<rect x="33" y="15" width="54" height="63" rx="4" fill="#e8f3fb" stroke="#222"/><rect x="40" y="22" width="40" height="14" rx="2" fill="#fff" stroke="#222"/>'+Array.from({length:9},(_,i)=>`<rect x="${40+(i%3)*14}" y="${41+Math.floor(i/3)*11}" width="11" height="8" rx="1" fill="#ffe27a" stroke="#222" stroke-width=".5"/>`).join('')])};
