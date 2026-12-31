// Виды треугольников. Точные дроби для сравнений; углы и чертёж – числовые.
import { chislo, drob, plus, minus, umn, delit, sravnit, chislom, tochno, okrugl } from './schet.js';

const D = n => drob(BigInt(n));
const kv = x => umn(x,x);
const eq = (x,y) => sravnit(x,y) === 0;
const sum = x => x.reduce(plus,D(0));
const maxI = x => x.reduce((i,q,j) => sravnit(q,x[i]) > 0 ? j : i, 0);
const parse = xs => xs.map(x => chislo(String(x)));
const rad = x => x * Math.PI / 180;
const grad = x => x * 180 / Math.PI;
const LETTER = ['A','B','C'];
export const PO_STORONAM = ['равносторонний','равнобедренный','разносторонний'];
export const PO_UGLAM = ['остроугольный','прямоугольный','тупоугольный'];
const vidS = xs => eq(xs[0],xs[1]) && eq(xs[1],xs[2]) ? PO_STORONAM[0] :
  xs.some((v,i) => xs.some((u,j) => i !== j && eq(v,u))) ? PO_STORONAM[1] : PO_STORONAM[2];

const otkaz = oshibka => ({ok:false,oshibka});
const proverka = (xs,nazv) => xs.some(x => !x) ? 'Впишите все числа, например 3, 2,5 или 1/2. Не больше 12 цифр в каждой части числа.' :
  xs.some(x => sravnit(x,D(0)) <= 0) ? 'Все ' + nazv + ' должны быть больше нуля.' : '';

function rassmetka(ugly,storony,pryamoy) {
  return {ugly,storony,pryamoy};
}
// Сторона a лежит против A и т. д. В основании – самая длинная сторона.
// Для численно близких сторон высота берётся из точной формулы Герона.
function formaS(xs,area4) {
  const i = maxI(xs), j = (i+1)%3, k = (i+2)%3;
  // Вершины j и k лежат на основании стороны i.
  const x = chislom(delit(minus(plus(kv(xs[i]),kv(xs[k])),kv(xs[j])),umn(D(2),xs[i])));
  const h = area4 / (2*chislom(xs[i]));
  const P = []; P[j] = [0,0]; P[k] = [chislom(xs[i]),0]; P[i] = [x,h];
  return P;
}

export function poStorona(a,b,c) {
  const xs = parse([a,b,c]), error = proverka(xs,'стороны');
  if(error) return otkaz(error);
  const i = maxI(xs), j = (i+1)%3, k = (i+2)%3;
  if(sravnit(plus(xs[j],xs[k]),xs[i]) <= 0) return otkaz(
    'Такого треугольника нет: '+tochno(xs[j])+' + '+tochno(xs[k])+' ≤ '+tochno(xs[i])+'. Сумма двух меньших сторон должна быть больше третьей.');
  const tipS = vidS(xs);
  const v = sravnit(kv(xs[i]),plus(kv(xs[j]),kv(xs[k])));
  const tipU = v === 0 ? PO_UGLAM[1] : v > 0 ? PO_UGLAM[2] : PO_UGLAM[0];
  const p = sum(xs), s4 = [p, ...xs.map(x => minus(p,umn(D(2),x)))].reduce(umn,D(1));
  const area4 = Math.sqrt(chislom(s4)); // 4S
  const U = xs.map((x,l) => {
    const b = xs[(l+1)%3], c = xs[(l+2)%3];
    const den = minus(plus(kv(b),kv(c)),kv(x));
    return tipS === PO_STORONAM[0] ? 60 : eq(den,D(0)) ? 90 : grad(Math.atan2(area4,chislom(den)));
  });
  const znak = v === 0 ? '=' : v > 0 ? '>' : '<';
  const shagi = [
    tochno(xs[j])+' + '+tochno(xs[k])+' > '+tochno(xs[i])+': треугольник существует.',
    tipS === PO_STORONAM[0] ? 'Все три стороны равны.' : tipS === PO_STORONAM[1] ? 'Две стороны равны.' : 'Все стороны разной длины.',
    tochno(xs[i])+'² '+znak+' '+tochno(xs[j])+'² + '+tochno(xs[k])+'²: '+tipU+'.',
    'P = '+xs.map(tochno).join(' + ')+' = '+tochno(p)+'.'
  ];
  return {ok:true,mode:'storony',vidStorony:tipS,vidUgly:tipU,perimetr:tochno(p),storony:xs.map(tochno),
    ugly:U,uglyText:U.map((u,l) => tipS===PO_STORONAM[0] || (v===0 && l===i) ? okrugl(u)+'°' : ugolSlovom(u)),
    tochU:null, P:formaS(xs,area4), otmetki:rassmetka(U,xs,v===0?i:-1), shagi};
}
function ugolSlovom(u) { return u<0.005 ? 'менее 0,01°' : u>179.995 ? 'более 179,99°' : '≈ '+okrugl(u,2)+'°'; }

