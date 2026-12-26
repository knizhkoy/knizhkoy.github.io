import {BIKE_RULES,SIM_RULE} from './znaki-dannye.js';
import {shirina} from './shirina.js';
import {SIGNS,GROUPS,getSign,znakSvg} from './znaki.js';
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(v,x,y,size=4.6,align='middle',color='#222',bold=false)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold?700:400}" style="font-family:PT,Arial,sans-serif;text-anchor:${align};fill:${color}">${E(v)}</text>`;
const box=(x,y,w,h,fill='none',stroke='#777')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width=".35"/>`;
const sz=(id,x,y,n,outline=false)=>znakSvg(id,{outline}).replace('<svg ','<svg x="'+x+'" y="'+y+'" width="'+n+'" height="'+n+'" ');
const cut=(d)=>`<path d="${d}" fill="none" stroke="#777" stroke-width=".35" stroke-dasharray="2 1"/>`;
// Размеры строк и блоков в миллиметрах, как в viewBox листа.
function wrap(text,width,size,bold=false) {
  const rows=[];
  for(const word of text.split(' ')){
    const next=rows.length ? rows[rows.length-1]+' '+word : word;
    if(rows.length && shirina(next,size,bold)<=width) rows[rows.length-1]=next;
    else rows.push(word);
  }
  return rows;
}
function lines(text,x,y,width,size=4.5,align='middle'){
  return wrap(text,width,size).map((row,i)=>t(row,x,y+i*size*1.22,size,align)).join('');
}
function centered(text,x,y,width,height,size){
  const rows=wrap(text,width,size);
  const top=y+height/2+size*.32-(rows.length-1)*size*.61;
  return rows.map((row,i)=>t(row,x,top+i*size*1.22,size)).join('');
}
const title=(n,desc)=>t(n,105,16,Math.min(8,187/shirina(n,1)))+t(desc,105,24,4.6);
const a4=inner=>`<svg class="sheet" xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297"><rect width="210" height="297" fill="white"/>${inner}${t('книжкой.рф',105,287,3.4)}</svg>`;
const matchName=s=>s.name+({'1.22':' (предупреждение)','5.19.1':' (место перехода)'}[s.id]||'');
const ids=['5.19.1','1.23','1.22','3.10','5.16','6.6','6.7','4.5.1','4.4.1','3.9','7.1','7.7','5.17','5.21','5.22','4.5.2','4.5.4','3.1','3.2','1.25','1.1','1.2','2.1','2.5'];

export function poster(n){
  const school=n===24;
  let out=title(school?'Знаки для школьников':'Знаки для детей','Рассмотри форму, цвет и рисунок');
  const wide=['4.5.2','4.5.4','1.1','1.2'];
  const regular=ids.slice(0,n).filter(id=>!wide.includes(id));
  const cols=school?4:3,w=190/cols,h=school?36:63,size=school?4.4:4.8;
  for(let i=0;i<regular.length;i+=cols){
    const row=regular.slice(i,i+cols);
    const labels=row.map(id=>wrap(id+' '+getSign(id).name,w-3,size));
    const z=h-Math.max(...labels.map(a=>a.length))*size*1.17-4;
    const y=29+(i/cols)*h;
    row.forEach((id,j)=>{
      const x=10+(j+.5)*w;
      out+=sz(id,x-z/2,y,z);
      labels[j].forEach((line,k)=>{out+=t(line,x,y+z+size*(1+k*1.17),size);});
    });
  }
  if(school) wide.forEach((id,i)=>{
    const x=10+(i%2)*95,y=i<2?209:250,h=i<2?41:30,z=i<2?22:24;
    out+=sz(id,x+1,y+(h-z)/2,z)+centered(id+' '+getSign(id).name,x+(95+z)/2,y,89-z,h,size);
  });
  return a4(out);
}

