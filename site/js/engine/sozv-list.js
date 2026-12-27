// Все размеры – миллиметры. Геометрия хранится рядом с путями для проверки макета.
import { poId, figura, karta, mesto, podpisi, radius, MES, SEZON } from './sozv.js';
import { shirina } from './shirina.js';

const ink = '#222222', answer = '#c2185b';
const seasons = [
  [1, 22, 'Ori CMa CMi Tau Aur UMi', 'Найди пояс Ориона. Продли его в обе стороны.', 'С одной стороны будет Сириус, с другой – Альдебаран.'],
  [4, 22, 'Leo Boo Vir UMa UMi Gem', 'Проведи дугу от ручки Большого Ковша через Арктур.', 'Продолжай к югу до Спики. Сравни её высоту с высотой Регула.'],
  [7, 0, 'Lyr Cyg Aql Dra Boo UMi', 'Соедини Вегу, Денеб и Альтаир. Найди внутри треугольника часть креста.', 'Сейчас светлые ночи. Начни с самых крупных точек.'],
  [10, 22, 'Peg And Cas Per Cep UMi', 'Найди три угла квадрата Пегаса. Четвёртый угол – Альферац.', 'От него проследи цепочку Андромеды в сторону Персея.'],
];
const cards = ['UMa UMi Cas Cep Dra Ori Tau Gem Aur', 'Leo Vir Boo CrB Her Lyr Cyg Aql Del'];
const join = [
  ['Cas', [0,1,2,3,4]], ['CrB', [0,1,2,3,4,5,6]],
  ['Del', [0,1,2,3,4,1]], ['UMa', [6,5,4,3,2,1,0,3]],
];
const guess = [['Ori',12], ['Lyr',-18], ['Cep',20], ['Cyg',-14], ['Leo',-10], ['Boo',17]];
export const LISTY = [
  ...seasons.map(([m,h],i) => [['zima','vesna','leto','osen'][i], 'Карта неба. ' + SEZON[i],
    `15 ${MES[m-1]} в ${String(h).padStart(2,'0')}:00 МСК, шесть звёзд для ориентировки`]),
  ['kartochki-1', 'Карточки созвездий 1', 'два ковша, Кассиопея и ещё шесть фигур'],
  ['kartochki-2', 'Карточки созвездий 2', 'Лев, Лира, Лебедь и ещё шесть фигур'],
  ['soedini', 'Соедини звёзды', 'четыре фигуры по точкам с номерами'],
  ['uznay', 'Узнай созвездие', 'шесть повёрнутых схем и строки для названий'],
  ['otvety', 'Ответы', 'четыре соединённые фигуры и шесть названий'],
].map(([key, n, alt]) => ({ id: 'sozvezdiya-' + key, n, alt }));

