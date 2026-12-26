// Листы А4 (SVG/PDF через общий list.js), вычисления из исходного движка.
import {primeryDesyatichnye as primeryOsnova,GOTOVYE_DESYATICHNYE,reshit,okruglit,sravnit,vObyknovennuyu,izObyknovennoy} from './desyatichnye.js';
import {shirina} from './shirina.js';
export {GOTOVYE_DESYATICHNYE};
export const GOTOVYE=GOTOVYE_DESYATICHNYE;
// В тренировке не тратим строку на умножение и деление на единицу.
export function primeryDesyatichnye(nabor={}){
 const {skolko=12,posev=1}=nabor;
 if(!Number.isSafeInteger(skolko)||skolko<1||skolko>60)throw Error('Выбери от 1 до 60 заданий.');
 const one=t=>typeof t==='string'&&/^0*1(?:[,.]0*)?$/.test(t),out=[],seen=new Set();
 for(let i=0;i<20&&out.length<skolko;i++){
  const a=primeryOsnova({...nabor,skolko:Math.min(60,skolko+6),posev:posev+i*7919});
  for(const q of a){
   if(q.znak==='·'&&(one(q.a)||one(q.b))||q.znak===':'&&one(q.b)||seen.has(q.uslovie))continue;
   seen.add(q.uslovie);out.push(q);if(out.length===skolko)break;
  }
 }
 if(out.length!==skolko)throw Error('Не удалось подобрать разные задания.');
 return out;
}