export function groupSheet(g){
  const signs=SIGNS.filter(s=>s.group===g);
  const explain=g!==1,cols=signs.length<=4?1:2;
  const size=cols===1?5.2:4.4,step=size*1.16;
  const z=cols===1?Math.min(67,238/signs.length):({1:21,3:23,4:17,5:25})[g];
  let out=title(GROUPS[g-1],explain?'Номер, название и назначение':'Номер и название');
  const rows=[];
  // Последний нечётный знак занимает всю строку. Высоту диктует длиннейшая подпись.
  for(let i=0;i<signs.length;i+=cols){
    const pair=signs.slice(i,i+cols);
    // У 4.1.1 и 4.4.1 длинное пояснение, у соседнего знака – одна строка.
    const left=pair.length===1?190:['4.1.1','4.4.1'].includes(pair[0].id)?119:95;
    const cells=pair.map((s,j)=>{
      const w=j===0?left:190-left, width=w-z-6;
      const name=wrap(s.id+' '+s.name,width,size,true);
      const info=explain?wrap(s.meaning,width,size):[];
      const height=(name.length+info.length)*step+(explain?1:0);
      return {x:10+j*left,w,s,name,info,height};
    });
    rows.push({cells,h:Math.max(z,...cells.map(c=>c.height))});
  }
  const extra=(252-rows.reduce((sum,r)=>sum+r.h,0))/rows.length;
  if(extra<1) throw new Error('Не хватает места на листе группы '+g);
  let y=29;
  for(const row of rows){
    const h=row.h+extra;
    for(const {s,x,w,name,info,height} of row.cells){
      out+=box(x,y,w,h)+sz(s.id,x+2,y+(h-z)/2,z);
      let base=y+(h-height)/2+size*.88;
      for(const label of name){
        out+=t(label,x+z+4,base,size,'start','#222',true);
        base+=step;
      }
      for(const label of info){
        out+=t(label,x+z+4,base+1,size,'start');
        base+=step;
      }
    }
    y+=h;
  }
  return a4(out);
}

export function cards(back=false,offset=0){
  const w=190/3,h=62;
  return a4(title('Карточки дорожных знаков',back?'Оборот с названиями – зеркальная раскладка':'Вырежи карточки вместе со взрослым')
    +ids.slice(offset,offset+12).map((id,i)=>{
      const c=back?2-i%3:i%3,x=10+c*w,y=31+Math.floor(i/3)*h;
      return cut(`M${x} ${y}h${w}v62h-${w}Z`)+(back?centered(matchName(getSign(id)),x+w/2,y,w-6,h,4.6):sz(id,x+w/2-21,y+10,42));
    }).join(''));
}
export function coloring(){
  return a4(title('Раскрась знак правильно','Слева образец цветов, справа раскрась сам')
    +ids.slice(0,12).map((id,i)=>{
      const x=10+(i%3)*190/3,y=31+Math.floor(i/3)*62;
      return sz(id,x+2,y+6,23)+sz(id,x+29,y+1,32,true)
        +centered(getSign(id).name,x+190/6,y+34,59,21,4.4);
    }).join(''));
}
export function match(answer=false){
  const seq=ids.slice(0,8),order=[3,6,1,7,0,4,2,5];
  return a4(title('Найди пару','Соедини знак и его название')+seq.map((id,i)=>{
    const y=30+i*31;
    return sz(id,16,y,26)+[48,109].map(x=>`<circle cx="${x}" cy="${y+13}" r=".85" fill="#222"/>`).join('')
      +lines(matchName(getSign(seq[order[i]])),115,y+14,83,4.6,'start')
      +(answer?`<path d="M48 ${y+13} L109 ${43+order.indexOf(i)*31}" stroke="#c2185b" stroke-width=".8" fill="none"/>`:'');
  }).join(''));
}
export function groupsSheet(){return a4(title('Восемь групп дорожных знаков','Форма помогает узнать группу. Есть исключения.')+GROUPS.map((g,i)=>{let y=31+i*31;return sz(['1.22','2.1','3.1','4.5.1','5.19.1','6.4','7.1','8.15'][i],12,y,27)+lines((i+1)+'. '+g,45,y+10,150,5,'start')+t(['Предупреждение об опасности','Кто едет первым','Запреты','Разрешённое направление или дорожка','Режим участка дороги','Сведения и ориентиры','Услуги','Уточнение другого знака'][i],45,y+22,4.4,'start');}).join(''));}
export function route(){let s=title('Мой безопасный путь','Дом – школа – дом. Нарисуй маршрут со взрослым.');for(let x=10;x<=200;x+=10)s+=cut(`M${x} 32V222`);for(let y=32;y<=222;y+=10)s+=cut(`M10 ${y}H200`);return a4(s+box(10,32,190,190)+t('Условные обозначения',105,231,5.5)+sz('5.19.1',15,237,20)+t('Переход',25,263,4.4)+sz('1.8',58,237,20)+t('Светофор',68,263,4.4)+sz('5.16',103,237,20)+lines(getSign('5.16').name,113,261,46,4.4)+box(157,239,22,16)+t('! ',168,251,8)+t('Опасный участок',168,263,4.4)+t('Отметь дом, школу, дворы, тёмные места и сугробы.',105,279,4.5));}

