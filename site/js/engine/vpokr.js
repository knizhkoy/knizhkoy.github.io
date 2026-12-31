// Радиусы окружностей: точные дроби и корни, числовые координаты чертежей.
import {chislo,drob,plus,minus,umn,delit,sravnit,chislom,tochno,okrugl,korenDrobi,korenSlovom} from './schet.js';
const D=n=>drob(BigInt(n)),ZERO=D(0),ONE=D(1);
const sum=a=>a.reduce(plus,ZERO),prod=a=>a.reduce(umn,ONE),sq=a=>umn(a,a),abs=a=>a[0]<0n?[-a[0],a[1]]:a;
const div=(a,n)=>delit(a,D(n)),eq=(a,b)=>sravnit(a,b)===0,positive=a=>sravnit(a,ZERO)>0;
const num=chislom,tx=tochno,fmt=x=>okrugl(x,2);
const bad=oshibka=>({ok:false,oshibka});
export const FIGURY=[['treug','Треугольник: три стороны'],['pryam','Прямоугольный треугольник'],['ravn','Равносторонний треугольник'],['kvadrat','Квадрат'],['pryamougolnik','Прямоугольник'],['pravilnyy','Правильный многоугольник'],['chetyre','Выпуклый четырёхугольник']];
export const POLYA={treug:[['a','a, см','3'],['b','b, см','4'],['c','c, см','5']],pryam:[['a','Катет a, см','6'],['b','Катет b, см','8']],ravn:[['a','Сторона a, см','6']],kvadrat:[['a','Сторона a, см','8']],pryamougolnik:[['a','Сторона a, см','6'],['b','Сторона b, см','8']],pravilnyy:[['n','Число сторон n','6'],['a','Сторона a, см','6']],chetyre:[['a','AB, см','5'],['b','BC, см','5'],['c','CD, см','5'],['d','DA, см','5'],['S','Площадь S, см²','20']]};
function read(xs){
 const q=xs.map(x=>chislo(String(x)));
 if(q.some(x=>!x))return bad('Введите все числа: например, 3, 2,5 или 1/2. Не больше 12 цифр в каждой части.');
 if(q.some(x=>!positive(x)))return bad('Все числа должны быть больше нуля.');
 if(q.some(x=>num(x)>1e9||num(x)<1e-9))return bad('Введите числа от 0,000000001 до 1 000 000 000.');
 return {ok:true,q};
}
const int=(a)=>a[1]===1n;
function strRoot(q){
 if(q[0]*q[1]<=8000000000000n)return korenSlovom(korenDrobi(q));
 // Большой корень не раскладываем на множители.
 const isqrt=n=>{if(n<2n)return n;let a=1n<<BigInt(Math.ceil(n.toString(2).length/2));while(true){const b=(a+n/a)/2n;if(b>=a)return a;a=b;}};
 const a=isqrt(q[0]),b=isqrt(q[1]);
 return a*a===q[0]&&b*b===q[1]?tx(drob(a,b)):'√('+tx(q)+')';
}
const dec=n=>!Number.isFinite(n)?'Не помещается':n>0&&n<.005?'менее 0,01':n>=1e15?n.toExponential(3).replace('.',','):fmt(n);
function value(q,n=null){
 const v=q?Math.sqrt(num(q)):n;
 return {v,exact:q?strRoot(q):null,rounded:dec(v),q};
}
export function zapis(v){
 if(!v)return 'не существует';
 if(!v.exact)return v.rounded.startsWith('менее')?v.rounded:'≈ '+v.rounded;
 const k=chislo(v.exact.replace(/\u00a0/g,''));
 return v.exact+(k&&Math.abs(num(k)-v.v)<1e-9&&v.exact===v.rounded?'':' ('+(v.rounded.startsWith('менее')?'': '≈ ')+v.rounded+')');
}
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const project=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy);return [a[0]+t*dx,a[1]+t*dy];};
function circum([a,b,c]){
 const u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-a[0],c[1]-a[1]],l=u[0]*u[0]+u[1]*u[1],m=v[0]*v[0]+v[1]*v[1],det=2*(u[0]*v[1]-u[1]*v[0]);
 return [a[0]+(l*v[1]-m*u[1])/det,a[1]+(m*u[0]-l*v[0])/det];
}
const shape=(P,I,O,r,R)=>({P,I,O,r:r?.v??null,R:R?.v??null});
function triangleShape(xs,S,r,R){
 const ns=xs.map(num),i=ns.indexOf(Math.max(...ns)),j=(i+1)%3,k=(i+2)%3;
 const x=num(delit(minus(plus(sq(xs[i]),sq(xs[k])),sq(xs[j])),umn(D(2),xs[i]))),h=2*S/ns[i];
 const P=[];P[j]=[0,0];P[k]=[ns[i],0];P[i]=[x,h];
 const p=ns.reduce((a,b)=>a+b,0);const I=[0,1].map(l=>P.reduce((s,m,k)=>s+m[l]*ns[k],0)/p);
 return shape(P,I,circum(P),r,R);
}
const finish=(r,R,shagi,geom,extra={})=>({ok:true,r,R,shagi,geom,...extra});
function triangle(xs){
 const p=div(sum(xs),2),diff=xs.map(x=>minus(p,x));if(diff.some(x=>!positive(x)))return bad('Такого треугольника нет: сумма двух сторон должна быть больше третьей.');
 const S2=prod([p,...diff]),S=value(S2),r=value(delit(S2,sq(p))),R=value(delit(prod(xs.map(sq)),umn(D(16),S2)));
 return finish(r,R,[
 'p = ('+xs.map(tx).join(' + ')+') : 2 = '+tx(p)+' см.',
 'S = √(p · (p − a) · (p − b) · (p − c)) = '+zapis(S)+' см².',
 'r = S : p = '+zapis(r)+' см.',
 'R = abc : (4S) = '+zapis(R)+' см.'
 ],triangleShape(xs,S.v,r,R),{p:tx(p),S});
}
function right(a,b){
 const c2=plus(sq(a),sq(b)),c=value(c2),S=div(umn(a,b),2);
 const ab=num(a)+num(b),rnum=2*num(a)*num(b)/(2*(ab+c.v)); // ab/(a+b+c)
 // r = (a+b−√(a²+b²))/2, rational exactly when hypotenuse rational.
 const exactC=chislo(c.exact.replace(/\u00a0/g,''));
 const r=exactC?value(sq(div(minus(plus(a,b),exactC),2))):{v:rnum,exact:'('+tx(plus(a,b))+' − '+c.exact+')/2',rounded:dec(rnum),q:null};
 const R=value(div(c2,4));
 const P=[[0,0],[num(a),0],[0,num(b)]],I=[r.v,r.v],O=[num(a)/2,num(b)/2];
 return finish(r,R,['c = √(a² + b²) = √('+tx(sq(a))+' + '+tx(sq(b))+') = '+zapis(c)+' см.',
  'r = (a + b − c) : 2 = '+zapis(r)+' см.','R = c : 2 = '+zapis(R)+' см.'],shape(P,I,O,r,R),{S:value(sq(S)),c});
}
function regular(n,a){
 if(n<3||n>60||!Number.isInteger(n))return bad('Введите целое число сторон от 3 до 60.');
 const side=num(a),s2=sq(a),theta=Math.PI/n;
 let r,R,shagi;
 if(n===3){r=value(div(s2,12));R=value(div(s2,3));shagi=['r = a√3 : 6 = '+zapis(r)+' см.','R = a√3 : 3 = '+zapis(R)+' см.'];}
 else if(n===4){r=value(div(s2,4));R=value(div(s2,2));shagi=['r = a : 2 = '+zapis(r)+' см.','R = a√2 : 2 = '+zapis(R)+' см.'];}
 else if(n===6){r=value(div(umn(D(3),s2),4));R=value(s2);shagi=['r = a√3 : 2 = '+zapis(r)+' см.','R = a = '+zapis(R)+' см.'];}
 else {r=value(null,side/(2*Math.tan(theta)));R=value(null,side/(2*Math.sin(theta)));shagi=['Половина центрального угла: 180° : '+n+' ≈ '+fmt(180/n)+'°.',
  'r = a : (2 · tg(180° : n)) '+zapis(r)+' см.','R = a : (2 · sin(180° : n)) '+zapis(R)+' см.'];}
 const P=Array.from({length:n},(_,i)=>{const u=-Math.PI/2+theta+2*theta*i;return [R.v*Math.cos(u),R.v*Math.sin(u)];});
 return finish(r,R,shagi,shape(P,[0,0],[0,0],r,R),{a:tx(a),n});
}
function rectangle(a,b){
 const r=eq(a,b)?value(div(sq(a),4)):null,R=value(div(plus(sq(a),sq(b)),4)),A=num(a),B=num(b),O=[A/2,B/2];
 return finish(r,R,[r?'Стороны равны, это квадрат. r = a : 2 = '+zapis(r)+' см.':'Стороны прямоугольника разные, поэтому вписанной окружности нет.',
 'R = √(a² + b²) : 2 = '+zapis(R)+' см.'],shape([[0,0],[A,0],[A,B],[0,B]],r?O:null,O,r,R));
}
// Четырёхугольник: стороны AB, BC, CD, DA заданы по порядку.
// При равных суммах противоположных сторон длины касательных x,y,z,w
// дают r² = (xyz+xyw+xzw+yzw)/p. Восстанавливаем положительные x,y,z,w.
function tangentShape(xs,S,p,r,R){
 const [a,b,c,d]=xs.map(num),P=num(p),disc=minus(prod(xs),sq(S));
 const center=num(delit(umn(xs[0],xs[3]),p)),delta=Math.sqrt(Math.max(0,num(disc)))/P;
 for(const x of [center-delta,center+delta]){
  const y=a-x,z=b-y,w=d-x,t=[x,y,z,w];
  if(t.some(q=>q<=Math.max(a,b,c,d)*1e-12))continue;
  const phi=t.map(q=>Math.atan2(q,r.v)),points=[];let u=0;
  for(let i=0;i<4;i++){const v=Math.hypot(r.v,t[i]);points.push([v*Math.cos(u),v*Math.sin(u)]);u+=phi[i]+phi[(i+1)%4];}
  if(points.some((q,i)=>Math.abs(dist(q,points[(i+1)%4])-[a,b,c,d][i])>Math.max(a,b,c,d)*1e-7))continue;
  return shape(points,[0,0],R?circum(points):null,r,R);
 }
 return null;
}
function quadShape(xs,S,cyclic,R){
 const [a,b,c,d]=xs.map(num),m=Math.max(a,b,c,d),L=Math.max((a-b)**2,(c-d)**2),H=Math.min((a+b)**2,(c+d)**2);
 const M=(a*c+b*d)*(a*d+b*c)/(a*b+c*d);
 const v=t=>{const e=Math.sqrt(t),x=(a*a+t-b*b)/(2*e),z=(d*d+t-c*c)/(2*e),y=Math.sqrt(Math.max(0,a*a-x*x)),w=Math.sqrt(Math.max(0,d*d-z*z));return [[0,0],[x,y],[e,0],[z,-w]];};
 const area=t=>{const A=(a+b)**2-t,B=t-(a-b)**2,C=(c+d)**2-t,D=t-(c-d)**2;return (Math.sqrt(Math.max(0,A*B))+Math.sqrt(Math.max(0,C*D)))/4;};
 const roots=[];
 if(cyclic)roots.push(M);
 else for(const [l,h,inc] of [[L,M,true],[M,H,false]]){
  if(S<Math.min(area(l),area(h))-m*m*1e-12||S>Math.max(area(l),area(h))+m*m*1e-12)continue;
  let lo=l,hi=h;for(let i=0;i<90;i++){const mid=(lo+hi)/2;if((area(mid)<S)===inc)lo=mid;else hi=mid;}roots.push((lo+hi)/2);
 }
 for(const t of roots){const P=v(t);if(P.some(q=>q.some(x=>!Number.isFinite(x)))||P.some((_,i)=>cross(P[i],P[(i+1)%4],P[(i+2)%4])>=-m*m*1e-12))continue;return shape(P,null,R?circum(P):null,null,R);}
 return null;
}
function quadrilateral(xs,S){
 const p=div(sum(xs),2),diff=xs.map(x=>minus(p,x));
 if(diff.some(x=>!positive(x)))return bad('Такого четырёхугольника нет: каждая сторона меньше суммы трёх остальных.');
 const Smax2=prod(diff),cmp=sravnit(sq(S),Smax2);
 if(cmp>0)return bad('Такая площадь невозможна при заданных сторонах. Наибольшая площадь: '+zapis(value(Smax2))+' см².');
 const [a,b,c,d]=xs,yes=eq(plus(a,c),plus(b,d)),cyclic=cmp===0;
 const r=yes?value(sq(delit(S,p))):null;
 const R=cyclic?value(delit(prod([plus(umn(a,b),umn(c,d)),plus(umn(a,c),umn(b,d)),plus(umn(a,d),umn(b,c))]),umn(D(16),sq(S)))):null;
 const geom=yes?tangentShape(xs,S,p,r,R):quadShape(xs,num(S),cyclic,R);
 if(!geom)return bad('Такой выпуклый четырёхугольник с заданными сторонами и площадью построить нельзя.');
 return finish(r,R,[
 'p = ('+xs.map(tx).join(' + ')+') : 2 = '+tx(p)+' см.',
 'AB + CD = '+tx(plus(a,c))+' см, BC + DA = '+tx(plus(b,d))+' см.',
 yes?'Суммы равны. r = S : p = '+zapis(r)+' см.':'Суммы не равны: вписанной окружности нет.',
 cyclic?'S = √((p − a)(p − b)(p − c)(p − d)), значит, четырёхугольник вписанный. R = √((ab + cd)(ac + bd)(ad + bc)) : (4S) = '+zapis(R)+' см.':'Площадь меньше площади вписанного четырёхугольника с такими сторонами. Описанной окружности нет.'
 ],geom,{p:tx(p),S:value(sq(S))});
}
export function reshit(vid,values){
 const fields=POLYA[vid];if(!fields)return bad('Выберите фигуру.');
 const raw=Array.isArray(values)?values:fields.map(([id])=>values?.[id]),v=read(raw);if(!v.ok)return v;
 if(v.q.length!==fields.length)return bad('Заполните все поля.');
 const [a,b,c,d,S]=v.q;
 if(vid==='treug')return triangle(v.q);
 if(vid==='pryam')return right(a,b);
 if(vid==='ravn')return regular(3,a);
 if(vid==='kvadrat')return regular(4,a);
 if(vid==='pryamougolnik')return rectangle(a,b);
 if(vid==='pravilnyy')return regular(num(a),b);
 return quadrilateral([a,b,c,d],S);
}
export function obratno(vid,k,raw){
 const q=read([raw]);if(!q.ok)return q;const x=q.q[0];
 if(!['kvadrat','ravn'].includes(vid)||!['r','R'].includes(k))return bad('Выберите фигуру и радиус.');
 const a2=umn(sq(x),D(vid==='kvadrat'?(k==='r'?4:2):(k==='r'?12:3))),a=value(a2);
 const f=vid==='kvadrat'?(k==='r'?'a = 2r':'a = R√2'):(k==='r'?'a = 2r√3':'a = R√3');
 const n=vid==='kvadrat'?4:3,theta=Math.PI/n,r=value(null,a.v/(2*Math.tan(theta))),R=value(null,a.v/(2*Math.sin(theta)));
 const P=Array.from({length:n},(_,i)=>{const u=-Math.PI/2+theta+2*theta*i;return [R.v*Math.cos(u),R.v*Math.sin(u)];});
 return {ok:true,a,shagi:[f+' = '+zapis(a)+' см.'],geom:shape(P,[0,0],[0,0],r,R)};
}
// Масштабируем всю фигуру с окружностями. Подписи вынесены за чертёж.
/** Повернуть фигуру: первая сторона лежит внизу по горизонтали. */
function polozhit(g){
 const [a,b]=g.P,t=-Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(t),s=Math.sin(t),z=q=>[q[0]*c-q[1]*s,q[0]*s+q[1]*c];
 const y0=z(a)[1],vniz=g.P.reduce((m,q)=>m+z(q)[1]-y0,0)>0?-1:1,f=q=>{const e=z(q);return [e[0],vniz*e[1]];};
 return {...g,P:g.P.map(f),I:g.I?f(g.I):null,O:g.O?f(g.O):null};
}
export function diagram(g,x,y,w,h,pad=3,{showI=true,showO=true}={}){
 g=polozhit(g);
 const I=showI?g.I:null,O=showO?g.O:null,pts=g.P.slice();
 if(I&&g.r)pts.push([I[0]-g.r,I[1]-g.r],[I[0]+g.r,I[1]+g.r]);
 if(O&&g.R)pts.push([O[0]-g.R,O[1]-g.R],[O[0]+g.R,O[1]+g.R]);
 const minX=Math.min(...pts.map(q=>q[0])),maxX=Math.max(...pts.map(q=>q[0])),minY=Math.min(...pts.map(q=>q[1])),maxY=Math.max(...pts.map(q=>q[1]));
 const k=Math.min((w-2*pad)/(maxX-minX),(h-2*pad)/(maxY-minY)),f=q=>[x+w/2+(q[0]-(minX+maxX)/2)*k,y+h/2+(q[1]-(minY+maxY)/2)*k];
 const poly=g.P.map(f),qI=I?f(I):null,qO=O?f(O):null;
 const r=I?g.r*k:null,R=O?g.R*k:null;
 const coincident=qI&&qO&&dist(qI,qO)<.1;
 let foot=null;if(I){const a=g.P[0],b=g.P[1];foot=f(project(I,a,b));}
 return {P:poly,I:qI,O:qO,r,R,foot,coincident};
}
const F=x=>Number(x.toFixed(4)),path=P=>P.map(q=>q.map(F).join(' ')).join('L');
export function svgGeom(g,{showI=true,showO=true,height=210}={}){
 const q=diagram(g,0,0,320,height,12,{showI,showO}),p=(x,y)=>F(x)+','+F(y),circle=(v,r,c)=>'<circle cx="'+F(v[0])+'" cy="'+F(v[1])+'" r="'+F(r)+'" fill="none" stroke="'+c+'" stroke-width="1.8"/>';
 const line=(a,b,c)=>'<path d="M'+path([a,b])+'" stroke="'+c+'" stroke-width="1.6" fill="none"/>';
 const dot=(p,c)=>'<circle cx="'+F(p[0])+'" cy="'+F(p[1])+'" r="3.4" fill="'+c+'"/>';
 const red='#b30062',blue='#245da8';
 return '<svg viewBox="0 0 320 '+height+'" role="img" aria-label="Чертёж фигуры и окружностей" style="display:block;width:100%;max-width:360px;height:auto;margin:auto">'+
 (q.O?circle(q.O,q.R,blue):'')+'<polygon points="'+q.P.map(v=>p(...v)).join(' ')+'" fill="none" stroke="#222" stroke-width="2" stroke-linejoin="round"/>'+
 (q.I?circle(q.I,q.r,red)+line(q.I,q.foot,red):'')+(q.O?line(q.O,q.P[0],blue):'')+
 (q.coincident?dot(q.O,blue)+'<circle cx="'+F(q.I[0])+'" cy="'+F(q.I[1])+'" r="1.9" fill="'+red+'"/>':(q.I?dot(q.I,red):'')+(q.O?dot(q.O,blue):''))+'</svg>';
}
