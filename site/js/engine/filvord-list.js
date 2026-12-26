/**
 * Листы А4 для филвордов и поиска слов.
 * Формат частей совпадает с engine/list.js: путь {d,m,fill,stroke,lw},
 * текст {t,x,y,size,c,sleva,zhirno}; координаты в миллиметрах.
 *
 * listyFilvord({vid,tema,vozrast,shirina,vysota,slova,napravleniya,skolko,na},rnd)
 *   vid: 'filvord' (по клеткам, без диагоналей) или 'poisk' (по прямым).
 *   tema – название темы, vozrast – '6–7', '8–9', '10–12' (по умолчанию 6–7).
 *   shirina, vysota – целые 1..12 (поддерживаемые размеры печати).
 *   skolko – число заданий 1..40; na – 1 или 2 задания на листе.
 *   napravleniya – список векторов или объект направлений из filvord.js;
 *   используется только для poisk.
 * listIzIgry({bukvy,slova},{vid,tema,vozrast,na,napravleniya}) печатает
 *   уже полученную сетку без регенерации; копирует и проверяет её.
 * Все функции возвращают {listy,zadaniya,listovZadaniy,listovOtvetov}.
 *   Первые listovZadaniy листов – задания, затем ответы под теми же номерами.
 * GOTOVYE – 40 именованных стабильных наборов с id; listGotovyy(id)
 *   выдаёт 1 лист задания и 1 лист ответа с неизменным seed.
 * Для 6–7 лет не уменьшаем размеры букв поля ниже 10.5 мм em (в PT Sans
 * высота прописной буквы около 7.3 мм). Если два задания не вмещаются,
 * покажите сообщение и предложите один лист на задание.
 */
