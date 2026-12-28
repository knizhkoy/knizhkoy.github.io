import { byInfinitive } from './spryazhenie.js';
import { lookup, table } from './vremgl.js';
import { shirina } from './shirina.js';

const lines = s => s.split(' ');
const form = w => table(byInfinitive(w));
const time = s => lookup(s).results[0].labels[0];
const tasks = [
  {
    id:'opredeli', title:'Определи время',
    help:'Задай вопрос к каждой форме. Запиши вопрос и время.',
    heads:['Глагол','Вопрос','Время'], widths:[61,65,60],
    rows:['бежит','прочитали','будешь петь','несла','открою','сидим','решат','вёл','будете играть','слышишь']
      .map((s,i)=>[s,['что делает?','что сделали?','что будешь делать?','что делала?','что сделаю?','что делаем?','что сделают?','что делал?','что будете делать?','что делаешь?'][i],time(s)])
  },
  {
    id:'izmeni', title:'Измени по временам',
    help:'Подставь «он». Сохрани вид глагола во всех трёх столбцах.',
    heads:['Глагол','Настоящее','Прошедшее','Будущее'], widths:[36,43,43,64],
    rows:lines('читать писать бежать петь жить играть идти мыть расти ждать').map(w=>{
      const t = form(w);
      return [w,t.present[2],t.past[0],t.future[2]];
    })
  },
  {
    id:'postav', title:'Поставь в нужное время',
    help:'Запиши справа глагол в указанном времени. Сохрани его вид.',
    heads:['Предложение','Время','Ответ'], widths:[85,40,61],
    rows:[
      ['Оля … (нести) рюкзак.',1,'несла'],['Мы … (увидеть) море.',2,'увидим'],
      ['Ты … (ловить) мяч.',0,'ловишь'],['Вы … (строить) дом.',2,'будете строить'],
      ['Мяч … (упасть) в воду.',1,'упал'],['Я … (писать) письмо.',0,'пишу'],
      ['Они … (взять) зонт.',2,'возьмут'],['Солнце … (сесть).',1,'село'],
      ['Коля … (учить) стихи.',2,'будет учить'],['Птицы … (лететь) на юг.',0,'летят']
    ].map(([s,i,a])=>[s,['настоящее','прошедшее','будущее'][i],a]), given:2
  },
  {
    id:'rody', title:'Прошедшее время: роды',
    help:'Заполни клетки. Укажи формы для «он», «она», «оно» и «они».',
    heads:['Глагол','Он','Она','Оно','Они'], widths:[39,36,37,37,37],
    rows:lines('идти нести мочь лечь есть вести расти дать сесть жить').map(w=>[w,...form(w).past])
  },
  {
    id:'vid', title:'Вид и время',
    help:'Найди начальную форму. Укажи вид (СВ или НСВ) и время.',
    heads:['Форма','Начальная форма','Вид','Время'], widths:[55,53,26,52],
    rows:['открыл','будут ждать','рисуешь','скажет','летели','найду','будем читать','пришли','даст','живёт'].map(s=>{
      const t = lookup(s).results[0];
      return [s,t.lemma,t.perfect?'СВ':'НСВ',t.labels[0]];
    })
  }
];
const memos = [
  {id:'pamyatka',title:'Времена глагола',label:'Цветная памятка',help:'Сначала задай вопрос, потом проверь, когда происходит действие.'},
  {id:'chb',title:'Времена глагола',label:'Чёрно-белая памятка',help:'Прочитай вслух вопросы и подчеркни глаголы в предложениях.'}
];
const key = {id:'otvety',title:'Ответы к заданиям',help:'Сверь свою строку с ответом под тем же номером.'};
export const sheets = [...memos,...tasks,key].map(q=>({...q,id:'vremena-glagola-'+q.id}));
const ink = '#222222', pink = '#c2185b';
function box(a,x,y,w,h,fill='#ffffff') {
  a.push({d:'M0 0H'+w+'V'+h+'H0Z',m:[x,y,1],stroke:'#888888',lw:.3,fill,w,h});
}
// Координаты и ширина в миллиметрах. Оставляем поля внутри каждой ячейки.
function put(a,t,x,baseline,width,size,c=ink,bold=true) {
  const font = Math.min(size,size*width/shirina(t,size,bold));
  const left = x-shirina(t,font,bold)/2;
  a.push({t,x:bold?x:left,y:baseline,size:font,c,sleva:!bold,limit:width});
}
function memo(a,bw) {
  const blocks = [
    ['Настоящее','Что делает? Что делают?','Кот играет. Котята играют.','Сейчас или обычно. Только несовершенный вид.'],
    ['Прошедшее','Что делал? Что сделал?','Он спал. Она спала. Оно спало. Они спали.','Действие уже было. Во множественном числе рода нет.'],
    ['Будущее простое','Что сделает? Что сделают?','Кот поймает мяч. Котята поймают мяч.','Одно слово. У «поймать» нет настоящего времени.'],
    ['Будущее составное','Что будет делать? Что будут делать?','Кот будет играть. Котята будут играть.','Меняется только первое слово. Второе – инфинитив.']
  ];
  blocks.forEach(([title,q,example,rule],i)=>{
    const y = 34+64*i;
    box(a,12,y,186,59);
    box(a,12,y,186,14,bw?'#efefef':['#fff3c9','#e2f1fc','#fde9ec','#e2f5e9'][i]);
    put(a,title,105,y+9.5,178,7);
    put(a,q,105,y+26,177,6.4,bw?ink:pink);
    put(a,example,105,y+39,177,6.6);
    put(a,rule,105,y+52,177,5.5,ink,false);
  });
}
function grid(a,q) {
  const h = 23.5;
  let x = 12;
  q.widths.forEach((w,j)=>{
    box(a,x,34,w,15,'#efefef');
    put(a,q.heads[j],x+w/2,43.5,w-4,5.6);
    q.rows.forEach((row,i)=>{
      const y = 49+i*h;
      box(a,x,y,w,h);
      if (j < (q.given||1)) {
        const s = j ? row[j] : (i+1)+'. '+row[0];
        put(a,s,x+w/2,y+14,w-4,j?5.2:7,ink,!j);
      }
    });
    x+=w;
  });
}
function answers(a) {
  tasks.forEach((q,j)=>{
    const y = 33+51*j;
    box(a,12,y,186,9,'#efefef');
    put(a,q.title,105,y+6.2,180,5.4);
    q.rows.forEach((row,i)=>{
      const x = i<5?12:105, baseline = y+15.7+(i%5)*7.9;
      put(a,String(i+1)+'.',x+4,baseline,7,4.6);
      put(a,row.slice(q.given||1).join(', '),x+50,baseline,83,5.1,pink,false);
    });
  });
}
export function listVremgl(id) {
  const q = sheets.find(s=>s.id===id);
  if (!q) throw new RangeError('Нет такого листа');
  const a = [];
  put(a,q.title,105,19,185,8.2);
  put(a,q.help,105,28,185,4.6,ink,false);
  if (q.rows) grid(a,q);
  else if (q.id.endsWith('-otvety')) answers(a);
  else memo(a,q.id.endsWith('-chb'));
  return a;
}
