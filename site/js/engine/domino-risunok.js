// Общий рисунок для экрана и печати: миллиметры и пути SVG.
import {TOCHKI,CVETA} from './domino.js';
import {shirina} from './shirina.js';
import {vSvg} from './list.js';
const f=(x)=>Math.round(x*1000)/1000;
const path=(d,fill,stroke,lw=0.25)=>({d,m:[0,0,1],...(fill?{fill}:{}),...(stroke?{stroke,lw}:{})});
const line=(x1,y1,x2,y2,stroke='#333',lw=0.35)=>path(`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`,null,stroke,lw);
const rect=(x,y,w,h,stroke='#333',fill='#ffffff')=>path(`M${f(x)} ${f(y)}h${f(w)}v${f(h)}h-${f(w)}Z`,fill,stroke,0.35);
const ellipse=(x,y,rx,ry,fill,stroke)=>path(`M${f(x-rx)} ${f(y)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2*rx)} 0a${f(rx)} ${f(ry)} 0 1 0 -${f(2*rx)} 0Z`,fill,stroke);
const polygon=(points,fill,stroke)=>path('M'+points.map(p=>p.map(f).join(' ')).join('L')+'Z',fill,stroke);
const regular=(x,y,r,n,fill)=>polygon(Array.from({length:n},(_,i)=>[x+r*Math.cos(-Math.PI/2+i*Math.PI*2/n),y+r*Math.sin(-Math.PI/2+i*Math.PI*2/n)]),fill,'#222');
function shape(n,x,y,r,color){
  if(n===0)return ellipse(x,y,r,r,color,'#222');
  if(n===1)return rect(x-r*0.8,y-r*0.8,r*1.6,r*1.6,'#222',color);
  if(n===2)return regular(x,y,r,3,color);
  if(n===3)return polygon([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],color,'#222');
  if(n===4||n===5)return regular(x,y,r,n+1,color);
  return ellipse(x,y,r,r*0.6,color,'#222');
}
export function chast(half,x,y,h){
  const c=x+h/2,d=y+h/2,r=h*0.31,a=half.value;
  if(half.kind==='dots')return TOCHKI[a].map(i=>ellipse(c+(i%3-1)*h*0.24,d+(Math.floor(i/3)-1)*h*0.24,h*0.083,h*0.083,'#222222'));
  if(half.kind==='shape'||half.kind==='colored-shape')return [shape(a,c,d,r,half.kind==='shape'?'#d8e7f5':CVETA[a])];
  if(half.kind==='color')return [rect(x+h*0.16,y+h*0.16,h*0.68,h*0.68,'#333333',CVETA[a])];
  if(half.kind==='clock'){
    const rr=h*0.38,phi=a*Math.PI/6;
    return [ellipse(c,d,rr,rr,'#ffffff','#222222'),
      ...Array.from({length:12},(_,i)=>{const t=i*Math.PI/6,rr2=rr*(i%3===0?0.78:0.88);return line(c+Math.sin(t)*rr2,d-Math.cos(t)*rr2,c+Math.sin(t)*rr,d-Math.cos(t)*rr);}),
      line(c,d,c,d-rr*0.74,'#222222',0.65),line(c,d,c+Math.sin(phi)*rr*0.55,d-Math.cos(phi)*rr*0.55,'#222222',1),
      ellipse(c,d,h*0.025,h*0.025,'#222222')];
  }
  const size=Math.min(h*0.44,(h-7)/shirina(String(a),1,true));
  return [{t:String(a),x:c,y:d+size*0.33,size}];
}
export function kostiChasti({tile,x,y,w,h}){
  return [rect(x,y,w,h),line(x+h,y,x+h,y+h,'#666666'),...chast(tile[0],x,y,h),...chast(tile[1],x+h,y,h)];
}
export const kostiSvg=(tile)=>`<svg viewBox="0 0 64 32" aria-hidden="true">${vSvg(kostiChasti({tile,x:0.5,y:0.5,w:63,h:31.5}))}</svg>`;
export function listChasti(page,num,total,caption='Домино'){
  const title=caption+(total>1?' – лист '+num+' из '+total:'');
  return [{t:title,x:105,y:18,size:6},{t:'Вырежи кости по внешним линиям. Середину не разрезай.',x:105,y:26,size:4.5},
    ...page.flatMap(kostiChasti),{t:'Печатай в масштабе 100 %, чтобы сохранить размер костей.',x:105,y:280,size:4.3}];
}
export function listSvg(parts){
  return `<svg viewBox="0 0 210 297" role="img" aria-label="Лист домино А4"><rect width="210" height="297" fill="#fff"/>${vSvg(parts)}</svg>`;
}
