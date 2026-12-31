import { razbor, zapis, gruppy } from './razryady.js';
import { shirina } from './shirina.js';

const ink = '#222222', pink = '#c2185b';
const fon = ['#fff1d6', '#e6f5ea', '#e7effb', '#fdecef'];
const names = ['Единицы','Десятки','Сотни'];
const table = [36, 507, 840, 2906, 7310, 40005, 68042, 109307, 560081, 1040009, 73040605, 209050001];
const sums = [47, 308, 670, 924, 1035, 6812, 30904, 42710, 260508, 1006070];
const pairs = [[39,93],[80,79],[204,240],[700,700],[999,1000],[4010,4001],
  [9008,9080],[53120,53102],[80000,79999],[100300,103000],[406007,406007],[1000001,1000010]];
const words = [82,416,703,2500,8012,30004,90260,205009,640070,3001008];
const rods = [324,701,1623,5084,8200,9076];
const znak = ([a,b]) => a === b ? '=' : a < b ? '<' : '>';
const sum = n => razbor(n).summa.map(zapis).join(' + ');

export const listy = [
  ['tablica','Таблица разрядов и классов','Цветная таблица','Читайте классы сверху вниз, разряды считайте с единиц.'],
  ['tablica-chb','Таблица разрядов и классов','Чёрно-белая таблица','Обведите цифры одного класса. Начните с класса единиц.'],
  ['pustaya','Заполни таблицу разрядов','Таблица для заполнения','Впиши цифры справа налево. Лишние клетки оставь пустыми.'],
  ['kartochki','Собери число из карточек','Карточки для вырезания','Вырежи карточки. Накладывай короткие на длинные по правому краю.'],
  ['slagaemye','Разложи на слагаемые','Разложи на слагаемые','Запиши сумму разрядных слагаемых. Нулевые слагаемые пропусти.'],
  ['sravni','Сравни числа','Сравни числа','Впиши в каждое окошко один из знаков   >,   <   или   =.'],
  ['ciframi','Запиши цифрами','Запиши цифрами','Прочитай число и запиши его. Отделяй классы пробелами.'],
  ['schety','Прочитай число на счётах','Счёты','Сосчитай косточки на каждой спице. Запиши число под счётами.'],
  ['otvety','Ответы к заданиям','Ответы','Сверь свои записи по номерам. Исправь ошибки другим цветом.']
];

