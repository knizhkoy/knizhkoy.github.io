import { provereno } from './poryadok.js';
import { shirina } from './shirina.js';

const pink = '#c2185b', ink = '#222222';
const exercises = [
  ['38 − 12 + 7','46 − (13 + 8)','21 + 17 − 9','64 − (28 − 6)','35 + (27 − 8)','90 − 36 − 14'],
  ['8 + 6 · 4','42 : 7 · 5','72 − 36 : 4','(21 + 9) : 3','56 : (13 − 6)','9 · 5 − 4 · 6'],
  ['324 − 96 : 8 · 7','(128 + 64) : 6 + 25','450 − (72 + 48) · 3','360 : 9 + 32 · 4','840 : (56 − 49) − 37','600 − 15 · 8 + 76'],
  ['540 − [36 + (27 − 9) · 4]','[156 − (18 + 6)] : 11','48 · [20 − (63 : 7 + 5)]','720 : [3 · (25 − 17)]','[95 + (81 − 45) : 6] · 3','900 − [420 : (6 + 8) + 75]'],
  ['54 : 9 · 8 − 15','80 − 7 · 6 + 12','(24 + 12) : (9 − 3)','75 − (8 + 4) · 5','32 : 4 + 6 · 7','84 : [16 − (3 + 6)]'],
  ['30 − (9 + 6)','(4 + 5) · 6','48 : (4 + 2)','7 · (13 − 8)','(18 + 6) : 3','64 − (28 − 9)']
];
const captions = ['2 класс','3 класс','4 класс','5 класс','Расставь порядок','Расставь скобки'];
export const raboty = exercises.map((row,j) => row.map(expr => {
  const r = provereno(expr);
  const s = j === 5 ? expr.replace(/[()]/g, '') : expr;
  const order = r.tokeny.filter(t => t.nomer).map(t => t.nomer);
  const key = j === 5 ? expr : j === 4 ? order.join('  ') : r.otvet;
  return { expr, s, r, key };
}));

const title = ['Порядок действий','Порядок действий',...captions.map((t,i) => i < 4 ? 'Порядок действий · ' + t : t),'Ответы'];
const intro = [
  'Номера над знаками подскажут, с чего начать.',
  'Проследи за номерами и повтори вычисления в тетради.',
  'Отметь первое действие. Запиши оба шага и ответ.',
  'Пронумеруй знаки и вычисли значение каждого выражения.',
  'Реши по действиям. Для каждого шага запиши равенство.',
  'Начни с внутренних скобок. Запиши промежуточные ответы.',
  'Поставь 1 над первым действием, 2 над вторым и так далее. Реши.',
  'Добавь одну пару скобок, чтобы равенство стало верным.',
  'Сверяй по номерам. В задании на порядок читай номера знаков слева направо.'
];
function label(p,t,x,y,size,c=ink,bold=true) {
  const w = shirina(String(t),size,bold);
  p.push({ t:String(t), x:bold ? x : x-w/2, y, size, c, sleva:!bold, zhirno:bold });
}
function line(p,x,y,w,stroke='#969696',lw=.27) {
  p.push({ d:'M0 0H'+w, m:[x,y,1], stroke, lw, w });
}
function formula(p,r,y,size,mode,color) {
  // Оставляем одинаковое место под номер над каждым знаком.
  const widths = r.tokeny.map(u => u.nomer ? 13 : shirina(u.t,size,true));
  let x = 105-widths.reduce((a,b)=>a+b,0)/2;
  r.tokeny.forEach((u,i) => {
    const mid = x + widths[i]/2;
    label(p,u.t,mid,y,size);
    if (u.nomer) {
      if (mode === 'memo') label(p,u.nomer,mid,y-9.5,5.4,color);
      if (mode === 'order') line(p,mid-4,y-8,8,ink,.4);
    }
    x += widths[i];
  });
}
function memo(p, bw) {
  const color = bw ? ink : pink, rule = bw ? '#666666' : '#e2b300';
  const blocks = [
    ['1. Сначала скобки','Замени сумму в скобках одним числом.',bw ? '50 − (12 + 9)' : '40 − (16 + 7)'],
    ['2. Умножение и деление','Найди произведение, затем прибавь его к первому числу.',bw ? '14 + 3 · 8' : '12 + 4 · 7'],
    ['3. Действия одной ступени','Иди слева направо. Здесь деление стоит первым.',bw ? '36 : 6 · 4' : '48 : 8 · 3'],
    ['4. Сложение и вычитание','Сначала вычти, потом прибавь. Проверь каждый шаг.',bw ? '32 − 15 + 8' : '23 − 9 + 6'],
    ['5. Скобки в скобках','Реши внутри круглых скобок, затем внутри квадратных.',bw ? '80 − [5 · (4 + 6)]' : '70 − [6 · (3 + 5)]']
  ];
  blocks.forEach(([head,hint,s],i) => {
    const y = 31 + i*51, r = provereno(s);
    line(p,11,y,188,rule,.55);
    label(p,head,105,y+8,5.9,color);
    label(p,hint,105,y+16,4.7,ink,false);
    formula(p,r,y+33,8,'memo',color);
    const w = 186/r.shagi.length;
    r.shagi.forEach((h,j) => label(p,h.text,12+w*(j+.5),y+45,7,j === r.shagi.length-1 ? color : ink));
  });
}
function work(p,j) {
  raboty[j].forEach(({s,r},i) => {
    const y = 31 + i*42.5;
    label(p,(i+1)+')',17,y+14,5.5);
    if (j === 5) label(p,s+' = '+r.otvet,105,y+14,8);
    else formula(p,r,y+14,7.5,j === 4 ? 'order' : 'plain');
    for (const offset of [27,39]) line(p,12,y+offset,186);
  });
}
function answers(p) {
  raboty.forEach((row,j) => {
    const y = 31+j*42.5;
    line(p,11,y,188);
    label(p,captions[j],105,y+8,5.7);
    const cols = j === 5 ? 2 : 3, w = 186 / cols;
    row.forEach(({key},i) => {
      const left = 12+(i%cols)*w, by = y+ (cols === 2 ? 18+10*Math.floor(i/2) : 21+14*Math.floor(i/3));
      label(p,(i+1)+')',left+6,by,4.8);
      label(p,key,left+w/2+5,by,7,pink);
    });
  });
}
export function listPoryadok(i) {
  const p = [];
  label(p,title[i],105,17,8);
  label(p,intro[i],105,25,4.6,ink,false);
  if (i < 2) memo(p,i === 1);
  else if (i === 8) answers(p);
  else work(p,i-2);
  return p;
}
