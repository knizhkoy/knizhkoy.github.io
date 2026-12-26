/** Периметр, площадь и объём. Чистый ES-модуль для Safari 15+ / Node 20.
 * Все вычисления рациональные, без округлений. π и иррациональные корни – символически.
 * Длины вводятся числом или строкой (3,5; 1/2; 2 1/3). Единица общая.
 * Результат {shagi,otvet,rezultaty,chertezh}; фрагменты совместимы с drob-pokaz.
 */
const UNIT={мм:['мм',1n],см:['см',10n],дм:['дм',100n],м:['м',1000n],км:['км',1000000n],mm:['мм',1n],cm:['см',10n],dm:['дм',100n],m:['м',1000n],km:['км',1000000n]};
export const FIGURY_PERIMETR={pryamougolnik:'Прямоугольник',kvadrat:'Квадрат',treugolnik:'Треугольник',ugolok:'Уголок',krug:'Круг',parallelepiped:'Прямоугольный параллелепипед'};
const fail=s=>{throw new Error(s);};
const abs=n=>n<0n?-n:n;
const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){const c=a%b;a=b;b=c;}return a;};
const R=(n,d=1n)=>{if(!d)fail('На ноль делить нельзя.');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g};};
const add=(a,b)=>R(a.n*b.d+b.n*a.d,a.d*b.d);
const sub=(a,b)=>R(a.n*b.d-b.n*a.d,a.d*b.d);
const mul=(a,b)=>R(a.n*b.n,a.d*b.d);
const div=(a,b)=>R(a.n*b.d,a.d*b.n);
const cmp=(a,b)=>a.n*b.d<b.n*a.d?-1:a.n*b.d>b.n*a.d?1:0;
const two=R(2n),four=R(4n),zero=R(0n),one=R(1n);
const sum=(...a)=>a.reduce(add,zero);
const sq=a=>mul(a,a);
function parse(v,name){
 if(typeof v==='bigint')return R(v);
 if(typeof v==='number'){if(!Number.isFinite(v)||Number.isInteger(v)&&!Number.isSafeInteger(v))fail('Введите '+name+' строкой.');v=String(v);const z=v.match(/^([+-]?)(\d+)(?:\.(\d+))?[eE]([+-]?\d+)$/);if(z){const tail=z[3]||'',q=z[2]+tail,k=z[2].length+Number(z[4]);v=z[1]+(k<=0?'0.'+'0'.repeat(-k)+q:k>=q.length?q+'0'.repeat(k-q.length):q.slice(0,k)+'.'+q.slice(k));}}
 if(typeof v!=='string'||v.length>120)fail('Введите '+name+' числом (до 120 знаков).');
 const s=v.trim().replace(/−/g,'-');
 let m=s.match(/^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
 if(m){const d=BigInt(m[4]),n=BigInt(m[3]);if(!d)fail('Знаменатель дроби не может быть нулём.');if(n>=d)fail('Дробная часть смешанного числа должна быть меньше единицы.');return R((m[1]==='-'?-1n:1n)*(BigInt(m[2])*d+n),d);}
 m=s.match(/^([+-]?\d+)\s*\/\s*(\d+)$/);if(m)return R(BigInt(m[1]),BigInt(m[2]));
 m=s.match(/^([+-]?)(\d*)(?:[.,](\d+))?$/);
 if(m&&(m[2]||m[3]))return R((m[1]==='-'?-1n:1n)*BigInt((m[2]||'0')+(m[3]||'')),10n**BigInt((m[3]||'').length));
 fail('Неверная запись: '+name+'. Пример: 3,5 или 3/4.');
}
const pos=(v,name)=>{const a=parse(v,name);if(a.n<=0n)fail(name+': нужна положительная величина.');return a;};
const parts=(...a)=>a.flat(1);
function show(a){
 let d=a.d,p=0,q=0;while(d%2n===0n){d/=2n;p++;}while(d%5n===0n){d/=5n;q++;}
 const sign=a.n<0n?['−']:[];
 if(d===1n){const k=Math.max(p,q),s=(abs(a.n)*10n**BigInt(k)/a.d).toString().padStart(k+1,'0');return parts(sign,k?s.slice(0,-k)+','+s.slice(-k):s);}
 const w=abs(a.n)/a.d,c=abs(a.n)%a.d;return parts(sign,w?{w:String(w),c:String(c),z:String(a.d)}:{c:String(c),z:String(a.d)});
}
function asText(a){return show(a).map(q=>typeof q==='string'?q:(q.w?q.w+' ':'')+q.c+'/'+q.z).join('');}
function rootInt(n){if(n<0n)fail('Отрицательное число под корнем.');if(n<2n)return n;let x=1n<<BigInt(Math.ceil(n.toString(2).length/2));while(true){const y=(x+n/x)/2n;if(y>=x)return x;x=y;}}
const sqrt=a=>{const n=rootInt(a.n),d=rootInt(a.d);return n*n===a.n&&d*d===a.d?R(n,d):null;};
// Выражение – рациональный коэффициент, либо coeff · π, coeff/π,
// либо sqrt(radicand), включая radicand/π.
const expr=(a,pi=0,root=false)=>({a,pi,root});
function showExpr(e){
 const {a,pi,root}=e;
 if(root){const known=pi===0?sqrt(a):null;if(known)return show(known);return parts('√(',show(a),pi===-1?' : π':pi===1?' · π':'',')');}
 if(!pi)return show(a);
 if(pi===1)return cmp(a,one)===0?['π']:parts(show(a),' · π');
 return parts(show(a),' : π');
}
function unit(key,power){const u=UNIT[key];if(!u)fail('Выберите единицу длины.');return u[0]+(power===2?'²':power===3?'³':'');}
const scale=(a,u,v,p)=>R(UNIT[u][1]**BigInt(p),UNIT[v][1]**BigInt(p));
function convert(e,u,v,p){const f=scale(e.a,u,v,p);return expr(mul(e.a,e.root?sq(f):f),e.pi,e.root);}
const step=(shagi,chto,stroki,poyasnenie='')=>shagi.push({chto,stroki,poyasnenie});
const names={P:'Периметр',S:'Площадь',V:'Объём',SP:'Площадь поверхности',d:'Диаметр',a:'Сторона a',b:'Сторона b',c:'Сторона c',r:'Радиус'};
const mark={P:'P',S:'S',V:'V',SP:'Sпов',d:'d',a:'a',b:'b',c:'c',r:'r'};
function output(shagi,results,from,to,figura,diagram){
 const rezultatName=key=>figura==='krug'&&key==='P'?'Длина окружности':names[key];
 const rezultatMark=key=>figura==='krug'&&key==='P'?'C':mark[key];
 const rezultaty=results.map(({key,e,power})=>{
   const out=convert(e,from,to,power),ed=unit(to,power),otvet=parts(showExpr(out),' ',ed);
   if(UNIT[from][0]!==UNIT[to][0])step(shagi,'Перевод единиц: '+rezultatName(key),[parts(rezultatMark(key),' = ',showExpr(e),' ',unit(from,power),' = ',otvet)],'Коэффициент перевода длины возводим в степень '+power+'.');
   return {imya:rezultatName(key),metka:key,otvet,edinica:ed};
 });
 const otvet=rezultaty.flatMap((q,i)=>parts(i?'; ':'',rezultaty.length>1?rezultatMark(q.metka)+' = ':'',q.otvet)).filter(q=>q!=='');
 step(shagi,'Ответ',[otvet],'');
 return {shagi,otvet,rezultaty,chertezh:diagram,figura};
}
function validateTriangle(a,b,c){if(cmp(add(a,b),c)<=0||cmp(add(a,c),b)<=0||cmp(add(b,c),a)<=0)fail('Такой треугольник не существует: каждая сторона должна быть меньше суммы двух других.');}
function triangleArea(a,b,c){const s=div(sum(a,b,c),two);return {s,area2:mul(mul(s,sub(s,a)),mul(sub(s,b),sub(s,c)))};}
function validateL(a,b,w,h){if(cmp(w,a)>=0||cmp(h,b)>=0)fail('Вырез должен быть меньше внешнего прямоугольника по обеим сторонам.');}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=(key,val,ed)=>{let s=val?(typeof val==='string'?val:asText(val)):'?';if(s.length>19)s=s.slice(0,16)+'…';return key+' = '+s+' '+ed;};
function svgObj(content,viewBox='0 0 460 300'){
 return {viewBox,content,svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+viewBox+'" role="img" aria-label="Чертёж фигуры">'+content+'</svg>'};
}
function draw(fig,a,ed,unknown){
 const l=(k,x,y)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="15" fill="#222">'+esc(label(k,k===unknown?null:a[k],ed))+'</text>';
 const raw=(t,x,y)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="14" fill="#222">'+esc(t)+'</text>';
 const poly=d=>'<path d="'+d+'" fill="#fff6ce" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/>';
 const ln=d=>'<path d="'+d+'" fill="none" stroke="#222" stroke-width="2"/>';
 const dashed=d=>'<path d="'+d+'" fill="none" stroke="#555" stroke-width="1.7" stroke-dasharray="6 4"/>';
 let s='';
 if(fig==='kvadrat')s=poly('M140 45H320V225H140Z')+l('a',230,35)+l('a',230,249)+l('a',82,140)+l('a',385,140);
 if(fig==='pryamougolnik')s=poly('M100 75H355V215H100Z')+l('a',230,61)+l('a',230,240)+l('b',48,150)+l('b',408,150);
 if(fig==='ugolok'){
  s=poly('M85 45H245V112H360V225H85Z')+l('a',222,252)+l('b',42,136)+l('w',304,101)+l('h',291,78);
  if(a.a&&a.w&&unknown!=='a'&&unknown!=='w')s+=raw('a − w = '+asText(sub(a.a,a.w))+' '+ed,164,34);
  if(a.b&&a.h&&unknown!=='b'&&unknown!=='h')s+=raw('b − h = '+asText(sub(a.b,a.h))+' '+ed,409,169);
 }
 if(fig==='treugolnik'){
  const vse=['a','b','c'].every(k=>k!==unknown&&a[k]&&typeof a[k]!=='string');
  const pr=vse&&!a.h&&[['a','b','c'],['a','c','b'],['b','c','a']].find(([u,w,g])=>cmp(add(sq(a[u]),sq(a[w])),sq(a[g]))===0);
  if(pr){const [u,w]=cmp(a[pr[0]],a[pr[1]])<0?[pr[1],pr[0]]:pr;s=poly('M120 56V225H370Z')+ln('M120 203H142V225')+l(u,245,251)+l(w,66,146)+l(pr[2],302,128);}
  else s=poly('M75 225L205 56L380 225Z')+l('a',227,251)+(a.b?l('b',111,119):'')+(a.c?l('c',334,119):'');
  if(a.h)s+=dashed('M205 56V225')+l('h',249,146);
 }
 if(fig==='krug'){
  s='<circle cx="230" cy="145" r="92" fill="#fff6ce" stroke="#222" stroke-width="2.8"/>'+ln('M230 145H322')+'<circle cx="230" cy="145" r="3" fill="#222"/>'+l('r',277,131);
 }
 if(fig==='parallelepiped'){
  s=poly('M112 116L188 61H366L290 116Z')+poly('M290 116L366 61V195L290 250Z')+poly('M112 116H290V250H112Z')+l('a',200,273)+l('b',347,235)+l('c',57,183);
 }
 s+=raw('Чертёж условный, не в масштабе',230,290);
 return svgObj(s);
}
function params({figura,velichiny={},edinica='см',edinicaOtveta=edinica}){
 if(!FIGURY_PERIMETR[figura])fail('Выберите фигуру.');
 unit(edinica,1);unit(edinicaOtveta,1);
 return {figura,v:velichiny||{},from:edinica,to:edinicaOtveta,ed:unit(edinica,1)};
}
export function reshitPerimetr(o={}){
 const {figura,v,from,to,ed}=params(o),chto=o.chto||'vse',shagi=[],res=[],a={};
 const get=k=>(a[k]=pos(v[k],k));
 const want=k=>chto==='vse'||chto===k;
 const result=(key,e,power)=>res.push({key,e,power});
 const calc=(key,formula,num,e,power,explanation)=>{
  if(want(key)){step(shagi,figura==='krug'&&key==='P'?'Длина окружности':names[key],[[formula],parts(num,' = ',showExpr(e),' ',unit(from,power))],explanation);result(key,e,power);}
 };
 if(figura==='kvadrat'){
  const x=get('a');calc('P','P = 4 · a',parts('4 · ',show(x)),expr(mul(four,x)),1,'У квадрата четыре равные стороны.');
  calc('S','S = a · a',parts(show(x),' · ',show(x)),expr(sq(x)),2,'Умножаем сторону на саму себя.');
 }else if(figura==='pryamougolnik'){
  const x=get('a'),y=get('b');
  calc('P','P = 2 · (a + b)',parts('2 · (',show(x),' + ',show(y),')'),expr(mul(two,add(x,y))),1,'Складываем длины двух соседних сторон и удваиваем сумму.');
  calc('S','S = a · b',parts(show(x),' · ',show(y)),expr(mul(x,y)),2,'Умножаем длину на ширину.');
 }else if(figura==='treugolnik'){
  if(chto==='S'&&v.h!==undefined&&v.c===undefined){const x=get('a'),h=get('h');if(v.b!==undefined){const b=pos(v.b,'b');if(cmp(b,h)<0)fail('Высота не может превышать длину прилегающей стороны.');}calc('S','S = a · h : 2',parts(show(x),' · ',show(h),' : 2'),expr(div(mul(x,h),two)),2,'Умножаем основание на высоту, проведённую к нему, и делим на два.');}
  else {
  const x=get('a'),y=get('b'),z=get('c');validateTriangle(x,y,z);
  if(v.h!==undefined){const h=pos(v.h,'h');const {area2}=triangleArea(x,y,z);if(cmp(sq(div(mul(x,h),two)),area2)!==0)fail('Высота не соответствует трём сторонам треугольника.');a.h=h;}
  calc('P','P = a + b + c',parts(show(x),' + ',show(y),' + ',show(z)),expr(sum(x,y,z)),1,'Складываем три стороны.');
  if(want('S')){
   const {s,area2}=triangleArea(x,y,z);
   const pairs=[[x,y,z],[x,z,y],[y,z,x]].find(([u,w,t])=>cmp(add(sq(u),sq(w)),sq(t))===0);
   if(pairs){const [u,w]=pairs;calc('S','S = катет · катет : 2',parts(show(u),' · ',show(w),' : 2'),expr(div(mul(u,w),two)),2,'Прямоугольный треугольник занимает половину прямоугольника.');}
   else{
    step(shagi,'Полупериметр',[[ 's = (a + b + c) : 2' ],parts('s = (',show(x),' + ',show(y),' + ',show(z),') : 2 = ',show(s),' ',ed)],'Формула Герона применима к трём известным сторонам.');
    const t=sqrt(area2),e=t?expr(t):expr(area2,0,true);
    calc('S','S = √(s · (s − a) · (s − b) · (s − c))',parts('√(',show(s),' · ',show(sub(s,x)),' · ',show(sub(s,y)),' · ',show(sub(s,z)),')'),e,2,'Длина стороны и площадь имеют разные единицы измерения.');
   }
  }
  }
 }else if(figura==='ugolok'){
  const x=get('a'),y=get('b'),w=get('w'),h=get('h');validateL(x,y,w,h);
  if(want('P')){
   step(shagi,'Недостающие стороны',[[ 'a − w; b − h' ],parts(show(x),' − ',show(w),' = ',show(sub(x,w)),' ',ed),parts(show(y),' − ',show(h),' = ',show(sub(y,h)),' ',ed)],'Из внешней длины вычитаем ширину выреза, из внешней высоты – высоту выреза.');
   calc('P','P = a + b + (a − w) + h + w + (b − h) = 2 · (a + b)',parts('2 · (',show(x),' + ',show(y),')'),expr(mul(two,add(x,y))),1,'Две удалённые части внешних сторон заменены равными внутренними отрезками.');
  }
  calc('S','S = a · b − w · h',parts(show(x),' · ',show(y),' − ',show(w),' · ',show(h)),expr(sub(mul(x,y),mul(w,h))),2,'Вычитаем площадь прямоугольного выреза из площади всего прямоугольника.');
 }else if(figura==='krug'){
  const r=get('r');
  calc('d','d = 2 · r',parts('2 · ',show(r)),expr(mul(two,r)),1,'Диаметр вдвое больше радиуса.');
  calc('P','C = 2 · π · r',parts('2 · π · ',show(r)),expr(mul(two,r),1),1,'Для круга вместо периметра обычно говорят длина окружности. π оставляем точно.');
  calc('S','S = π · r²',parts('π · ',show(r),' · ',show(r)),expr(sq(r),1),2,'Ответ с π – точный, с округлением он был бы приближённым.');
 }else{
  const x=get('a'),y=get('b'),z=get('c');
  calc('V','V = a · b · c',parts(show(x),' · ',show(y),' · ',show(z)),expr(mul(mul(x,y),z)),3,'Умножаем три измерения в одинаковых единицах.');
  calc('SP','Sпов = 2 · (a · b + a · c + b · c)',parts('2 · (',show(x),' · ',show(y),' + ',show(x),' · ',show(z),' + ',show(y),' · ',show(z),')'),expr(mul(two,sum(mul(x,y),mul(x,z),mul(y,z)))),2,'У параллелепипеда три пары равных противоположных граней.');
 }
 if(!res.length)fail('Эту величину для выбранной фигуры не вычисляем.');
 return output(shagi,res,from,to,figura,draw(figura,a,ed));
}
export function obratnayaPerimetr(o={}){
 const {figura,v,from,to,ed}=params(o),iz=o.iz,st=o.storona||(figura==='krug'?'r':'a'),total=pos(o.velichina,'Исходная величина'),a={},shagi=[];
 const get=k=>(a[k]=pos(v[k],k));
 const is=(...k)=>k.includes(iz);
 let e,formula,num,why='Выразим неизвестную сторону из формулы.';
 if(figura==='kvadrat'&&is('P','S')&&st==='a'){
  if(iz==='P'){e=expr(div(total,four));formula='a = P : 4';num=parts(show(total),' : 4');}
  else {e=expr(total,0,true);formula='a = √S';num=parts('√(',show(total),')');}
 }else if(figura==='pryamougolnik'&&is('P','S')&&['a','b'].includes(st)){
  const k=st==='a'?'b':'a',y=get(k);
  if(iz==='P'){e=expr(sub(div(total,two),y));formula=st+' = P : 2 − '+k;num=parts(show(total),' : 2 − ',show(y));}
  else{e=expr(div(total,y));formula=st+' = S : '+k;num=parts(show(total),' : ',show(y));}
 }else if(figura==='treugolnik'&&iz==='P'&&['a','b','c'].includes(st)){
  const [k,l]=['a','b','c'].filter(x=>x!==st),y=get(k),z=get(l);e=expr(sub(sub(total,y),z));
  formula=st+' = P − '+k+' − '+l;num=parts(show(total),' − ',show(y),' − ',show(z));
  if(e.a.n<=0n)fail('Такой треугольник не существует.');a[st]=e.a;validateTriangle(a.a,a.b,a.c);
 }else if(figura==='treugolnik'&&iz==='S'&&st==='a'){
  const h=get('h');e=expr(div(mul(total,two),h));formula='a = 2 · S : h';num=parts('2 · ',show(total),' : ',show(h));why='Площадь равна половине произведения основания на высоту, проведённую к нему.';
 }else if(figura==='ugolok'&&is('P','S')&&['a','b'].includes(st)){
  const k=st==='a'?'b':'a',y=get(k),w=get('w'),h=get('h');
  if(iz==='P'){e=expr(sub(div(total,two),y));formula=st+' = P : 2 − '+k;num=parts(show(total),' : 2 − ',show(y));}
  else{e=expr(div(add(total,mul(w,h)),y));formula=st+' = (S + w · h) : '+k;num=parts('(',show(total),' + ',show(w),' · ',show(h),') : ',show(y));}
  a[st]=e.a;validateL(a.a,a.b,w,h);
 }else if(figura==='krug'&&is('P','S')&&st==='r'){
  if(iz==='P'){e=expr(div(total,two),-1);formula='r = C : (2 · π)';num=parts(show(total),' : (2 · π)');}
  else{e=expr(total,-1,true);formula='r = √(S : π)';num=parts('√(',show(total),' : π)');}
 }else if(figura==='parallelepiped'&&is('V','SP')&&['a','b','c'].includes(st)){
  const [k,l]=['a','b','c'].filter(x=>x!==st),y=get(k),z=get(l);
  if(iz==='V'){e=expr(div(total,mul(y,z)));formula=st+' = V : ('+k+' · '+l+')';num=parts(show(total),' : (',show(y),' · ',show(z),')');}
  else{e=expr(div(sub(div(total,two),mul(y,z)),add(y,z)));formula=st+' = (Sпов : 2 − '+k+' · '+l+') : ('+k+' + '+l+')';num=parts('(',show(total),' : 2 − ',show(y),' · ',show(z),') : (',show(y),' + ',show(z),')');}
 }else fail('Неизвестная величина не подходит к этому виду задачи.');
 if(e.a.n<=0n)fail('Из этих данных положительная длина не получается.');
 if(e.pi===0){const rt=e.root?sqrt(e.a):e.a;if(rt){e=expr(rt);a[st]=rt;}else a[st]=showExpr(e).map(x=>typeof x==='string'?x:x.c+'/'+x.z).join('');}
 else a[st]=showExpr(e).map(x=>typeof x==='string'?x:x.c+'/'+x.z).join('');
 step(shagi,'Известная величина',[parts((iz==='SP'?'Sпов':figura==='krug'&&iz==='P'?'C':iz),' = ',show(total),' ',unit(from,iz==='V'?3:is('S','SP')?2:1))],'Обозначим неизвестную длину '+st+'.');
 step(shagi,'Находим длину',[[formula],parts(num,' = ',showExpr(e),' ',ed)],why);
 return output(shagi,[{key:st,e,power:1}],from,to,figura,draw(figura,a,ed));
}
export const perimetr = reshitPerimetr;

// Детерминированные задачи по номерам позволяют получать одинаковые листы.
const mod=(n,k)=>((n%k)+k)%k;
function cells(fig,v){
 const a=Number(v.a),b=fig==='kvadrat'?a:Number(v.b),w=Number(v.w||0),h=Number(v.h||0),isTri=fig==='treugolnik';
 const x0=25,y0=25,gw=a,gh=b,scale=24,W=(gw+2)*scale,H=(gh+2)*scale;
 const xx=x=>x0+x*scale,yy=y=>y0+y*scale;
 let d='';
 for(let c=0;c<=gw;c++)d+='M'+xx(c)+' '+yy(0)+'V'+yy(gh);
 for(let r=0;r<=gh;r++)d+='M'+xx(0)+' '+yy(r)+'H'+xx(gw);
 const poly=fig==='ugolok'?[[0,0],[a-w,0],[a-w,h],[a,h],[a,b],[0,b]]:isTri?[[0,b],[0,0],[a,b]]:[[0,0],[a,0],[a,b],[0,b]];
 const pts=poly.map(([u,v])=>xx(u)+','+yy(v)).join(' ');
 return svgObj('<polygon points="'+pts+'" fill="#fff3c9" fill-opacity=".6"/><path d="'+d+'" fill="none" stroke="#b4bcc3" stroke-width="1"/><polygon points="'+pts+'" fill="none" stroke="#222" stroke-width="2.8" stroke-linejoin="round"/>','0 0 '+W+' '+H);
}
export function zadachaPerimetr({tip='razmery',figura,nomer=1,chto}={}){
 if(!Number.isSafeInteger(nomer)||nomer<1)fail('Нужен положительный номер задачи.');
 if(!['razmery','kletki'].includes(tip))fail('Выберите вид задачи.');
 const n=nomer-1,k=tip==='kletki';
 const options=k?['pryamougolnik','kvadrat','ugolok','treugolnik']:Object.keys(FIGURY_PERIMETR);
 figura=figura||options[mod(n,options.length)];
 if(!options.includes(figura))fail('Фигура не подходит к выбранному виду тренажёра.');
 const t=1+mod(n,7),u=1+mod(Math.floor(n/7)+3*n,5);
 let v, possible;
 if(figura==='kvadrat'){v={a:2+t};possible=['P','S'];}
 if(figura==='pryamougolnik'){v={a:4+t,b:2+u};if(v.a===v.b)v.a++;possible=['P','S'];}
 if(figura==='ugolok'){v={a:5+t,b:4+u,w:1+mod(n,4),h:1+mod(n+2,3)};possible=['P','S'];}
 if(figura==='treugolnik'){if(k){v={a:2+t,b:2+u,h:2+u};possible=['S'];}else{const triples=[[3,4,5],[5,12,13],[6,8,10],[8,15,17],[9,12,15],[7,24,25],[10,24,26]];const [a,b,c]=triples[mod(n,triples.length)];v={a,b,c};possible=['P','S'];}}
 if(figura==='krug'){v={r:2+t};possible=['d','P','S'];}
 if(figura==='parallelepiped'){v={a:2+t,b:2+u,c:1+mod(n,4)};possible=['V','SP'];}
 chto=chto||possible[mod(n,possible.length)];
 if(!possible.includes(chto))fail('Величина не подходит к фигуре.');
 const edinica='см',r=reshitPerimetr({figura,velichiny:v,edinica,chto});
 const what=figura==='krug'&&chto==='P'?'длину окружности':({P:'периметр',S:'площадь',V:'объём',SP:'площадь поверхности',d:'диаметр'})[chto];
 const uslovie='Найди '+what+(figura==='treugolnik'&&!k?' прямоугольного треугольника':'')+'. '+(k?'Сторона клетки – 1 см.':Object.entries(v).map(([key,z])=>key+' = '+z+' см').join('; ')+'.');
 return {...r,figura,tip,nomer,velichiny:v,edinica,chto,uslovie,chertezh:k?cells(figura,v):r.chertezh};
}
const gridF=['pryamougolnik','kvadrat','ugolok','treugolnik'],allF=Object.keys(FIGURY_PERIMETR);
export const NABORY_PERIMETR=Array.from({length:20},(_,i)=>({nomer:i+1,nazvanie:'Набор '+(i+1),zadachi:Array.from({length:6},(_,j)=>zadachaPerimetr({tip:j<3?'kletki':'razmery',figura:j<3?gridF[mod(i+j,4)]:allF[mod(i+j,6)],nomer:i*6+j+1}))}));

