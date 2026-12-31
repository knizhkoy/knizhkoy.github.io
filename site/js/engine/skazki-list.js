// Чистый движок печатных листов. Координаты в миллиметрах, без DOM.
import {shirina} from './shirina.js';
import {kart,esc,bukva} from './skazki.js';
import {planMiniBook8} from './layouts.js';
const P={w:210,h:297}, L={w:297,h:210};
const ink='#222', pink='#c2185b';
export function wrap(text,width,size=4.6,bold=false){
 const rows=[];let row='';
 for(const word of String(text).split(/\s+/).filter(Boolean)){
  const next=row?row+' '+word:word;
  if(shirina(next,size,bold)<=width*.97){row=next;continue;}
  if(row)rows.push(row);
  if(shirina(word,size,bold)>width*.97)throw Error('Слишком длинное слово: '+word);
  row=word;
 }
 if(row)rows.push(row);return rows;
}
const text=(s,x,y,size=4.6,bold=false,align='start',color=ink)=>({type:'text',s,x,y,size,bold,align,color});
const line=(x1,y1,x2,y2,dash=false,color='#666',sw=.3)=>({type:'line',x1,y1,x2,y2,dash,color,sw});
const rect=(x,y,w,h,color='none',stroke='#777',dash=false)=>({type:'rect',x,y,w,h,color,stroke,dash});
const poly=(points,fill='none',color=ink)=>({type:'poly',points,fill,color});
const img=(file,x,y,w,h=w)=>({type:'img',file,x,y,w,h});
function block(s,x,y,w,size=4.6,bold=false,align='start',color=ink,leading=size*1.22){
 const rows=wrap(s,w,size,bold);return rows.map((r,i)=>text(r,x,y+i*leading,size,bold,align,color));
}
function title(a,s,sub){
 let head=block(s,105,18,184,7,true,'middle');
 a.push(...head);
 a.push(...block(sub,105,head[head.length-1].y+8,184,4.6,false,'middle'));
 return a[a.length-1].y+7;
}
function sheet(parts,size=P,label=''){return {...size,parts,label};}
const bookPlan=planMiniBook8(8);
export const positions=bookPlan.cells;
function minibook(d,bw){
 let parts=[];
 for(const c of positions){
  const w=297/4,h=105,n=c.page,x=c.col*w,y=c.row*h;
  const p=[];
  // Each panel has 10 mm margin at both outside and inside edges; sheet remains full-size for folding.
  if(n===1){
   const title=block(d.name,w/2,17,w-20,6.4,true,'middle');
   p.push(...title);
   const top=title[title.length-1].y+5,sz=Math.min(54,79-top);
   p.push(img(kart(d,d.pageImages[n-1],bw,true),(w-sz)/2,top,sz),...block(d.id==='tri-medvedya'?'По Л. Н. Толстому':'Русская народная сказка',w/2,85,w-20,4.4,false,'middle'));
  }else{
   const lines=wrap(d.book[n-1],w-20,4.4);
   const lineHeight=5.35;
   const textBottom=89;
   const first=textBottom-(lines.length-1)*lineHeight;
   const size=Math.min(54,first-15);
   if(size<24)throw Error(d.id+' '+n+' слишком длинная страница');
   p.push(img(kart(d,d.pageImages[n-1],bw,true),(w-size)/2,10,size));
   p.push(...lines.map((r,i)=>text(r,w/2,first+i*lineHeight,4.4,false,'middle')));
  }
  p.push(text(String(n),w/2,95,3.4,false,'middle'));
  parts.push({type:'group',x,y,w,h,rotate:c.rotate,parts:p});
 }
 for(let i=1;i<4;i++)parts.push(line(i*297/4,0,i*297/4,210,true));
 parts.push(line(0,105,74.25,105,true),line(222.75,105,297,105,true),line(74.25,105,222.75,105,false,ink,.6));
 // Ножницы: два кольца и лезвия, не зависит от наличия знака в шрифте.
 parts.push(...scissors(76,105));
 return sheet(parts,L,bw?'Книжка для раскрашивания':'Цветная книжка');
}
function scissors(x,y){
 return [{type:'circle',x:x-4,y:y-2,r:1.4,stroke:ink},{type:'circle',x:x-4,y:y+2,r:1.4,stroke:ink},line(x-3,y-1,x+3,y+1,false,ink,.45),line(x-3,y+1,x+3,y-1,false,ink,.45)];
}
function arrow(x,y,x2,y2){const a=Math.atan2(y2-y,x2-x),i=3;return [line(x,y,x2,y2,false,ink,.6),poly([[x2,y2],[x2-i*Math.cos(a-.5),y2-i*Math.sin(a-.5)],[x2-i*Math.cos(a+.5),y2-i*Math.sin(a+.5)]],ink,ink)];}
const steps=[
 'Распечатай лист А4 лёжа, в масштабе 100%.',
 'Сложи лист вдоль длинной стороны. Разверни.',
 'Сложи пополам поперёк, затем края к середине. Разверни.',
 'Попроси взрослого разрезать по сплошной линии.',
 'Сложи вдоль и сдвинь короткие края к середине.',
 'Закрой выступающие страницы. Обложка должна быть спереди.'
];
function fold(d){
 const p=[];const start=title(p,d?'Как сложить: '+d.name:'Как сложить книжку-малышку','Складывай по пунктиру. Разрез делает взрослый.');
 for(let i=0;i<6;i++){
  const x=12+(i%2)*94,y=start+Math.floor(i/2)*81;
  p.push(rect(x,y,92,77),text(String(i+1),x+5,y+8,6,true));
  const X=x+14,Y=y+9,W=64,H=34;
  if(i<4){
   p.push(rect(X,Y,W,H,'#fff',ink));
   if(i===0||i===3){
    for(let j=1;j<4;j++)p.push(line(X+W*j/4,Y,X+W*j/4,Y+H,true));
   }
   if(i===0||i===1||i===3)p.push(line(X,Y+H/2,X+W,Y+H/2,true));
   if(i===0){
    const order=[5,4,3,2,6,7,8,1];order.forEach((n,j)=>p.push(text(String(n),X+W/8+j%4*W/4,Y+H/4+Math.floor(j/4)*H/2+1.5,4.4,false,'middle')));
   }
   if(i===1)p.push(...arrow(X+W/2,Y+H-2,X+W/2,Y+4));
   if(i===2){for(let j=1;j<4;j++)p.push(line(X+W*j/4,Y,X+W*j/4,Y+H,true));p.push(...arrow(X+3,Y+H/2,X+W/2-2,Y+H/2),...arrow(X+W-3,Y+H/2,X+W/2+2,Y+H/2));}
   if(i===3)p.push(line(X+W/4,Y+H/2,X+3*W/4,Y+H/2,false,ink,.8),...scissors(X+W/4,Y+H/2));
  } else if(i===4){
   p.push(poly([[X,Y+H/2],[X+W/3,Y+H/2],[X+W/2,Y+3],[X+2*W/3,Y+H/2],[X+W,Y+H/2],[X+2*W/3,Y+H/2],[X+W/2,Y+H-3],[X+W/3,Y+H/2]],'#fff'),...arrow(X-2,Y+H/2-6,X+W/3-3,Y+H/2-6),...arrow(X+W+2,Y+H/2-6,X+2*W/3+3,Y+H/2-6));
  }else{
   p.push(rect(X+20,Y,27,35,'#fff',ink),rect(X+16,Y+2,27,35,'#fff',ink),rect(X+12,Y+4,27,35,'#fff',ink));
   if(d)p.push(img(kart(d,d.pageImages[0],false,true),X+15,Y+7,21));
   else p.push(text('1',X+25.5,Y+24,8,true,'middle'));
  }
  p.push(...block(steps[i],x+5,y+52,82,4.6));
 }
 return sheet(p,P,'Сложение книжки');
}
function scenes(d,numbered){
 const p=[];const subtitle=numbered?'Расскажи сказку по картинкам.':'Вырежи с взрослым и разложи по ходу сказки.';
 let start=title(p,d.name+': '+(numbered?'пересказ':'порядок событий'),subtitle);
 const alternate=d.id==='lisa-i-zhuravl';
 if(alternate)p.push(...block('Одна сцена показывает, как друзья могли бы помириться. Отложи её.',105,start,184,4.4,false,'middle'));
 start=alternate?start+8:start;
 const seq=numbered?d.order:[d.order[4],d.order[0],d.order[7],d.order[2],d.order[8],d.order[1],d.order[5],d.order[3],d.order[6]];
 const h=(283-start)/3;
 for(let i=0;i<9;i++){
  const x=12+(i%3)*62,y=start+Math.floor(i/3)*h;
  p.push(rect(x,y,62,h,'none','#777',!numbered));
  const size=Math.min(56,h-10);
  p.push(img(kart(d,seq[i],false,true),x+(62-size)/2,y+2,size));
  if(numbered)p.push(text(alternate&&seq[i]===9?'Могли бы помириться':String(i+1),x+31,y+h-4,4.5,true,'middle'));
  else p.push(line(x+23,y+h-5,x+39,y+h-5));
 }
 return sheet(p,P,numbered?'Пересказ':'Порядок событий');
}
function theatre(d){
 const p=[];let start=2+title(p,d.name+': театр','Нарисуй героев. Вырежи с взрослым, отогни подставки.');
 for(let i=0;i<6;i++){
  const x=12+(i%2)*94,y=start+Math.floor(i/2)*80;
  p.push(rect(x+2,y,88,66,'none',ink),rect(x+2,y+66,88,12,'none',ink),line(x+2,y+66,x+90,y+66,true));
  p.push(...block(d.theatre[i],x+46,y+8,80,5,true,'middle'));
  p.push(rect(x+7,y+15,78,46,'none','#bbb',true),text('Подставка',x+46,y+74,4.4,false,'middle'));
 }
 return sheet(p,P,'Театр');
}
function diary(d){
 const p=[];let y=title(p,d.name+': читательский дневник','Заполни после чтения. Пиши своими словами.');
 p.push(text('Дата:',12,y+4,5,true),line(30,y+5,104,y+5),text('Имя:',112,y+4,5,true),line(128,y+5,198,y+5));
 y+=20;
 const groups=[['Автор или народ',1],['Главные герои',2],['Краткое содержание',5],['Главная мысль',2],['Мой любимый эпизод',2]];
 for(const [s,n] of groups){
  p.push(text(s,12,y,5,true));y+=3;
  for(let j=0;j<n;j++){y+=9;p.push(line(12,y,198,y));}
  y+=10;
 }
 // bottom illustration field: enough for child's brief drawing
 p.push(text('Мой рисунок',12,y,5,true),rect(12,y+4,186,284-y-4,'none','#777'));
 return sheet(p,P,'Читательский дневник');
}
function testSheet(d,answer){
 const p=[];const start=title(p,d.name+(answer?': ответы':': тест'),answer?'Сверь свои ответы с ключом.':'Выбери один ответ в каждом вопросе.');
 for(let col=0;col<2;col++){
  const blocks=d.quiz.slice(col*4,col*4+4).map((q,j)=>{
   const x=12+col*94,b=[];let y=0;
   b.push(...block((col*4+j+1)+'. '+q.q,x,y,88,5.4,true));y=b[b.length-1].y+8;
   q.options.forEach((s,i)=>{
    b.push(...block(bukva(i)+') '+s,x+2,y,85,5.2,false,'start',answer&&q.answer===i?pink:ink));
    y=b[b.length-1].y+8;
   });
   return {parts:b,height:b[b.length-1].y};
  });
  const gap=(278-start-blocks.reduce((sum,b)=>sum+b.height,0))/3;
  if(gap<6)throw Error('Тест не помещается: '+d.id+' '+gap);
  let y=start;
  for(const b of blocks){p.push(...b.parts.map(q=>({...q,y:q.y+y})));y+=b.height+gap;}
 }
 p.push(line(105,start-4,105,282,false,'#bbb',.25));
 return sheet(p,P,answer?'Ответы теста':'Тест');
}
export function listySkazki(d,type){
 if(type==='slozhit')return [fold(d)];
 if(!d)throw Error('Нет сказки');
 switch(type){
 case 'knizhka':return [minibook(d,false)];case 'raskraska':return [minibook(d,true)];
 case 'pereskaz':return [scenes(d,true)];case 'poryadok':return [scenes(d,false)];
 case 'teatr':return [theatre(d)];case 'dnevnik':return [diary(d)];
 case 'test':return [testSheet(d,false),testSheet(d,true)];
 default:throw Error('Неизвестный лист: '+type);
 }
}
function render(p,resolve){
 const e=esc;
 if(p.type==='text')return '<text x="'+p.x+'" y="'+p.y+'" font-size="'+p.size+'" font-family="PT, sans-serif" font-weight="'+(p.bold?700:400)+'" style="text-anchor:'+p.align+';fill:'+p.color+'">'+e(p.s)+'</text>';
 if(p.type==='line')return '<line x1="'+p.x1+'" y1="'+p.y1+'" x2="'+p.x2+'" y2="'+p.y2+'" stroke="'+p.color+'" stroke-width="'+p.sw+'"'+(p.dash?' stroke-dasharray="2 1.5"':'')+'/>';
 if(p.type==='rect')return '<rect x="'+p.x+'" y="'+p.y+'" width="'+p.w+'" height="'+p.h+'" fill="'+p.color+'" stroke="'+p.stroke+'" stroke-width=".3"'+(p.dash?' stroke-dasharray="2 1.5"':'')+'/>';
 if(p.type==='circle')return '<circle cx="'+p.x+'" cy="'+p.y+'" r="'+p.r+'" fill="none" stroke="'+p.stroke+'" stroke-width=".35"/>';
 if(p.type==='poly')return '<polygon points="'+p.points.map(q=>q.join(',')).join(' ')+'" fill="'+p.fill+'" stroke="'+p.color+'" stroke-width=".4"/>';
 if(p.type==='img')return '<image href="'+e(resolve(p.file))+'" x="'+p.x+'" y="'+p.y+'" width="'+p.w+'" height="'+p.h+'"/>';
 if(p.type==='group')return '<g transform="translate('+p.x+' '+p.y+')'+(p.rotate?' rotate(180 '+p.w/2+' '+p.h/2+')':'')+'">'+p.parts.map(q=>render(q,resolve)).join('')+'</g>';
 throw Error('Неизвестная часть '+p.type);
}
export const svgSkazkiParts=(d,resolve)=>d.parts.map(p=>render(p,resolve)).join('');
export const svgSkazki=(d,resolve)=>'<svg class="sheet" width="'+d.w+'mm" height="'+d.h+'mm" viewBox="0 0 '+d.w+' '+d.h+'"><rect width="'+d.w+'" height="'+d.h+'" fill="#fff"/>'+svgSkazkiParts(d,resolve)+'</svg>';