export function poUglam(a,b) {
  const xs = parse([a,b]), error = proverka(xs,'углы');
  if(error) return otkaz(error);
  const c = minus(D(180),sum(xs));
  if(sravnit(c,D(0))<=0) return otkaz('Такого треугольника нет: сумма двух углов должна быть меньше 180°.');
  const U = [...xs,c], i = maxI(U), j=(i+1)%3,k=(i+2)%3;
  const v = sravnit(U[i],D(90)), tipU=v===0?PO_UGLAM[1]:v>0?PO_UGLAM[2]:PO_UGLAM[0];
  const tipS=vidS(U);
  const sin = x => Math.sin(rad(chislom(sravnit(x,D(90))>0 ? minus(D(180),x) : x)));
  const A=chislom(U[j]), sides=U.map(sin);
  // Условный масштаб: стороны пропорциональны синусам.
  const P=[]; P[j]=[0,0]; P[k]=[sides[i],0]; P[i]=[sides[k]*Math.cos(rad(A)),sides[k]*sin(U[j])];
  return {ok:true,mode:'ugly',vidStorony:tipS,vidUgly:tipU,perimetr:null,storony:null,
    ugly:U.map(chislom),uglyText:U.map(x=>tochno(x)+'°'),tochU:U.map(tochno),P,
    otmetki:rassmetka(U.map(chislom),U,v===0?i:-1),shagi:[
    '∠C = 180° − '+tochno(xs[0])+'° − '+tochno(xs[1])+'° = '+tochno(c)+'°.',
    tipS===PO_STORONAM[0] ? 'Все углы равны, значит, все стороны равны.' :
      tipS===PO_STORONAM[1] ? 'Два угла равны, значит, равны две стороны.' : 'Углы разные, значит, стороны разные.',
    'Наибольший угол '+tochno(U[i])+'°: '+tipU+'.',
    'Известны только углы. Длины сторон и периметр найти нельзя.'
  ]};
}

// Пропорции фигуры при вписывании в прямоугольник. Координаты в SVG, где y идёт вниз.
export function vpisat(P,x,y,w,h,pad=0,scale=null) {
  const X=P.map(q=>q[0]),Y=P.map(q=>q[1]),minX=Math.min(...X),maxX=Math.max(...X),minY=Math.min(...Y),maxY=Math.max(...Y);
  const k=scale ?? Math.min((w-2*pad)/Math.max(Number.MIN_VALUE,maxX-minX),(h-2*pad)/Math.max(Number.MIN_VALUE,maxY-minY));
  return P.map(q=>[x+w/2+(q[0]-(minX+maxX)/2)*k,y+h/2-(q[1]-(minY+maxY)/2)*k]);
}
const lerp = (a,b,t) => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
// Отметки равных сторон и прямого угла. В разных по длине сторонах нет засечек.
export function otmetki(Q,r,size=4) {
  const seg=[], vals=r.otmetki.storony;
  const unit=(a,b) => { const d=Math.hypot(b[0]-a[0],b[1]-a[1]);return d>1e-8?[(b[0]-a[0])/d,(b[1]-a[1])/d]:[0,0]; };
  for(let i=0;i<3;i++) {
    if(!vals.some((v,j)=>i!==j&&eq(v,vals[i]))) continue;
    const a=Q[(i+1)%3],b=Q[(i+2)%3];
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<size*2) continue;
    const p=lerp(a,b,.5),u=unit(a,b),v=[-u[1]*size/2,u[0]*size/2];
    seg.push([[p[0]-v[0],p[1]-v[1]],[p[0]+v[0],p[1]+v[1]]]);
  }
  if(r.otmetki.pryamoy>=0) {
    const i=r.otmetki.pryamoy,a=Q[i],b=Q[(i+1)%3],c=Q[(i+2)%3];
    const d=Math.min(size*1.4,Math.hypot(a[0]-b[0],a[1]-b[1])/3,Math.hypot(a[0]-c[0],a[1]-c[1])/3);
    const u=unit(a,b),v=unit(a,c),p=[a[0]+u[0]*d,a[1]+u[1]*d],q=[a[0]+v[0]*d,a[1]+v[1]*d],m=[p[0]+q[0]-a[0],p[1]+q[1]-a[1]];
    if(d>0.2) seg.push([p,m],[m,q]);
  }
  return seg;
}
const fmt=n=>Number(n.toFixed(3));
export function risunok(r,{labels=true,fill='#fff3c9',height=200}={}) {
  const Q=vpisat(r.P,0,0,320,height,26);
  const center=[0,1].map(i=>Q.reduce((s,p)=>s+p[i],0)/3);
  const text=labels?Q.map((p,i)=>{
    const dx=p[0]-center[0],dy=p[1]-center[1],d=Math.hypot(dx,dy)||1;
    return '<text x="'+fmt(p[0]+dx/d*14)+'" y="'+fmt(p[1]+dy/d*14+5)+'" text-anchor="middle" font-size="15">'+LETTER[i]+'</text>';
  }).join(''):'';
  return '<svg viewBox="0 0 320 '+height+'" style="display:block;width:100%;max-width:340px;margin:auto;height:auto" role="img" aria-label="Чертёж треугольника"><polygon points="'+Q.map(q=>q.map(fmt).join(',')).join(' ')+'" fill="'+fill+'" stroke="#222" stroke-width="2" stroke-linejoin="round"/>'+
    otmetki(Q,r,9).map(([a,b])=>'<path d="M'+a.map(fmt).join(' ')+'L'+b.map(fmt).join(' ')+'" fill="none" stroke="#222" stroke-width="1.5"/>').join('')+text+'</svg>';
}