export function game(){
  const remarks={3:'Дождался отъезда автобуса +1',7:'Зазвонил телефон – стой',10:'Ведёшь велосипед по зебре +1',15:'Мяч на дороге – стой',19:'Смотришь по сторонам +1',23:'Наушники снял +1',26:'Спешишь – стой'};
  let s=title('Дорога домой','Бросай кубик и иди по номерам от старта к дому.');
  s+=t('На клетках с заданием объясни вслух, как поступить безопасно.',105,32,4.6);
  for(let i=0;i<30;i++){
    const r=Math.floor(i/5),c=r%2?4-i%5:i%5,x=10+c*38,y=38+r*38;
    const arrow=i%5===4?'↓':r%2?'←':'→';
    const text=i===0?'Старт':i===29?'Дом':remarks[i];
    s+=box(x,y,38,38,i===0||i===29?'#e6f0fa':'#fff')+t(i+1,x+19,y+10,6)
      +centered(text||arrow,x+19,y+11,34,24,text?4.4:7)
      +(text&&i<29?t(arrow,x+30,y+10,5.5):'');
  }
  return a4(s+t('На «стой» пропусти один ход. +1 – шагни на клетку вперёд.',105,277,4.4));
}

export function ageSheet(){
  let s=title('Где можно кататься','Правила с 1 марта 2027 года');
  const blocks=[
    ...BIKE_RULES,
    ['До 16 лет',SIM_RULE+' СИМ – средства индивидуальной мобильности. На обычном самокате без двигателя соблюдай правила для пешеходов.'],
    ['Обычная зебра','Слезь с велосипеда или СИМ и веди его рядом. Смотри по сторонам.']
  ];
  blocks.forEach(([head,text],i)=>{
    const y=32+i*50;
    s+=box(10,y,190,46)+t(head,105,y+10,7)+centered(text,105,y+12,172,31,5.1);
  });
  return a4(s);
}

export function compare(){
  return a4(title('Пешеходный переход','Не путай предупреждение и место перехода')
    +sz('1.22',25,36,65)+sz('5.19.1',120,36,65)
    +t('1.22',57,111,8)+t('5.19.1',152,111,8)
    +lines('Треугольник предупреждает водителя, что впереди переход. Сам знак не даёт права перейти дорогу в этом месте.',57,124,84,5)
    +lines('Синий квадрат справа по ходу машин. Без разметки показывает ближнюю к водителю границу перехода.',152,124,84,5)
    +sz('5.19.2',75,155,60)
    +lines('5.19.2 – слева по ходу машин. Без разметки показывает дальнюю от водителя границу перехода.',105,225,150,5)
    +lines('Если есть разметка, ширину перехода определяют по ней.',105,253,175,5)
    +lines('Даже на зелёный сначала убедись в безопасности.',105,272,175,5));
}
export const SETS=[['znaki-deti','Дорожные знаки для детей',()=>[poster(12)]],['znaki-shkola','Дорожные знаки для школьников',()=>[poster(24)]],['znaki-gruppy','Дорожные знаки по группам',()=>GROUPS.map((_,i)=>groupSheet(i+1))],['znaki-kartochki','Карточки дорожных знаков',()=>[cards(false,0),cards(true,0),cards(false,12),cards(true,12)]],['znaki-raskraska','Раскраска «Дорожные знаки»',()=>[coloring()]],['znaki-pary','Найди пару дорожному знаку',()=>[match(),match(true)]],['znaki-formy','Восемь групп дорожных знаков',()=>[groupsSheet()]],['znaki-marshrut','Мой безопасный путь в школу',()=>[route()]],['znaki-hodilka','Игра-ходилка «Дорога домой»',()=>[game()]],['znaki-vozrast','Где можно кататься детям',()=>[ageSheet()]],['znaki-perehod','Знаки пешеходного перехода',()=>[compare()]]];