function list() {
  const parts = [];
  const path = (d, q) => parts.push({ d, m: [0,0,1], ...q });
  const text = (t,x,y,size,c = ink) => parts.push({ t,x,y,size,c });
  const line = (a,b,lw=.32,stroke='#666666') =>
    path(`M${a.x} ${a.y}L${b.x} ${b.y}`, { a,b,lw,stroke });
  const circle = (x,y,r,fill=ink,stroke,lw=0) =>
    path(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`, { x,y,r,fill,stroke,lw });
  const head = (title, tip) => {
    text(title,105,16.8,7.6);
    text(tip,105,25.3,4.6);
    text('книжкой.рф',105,285.4,3.5,'#666666');
  };
  const grid = (cols,rows,cut=false) => {
    const step = (x,y,dx,dy) => {
      const length = Math.hypot(dx,dy);
      const p = n => ({x:x+dx*n/length, y:y+dy*n/length});
      if (cut) {
        for (let k=0; k<length; k+=4) line(p(k),p(Math.min(k+2,length)),.24,'#888888');
      } else line(p(0),p(length),.27,'#999999');
    };
    for(let i=0;i<=cols;i++) step(11+i*188/cols,30,0,248);
    for(let j=0;j<=rows;j++) step(11,30+j*248/rows,188,0);
    return i => ({ x:11+(i%cols+.5)*188/cols, y:30+Math.floor(i/cols)*248/rows });
  };
  const chart = (c,x,y,w,h,angle=0,scale=1.35,draw=true,color) => {
    const points = figura(c,w,h,angle).map(p => ({x:x+p.x-w/2,y:y+p.y-h/2,r:radius(p.mag)*scale}));
    const edges = c.lines.map(([a,b]) => [points[a],points[b]]);
    if(draw) for (const [a,b] of edges) line(a,b,.44,color);
    for (const p of points) circle(p.x,p.y,p.r);
    return { points,edges };
  };
  return { parts, text, line, circle, head, grid, chart };
}

function atlas(l,i) {
  const [month,hour,keys,tip,more] = seasons[i];
  const time = String(hour).padStart(2,'0') + ':00';
  l.head('Звёздное небо. ' + SEZON[i], `15 ${MES[month-1]} 2027 года, ${time} МСК · 55° с. ш., 37,6° в. д. · Звёзды выше 2°`);
  const x = 105, y = 125, k = 84/90;
  const map = p => ({ x:x+k*p.x, y:y+k*p.y });
  const groups = karta(month,hour).groups.map(g => ({
    ...g, stars:g.stars.filter(p => p.alt > 2), lines:g.lines.filter(([a,b]) => a.alt > 2 && b.alt > 2),
  }));
  l.circle(x,y,84,'none',ink,.45);
  for (const [t,px,py] of [['С',105,38],['Ю',105,217.5],['В',14,127],['З',196,127]]) l.text(t,px,py,6);
  for(const g of groups) for(const [a,b] of g.lines) l.line(map(a),map(b),.27,'#666666');
  for(const g of groups) for(const p of g.stars) {
    const q = map(p);
    l.circle(q.x,q.y,k*radius(p.mag)*.77);
  }
  const labels = podpisi(groups,keys.split(' '),(t,s) => shirina(t,s,true),5,6);
  if(labels.length !== 6) throw Error('Нет места для подписи на карте ' + month);
  labels.forEach((q,j) => {
    const p = map(q);
    l.text(q.name,p.x,p.y+1.55,k*5);
    l.text(q.name+' – '+poId(q.id).name,j%2 ? 152 : 58,228+Math.floor(j/2)*8,4.7);
  });
  l.line({x:14,y:250},{x:196,y:250});
  l.text('Подними лист над головой и направь букву С на север.',105,259,5);
  l.text(tip,105,268,4.8);
  l.text(more,105,276,4.8);
}

function kartochki(l,i) {
  l.head('Карточки созвездий · ' + (i+1), 'Разрежь по пунктиру. Закрой название и узнай фигуру по звёздам.');
  const cell = l.grid(3,3,true);
  cards[i].split(' ').map(poId).forEach((c,j) => {
    const { x,y } = cell(j);
    l.text(c.name,x,y+10,5.2);
    l.chart(c,x,y+35,49,34,0,1.17);
    l.text(c.main,x,y+64,5.3);
    l.text(c.id === 'UMi' ? 'Круглый год' : c.best.split('.')[0],x,y+75,4.5);
  });
}

function tochki(l,otvet,cell) {
  join.forEach(([id,seq],i) => {
    const {x,y} = cell(i), c = poId(id);
    const h = otvet ? 24 : 64;
    const middle = y + (otvet ? 19 : 54);
    const {points,edges} = l.chart(c,x,middle,otvet ? 62 : 70,h,0,otvet ? 1.34 : 1.8,otvet,answer);
    const labels = [];
    const order = [...new Set(seq)];
    for(const [j,index] of order.entries()) {
      const size = otvet ? 6 : 7;
      const box = mesto(points[index],size*.74+.5,size*1.16+.5,points,edges,labels,
        q => Math.abs(q.x-x)+q.w/2 < 44 && Math.abs(q.y-middle)+q.h/2 < (otvet ? 17 : 43));
      if (!box) throw Error('Номер у звезды ' + id + ' ' + j);
      labels.push(box);
      l.text(String(j+1),box.x,box.y+size*.33,size);
    }
    if (otvet) l.text('А' + (i+1) + '. ' + c.name,x,y+45,5.2,answer);
    else {
      l.text('А' + (i+1),x,y+9,5.5);
      l.text(seq.map(n => order.indexOf(n)+1).join(' · '),x,y+108,6.2);
    }
  });
}

function uznay(l,otvet,cell) {
  guess.forEach(([id,angle],j) => {
    const i = j + (otvet ? 4 : 0);
    const {x,y} = cell(i), c = poId(id);
    l.chart(c,x,y+(otvet ? 19 : 33),otvet ? 56 : 72,otvet ? 29 : 43,angle,otvet ? 1 : 1.45);
    const code = 'Б'+(j+1);
    if (otvet) l.text(code+'. '+c.name,x,y+45,5.2,answer);
    else {
      l.text(code,x-38,y+72,5.5);
      l.line({x:x-30,y:y+73},{x:x+41,y:y+73});
    }
  });
}

export function listSozv(id) {
  const i = LISTY.findIndex(q => q.id === id);
  if(i < 0) throw Error('Неизвестный лист ' + id);
  const l = list();
  if(i < 4) atlas(l,i);
  else if(i < 6) kartochki(l,i-4);
  else if(i === 6) {
    l.head('Соедини звёзды', 'Веди линию по номерам под каждой схемой. Начни с единицы.');
    tochki(l,false,l.grid(2,2));
  } else if(i === 7) {
    l.head('Узнай созвездие', 'Подпиши каждую фигуру. Рисунки немного повёрнуты.');
    uznay(l,false,l.grid(2,3));
  } else {
    l.head('Ответы к двум листам', 'А – проверь линии между звёздами. Б – сравни названия.');
    const cell = l.grid(2,5);
    tochki(l,true,cell);
    uznay(l,true,cell);
  }
  return l.parts;
}