// Координаты в миллиметрах. Для проверки у каждой надписи есть своя область.
export function listRazryady(id) {
  const [,title,,sub] = listy.find(a => a[0] === id);
  const out = [];
  function label(t,x,y,w,h,size=5,c=ink) {
    t = String(t);
    const width = shirina(t,size,true);
    if (width > w-1 || size*1.24 > h) throw Error(id+' / '+t+' / '+width.toFixed(1)+' из '+w);
    out.push({ t, x:x+w/2, y:y+h/2+size*.33, size, c, box:[x,y,w,h] });
  }
  function path(d,x,y,w,h,fill='none',stroke=ink,lw=.35) {
    out.push({d,m:[x,y,1],fill,stroke,lw,box:[x,y,w,h]});
  }
  const rect = (x,y,w,h,fill,stroke) => path(`M0 0H${w}V${h}H0Z`,x,y,w,h,fill,stroke);
  const line = (x,y,w) => path('M0 0H'+w,x,y,w,0);
  function cell(t,x,y,w,h,size,bg,c) {
    rect(x,y,w,h,bg);
    if (t !== '') label(t,x,y,w,h,size,c);
  }
  label(title,11,10,188,11,8);
  label(sub,11,22,188,7,4.6);
  if (id.startsWith('tablica')) {
    const color = id === 'tablica';
    const num = '234567890123';
    const xx = [11,49,67,104,179,199];
    ['Класс','№','Разряд','Разрядная единица','Цифра'].forEach((s,i)=>cell(s,xx[i],34,xx[i+1]-xx[i],12,4.6,color?'#ffe9a6':'#eee'));
    for (let j=0;j<12;j++) {
      const i = 11-j, k = Math.floor(i/3), y = 46+j*16;
      const bg = color ? fon[k] : k%2 ? '#f3f3f3' : '#fff';
      if (j%3===0) {
        rect(11,y,38,48,bg);
        label((k+1)+'-й',11,y+9,38,14,7);
        label(gruppy[k],11,y+23,38,14,4.8);
      }
      [i+1,names[i%3],zapis(10**i),num[j]].forEach((v,a)=>
        cell(v,xx[a+1],y,xx[a+2]-xx[a+1],16,[6,5,7,9][a],bg));
    }
    label('Число в последнем столбце',11,241,188,10,5);
    label(zapis(num),11,252,188,15,9);
    label(color ? 'В нём 890 тысяч. Ноль занимает место единиц тысяч.' :
      'В разряде сотен миллионов стоит 5. Её значение – 500 000 000.',11,270,188,14,5);
  } else if (id === 'pustaya') {
    const w = 20;
    cell('Число',11,35,68,25,6);
    ['тысяч','единиц'].forEach((s,i)=>cell('Класс '+s,79+60*i,35,60,12,5,fon[1-i]));
    for (let j=0;j<6;j++) cell(['Сот.','Дес.','Ед.'][j%3],79+j*w,47,w,13,4.6);
    table.slice(0,9).forEach((n,i)=>{
      const y = 60+i*17;
      cell(zapis(n),11,y,68,17,8);
      for (let j=0;j<6;j++) rect(79+w*j,y,w,17,j<3?'#f3f3f3':'#fff');
    });
    label('Добавь класс миллионов',11,215,188,11,6);
    cell('Число',11,228,53,12,5);
    ['Миллионы','Тысячи','Единицы'].forEach((s,i)=>cell(s,64+45*i,228,45,12,5,fon[2-i]));
    table.slice(9).forEach((n,i)=>{
      cell(zapis(n),11,240+i*15,53,15,7);
      for (let j=0;j<9;j++) rect(64+j*15,240+i*15,15,15,Math.floor(j/3)%2?'#eee':'#fff');
    });
  } else if (id === 'kartochki') {
    for (let j=0;j<3;j++) {
      const x = [11,105,169][j], w = 30*(3-j);
      label(names[2-j],x,32,w,10,5);
      for (let i=1;i<=9;i++) {
        const y = 44+(i-1)*27;
        rect(x,y,w,24,fon[2-j]);
        for (let a=0;a<3-j;a++) label(a ? 0 : i,x+a*30,y,30,24,10);
      }
    }
  } else if (id === 'slagaemye') {
    sums.forEach((n,i)=>{
      const y = 34+i*25;
      label((i+1)+'.',11,y,12,22,5);
      label(zapis(n)+' =',23,y,47,22,7.6);
      line(73,y+17,126);
    });
  } else if (id === 'sravni') {
    pairs.forEach(([a,b],i)=>{
      const y = 34+i*21;
      label((i+1)+'.',11,y,14,18,5);
      label(zapis(a),26,y,65,18,9);
      rect(97,y+1,16,16);
      label(zapis(b),119,y,65,18,9);
    });
  } else if (id === 'ciframi') {
    words.forEach((n,i)=>{
      const y = 33+i*25;
      label((i+1)+'.',11,y,14,10,5);
      label(razbor(n).slova,25,y,174,10,5.8);
      line(26,y+22,171);
    });
  } else if (id === 'schety') {
    rods.forEach((n,i)=>{
      const x = 11+(i%2)*97, y = 34+Math.floor(i/2)*84;
      label((i+1)+'.',x,y,10,10,4.6);
      Array.from(String(n).padStart(4,'0')).forEach((d,j)=>{
        const cx = x+20+20*j;
        label(['Тыс.','Сот.','Дес.','Ед.'][j],cx-10,y,20,10,4.6);
        path('M0 0V49',cx,y+11,0,49,'none',ink,.65);
        for (let k=0;k<Number(d);k++) {
          path('M0 2C0 -0.6 14 -0.6 14 2S0 4.6 0 2Z',cx-7,y+55-k*5,14,4,'#2a5db0');
        }
      });
      line(x+10,y+60,80);
      line(x+12,y+78,76);
    });
  } else {
    const group = (name,y,items,cols,h,size) => {
      cell(name,11,y,188,10,5, '#eee');
      const w = 188/cols;
      items.forEach((t,i)=>{
        const x=11+i%cols*w, top=y+10+Math.floor(i/cols)*h;
        label((i+1)+'.',x,top,10,h,4.4);
        label(t,x+10,top,w-10,h,size,pink);
      });
    };
    group('Разложи на слагаемые',33,sums.map(sum),1,11,7);
    group('Сравни числа',155,pairs.map(znak),6,12,7);
    group('Запиши цифрами',192,words.map(zapis),3,12,7);
    group('Счёты',253,rods.map(zapis),3,11,7);
  }
  return out;
}
