// Сечение выпуклого многогранника тремя точками на рёбрах.
const E=1e-8;
export const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,t)=>a.map(v=>v*t),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/len(a)),dist=(a,b)=>len(sub(a,b));
const same=(a,b)=>dist(a,b)<E*5;
const sred=vs=>mul(vs.reduce(add,[0,0,0]),1/vs.length);
const base=[[0,0,0],[1,0,0],[1,1,0],[0,1,0]];
const names=['A','B','C','D','A1','B1','C1','D1'];
const boxf=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
function body(id,n,v,im,faces){
 const center=sred(v);
 const grani=faces.map((ix,i)=>{
  const pts=ix.map(j=>v[j]);let normal=unit(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));
  if(dot(normal,sub(center,pts[0]))>0)normal=mul(normal,-1);
  return {id:i,ix,normal,h:dot(normal,pts[0]),name:ix.map(j=>im[j]).join('')};
 });
 const edges=[];
 for(const f of grani)for(let i=0;i<f.ix.length;i++){
  const a=f.ix[i],b=f.ix[(i+1)%f.ix.length],prev=edges.find(e=>e.ix.includes(a)&&e.ix.includes(b));
  if(prev)prev.faces.push(f.id);else edges.push({ix:[a,b],a:im[a],b:im[b],id:im[a]+'-'+im[b],faces:[f.id]});
 }
 return {id,n,v,im,grani,edges,center};
}
const box=(id,n,d)=>body(id,n,[...base,...base.map(p=>[p[0],p[1],1])].map(p=>p.map((v,i)=>v*d[i])),names,boxf);
export const TELA={
 kub:box('kub','Куб',[1,1,1]),
 par:box('par','Прямоугольный параллелепипед',[1.4,1,.85]),
 tetra:body('tetra','Тетраэдр',[[0,0,0],[1,0,0],[.5,1,0],[.5,.35,1]],['A','B','C','S'],[[0,1,2],[0,1,3],[1,2,3],[2,0,3]]),
 piramida:body('piramida','Четырёхугольная пирамида',[...base,[.5,.5,1]],['A','B','C','D','S'],[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]])
};
export const znak=s=>String(s).replace(/([ABCD])1/g,'$1₁');
export function tochka(telo,edge,t){
 const b=typeof telo==='string'?TELA[telo]:telo;
 if(!b||!Number.isFinite(t)||t<0||t>1)return null;
 let e=b.edges.find(e=>e.id===edge);
 if(!e){e=b.edges.find(e=>e.b+'-'+e.a===edge);if(e)t=1-t;}
 return e?add(b.v[e.ix[0]],mul(sub(b.v[e.ix[1]],b.v[e.ix[0]]),t)):null;
}
const facesAt=(b,p)=>b.grani.filter(f=>Math.abs(dot(f.normal,p)-f.h)<E*10).map(f=>f.id);
const par=(a,b)=>len(cross(a,b))<=E*30*len(a)*len(b);
export function klass(ps){
 const n=ps.length;if(n===3)return 'Треугольник';if(n===5)return 'Пятиугольник';if(n===6)return 'Шестиугольник';
 if(n!==4)return n+'-угольник';
 const e=ps.map((p,i)=>sub(ps[(i+1)%4],p));const a=par(e[0],e[2]),b=par(e[1],e[3]);
 if(a&&b){if(Math.abs(dot(e[0],e[1]))<=E*30*len(e[0])*len(e[1]))return 'Прямоугольник';return 'Параллелограмм';}
 return a||b?'Трапеция':'Четырёхугольник';
}
export function area(ps){const a=ps[0];let s=0;for(let i=1;i+1<ps.length;i++)s+=len(cross(sub(ps[i],a),sub(ps[i+1],a)))/2;return s;}
const sectionEdges=(b,ps)=>ps.map((p,i)=>({a:p,b:ps[(i+1)%ps.length],faces:facesAt(b,p).filter(f=>facesAt(b,ps[(i+1)%ps.length]).includes(f))}));
const planeLine=(f,a,b)=>{const d=dot(f.normal,sub(b,a)),t=f.h-dot(f.normal,a);if(Math.abs(d)<E)return Math.abs(t)<E?{vse:true}:null;const k=t/d;return {p:add(a,mul(sub(b,a),k)),k};};
const A=['M','N','K'];
function plan(body,pts,sides){
 const steps=[],known=pts.slice(),used=[],labels=[];
 const pairs=[[0,1],[0,2],[1,2]];
 const maxGuide=2.8;
 const close=p=>dist(p,body.center)<maxGuide;
 const put=(a,b,kind,text,face,lab=[])=>{
  if(same(a,b)||steps.some(s=>(same(a,s.a)&&same(b,s.b))||(same(a,s.b)&&same(b,s.a))))return false;
  for(const p of lab)if(!labels.some(v=>same(p.p,v.p))&&!pts.some(v=>same(p.p,v))){labels.push(p);}
  steps.push({a,b,kind,text,face,labels:lab});return true;
 };
 const name=p=>{const i=pts.findIndex(v=>same(p,v));if(i>=0)return A[i];const l=labels.find(v=>same(v.p,p));if(l)return l.n;return 'X'+(labels.length+1);};
 const on=(f,p)=>Math.abs(dot(f.normal,p)-f.h)<E*10;
 // Следы секущей на плоскостях граней: пересекаем продолжения MN, MK, NK.
 const traces=(f)=>{
  const candidates=[];
  for(const [i,j] of pairs){const u=planeLine(f,pts[i],pts[j]);if(!u)continue;
    if(u.vse){for(const z of [i,j])if(!candidates.some(c=>same(c.p,pts[z])))candidates.push({p:pts[z],i:z,j:z,k:0});}
    else if(close(u.p)&&!candidates.some(c=>same(c.p,u.p)))candidates.push({...u,i,j});
  }
  // Пересечения с продолжениями ранее построенных следов дают новые общие точки соседних граней.
  for(const st of used){
   const q=planeLine(f,st.a,st.b);if(!q||q.vse||!close(q.p)||candidates.some(v=>same(v.p,q.p)))continue;
   candidates.push({...q,src:st.face,a0:st.a,b0:st.b});
  }
  candidates.sort((a,b)=>dist(a.p,body.center)-dist(b.p,body.center));
  return candidates;
 };
 const guide=(c,f)=>{
  if(pts.some(p=>same(p,c.p)))return name(c.p);
  const old=labels.find(v=>same(v.p,c.p));if(old)return old.n;
  const vi=body.v.findIndex(p=>same(p,c.p));const n=vi>=0?znak(body.im[vi]):'X'+(labels.length+1),i=c.i,j=c.j;
  const a0=c.src===undefined?pts[i]:c.a0,b0=c.src===undefined?pts[j]:c.b0,which=c.src===undefined?'прямую '+A[i]+A[j]:'след грани '+znak(body.grani[c.src].name);
  const [start,end]=c.k<0?[c.p,b0]:c.k>1?[a0,c.p]:[a0,b0];
  // Если след внутри MN, линия проходит через точку X; подпись появляется в том же шаге.
  const lab={p:c.p,n};
  if(!put(start,end,'guide','Продлите '+which+' до точки '+n+' на плоскости грани '+znak(f.name)+'.',f.id,vi>=0?[]:[lab])){const oldStep=steps.find(s=>(same(start,s.a)&&same(end,s.b))||(same(start,s.b)&&same(end,s.a)));if(oldStep&&vi<0){oldStep.labels.push(lab);labels.push(lab);}}
  return n;
 };
 const base=body.grani[0];
 const baseSides=sides.filter(s=>s.faces.includes(0));
 // Определяем след на основании, если плоскости не параллельны и точки следа близки к рисунку.
 const tr=traces(base);
 if(baseSides.length&&tr.length>=2&&!pts.every(p=>on(base,p))){
  const c=tr[0],d=tr.find(x=>!same(x.p,c.p));
  if(d){
   const ca=guide(c,base),cb=guide(d,base),u=unit(sub(d.p,c.p));
   const all=[c.p,d.p,...baseSides.flatMap(s=>[s.a,s.b])].map(p=>dot(sub(p,c.p),u));
   put(add(c.p,mul(u,Math.min(...all))),add(c.p,mul(u,Math.max(...all))),'trace','Соедините '+ca+' и '+cb+' – это след секущей плоскости на основании.',0);
  }
 }
 const todo=sides.slice();
 while(todo.length){
  const score=s=>Math.max(...s.faces.map(i=>{const f=body.grani[i],k=known.filter(p=>on(f,p)).length,parallel=used.some(x=>par(f.normal,body.grani[x.face].normal));return k>=2?3:k&&parallel?2:k?1:0;}));
  todo.sort((a,b)=>score(b)-score(a));const s=todo.shift();
  let face=s.faces.find(i=>known.filter(p=>on(body.grani[i],p)).length>=2);
  if(face===undefined)face=s.faces.find(i=>known.some(p=>on(body.grani[i],p))&&used.some(x=>par(body.grani[i].normal,body.grani[x.face].normal)));
  if(face===undefined)face=s.faces[0];
  const f=body.grani[face],n=known.filter(p=>on(f,p)).length,parallel=used.find(x=>par(f.normal,body.grani[x.face].normal));
  let why;
  if(n>=2)why='Две точки лежат в грани '+znak(f.name)+'. Проведите прямую через них до рёбер.';
  else if(n&&parallel)why='Секущая плоскость пересекает параллельные грани по параллельным прямым. Проведите след через известную точку в грани '+znak(f.name)+'.';
  else{
   const c=traces(f),d=c.length>1?c[1]:null;
   if(d){const a=guide(c[0],f),b=guide(d,f);why='Соедините '+a+' и '+b+'. Отметьте отрезок следа внутри грани '+znak(f.name)+'.';}
   else if(c.length&&pairs.some(([i,j])=>Math.abs(dot(f.normal,sub(pts[i],pts[j])))<E)){
    const a=guide(c[0],f),p=pairs.find(([i,j])=>Math.abs(dot(f.normal,sub(pts[i],pts[j])))<E);
    why='Через '+a+' проведите след параллельно '+A[p[0]]+A[p[1]]+' в плоскости грани '+znak(f.name)+'.';
   }else {
    const at=p=>{
     const v=body.v.findIndex(q=>same(p,q));if(v>=0)return znak(body.im[v]);
     const g=body.edges.find(e=>{const a=body.v[e.ix[0]],b=body.v[e.ix[1]],u=sub(b,a),w=sub(p,a),t=dot(u,w)/dot(u,u);return t>=-E&&t<=1+E&&len(cross(u,w))<E*20;});
     if(!g)return 'точку пересечения с ребром';
     const a=body.v[g.ix[0]],b=body.v[g.ix[1]],u=sub(b,a),t=dot(sub(p,a),u)/dot(u,u)*100,pr=Math.round(t*10)/10;
     return znak(g.a+g.b)+' ('+(Math.abs(t-pr)<E*10?'':'≈ ')+String(pr).replace('.',',')+'% от '+znak(g.a)+')';
    };
    why='След на грани '+znak(f.name)+': отметьте '+at(s.a)+' и '+at(s.b)+' и соедините. Доли рассчитаны по секущей плоскости.';
   }
  }
  // Сторона может уже быть показана линией следа. Всё равно сохраняем геометрическую сторону в результате.
  if(!put(s.a,s.b,'side',why,face)){
   // Если линия совпала с существующим следом, используем его как сторону, без повторного шага.
  }
  used.push({face,a:s.a,b:s.b});for(const p of [s.a,s.b])if(!known.some(q=>same(q,p)))known.push(p);
 }
 return {steps,labels};
}
export function sechenie(telo,choices){
 const body=typeof telo==='string'?TELA[telo]:telo;
 if(!body||!Array.isArray(choices)||choices.length!==3)return {ok:false,soobshchenie:'Выберите тело и три точки.'};
 const pts=choices.map(q=>tochka(body,q.edge,q.t));
 if(pts.some(p=>!p))return {ok:false,soobshchenie:'Выберите существующие рёбра и положения точек.'};
 const raw=cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]));
 if(len(raw)<E)return {ok:false,body,pts,soobshchenie:'Три точки лежат на одной прямой или совпадают. Через них нельзя провести единственную плоскость.'};
 const n=unit(raw),h=dot(n,pts[0]),on=p=>dot(n,p)-h,v=[];
 const put=p=>{if(!v.some(q=>same(p,q)))v.push(p);};
 for(const e of body.edges){const a=body.v[e.ix[0]],b=body.v[e.ix[1]],va=on(a),vb=on(b);
  if(Math.abs(va)<E)put(a);if(Math.abs(vb)<E)put(b);if(va*vb<0&&Math.abs(va)>E&&Math.abs(vb)>E)put(add(a,mul(sub(b,a),va/(va-vb))));
 }
 if(v.length<3)return {ok:false,body,pts,soobshchenie:'Не получилось многоугольное сечение.'};
 const center=sred(v),u=unit(sub(v[0],center)),w=cross(n,u);
 v.sort((a,b)=>Math.atan2(dot(sub(a,center),w),dot(sub(a,center),u))-Math.atan2(dot(sub(b,center),w),dot(sub(b,center),u)));
 const ps=v.filter((p,i)=>!par(sub(p,v[(i+v.length-1)%v.length]),sub(v[(i+1)%v.length],p)));
 const sides=sectionEdges(body,ps),coincide=body.grani.find(f=>pts.every(p=>Math.abs(dot(f.normal,p)-f.h)<E*10));
 const {steps,labels}=coincide?{steps:sides.map(s=>({a:s.a,b:s.b,face:coincide.id,kind:'side',text:'Секущая плоскость совпадает с гранью '+znak(coincide.name)+'. Отметьте одно из её рёбер.',labels:[]})),labels:[]}:plan(body,pts,sides);
 const type=klass(ps),square=type==='Прямоугольник'&&Math.abs(dist(ps[0],ps[1])-dist(ps[1],ps[2]))<E*20;
 return {ok:true,body,pts,n,h,ps,sides,klass:type,podvid:square?'квадрат':'',area:area(ps),steps,labels};
}