import {sozdat,poisk} from './filvord.js';
import {NABORY} from './filvord-slova.js';
const INK='#222222',GRAY='#666666',LINE='#9a9a9a';
const f=n=>Number(n.toFixed(4));
const fail=t=>{throw Error(t);};
const text=(t,x,y,size=4.4,sleva=false,zhirno=false,c=INK)=>({t,x:f(x),y:f(y),size:f(size),c,sleva,zhirno});
const path=(d,lw=.4,stroke=INK,fill='none')=>({d,m:[0,0,1],stroke,fill,lw});
const line=(x,y,x2,y2,lw=.35,c=INK)=>path('M'+f(x)+' '+f(y)+'L'+f(x2)+' '+f(y2),lw,c);
const rect=(x,y,w,h,lw=.4,c=INK)=>path('M'+f(x)+' '+f(y)+'H'+f(x+w)+'V'+f(y+h)+'H'+f(x)+'Z',lw,c);
const seedRnd=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function checkedRnd(rnd){if(typeof rnd!=='function')fail('Передайте функцию rnd.');return ()=>{const x=rnd();if(typeof x!=='number'||!Number.isFinite(x)||x<0||x>1)fail('Функция rnd должна возвращать число от 0 до 1.');return x;};}
function options(o={}){
  const {vid='filvord',tema='Свои слова',vozrast='6–7',na=1,napravleniya}=o;
  if(!['filvord','poisk'].includes(vid))fail('Выберите филворд или поиск слов.');
  if(typeof tema!=='string'||!tema.trim()||tema.length>100)fail('Введите короткое название темы.');
  if(!['6–7','8–9','10–12'].includes(vozrast))fail('Выберите возраст 6–7, 8–9 или 10–12.');
  if(na!==1&&na!==2)fail('Выберите одно или два задания на листе.');
  return {vid,tema:tema.trim(),vozrast,na,napravleniya};
}
function normalized(p,opts,nomer){
  if(!p||!Array.isArray(p.bukvy)||!p.bukvy.length||p.bukvy.length>12||!Array.isArray(p.bukvy[0]))fail('Для печати выберите поле до 12×12.');
  const h=p.bukvy.length,w=p.bukvy[0].length;
  if(!w||w>12||p.bukvy.some(row=>!Array.isArray(row)||row.length!==w||row.some(v=>typeof v!=='string'||!/^[А-ЯЁ]$/.test(v))))fail('В сетке должны быть русские заглавные буквы.');
  if(!Array.isArray(p.slova)||!p.slova.length)fail('В задании нет слов.');
  const all=new Set(),names=new Set(),slova=p.slova.map(s=>{
    if(!s||typeof s.slovo!=='string'||!/^[А-ЯЁ]+$/.test(s.slovo)||names.has(s.slovo)||!Array.isArray(s.put)||s.put.length!==s.slovo.length)fail('Неверный список слов или путей.');
    names.add(s.slovo);const used=new Set();
    let dx=null,dy=null;
    const put=s.put.map((v,i)=>{
      if(!Array.isArray(v)||v.length!==2||!v.every(Number.isInteger))fail('Неверные координаты слова.');
      const [x,y]=v,key=x+','+y;
      if(x<0||x>=w||y<0||y>=h||p.bukvy[y][x]!==s.slovo[i]||used.has(key))fail('Путь слова не совпадает с буквами поля.');
      if(i){const old=s.put[i-1],a=x-old[0],b=y-old[1];
        if(opts.vid==='filvord'&&Math.abs(a)+Math.abs(b)!==1)fail('Слова филворда должны соединять клетки по сторонам.');
        if(opts.vid==='poisk'&&(Math.max(Math.abs(a),Math.abs(b))!==1||i>1&&(a!==dx||b!==dy)))fail('В поиске слов путь должен быть прямым.');
        dx=a;dy=b;
      }
      if(opts.vid==='filvord'&&all.has(key))fail('Слова филворда не должны пересекаться.');
      used.add(key);all.add(key);return [x,y];
    });
    return {slovo:s.slovo,put};
  });
  if(opts.vid==='filvord'&&all.size!==w*h)fail('В филворде должны быть заняты все клетки.');
  return {nomer,bukvy:p.bukvy.map(r=>r.slice()),slova,tema:opts.tema,vid:opts.vid,vozrast:opts.vozrast,napravleniya:opts.napravleniya};
}
const chunks=(a,k)=>Array.from({length:Math.ceil(a.length/k)},(_,i)=>a.slice(i*k,(i+1)*k));
function caption(tema,vid){
  const kind=vid==='filvord'?'Филворд':'Найди слова';
  return kind+' – '+tema;
}
function title(t,x,y,maxW,maxFont){
  // Для кириллического PT Sans консервативно учитываем 0,8 em на букву.
  return text(t,x,y,Math.min(maxFont,maxW/Math.max(1,t.length*.8)));
}
function directionsText(p){
  const v=p.napravleniya;
  if(Array.isArray(v)){
    const names={'1,0':'вправо','0,1':'вниз','-1,0':'влево','0,-1':'вверх','1,1':'по диагонали ↘','-1,1':'по диагонали ↙','1,-1':'по диагонали ↗','-1,-1':'по диагонали ↖'};
    const ar=v.map(d=>Array.isArray(d)?names[d.join(',')]:String(d)).filter(Boolean);
    return 'По прямой: '+ar.join(', ')+'.';
  }
  if(v&&typeof v==='object'){
    const diag=v.diagonali||v.diagonalnye||v.diagonal||v['диагонали']||v['диагональные'];
    const reverse=v.obratnye||v.obratno||v.reverse||v['обратные'];
    const a=[];
    if(v.vpravo!==false&&v.pravo!==false&&v.right!==false&&v['вправо']!==false)a.push('вправо');
    if(v.vniz!==false&&v.down!==false&&v['вниз']!==false)a.push('вниз');
    if(diag)a.push('по диагонали вниз');
    if(reverse)a.push('и в обратных направлениях');
    return 'По прямой: '+a.join(', ').replace(', и ',' и ')+'.';
  }
  const dirs=new Set(p.slova.filter(s=>s.put.length>1).map(s=>{const [a,b]=s.put;return [b[0]-a[0],b[1]-a[1]].join(',');}));
  return [...dirs].every(d=>d==='1,0'||d==='0,1')?'По прямой: вправо и вниз.':'По прямой: в разных направлениях.';
}
function header(group,answer){
  const p=group[0],t=caption(p.tema,p.vid);
  const out=[title(answer?t+': ответы':t,105,18,185,7.2)];
  if(answer)out.push(text('Сверьте номера и выделенные пути слов.',105,26,4.1,false,false,GRAY));
  else{
    out.push(title(p.vid==='filvord'?'Соединяйте соседние клетки по сторонам.':directionsText(p),105,26,185,4.1));
    out.push(text('Имя',12,35,4.4,true),line(25,35.6,118,35.6,.3,GRAY),text('Возраст '+p.vozrast+' лет',130,35,4.1,true));
  }
  return out;
}
function cellOutline(put,x0,y0,c){
  const set=new Set(put.map(([x,y])=>x+','+y)),out=[];
  const boundary=(x,y,a,b)=>{out.push('M'+f(x)+' '+f(y)+'L'+f(a)+' '+f(b));};
  for(const [x,y] of put){
    const X=x0+x*c,Y=y0+y*c;
    if(!set.has((x-1)+','+y))boundary(X,Y,X,Y+c);
    if(!set.has((x+1)+','+y))boundary(X+c,Y,X+c,Y+c);
    if(!set.has(x+','+(y-1)))boundary(X,Y,X+c,Y);
    if(!set.has(x+','+(y+1)))boundary(X,Y+c,X+c,Y+c);
  }
  return path(out.join(''),.75,INK);
}
function capsule(put,x0,y0,c){
  const point=([x,y])=>[x0+(x+.5)*c,y0+(y+.5)*c],a=point(put[0]),b=point(put[put.length-1]);
  const R=c*.39;
  if(put.length===1){const [x,y]=a;
    return path('M'+f(x-R)+' '+f(y)+'C'+f(x-R)+' '+f(y-R*1.333)+' '+f(x+R)+' '+f(y-R*1.333)+' '+f(x+R)+' '+f(y)+'C'+f(x+R)+' '+f(y+R*1.333)+' '+f(x-R)+' '+f(y+R*1.333)+' '+f(x-R)+' '+f(y)+'Z',.6,GRAY);
  }
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),u=[dx/len,dy/len],v=[-dy/len,dx/len];
  const q=(p,along,side)=>[f(p[0]+u[0]*along+v[0]*side),f(p[1]+u[1]*along+v[1]*side)].join(' ');
  return path('M'+q(a,0,R)+'L'+q(b,0,R)+'C'+q(b,R*1.333,R)+' '+q(b,R*1.333,-R)+' '+q(b,0,-R)+'L'+q(a,0,-R)+'C'+q(a,-R*1.333,-R)+' '+q(a,-R*1.333,R)+' '+q(a,0,R)+'Z',.6,GRAY);
}
function grid(p,x,y,c,answer,fontsize){
  const w=p.bukvy[0].length,h=p.bukvy.length,gw=w*c,gh=h*c,out=[];
  for(let i=1;i<w;i++)out.push(line(x+i*c,y,x+i*c,y+gh,.24,LINE));
  for(let i=1;i<h;i++)out.push(line(x,y+i*c,x+gw,y+i*c,.24,LINE));
  out.push(rect(x,y,gw,gh,.55,INK));
  if(answer)for(const word of p.slova)out.push(p.vid==='filvord'?cellOutline(word.put,x,y,c):capsule(word.put,x,y,c));
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)out.push(text(p.bukvy[j][i],x+(i+.5)*c,y+(j+.5)*c+fontsize*.33,fontsize));
  return out;
}
function wordsParts(words,x,y,w,h,young){
  const wordsSorted=words.map(q=>q.slovo).sort((a,b)=>a.localeCompare(b,'ru'));
  const sizes=young?[5.6,5.2,4.8,4.3]:[4.8,4.4,4,3.6],space=4;
  // Выберите самый крупный шрифт, при котором весь список помещается.
  for(const size of sizes){
    const lineH=size*1.48,maxRows=Math.floor(h/lineH);
    if(maxRows<1)continue;
    const cols=Math.ceil(wordsSorted.length/maxRows),cw=(w-space*(cols-1))/cols;
    if(wordsSorted.some(t=>t.length*size*.8>cw))continue;
    return wordsSorted.map((t,i)=>text(t,x+Math.floor(i/maxRows)*(cw+space),y+(i%maxRows)*lineH+size*.9,size,true,false));
  }
  // Редкие очень длинные пользовательские слова переносим по клеткам
  // текста без дефиса; продолжение той же записи отмечаем отступом.
  const size=young?4.3:3.6,lineH=size*1.48,maxRows=Math.floor(h/lineH);
  for(let cols=1;cols<=Math.min(12,wordsSorted.length);cols++){
    const cw=(w-space*(cols-1))/cols,cap=Math.floor(cw/(size*.8));
    if(cap<2||maxRows<1)continue;
    const out=[];let col=0,row=0,good=true;
    for(const word of wordsSorted){
      const pieces=[word.slice(0,cap)];let tail=word.slice(cap);
      while(tail){pieces.push(tail.slice(0,cap-1));tail=tail.slice(cap-1);}
      if(pieces.length>maxRows){good=false;break;}
      if(row+pieces.length>maxRows){col++;row=0;}
      if(col>=cols){good=false;break;}
      pieces.forEach((t,i)=>out.push(text(t,x+col*(cw+space)+(i?size*.8:0),y+(row+i)*lineH+size*.9,size,true,false)));
      row+=pieces.length;
    }
    if(good)return out;
  }
  fail('Список слов не помещается. Выберите одно задание на листе или сократите список.');
}
function layout(p,area,answer,na){
  const {x,y,w,h}=area,W=p.bukvy[0].length,H=p.bukvy.length,young=p.vozrast==='6–7'&&!answer;
  const out=[text('№ '+p.nomer,x+1,y+4.5,4.5,true,true)];
  let c,gx,gy=y+8,wx,wy,ww,wh;
  if(na===1){
    // Большая сетка над списком. Оставляем 52 мм минимум для слов.
    c=Math.min(20,(w-6)/W,(h-62)/H);
    gx=x+(w-W*c)/2;wx=x+4;wy=gy+H*c+9;ww=w-8;wh=y+h-wy-1;
    out.push(text('Слова',wx,wy-3,4.4,true,true));
  }else{
    // Сетка слева, слова справа. Поле 8×8 сохраняет крупные буквы.
    c=Math.min(18,114/W,(h-11)/H);
    gx=x+2;wx=gx+W*c+6;wy=gy+6;ww=x+w-wx-1;wh=y+h-wy-1;
    out.push(text('Слова',wx,wy-2,4.3,true,true));
  }
  const size=Math.min(15,c*.82);
  if(c<=0||young&&size<10.5)fail('Крупные буквы для 6–7 лет не помещаются. Выберите меньшее поле или одно задание на листе.');
  out.push(...grid(p,gx,gy,c,answer,size),...wordsParts(p.slova,wx,wy,ww,wh,young));
  return out;
}
function sheet(group,answer,na){
  const out=header(group,answer),Y=answer?35:43,H=285-Y,gap=5,ch=(H-gap*(na-1))/na;
  group.forEach((p,i)=>out.push(...layout(p,{x:11,y:Y+i*(ch+gap),w:188,h:ch},answer,na)));
  return out;
}
function render(zadaniya,na){
  const groups=chunks(zadaniya,na),zad=groups.map(g=>sheet(g,false,na)),answers=groups.map(g=>sheet(g,true,na));
  return {listy:[...zad,...answers],zadaniya,listovZadaniy:zad.length,listovOtvetov:answers.length};
}
export function listIzIgry(zadanie,o={}){
  const opts=options(o);
  return render([normalized(zadanie,opts,1)],opts.na);
}
export function listyFilvord(settings,rnd){
  if(!settings||typeof settings!=='object')fail('Укажите настройки листов.');
  const opts=options(settings),{shirina,vysota,slova,skolko=1}=settings,r=checkedRnd(rnd);
  if(!Number.isInteger(shirina)||!Number.isInteger(vysota)||shirina<1||shirina>12||vysota<1||vysota>12)fail('Выберите размер печатного поля до 12×12.');
  if(!Number.isInteger(skolko)||skolko<1||skolko>40)fail('Укажите от 1 до 40 заданий.');
  if(!Array.isArray(slova)||!slova.length)fail('Добавьте слова.');
  const zadaniya=[];
  for(let i=0;i<skolko;i++){
    const p=opts.vid==='filvord'?sozdat(slova,shirina,vysota,r):poisk(slova,shirina,vysota,r,{napravleniya:opts.napravleniya});
    zadaniya.push(normalized(p,opts,i+1));
  }
  return render(zadaniya,opts.na);
}
// 40 различных тем, по 20 в каждом виде. Возраст и слова из проверенного банка.
// Для филворда размер выбирается из достижимых сумм длин, а для поиска
// используется небольшая выборка слов, каждое из которых помещается.
const FIL=['Животные леса','Домашние животные','Птицы','Насекомые','Цветы','Деревья','Овощи','Фрукты','Одежда','Посуда','Школа','Транспорт','Рыбы','Грибы и ягоды','Обувь','Спорт','Музыка','Профессии','География','Биология'];
const POISK=['Погода','Времена года','Море','Кухня','Игрушки','Сказка','Семья','Дом','Новый год','Весна','Горы','Театр','Цирк','Инструменты','Математика','Русский язык','Космос','История','Ориентирование','Водный транспорт'];
function reachable(words,n){const a=new Uint8Array(n+1);a[0]=1;for(const s of words)for(let i=n;i>=s.length;i--)if(a[i-s.length])a[i]=1;return !!a[n];}
function ready(tema,vid,i){
  const p=NABORY.find(q=>q.nazvanie===tema);
  if(!p)fail('Не найдена тема '+tema+'.');
  const young=p.vozrast==='6–7',middle=p.vozrast==='8–9',seed=171827+i*7919;
  const sizes=young?[6,8]:middle?[8,10,6]:[10,8,6,12];
  let n,slova;
  if(vid==='filvord'){
    n=sizes.find(n=>reachable(p.slova,n*n));
    if(!n)fail('Для готового филворда нет подходящего размера: '+tema+'.');
    slova=p.slova.slice();
  }else{
    n=young?6:middle?8:10;
    const max=young?6:middle?8:10,r=seedRnd(seed),words=p.slova.filter(s=>s.length<=n);
    for(let j=words.length-1;j>0;j--){const k=Math.floor(r()*(j+1));[words[j],words[k]]=[words[k],words[j]];}
    slova=[];
    for(const s of words){if(slova.some(q=>q.includes(s)||s.includes(q)||[...q].reverse().join('')===s))continue;slova.push(s);if(slova.length>=max)break;}
    if(!slova.length)fail('Для готового поиска нет слов: '+tema+'.');
  }
  const napravleniya=young?{vpravo:true,vniz:true}:middle?{diagonali:true}:{diagonali:true,obratnye:true};
  return {id:'f'+String(i+1).padStart(2,'0'),nazvanie:caption(tema,vid),tema,vid,vozrast:p.vozrast,slozhnost:p.slozhnost,shirina:n,vysota:n,slova,napravleniya,seed};
}
export const GOTOVYE=[...FIL.map((p,i)=>ready(p,'filvord',i)),...POISK.map((p,i)=>ready(p,'poisk',i+FIL.length))];
export function listGotovyy(id){
  const q=GOTOVYE.find(p=>p.id===id);
  if(!q)fail('Готовое задание не найдено.');
  return listyFilvord({...q,skolko:1,na:1},seedRnd(q.seed));
}