// Все задания имеют определённый ответ. Стороны заданы точными числами.
export const FIGURY = [[4,4,4],[3,4,5],[5,5,6],[3,3,5],[4,5,6],[5,6,9],[8,15,17],[6,6,7],[3,4,6],[5,5,8],[5,7,8],[6,7,8],[5,12,13],[5,5,9],[4,5,5],[4,4,7]];
export function vzyat(mode='vse',n=10,rand=Math.random) {
  const selected=FIGURY.map((xs,i)=>({xs,i})), q=[];
  for(let i=selected.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[selected[i],selected[j]]=[selected[j],selected[i]];}
  selected.slice(0,n).forEach(({xs,i},j)=> {
    const tip=mode==='vse'?(j%2?'ugly':'storony'):mode;
    q.push({xs,i,tip,r:poStorona(...xs)});
  });
  return q;
}
export function varianty(q,rand=Math.random) {
  const opts=(q.tip==='ugly'?PO_UGLAM:PO_STORONAM).slice();
  const right=q.tip==='ugly'?q.r.vidUgly:q.r.vidStorony;
  for(let i=opts.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]];}
  const h=q.tip==='ugly'?'Посмотри на наибольший угол.':'Сравни длины сторон. Равные стороны имеют одинаковые засечки.';
  return opts.map(t=>({t,verno:t===right,h}));
}

// Подсчёт всех треугольников, стороны которых целиком лежат на нарисованных отрезках.
// Проверяем каждую тройку вершин и покрытие всех трёх сторон.
export function schetTreugolnikov({P,S}) {
  const EPS=1e-7;
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  function est(a,b) {
    const dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy;
    if(len<=EPS)return false;
    const t=p=>((p[0]-a[0])*dx+(p[1]-a[1])*dy)/len;
    const v=S.map(([i,j])=>[P[i],P[j]]).filter(([c,d])=>Math.abs(cross(a,b,c))<EPS&&Math.abs(cross(a,b,d))<EPS)
      .map(([c,d])=>[Math.min(t(c),t(d)),Math.max(t(c),t(d))]).sort((x,y)=>x[0]-y[0]);
    let end=0; for(const [l,r] of v){if(r<-EPS)continue;if(l>end+EPS)break;end=Math.max(r,end);if(end>=1-EPS)return true;} return false;
  }
  const out=[];
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)for(let k=j+1;k<P.length;k++){
    const [a,b,c]=[P[i],P[j],P[k]];
    if(Math.abs(cross(a,b,c))>EPS&&est(a,b)&&est(a,c)&&est(b,c))out.push([i,j,k]);
  }
  return out;
}