const C='#222222',G='#666666',M='#c2185b',GRID='#c8dbe8',Y='#fff1a5',B='#def7fa',P='#fce4ef',L=12,R=198;
const f=x=>Math.round(x*1000)/1000;
const word=(t,x,y,size=4.6,c=C,bold=false)=>({t:String(t),x:f(x),y:f(y),size:f(size),c,sleva:true,zhirno:bold});
const center=(t,x,y,size=4.6,c=C)=>({t:String(t),x:f(x),y:f(y),size:f(size),c});
const line=(x,y,X,Y,lw=.25,stroke=G)=>({d:'M'+f(x)+' '+f(y)+'L'+f(X)+' '+f(Y),m:[0,0,1],stroke,lw});
const box=(x,y,w,h,fill,stroke,lw=.25)=>({d:'M'+f(x)+' '+f(y)+'H'+f(x+w)+'V'+f(y+h)+'H'+f(x)+'Z',m:[0,0,1],...(fill?{fill}:{}),...(stroke?{stroke,lw}:{})});
function grid(x,y,cols,rows,k=5){
 let d='';for(let i=0;i<=cols;i++)d+='M'+f(x+i*k)+' '+f(y)+'V'+f(y+rows*k);
 for(let i=0;i<=rows;i++)d+='M'+f(x)+' '+f(y+i*k)+'H'+f(x+cols*k);
 return {d,m:[0,0,1],stroke:GRID,lw:.16};
}
function wrap(t,w,z,b=false){
 const out=[];let current='';
 for(const c of String(t).trim().split(/\s+/)){const n=current?current+' '+c:c;if(current&&shirina(n,z,b)>w){out.push(current);current=c;}else current=n;}
 if(current)out.push(current);if(out.some(q=>shirina(q,z,b)>w+.001))throw Error('Запись слишком длинная для листа.');return out;
}
function block(p,t,x,y,w,z=4.6,c=C,b=false,lh=z+1.5){
 const a=wrap(t,w,z,b);for(let i=0;i<a.length;i++)p.push(word(a[i],x,y+i*lh,z,c,b));return y+a.length*lh;
}
function head(title,sub){
 const z=Math.min(8.2,186/shirina(title,1,true));
 if(z<7)throw Error('Слишком длинный заголовок.');
 return [center(title,105,20.5,z),center(sub,105,29.5,4.6,G)];
}
const mono=p=>p.map(q=>({...q,...(q.c?{c:q.c===G?G:C}:{}),...(q.fill?{fill:'#ffffff'}:{}),...(q.stroke?{stroke:'#777777'}:{})}));
function board(p,r,x,y,w,h,k=6){
 const g=r.stolbik;
 if(!g)return;
 const cols=Math.max(...g.kletki.map(a=>a.x+1),...g.linii.map(a=>Math.max(a.x1,a.x2))), rows=Math.max(...g.kletki.map(a=>a.y+1),...g.linii.map(a=>Math.max(a.y1,a.y2)));
 k=Math.min(k,w/cols,h/rows);
 if(k<5)throw Error('Столбик не помещается.');
 const start=x+(w-cols*k)/2;
 p.push(grid(start,y,cols,rows,k));
 g.kletki.forEach(a=>p.push(center(a.t,start+(a.x+.5)*k,y+(a.y+.78)*k,['zaem','perenos'].includes(a.vid)?4.4:Math.min(8.2,k*.88+1),a.vid==='otvet'?M:C)));
 g.linii.forEach(a=>p.push(line(start+a.x1*k,y+a.y1*k,start+a.x2*k,y+a.y2*k,.5,C)));
}
export function listPamyatka(cvet=true){
 const p=head('Действия с десятичными дробями','Четыре действия, положение запятой и проверка.');
 const arr=[
 ['Сложение','4,8','+','2,35','Запиши запятые друг под другом. Допиши нуль справа. Складывай по разрядам.','Запятая под запятыми.'],
 ['Вычитание','8,2','−','3,47','Запиши запятые друг под другом. Допиши нуль. Если нужно, займи единицу старшего разряда.','Проверка: 4,73 + 3,47 = 8,2.'],
 ['Умножение','0,24','·','0,3','Умножь 24 на 3. После двух запятых вместе три цифры. Отсчитай три знака справа.','72 → 0,072.'],
 ['Деление','4,8',':','0,12','Сдвинь обе запятые на два разряда вправо. Делитель станет целым.','480 : 12 = 40.']
 ];
 arr.forEach(([title,a,op,b,rule,check],i)=>{
  const x=L+i%2*95,y=37+Math.floor(i/2)*123,w=91,h=119;
  p.push(box(x,y,w,h,'#ffffff','#555555',.35),box(x,y,w,13,[Y,B,P,Y][i]));
  p.push(center(title,x+w/2,y+8.5,6.0));
  const r=reshit(a,op,b);
  p.push(center(a+' '+op+' '+b+' = '+r.otvet,x+w/2,y+22,6.2,M));
  const bottom=block(p,rule,x+4,y+31,w-8,4.6,C,false,5.7);
  board(p,r,x+4,bottom+1,w-8,y+h-13-bottom,9.5);
  p.push(center(check,x+w/2,y+h-4.5,4.6,C));
 });
 return [cvet?p:mono(p)];
}
const PLACE=['Сотни','Десятки','Единицы',',','Десятые','Сотые','Тысячные'];
export function listRazryady(cvet=true){
 const p=head('Разряды десятичных дробей','Слева от запятой – целая часть, справа – дробная.');
 const xs=[12,41,70,99,111,140,169,198],top=39,h=15;
 p.push(box(L,top,87,12,B,'#555555'),box(99,top,12,12,Y,'#555555'),box(111,top,87,12,P,'#555555'));
 p.push(center('Целая часть',55.5,top+8,5.2),center(',',105,top+8,5.5),center('Дробная часть',154.5,top+8,5.2));
 p.push(box(L,top+12,186,h,'#eeeeee'));PLACE.forEach((q,i)=>p.push(center(q,(xs[i]+xs[i+1])/2,top+21.5,4.6)));
 const rows=[['','','4',',','5','8','2'],['','','0',',','0','7','3'],['','1','2',',','4','',''],['3','0','8',',','0','0','5'],...Array.from({length:6},()=>['','','',',','','',''])];
 rows.forEach((r,j)=>r.forEach((t,i)=>{if(t)p.push(center(t,(xs[i]+xs[i+1])/2,top+12+h*(j+1)+10,7.0));}));
 const bottom=top+12+h*(rows.length+1);
 xs.forEach(x=>p.push(line(x,top+12,x,bottom,.3)));
 for(let j=0;j<=rows.length+1;j++)p.push(line(L,top+12+j*h,R,top+12+j*h,.3));
 let b=bottom+9;
 b=block(p,'Впиши 3,204; 15,6; 0,009; 72,852; 0,45. В последнюю строку впиши своё число.',L,b,186,4.6);
 b=block(p,'Прочитай: 0,073 – ноль целых семьдесят три тысячных.',L,b+3,186,4.6);
 b=block(p,'Справа можно дописать нули: 15,6 = 15,600. Нули перед первой ненулевой дробной цифрой убирать нельзя.',L,b+3,186,4.6);
 block(p,'Назови разряд цифры 8 в числах 308,005 и 72,852.',L,b+4,186,4.6);
 p.push(word('Разложи 0,073 на разрядные слагаемые:',L,277,4.6),line(100,278,141,278),center('+',148,277,5),line(155,278,R,278));
 return [cvet?p:mono(p)];
}
function task(vid,a,b,razryad){
 let znak,uslovie,reshenie;
 if(vid==='sravnenie'){znak='<=>';reshenie=sravnit(a,b);uslovie=a+'   ?   '+b;}
 else if(vid==='okruglenie'){reshenie=okruglit(a,razryad);uslovie='Округли '+a+' до '+({0:'единиц',1:'десятых',2:'сотых',3:'тысячных',[-1]:'десятков'}[razryad])+'.';}
 else if(vid==='v-ob'){reshenie=vObyknovennuyu(a);uslovie=a+' в обыкновенную дробь';}
 else if(vid==='iz-ob'){reshenie=izObyknovennoy(a);uslovie=a+' в десятичную дробь';}
 else {znak={slozhenie:'+',vychitanie:'−',umnozhenie:'·',delenie:':'}[vid];reshenie=reshit(a,znak,b);uslovie=a+' '+znak+' '+b+' =';}
 return {vid,a,b,razryad,znak,uslovie,otvet:reshenie.otvet,reshenie};
}
export const PECHAT_NABORY=[
 {nazvanie:'Сравнение и округление',zadachi:[task('sravnenie','0,48','0,5'),task('sravnenie','3,07','3,7'),task('sravnenie','12,50','12,5'),task('sravnenie','6,819','6,891'),task('okruglenie','2,784',1,1),task('okruglenie','12,456',2,2),task('okruglenie','8,63',0,0),task('okruglenie','7,995',2,2)]},
 {nazvanie:'Сложение и вычитание',zadachi:[task('slozhenie','3,47','5,8'),task('slozhenie','12,056','6,94'),task('slozhenie','0,795','0,62'),task('slozhenie','14,37','8,63'),task('vychitanie','6,8','2,56'),task('vychitanie','18,05','9,8'),task('vychitanie','42,7','18,936'),task('vychitanie','10,01','3,587')]},
 {nazvanie:'Умножение и деление',zadachi:[task('umnozhenie','3,75','6'),task('umnozhenie','0,42','1,8'),task('umnozhenie','12,07','2,4'),task('umnozhenie','0,085','0,36'),task('delenie','7,56','6'),task('delenie','45,36','12'),task('delenie','1,44','0,12'),task('delenie','8,064','1,12')]},
 {nazvanie:'Перевод дробей и все действия',zadachi:[task('v-ob','0,375'),task('v-ob','2,35'),task('iz-ob','7/20'),task('iz-ob','9/16'),task('umnozhenie','0,048','100'),task('delenie','17,35','10'),task('slozhenie','3,485','2,76'),task('delenie','4,875','0,75')]}
];
function getTasks(nabor){
 const a=Array.isArray(nabor)?nabor:nabor?.zadachi??primeryDesyatichnye(nabor);
 if(!a.length||a.length>60||a.some(q=>!q||typeof q.uslovie!=='string'||typeof q.otvet!=='string'||!q.reshenie||!Array.isArray(q.reshenie.zapis)))throw Error('Неверный список заданий.');
 return a;
}
function parts(q){
 const r=q.reshenie;
 const a=r.shagi.flatMap(t=>t.stroki||[]).filter(t=>!/^Округление/.test(t));
 const meaningful=t=>{const x=t.split(' = ');return x.length!==2||x[0]!==x[1];};
 const final=r.zapis.find(meaningful)||r.zapis[0];
 const first=a.filter(t=>t.length<120&&meaningful(t)&&t!==final);
 return [...new Set([...first.slice(0,2),final].filter(Boolean))];
}
function sheet(tasks,answer,offset,subtitle){
 const title=answer?'Ответы: десятичные дроби':'Десятичные дроби';
 const p=head(title,subtitle||'Запиши вычисления в клетках.');
 p.push(word('Имя',L,39,4.6),line(26,40,111,40),word('Дата',126,39,4.6),line(141,40,R,40));
 const rows=Math.ceil(tasks.length/2),w=91,top=46,h=(236-3*(rows-1))/rows;
 tasks.forEach((q,i)=>{
  const n=offset+i+1,x=L+i%2*95,y=top+Math.floor(i/2)*(h+3);
  p.push(box(x,y,w,h,'#ffffff','#777777',.3));
  p.push(word(n+')',x+2,y+7,4.6,C,true));
  const zz=q.uslovie.length>25?4.6:6.2;
  let yy=block(p,q.uslovie,x+14,y+7,w-16,zz,C,true,zz+1.3)+1;
  const bottom=y+h-2,cols=17;
  const r=Math.floor((bottom-yy)/5);
  if(r<2)throw Error('Условие не помещается на лист.');
  if(!answer){p.push(grid(x+3,yy,cols,r));}
  else{
   yy=block(p,'Ответ: '+q.otvet,x+3,yy+6,w-6,6,M,true,7.7)+1;
   for(const t of parts(q)){
    const lines=wrap(t,w-6,4.6);
    if(yy+(lines.length-1)*6>bottom)break;
    yy=block(p,t,x+3,yy,w-6,4.6,C,false,6);
   }
   // Та же сетка остаётся частью решения: место для отметок и исправлений.
   const rr=Math.floor((bottom-yy)/5);
   if(rr>=1)p.push(grid(x+3,yy,cols,rr));
  }
 });
 return p;
}
export function listyDesyatichnye(nabor={}) {
 const tasks=getTasks(nabor),n=Math.ceil(tasks.length/8),groups=[];
 let offset=0;
 for(let i=0;i<n;i++){
  const len=Math.ceil((tasks.length-offset)/(n-i));groups.push({a:tasks.slice(offset,offset+len),offset});offset+=len;
 }
 const title=Array.isArray(nabor)?'':nabor.nazvanie||'';
 const subtitle=shirina(title,4.6,true)<=186?title:'';
 return [...groups.map(g=>sheet(g.a,false,g.offset,subtitle)),...groups.map(g=>sheet(g.a,true,g.offset,subtitle))];
}

