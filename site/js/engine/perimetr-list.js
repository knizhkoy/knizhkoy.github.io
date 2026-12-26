// Листы А4 «Периметр и площадь». Одинаковые части для экрана, PDF и готовых файлов.
import { FIGURY_PERIMETR, NABORY_PERIMETR, zadachaPerimetr, reshitPerimetr, obratnayaPerimetr } from './perimetr.js';
import { shirina } from './shirina.js';
export { NABORY_PERIMETR };
const C='#222222', G='#888888', GRID='#c7c7c7', RED='#c2185b', GOLD='#fff3c9';
const rd=x=>Math.round(x*1000)/1000;
const text=(t,x,y,size=5,c=C,b=false)=>({t:String(t),x:rd(x),y:rd(y),size,c,sleva:true,zhirno:b});
const mid=(t,x,y,size=5,c=C)=>({t:String(t),x:rd(x),y:rd(y),size,c});
const path=(d,stroke=C,lw=.35,fill)=>({d,m:[0,0,1],stroke,lw,...(fill?{fill}:{})});
const ln=(x,y,X,Y,c=G,lw=.25)=>path('M'+rd(x)+' '+rd(y)+'L'+rd(X)+' '+rd(Y),c,lw);
const poly=(pts,c=C,lw=.6,fill)=>path(pts.map(([x,y],i)=>(i?'L':'M')+rd(x)+' '+rd(y)).join('')+'Z',c,lw,fill);
const box=(x,y,w,h,c=C,lw=.25,fill)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,lw,fill);
const asText=a=>a.map(q=>typeof q==='string'?q:(q.w?q.w+' ':'')+q.c+'/'+q.z).join('');
const fit=(s,size,w,b=true)=>Math.min(size, size*w/shirina(s,size,b));
const wrap=(s,w,size,b=false)=>{
 const r=[];let line='';
 for(const x of String(s).split(' ')){const next=line?line+' '+x:x;if(line&&shirina(next,size,b)>w){r.push(line);line=x;}else line=next;}
 if(line)r.push(line);
 if(r.some(q=>shirina(q,size,b)>w+0.1))throw Error('Строка не помещается.');
 return r;
};
const title=(t,sub)=>[mid(t,105,18,fit(t,8,186)),text(sub,105-shirina(sub,4.6)/2,26,4.6,G)];
const name=()=>[text('Имя:',12,37,4.6),ln(24,38,116,38),text('Дата:',124,37,4.6),ln(138,38,198,38)];
const foot=(i)=>[mid(String(i),105,285,3.8,G),text('книжкой.рф',171,285,3.6,G)];
const chunk=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n));
const what=q=>q.figura==='krug'&&q.chto==='P'?'длина окружности':({P:'периметр',S:'площадь',V:'объём',SP:'площадь поверхности',d:'диаметр',vse:'периметр и площадь'})[q.chto];
const figName=f=>f==='parallelepiped'?'Параллелепипед':FIGURY_PERIMETR[f];
function circle(cx,cy,r,c,fill){
 const k=.55228475*r;
 return path('M'+rd(cx+r)+' '+rd(cy)+'C'+rd(cx+r)+' '+rd(cy+k)+' '+rd(cx+k)+' '+rd(cy+r)+' '+rd(cx)+' '+rd(cy+r)+'C'+rd(cx-k)+' '+rd(cy+r)+' '+rd(cx-r)+' '+rd(cy+k)+' '+rd(cx-r)+' '+rd(cy)+'C'+rd(cx-r)+' '+rd(cy-k)+' '+rd(cx-k)+' '+rd(cy-r)+' '+rd(cx)+' '+rd(cy-r)+'C'+rd(cx+k)+' '+rd(cy-r)+' '+rd(cx+r)+' '+rd(cy-k)+' '+rd(cx+r)+' '+rd(cy)+'Z',c,.7,fill);
}
function sketch(f,cx,y,w=72,h=30,cvet=true){
 const p=[], c=cvet?RED:C, fill=cvet?GOLD:'#f7f7f7';
 const X=t=>cx+(t-.5)*w,Y=t=>y+t*h;
 const shape=arr=>p.push(poly(arr.map(([a,b])=>[X(a),Y(b)]),c,.7,fill));
 const l=(s,a,b)=>p.push(mid(s,X(a),Y(b),5.2));
 const line=(a,b,d,e,cc=C)=>p.push(ln(X(a),Y(b),X(d),Y(e),cc,.45));
 if(f==='pryamougolnik'){shape([[.16,.12],[.82,.12],[.82,.86],[.16,.86]]);l('a',.49,1.04);l('b',.91,.54);}
 else if(f==='kvadrat'){const z=Math.min(w*.55,h*.82),x=cx-z/2,yy=y+h*.1;p.push(box(x,yy,z,z,c,.7,fill),mid('a',cx,yy+z+5,5.2),mid('a',x+z+5,yy+z*.57,5.2));}
 else if(f==='treugolnik'){shape([[.13,.86],[.48,.05],[.86,.86]]);line(.48,.05,.48,.86);line(.48,.71,.55,.71);line(.55,.71,.55,.86);l('a',.5,1.04);l('b',.24,.47);l('c',.78,.47);l('h',.56,.51);}
 else if(f==='ugolok'){shape([[.12,.1],[.56,.1],[.56,.45],[.85,.45],[.85,.86],[.12,.86]]);l('a',.49,1.04);l('b',.04,.51);l('w',.70,.4);l('h',.64,.27);}
 else if(f==='krug'){const r=Math.min(w*.25,h*.43),cy=y+h*.47;p.push(circle(cx,cy,r,c,fill),ln(cx,cy,cx+r,cy,C,.45),mid('r',cx+r*.54,cy-2.1,5.2));}
 else{shape([[.15,.25],[.34,.03],[.83,.03],[.83,.62],[.64,.84],[.15,.84]]);line(.15,.25,.64,.25);line(.64,.25,.83,.03);line(.64,.25,.64,.84);l('a',.40,1.02);l('b',.8,.84);l('c',.07,.57);}
 return p;
}
const FORMS=[
 ['pryamougolnik',['P = 2 · (a + b)','S = a · b','a = S : b']],
 ['kvadrat',['P = 4 · a','S = a²','a = P : 4']],
 ['treugolnik',['P = a + b + c','S = a · h : 2','h – высота к a']],
 ['ugolok',['P = 2 · (a + b)','S = a · b − w · h','w и h – размеры выреза']],
 ['krug',['C = 2 · π · r','S = π · r²','d = 2 · r']],
 ['parallelepiped',['V = a · b · c','Sпов = 2 · (ab + ac + bc)','a, b, c – размеры']]
];
function memo(cvet=true){
 const p=title('Периметр, площадь и объём','Все длины переведи в одну единицу. Чертежи условные.');
 FORMS.forEach(([f,form],i)=>{
  const col=i%2,row=Math.floor(i/2),x=12+94*col,y=33+80*row,cx=x+45;
  p.push(mid(figName(f),cx,y+8,6.1));
  p.push(...sketch(f,cx,y+13,70,30,cvet));
  form.forEach((s,j)=>p.push(mid(s,cx,y+52+j*8,fit(s,j===2?4.9:6,89))));
  if(row<2)p.push(ln(x+1,y+76,x+89,y+76,'#c4c4c4'));
 });
 p.push(mid('Единицы, например: длина – см; площадь – см²; объём – см³.',105,280,5.1));
 return [p];
}
// Четыре ступени. Клетки по 5 мм, сторона клетки по условию – 1 см.
const gridSpec=[
 [['kvadrat',4,4,'P'],['pryamougolnik',7,3,'P'],['kvadrat',6,6,'P'],['pryamougolnik',8,5,'P']],
 [['pryamougolnik',6,4,'S'],['kvadrat',5,5,'S'],['pryamougolnik',9,3,'S'],['pryamougolnik',7,6,'S']],
 [['kvadrat',7,7,'vse'],['pryamougolnik',10,4,'vse'],['ugolok',8,7,'vse',3,2],['ugolok',9,6,'vse',2,4]],
 [['ugolok',11,8,'vse',4,3],['treugolnik',8,6,'S'],['ugolok',12,9,'vse',5,4],['treugolnik',10,7,'S']]
];
function gridQuestion(a){
 const [figura,x,y,chto,w,h]=a;
 const v=figura==='kvadrat'?{a:x}:figura==='treugolnik'?{a:x,b:y,h:y}:figura==='ugolok'?{a:x,b:y,w,h}:{a:x,b:y};
 const input=figura==='treugolnik'?{a:x,h:y}:v;
 const r=reshitPerimetr({figura,velichiny:input,edinica:'см',chto});
 return {...r,figura,velichiny:v,tip:'kletki',chto,uslovie:'Найди '+what({figura,chto})+'.'};
}
export const UROVNI=gridSpec.map(set=>set.map(gridQuestion));
const levelNames=['Периметр квадратов и прямоугольников','Площадь по клеткам','Периметр и площадь фигур','Сложные фигуры по клеткам'];
function cellular(q,cx,y,w,h){
 const v=q.velichiny,a=Number(v.a),b=q.figura==='kvadrat'?a:Number(v.b||v.h),wcut=Number(v.w||0),hcut=Number(v.h||0);
 const cell=Math.min(5,(w-10)/Math.max(a,1),(h-10)/Math.max(b,1)),x0=cx-a*cell/2,y0=y+(h-b*cell)/2;
 const X=t=>x0+t*cell,Y=t=>y0+t*cell;
 const pts=q.figura==='ugolok'?[[0,0],[a-wcut,0],[a-wcut,hcut],[a,hcut],[a,b],[0,b]]:q.figura==='treugolnik'?[[0,b],[0,0],[a,b]]:[[0,0],[a,0],[a,b],[0,b]];
 const p=[];
 for(let i=-1;i<=a+1;i++)p.push(ln(X(i),Y(-1),X(i),Y(b+1),GRID,.20));
 for(let i=-1;i<=b+1;i++)p.push(ln(X(-1),Y(i),X(a+1),Y(i),GRID,.20));
 p.push(poly(pts.map(([u,v])=>[X(u),Y(v)]),C,.8));
 return p;
}
function gridPage(qs,titleText,ans=false,start=0,sub){
 const p=title(titleText,sub||'Считай сторону клетки за 1 см. Найди то, что указано.');
 p.push(...name());
 const cols=qs.length===2||qs.length===1?1:2, rows=Math.ceil(qs.length/cols),w=186/cols,h=241/rows;
 qs.forEach((q,i)=>{
  const x=12+(i%cols)*w,y=41+Math.floor(i/cols)*h,cx=x+w/2;
  let prompt=q.tip==='kletki'?'Найди '+what(q)+'.':q.uslovie;
  p.push(text(String(start+i+1)+')',x+2,y+7,5.6,C,true),text(figName(q.figura),x+15,y+7,5.6,C,true));
  const lines=wrap(prompt,w-4,4.8);
  lines.forEach((s,j)=>p.push(text(s,x+2,y+14+j*6,4.8)));
  const top=y+16+lines.length*6,bodyH=h-20-lines.length*6-37;
  if(q.tip==='kletki')p.push(...cellular(q,cx,top,w-7,bodyH));
  else p.push(...sketch(q.figura,cx,top+2,Math.min(w-16,72),Math.min(bodyH-12,35),false));
  const lineY=y+h-29;
  p.push(text('Решение:',x+2,lineY-2,4.6,G));
  p.push(ln(x+2,lineY+3,x+w-4,lineY+3),ln(x+2,lineY+12,x+w-4,lineY+12));
  p.push(text('Ответ:',x+2,lineY+22,4.8,G),ln(x+18,lineY+23,x+w-4,lineY+23));
  if(ans){
   const rr=q.rezultaty||[];
   const s=rr.length>1?rr.map(r=>r.metka+' = '+asText(r.otvet)).join('; '):asText(q.otvet);
   const a=wrap(s,w-23,5.4,true);
   a.forEach((t,j)=>p.push(text(t,x+19,lineY+21-j*7,5.4,RED,true)));
  }
 });
 return p;
}
const WORDS=[
 {uslovie:'Коля сделал рамку длиной 18 см и шириной 12 см. Сколько сантиметров рейки нужно по всей границе рамки без запаса?',figura:'pryamougolnik',v:{a:18,b:12},chto:'P'},
 {uslovie:'Лена вырезала квадрат из картона со стороной 9 см. Какова площадь квадрата?',figura:'kvadrat',v:{a:9},chto:'S'},
 {uslovie:'Петя сделал прямоугольную грядку площадью 24 м². Её ширина 4 м. Какова длина грядки?',figura:'pryamougolnik',iz:'S',value:24,v:{b:4},ed:'м'},
 {uslovie:'Оля вырезала из угла листа 12 на 10 см прямоугольник 3 на 4 см. Какова площадь оставшейся части?',figura:'ugolok',v:{a:12,b:10,w:3,h:4},chto:'S'},
 {uslovie:'Миша измерил периметр квадратной песочницы: 20 м. Чему равна длина её стороны?',figura:'kvadrat',iz:'P',value:20,v:{},ed:'м'}
].map(q=>({...q,result:q.iz?obratnayaPerimetr({figura:q.figura,iz:q.iz,velichina:q.value,velichiny:q.v,storona:'a',edinica:q.ed}):reshitPerimetr({figura:q.figura,velichiny:q.v,chto:q.chto,edinica:q.ed||'см'})}));
export const SLOVA=WORDS;
function wordPage(ans=false){
 const p=title(ans?'Задачи на периметр и площадь: ответы':'Задачи на периметр и площадь','Реши задачи и подпиши единицы измерения.');
 p.push(...name());
 WORDS.forEach((q,i)=>{
  const y=45+i*47.5;
  p.push(text((i+1)+')',12,y,5.3,C,true));
  wrap(q.uslovie,174,5.3).forEach((s,j)=>p.push(text(s,24,y+6*j,5.3)));
  const yy=y+20;
  p.push(ln(12,yy,198,yy),ln(12,yy+9,198,yy+9),text('Ответ:',12,yy+17,4.5,G),ln(31,yy+18,198,yy+18));
  if(ans){p.push(text(asText(q.result.otvet),31,yy+17,6,RED,true));}
 });
 return p;
}
function fail(m){throw Error(m);}
/** Памятка, четыре ступени, задачи словами, или свои задания. */
export function listyPerimetr(nabor={}){
 if(typeof nabor==='string')nabor={vid:nabor};
 if(typeof nabor==='number')nabor={vid:'nabor',nomer:nabor};
 const {vid='nabor',figura,otvety=false,cvet=true}=nabor;
 const nomer=Number(nabor.nomer===undefined?1:nabor.nomer);
 let p=[];
 if(vid==='pamyatka')p=memo(cvet);
 else if(vid==='uroven'){
  const u=Number(nabor.uroven||nomer);if(!Number.isInteger(u)||u<1||u>4)fail('Выберите уровень от 1 до 4.');
  const q=UROVNI[u-1],title=levelNames[u-1];
  p=[gridPage(q,title,false),...(otvety?[gridPage(q,title+' – ответы',true)]:[])];
 }else if(vid==='slova'){p=[wordPage(false),...(otvety?[wordPage(true)]:[])];}
 else{
  let a;
  if(vid==='nabor'){
   if(!Number.isInteger(nomer)||nomer<1||nomer>20)fail('Выберите набор от 1 до 20.');
   a=NABORY_PERIMETR[nomer-1].zadachi;
  }else if(['kletki','razmery'].includes(vid)){
   const n=Number(nabor.kolichestvo===undefined?4:nabor.kolichestvo);
   if(!Number.isSafeInteger(nomer)||nomer<1||!Number.isInteger(n)||n<1||n>60)fail('Выберите количество от 1 до 60.');
   a=Array.from({length:n},(_,i)=>zadachaPerimetr({tip:vid,figura,nomer:nomer+i}));
  }else fail('Неизвестный вид листа.');
  const blocks=chunk(a,4),sub=vid==='kletki'?'Считай сторону клетки за 1 см.':vid==='razmery'?'Реши задачи. Чертежи условные.':'Считай сторону клетки за 1 см. Чертежи условные.';
  p=blocks.map((q,i)=>gridPage(q,'Периметр и площадь',false,i*4,sub));
  if(otvety)p.push(...blocks.map((q,i)=>gridPage(q,'Периметр и площадь: ответы',true,i*4,sub)));
 }
 return nabor.podpis===false?p:p.map((q,i)=>[...q,...foot(i+1)]);
}

