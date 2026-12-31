// Расчёт количества материала. Размеры задаются по чертежу, не подбираются.
const error = s => { throw new RangeError(s); };
export function chislo(v, min = 0, max = 1000000, cel = false) {
  if (typeof v === 'string') {
    const s = v.trim().replace(/\s+/g, '').replace(/,/g, '.');
    if (!/^[+]?(?:\d+(?:\.\d+)?|\.\d+)(?:\/(?:\d+(?:\.\d+)?|\.\d+))?$/.test(s)) error('Введите число, например 2,5 или 1/2.');
    const a = s.split('/').map(Number); v = a.length === 2 ? a[0] / a[1] : a[0];
  }
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max || (cel && !Number.isInteger(v))) error('Проверьте пределы: от '+min+' до '+max+(cel?', целое число.':'.'));
  return v;
}
const ED = {м: 1, см: 0.01, мм: 0.001};
export function vMetry(v, ed) { if (!(ed in ED)) error('Выберите единицу длины.'); return chislo(v, 0.000001, 1000000) * ED[ed]; }
export function izMetrov(v, ed) { if (!(ed in ED)) error('Выберите единицу длины.'); return chislo(v, 0, 1000000) / ED[ed]; }
export const F = (n, places=3) => Number(n.toFixed(places)).toLocaleString('ru-RU',{maximumFractionDigits:places,useGrouping:true}).replace(/\s/g,'\u00a0');
export const ZNAK = (n,p=3) => Math.abs(n-Number(n.toFixed(p)))<1e-10?'=':'≈';
export const FORM = {
  plita: ['Плита',[['a','Длина'],['b','Ширина'],['h','Толщина']],['6','8','0,2']],
  lenta: ['Лента',[['a','Внешняя длина'],['b','Внешняя ширина'],['w','Ширина ленты'],['h','Высота'],['nx','Перемычек вдоль длины'],['ny','Перемычек вдоль ширины']],['8','6','0,4','0,8','1','0']],
  krug: ['Круглые столбы и сваи',[['d','Диаметр'],['h','Высота'],['n','Количество']],['0,3','1,5','8']],
  kvadrat: ['Квадратные столбы и сваи',[['a','Сторона'],['h','Высота'],['n','Количество']],['0,3','1,5','8']],
  stena: ['Стена без проёмов',[['a','Длина'],['b','Толщина'],['h','Высота']],['5','0,2','2']],
  lestnica: ['Сплошная лестница',[['a','Ширина'],['b','Глубина ступени'],['h','Высота ступени'],['n','Число ступеней']],['1','0,3','0,15','5']],
  dorozhka: ['Дорожка',[['a','Длина'],['b','Ширина'],['h','Толщина']],['10','1','0,1']],
  kolco: ['Кольцо',[['d','Внешний диаметр'],['v','Внутренний диаметр'],['h','Высота']],['1,5','1','0,5']]
};
const counts=['n','nx','ny'];
export function obem(t, raw, ed='м') {
  if (!FORM[t]) error('Выберите форму.');
  const x = Object.fromEntries(FORM[t][1].map(([k])=>[k,counts.includes(k)?chislo(raw[k],k==='n'?1:0,1000,true):vMetry(raw[k],ed)]));
  const {a,b,h,w,d,v,n,nx,ny}=x; let V,S,formula;
  if (['plita','stena','dorozhka'].includes(t)) { V=a*b*h; S=2*(a+b)*h; /* для стены учитываем 4 боковые грани */ formula='Длина · ширина · высота'; }
  if (t==='kvadrat') { V=a*a*h*n; S=4*a*h*n; formula='Сторона² · высота · количество'; }
  if (t==='krug') { V=Math.PI*d*d/4*h*n; S=Math.PI*d*h*n; formula='π · диаметр² : 4 · высота · количество'; }
  if (t==='kolco') { if(d<=v)error('Внешний диаметр должен быть больше внутреннего.'); V=Math.PI*(d*d-v*v)/4*h; S=Math.PI*(d+v)*h; formula='π · (внешний диаметр² − внутренний диаметр²) : 4 · высота'; }
  if (t==='lenta') {
    const u=a-2*w, z=b-2*w; if(u<=0||z<=0||nx*w>=z||ny*w>=u)error('Лента или перемычки не помещаются внутри контура.');
    const freeU=u-ny*w, freeZ=z-nx*w;
    V=(a*b-freeU*freeZ)*h;
    S=(2*(a+b)+2*((nx+1)*freeU+(ny+1)*freeZ))*h;
    formula='(Внешняя площадь − площадь пустот) · высота';
  }
  if(t==='lestnica'){ V=a*b*h*n*(n+1)/2; S=2*b*h*n*(n+1)/2+2*a*h*n; formula='Ширина · глубина ступени · высота ступени · n · (n + 1) : 2'; }
  if (!(V>0)||V>10000000||!Number.isFinite(S)) error('Получился слишком большой объём. Проверьте размеры.');
  return {V,S,x,t,formula};
}
export function itogo(parts,zapas=5,mixer=7,tachka=80) {
  if(!parts.length)error('Добавьте часть.'); const q=chislo(zapas,0,15), m=chislo(mixer,0.001,100), t=chislo(tachka,1,1000);
  const V=parts.reduce((s,p)=>s+p.V,0), S=parts.reduce((s,p)=>s+p.S,0), zakaz=V*(1+q/100);
  return {V,S,zakaz,zapas:q,ves:zakaz*2400,miksery:Math.ceil(zakaz/m-1e-10),tachki:Math.ceil(zakaz*1000/t-1e-10)};
}
// СНиП 82-02-95, табл. 21 (справочные нормы М400); М500 = 0,88 базового расхода.
// Соотношение песка и щебня по справочным массовым пропорциям; остаток массы на заполнители.
export const KLASSY = [
  ['7.5','М100',180,[4.6,7],[5.8,8.1],'Подготовка основания'],
  ['10','М150',200,[4.05,6.35],[5.15,7.35],'Подготовительные работы'],
  ['12.5','М150',225,[3.5,5.7],[4.5,6.6],'Ненагруженные площадки'],
  ['15','М200',260,[2.8,4.8],[3.5,5.6],'Полы, дорожки'],
  ['20','М250',320,[2.1,3.9],[2.6,4.5],'Монолитные конструкции по проекту'],
  ['22.5','М300',350,[1.9,3.7],[2.4,4.3],'Монолитные конструкции по проекту'],
  ['25','М350',380,[1.6,2.7],[2.0,3.7],'Монолитные конструкции по проекту']
];
export function sostav(v,klass='20',cement='400',bag=50,bucket=10, batch=80) {
  v=chislo(v,0.000001,10000000);const k=KLASSY.find(x=>x[0]===String(klass));if(!k||!['400','500'].includes(String(cement)))error('Выберите класс и цемент.');
  bag=chislo(bag,25,50,true);if(![25,40,50].includes(bag))error('Выберите массу мешка.');
  bucket=chislo(bucket,1,100); batch=chislo(batch,1,1000);
  const C=k[2]*(String(cement)==='500'?0.88:1), W=180, [p,s]=k[String(cement)==='500'?4:3], P=(2400-C-W)*p/(p+s), Sh=2400-C-W-P;
  const mass={cement:C*v,pesok:P*v,sheben:Sh*v,voda:W*v}, cube={cement:C,pesok:P,sheben:Sh,voda:W};
  const obj={cement:mass.cement/1300,pesok:mass.pesok/1500,sheben:mass.sheben/1400,voda:mass.voda/1000};
  const vedra=Object.fromEntries(Object.entries(obj).map(([key,n])=>[key,n*1000/bucket]));
  const zames=Object.fromEntries(Object.entries(vedra).map(([key,n])=>[key,n*batch/(v*1000)]));
  return {mass,cube,obj,vedra,zames,bag,volume:v,bags:Math.ceil(mass.cement/bag-1e-10),klass:k[0],marka:k[1],cement,ratio:[1,P/C,Sh/C],vc:W/C};
}
export const MASSA = {6:0.222,8:0.395,10:0.617,12:0.888,14:1.208,16:1.578,18:1.998,20:2.466,22:2.984,25:3.853,28:4.834,32:6.313};
const ceil=n=>Math.ceil(n-1e-10);
function prutRun(run,stock,lap) {const pieces=Math.max(1,ceil((run-lap)/(stock-lap)));return {pieces,metres:run+(pieces-1)*lap};}
export function armatura(t,raw) {
  const a=chislo(raw.a,0.01,1000), b=chislo(raw.b,0.01,1000), step=chislo(raw.step,0.01,10), rows=chislo(raw.rows,1,100,true), n=chislo(raw.n??1,1,1000,true), stock=chislo(raw.stock,0.1,30), lap=chislo(raw.lap,0,29), d=chislo(raw.d,6,32,true), d2=chislo(raw.d2,6,32,true), wire=chislo(raw.wire,0,2), wireD=chislo(raw.wireD,0.1,5);
  if(lap>=stock)error('Нахлёст должен быть короче прутка.'); if(!MASSA[d]||!MASSA[d2])error('Выберите диаметр из списка.');
  const A=prutRun(a,stock,lap); let x,y,ny, ties, stockY;
  if(t==='lenta'){
    const h=chislo(raw.h,0.01,100), hook=chislo(raw.hook,0,10); ny=ceil(a/step)+1;
    const length=2*(b+h)+hook;
    if(length>stock)error('Заготовка хомута длиннее прутка.');
    x={pieces:A.pieces*rows*n,metres:A.metres*rows*n};
    y={pieces:ceil(ny*n/Math.floor((stock+1e-10)/length)),metres:ny*n*length};
    ties=ny*rows*n; stockY=ny*n;
  }else if(t==='plita'){
    const nx=ceil(b/step)+1;ny=ceil(a/step)+1;const B=prutRun(b,stock,lap);
    x={pieces:A.pieces*nx*rows*n,metres:A.metres*nx*rows*n};
    y={pieces:B.pieces*ny*rows*n,metres:B.metres*ny*rows*n};ties=nx*ny*rows*n;stockY=ny*rows*n;
  }else error('Выберите ленту или плиту.');
  const kg=x.metres*MASSA[d]+y.metres*MASSA[d2], buyKg=x.pieces*stock*MASSA[d]+y.pieces*stock*MASSA[d2];
  return {x,y,metres:x.metres+y.metres,pieces:x.pieces+y.pieces,kg,buyKg,ties,wireM:ties*wire,wireKg:ties*wire*Math.PI*(wireD/1000)**2/4*7850,stockY};
}
export function opalubka(raw){const area=chislo(raw.area,0,100000),len=chislo(raw.len,0.01,30),width=chislo(raw.width,0.001,1),thick=chislo(raw.thick,0.001,0.5),reserve=chislo(raw.reserve,0,30);
  const boards=ceil(area*(1+reserve/100)/(len*width));return {boards,cube:boards*len*width*thick,area};}
