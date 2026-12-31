import {dot,dist,znak} from './sech.js';
import {shirina} from './shirina.js';
import {vSvg} from './list.js';
const C='#b30062',G='#426a9d',INK='#333333',f=n=>Math.round(n*1000)/1000;
const lin=(a,b,c=INK,lw=.5)=>({d:'M'+a.map(f).join(' ')+'L'+b.map(f).join(' '),m:[0,0,1],stroke:c,lw});
function dash(a,b,c,lw){const d=dist(a,b),n=Math.max(1,Math.ceil(d/3.8));return Array.from({length:n},(_,i)=>lin(a.map((v,j)=>v+(b[j]-v)*i/n),a.map((v,j)=>v+(b[j]-v)*(i+.57)/n),c,lw));}
const inside=(p,r)=>p[0]>=r.l&&p[0]<=r.r&&p[1]>=r.t&&p[1]<=r.b;
export function touches(a,b,r){
 let lo=0,hi=1;
 for(const [j,min,max] of [[0,r.l,r.r],[1,r.t,r.b]]){const d=b[j]-a[j];if(Math.abs(d)<1e-9){if(a[j]<min||a[j]>max)return false;}else{const t1=(min-a[j])/d,t2=(max-a[j])/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>hi)return false;}}
 return true;
}
const intersects=(a,b,m=.7)=>a.l<b.r+m&&a.r>b.l-m&&a.t<b.b+m&&a.b>b.t-m;
function labels(ps,lines,box,c,size){
 const out=[],rects=[],unplaced=[];const [x,y,w,h]=box;
 for(const q of ps){
  const z=q.size??size,W=shirina(q.n,z,true),angle=Math.atan2(q.p[1]-c[1],q.p[0]-c[0]);let best=null;
  const candidates=[];
  for(const r of [5.1,6.6,8.2,10,12,15,18,21,25,30])for(let i=0;i<24;i++){const k=i===0?0:(i%2?1:-1)*Math.ceil(i/2),a=angle+k*Math.PI/12;candidates.push([q.p[0]+r*Math.cos(a),q.p[1]+r*Math.sin(a)]);}
  for(const [cx,cy] of candidates){
   const yy=cy+z*.37,r={l:cx-W/2,r:cx+W/2,t:yy-z*.96,b:yy+z*.22},big={l:r.l-.8,r:r.r+.8,t:r.t-.8,b:r.b+.8};
   if(r.l<x+.4||r.r>x+w-.4||r.t<y+.4||r.b>y+h-.4)continue;
   if(lines.some(l=>touches(l.a,l.b,big))||rects.some(p=>intersects(p,r))||ps.some(p=>inside(p.p,{l:r.l-1.3,r:r.r+1.3,t:r.t-1.3,b:r.b+1.3})))continue;
   best={t:q.n,x:cx,y:yy,size:z,c:q.color??INK};rects.push(r);break;
  }
  if(best)out.push(best);else unplaced.push(q.n);
 }
 return {out,rects,unplaced};
}
export function risunok(r,{box=[0,0,210,150],angle=0,step=null,reshenie=true,aux=true,error=false,size=4.6}={}){
 const b=r.body;if(!b)return {parts:[],rects:[],lines:[],unplaced:[]};
 const [x,y,w,h]=box,phi=(26+angle)*Math.PI/180,c=Math.cos(phi),s=Math.sin(phi),e=.39,z=Math.sqrt(1-e*e),camera=[-s*z,-c*z,e];
 const proj=p=>[c*p[0]-s*p[1],-e*(s*p[0]+c*p[1])-z*p[2]];
 const visible=b.grani.map(f=>dot(f.normal,camera)>1e-7);
 const count=r.ok&&reshenie?(step===null?r.steps.length:Math.max(0,Math.min(r.steps.length,step))):0;
 const shown=r.ok&&reshenie&&aux?r.steps.slice(0,count):[];
 const finished=r.ok&&reshenie&&(step===null||count===r.steps.length);
 const extra=r.ok&&reshenie&&aux?r.steps.flatMap(s=>[s.a,s.b]):[];
 const all=[...b.v,...extra].map(proj),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
 const k=Math.min((w-30)/Math.max(.01,xmax-xmin),(h-28)/Math.max(.01,ymax-ymin));
 const P=p=>{const [u,v]=proj(p);return [x+w/2+(u-(xmin+xmax)/2)*k,y+h/2+(v-(ymin+ymax)/2)*k];};
 const parts=[],lines=[];
 const draw=(a,d,hidden,color,lw)=>{const p=P(a),q=P(d);lines.push({a:p,b:q});parts.push(...(hidden?dash(p,q,color,lw):[lin(p,q,color,lw)]));};
 if(finished&&r.ps.length>=3)parts.push({d:'M'+r.ps.map(p=>P(p).map(f).join(' ')).join('L')+'Z',m:[0,0,1],fill:'#f9dce9'});
 for(const ed of b.edges)draw(b.v[ed.ix[0]],b.v[ed.ix[1]],!ed.faces.some(i=>visible[i]),INK,.5);
 for(const st of shown){if(finished&&st.kind==='side')continue;const side=st.kind==='side';draw(st.a,st.b,side?!visible[st.face]:true,side?C:G,side?.9:.45);}
 if(finished)for(const side of r.sides)draw(side.a,side.b,!side.faces.some(i=>visible[i]),C,.9);
 if(error&&finished){const a=r.ps[0],b1=r.ps.length>3?r.ps[2]:b.v.find(v=>!r.ps.some(p=>dist(p,v)<1e-7)&&Math.abs(dot(r.n,v)-r.h)>1e-7);if(b1)draw(a,b1,false,C,.9);}
 const markers=[],showPoints=(r.pts??[]).map((p,i)=>({p:P(p),n:['M','N','K'][i],color:C,size:size+.3})),merged=[];
 for(const q of showPoints){const prev=merged.find(v=>dist(v.p,q.p)<.02);if(prev)prev.n+=','+q.n;else merged.push(q);}
 for(const q of merged){const [a,d]=q.p,rr=1.25;parts.push({d:'M'+f(a-rr)+' '+f(d)+'a'+rr+' '+rr+' 0 1 0 '+2*rr+' 0a'+rr+' '+rr+' 0 1 0 '+(-2*rr)+' 0Z',m:[0,0,1],fill:C});markers.push(q);}
 for(const q of b.v.map((p,i)=>({p:P(p),n:znak(b.im[i]),size}))){const prev=markers.find(v=>dist(v.p,q.p)<.02);if(prev)prev.n=q.n+'='+prev.n;else markers.push(q);}
 for(const st of shown)for(const lab of st.labels??[]){const p=P(lab.p);if(markers.some(v=>dist(v.p,p)<.02))continue;const [a,d]=p,rr=.85;parts.push({d:'M'+f(a-rr)+' '+f(d)+'a'+rr+' '+rr+' 0 1 0 '+2*rr+' 0a'+rr+' '+rr+' 0 1 0 '+(-2*rr)+' 0Z',m:[0,0,1],fill:G});markers.push({p,n:lab.n,size:size-.1,color:G});}
 const l=labels(markers,lines,box,P(b.center),size);parts.push(...l.out);
 return {parts,rects:l.rects,lines,unplaced:l.unplaced};
}
export function svgSech(r,o={}){const box=o.box??[0,0,210,150];const {parts}=risunok(r,{...o,box});return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box.join(' ')+'" style="display:block;width:100%;height:auto;font-family:PT,Arial,sans-serif">'+vSvg(parts)+'</svg>';}