export function smeta(rows){const out=rows.map(([name,q,p])=>({name,q,p:chislo(p,0,100000000),sum:Math.round((q*chislo(p,0,100000000)+Number.EPSILON)*100)/100}));return {rows:out,total:Math.round(out.reduce((s,x)=>s+x.sum,0)*100)/100};}
// 72 собственных задач, без выдачи готовых решений до проверки.
export const ZADACHI=Array.from({length:72},(_,i)=>{
  const n=Math.floor(i/6),a=2+n%6,b=2+Math.floor(n/2),h=(n+1)/10,w=(2+n%3)/10,count=2+n%5;
  const type=['plita','lenta','kvadrat','stena','lestnica','dorozhka'][i%6];let raw,q;
  if(type==='plita'){raw={a,b,h};q=`Плита ${a} на ${b} м, толщина ${F(h)} м. Найдите объём.`;}
  if(type==='lenta'){raw={a:a+2,b:b+2,w,h,nx:1,ny:0};q=`Лента ${a+2} на ${b+2} м по внешним краям, ширина ${F(w)} м и высота ${F(h)} м. Одна продольная перемычка той же ширины. Найдите объём.`;}
  if(type==='kvadrat'){raw={a:w,h:a,n:count};q=`${count} квадратных столбов со стороной ${F(w)} м и высотой ${a} м. Найдите общий объём.`;}
  if(type==='stena'){raw={a,b:w,h:b};q=`Стена длиной ${a} м, толщиной ${F(w)} м и высотой ${b} м, без проёмов. Найдите объём.`;}
  if(type==='lestnica'){raw={a:1+n%2,b:0.3,h:0.15,n:n+3};q=`Сплошная лестница шириной ${raw.a} м с ${raw.n} ступенями. Глубина 0,3 м, высота 0,15 м. Найдите объём.`;}
  if(type==='dorozhka'){raw={a:n+5,b:1+n%3,h:w};q=`Дорожка длиной ${raw.a} м, шириной ${raw.b} м и толщиной ${F(w)} м. Найдите объём.`;}
  const r=obem(type,raw);return {q,type,raw,V:r.V,formula:r.formula};
});
